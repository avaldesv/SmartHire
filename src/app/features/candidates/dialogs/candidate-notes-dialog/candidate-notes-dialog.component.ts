import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter, switchMap } from 'rxjs';
import { AppPermissions } from '../../../../core/auth/app-permissions';
import { catalogDialogConfig } from '../../../../core/dialog/catalog-dialog.constants';
import { FeedbackDialogService } from '../../../../core/feedback/feedback-dialog.service';
import {
  CANDIDATE_NOTES_ADD,
  CANDIDATE_NOTES_ASSOCIATE_REQUISITION,
  CANDIDATE_NOTES_ATTACHMENT,
  CANDIDATE_NOTES_ATTACHMENT_CHOOSE,
  CANDIDATE_NOTES_ATTACHMENT_DOWNLOAD,
  CANDIDATE_NOTES_ATTACHMENT_HINT,
  CANDIDATE_NOTES_ATTACHMENT_OPEN,
  CANDIDATE_NOTES_ATTACHMENT_REMOVE,
  CANDIDATE_NOTES_ATTACHMENT_SIZE_ERROR,
  CANDIDATE_NOTES_ATTACHMENT_TYPE_ERROR,
  CANDIDATE_NOTES_CANCEL,
  CANDIDATE_NOTES_CLOSE,
  CANDIDATE_NOTES_CREATE_ERROR,
  CANDIDATE_NOTES_CREATE_SUCCESS,
  CANDIDATE_NOTES_DELETE_CONFIRM,
  CANDIDATE_NOTES_DELETE_CONFIRM_TITLE,
  CANDIDATE_NOTES_DELETE_ERROR,
  CANDIDATE_NOTES_DELETE_SUCCESS,
  CANDIDATE_NOTES_EMPTY,
  CANDIDATE_NOTES_FIELD_TEXT,
  CANDIDATE_NOTES_LOAD_ERROR,
  CANDIDATE_NOTES_SAVE,
  CANDIDATE_NOTES_SHOW,
  CANDIDATE_NOTES_TITLE,
  CANDIDATE_NOTES_UPDATE_ERROR,
  CANDIDATE_NOTES_UPDATE_SUCCESS,
  candidateNoteScopeLabel,
} from '../../../../core/i18n/candidate-notes-labels';
import { COMMON_DELETE, COMMON_EDIT } from '../../../../core/i18n/common-labels';
import { CandidateApiService } from '../../../../core/services/candidate-api.service';
import { PermissionService } from '../../../../core/services/permission.service';
import { ShPaginatorComponent } from '../../../../shared/components/paginator/sh-paginator.component';
import {
  ShModalActionsDirective,
  ShModalFormComponent,
} from '../../../../shared/components/modal-form/sh-modal-form.component';
import { CandidateNoteItem } from '../../../../shared/models/candidate.model';

export interface CandidateNotesDialogData {
  candidateId: number;
  firstName: string;
  lastName: string;
  /** When true, new notes are always global (candidates list). */
  globalOnly?: boolean;
  /** Context position for associate checkbox and list order. */
  positionId?: number;
  hasNotes?: boolean;
  hasNotesForPosition?: boolean;
}

export interface CandidateNotesDialogResult {
  hasNotes: boolean;
  hasNotesForPosition?: boolean;
}

export type CandidateNotesDialogView = 'list' | 'form';

const ALLOWED_EXTENSIONS = new Set(['pdf', 'doc', 'docx', 'jpg', 'jpeg']);
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

export function candidateNotesDialogConfig(
  data: CandidateNotesDialogData,
  extra: MatDialogConfig = {},
): MatDialogConfig<CandidateNotesDialogData> {
  return catalogDialogConfig('1080px', { data, ...extra }) as MatDialogConfig<CandidateNotesDialogData>;
}

@Component({
  selector: 'sh-candidate-notes-dialog',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    ShPaginatorComponent,
    ShModalFormComponent,
    ShModalActionsDirective,
  ],
  templateUrl: './candidate-notes-dialog.component.html',
  styleUrl: './candidate-notes-dialog.component.scss',
})
export class CandidateNotesDialogComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<CandidateNotesDialogComponent, CandidateNotesDialogResult>);
  readonly data = inject<CandidateNotesDialogData>(MAT_DIALOG_DATA);
  private readonly candidateApi = inject(CandidateApiService);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly permissions = inject(PermissionService);
  private readonly fb = inject(FormBuilder);

  readonly ui = {
    title: CANDIDATE_NOTES_TITLE,
    empty: CANDIDATE_NOTES_EMPTY,
    add: CANDIDATE_NOTES_ADD,
    fieldText: CANDIDATE_NOTES_FIELD_TEXT,
    save: CANDIDATE_NOTES_SAVE,
    cancel: CANDIDATE_NOTES_CANCEL,
    close: CANDIDATE_NOTES_CLOSE,
    associate: CANDIDATE_NOTES_ASSOCIATE_REQUISITION,
    editLabel: COMMON_EDIT,
    deleteLabel: COMMON_DELETE,
    attachment: CANDIDATE_NOTES_ATTACHMENT,
    attachmentChoose: CANDIDATE_NOTES_ATTACHMENT_CHOOSE,
    attachmentOpen: CANDIDATE_NOTES_ATTACHMENT_OPEN,
    attachmentDownload: CANDIDATE_NOTES_ATTACHMENT_DOWNLOAD,
    attachmentRemove: CANDIDATE_NOTES_ATTACHMENT_REMOVE,
    attachmentHint: CANDIDATE_NOTES_ATTACHMENT_HINT,
    showLabel: CANDIDATE_NOTES_SHOW,
  };
  readonly scopeLabel = candidateNoteScopeLabel;
  private static readonly NOTE_LONG_THRESHOLD = 100;
  private static readonly NOTE_PREVIEW_LIMIT = 90;

  readonly canEdit = this.permissions.hasAuthority(AppPermissions.CANDIDATE_EDIT);
  readonly showAssociateCheckbox = !this.data.globalOnly && this.data.positionId != null;

  view: CandidateNotesDialogView = 'list';
  editingNoteId: number | null = null;
  private openedDirectToAdd = false;
  private noteCount = 0;
  private hasNotesForPositionFlag = false;

  readonly noteForm = this.fb.nonNullable.group({
    noteText: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(4000)]],
    associateToPosition: [true],
  });

  /** True until the first notes fetch finishes — avoids empty/list flash. */
  initialLoading = true;
  refreshing = false;
  saving = false;
  deletingId: number | null = null;
  rows: CandidateNoteItem[] = [];
  total = 0;
  pageIndex = 0;
  pageSize = 6;
  readonly pageSizeOptions = [6];

  selectedFile: File | null = null;
  removeExistingAttachment = false;
  existingAttachmentName: string | null = null;

  get candidateName(): string {
    return `${this.data.firstName ?? ''} ${this.data.lastName ?? ''}`.trim();
  }

  get formTitle(): string {
    return this.editingNoteId == null ? this.ui.add : this.ui.editLabel;
  }

  get hasNotes(): boolean {
    return this.noteCount > 0;
  }

  get contextPositionId(): number | null {
    return this.showAssociateCheckbox && this.data.positionId != null ? this.data.positionId : null;
  }

  ngOnInit(): void {
    this.hasNotesForPositionFlag = this.data.hasNotesForPosition === true;
    this.loadInitial();
  }

  private loadInitial(): void {
    this.initialLoading = true;
    this.candidateApi
      .listNotes(this.data.candidateId, this.pageIndex, this.pageSize, this.contextPositionId)
      .subscribe({
        next: (res) => {
          this.applyListResult(res.items, res.total);
          if (res.total === 0 && this.canEdit) {
            this.openedDirectToAdd = true;
            this.view = 'form';
            this.editingNoteId = null;
            this.resetAttachmentState();
            this.noteForm.reset({ noteText: '', associateToPosition: true });
          } else {
            this.view = 'list';
          }
          this.initialLoading = false;
        },
        error: (err) => {
          this.view = 'list';
          this.initialLoading = false;
          this.feedback.showApiError(err, { fallbackMessage: CANDIDATE_NOTES_LOAD_ERROR });
        },
      });
  }

  load(options?: { revealList?: boolean }): void {
    this.refreshing = true;
    this.candidateApi
      .listNotes(this.data.candidateId, this.pageIndex, this.pageSize, this.contextPositionId)
      .subscribe({
        next: (res) => {
          this.applyListResult(res.items, res.total);
          if (options?.revealList) {
            this.view = 'list';
            this.editingNoteId = null;
            this.resetAttachmentState();
          }
          this.refreshing = false;
        },
        error: (err) => {
          this.refreshing = false;
          this.feedback.showApiError(err, { fallbackMessage: CANDIDATE_NOTES_LOAD_ERROR });
        },
      });
  }

  private applyListResult(items: CandidateNoteItem[], total: number): void {
    this.rows = items;
    this.total = total;
    this.noteCount = total;
    if (this.contextPositionId != null) {
      if (total === 0) {
        this.hasNotesForPositionFlag = false;
      } else if (this.pageIndex === 0) {
        // API puts context-position notes first; page 0 is authoritative.
        this.hasNotesForPositionFlag = items.some((n) => n.positionId === this.contextPositionId);
      }
    }
  }

  onPage(e: PageEvent): void {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.load();
  }

  openAdd(): void {
    this.view = 'form';
    this.editingNoteId = null;
    this.resetAttachmentState();
    this.noteForm.reset({ noteText: '', associateToPosition: true });
  }

  openEdit(row: CandidateNoteItem): void {
    this.view = 'form';
    this.editingNoteId = row.id;
    this.selectedFile = null;
    this.removeExistingAttachment = false;
    this.existingAttachmentName = row.attachmentFileName ?? null;
    this.noteForm.patchValue({ noteText: row.noteText, associateToPosition: true });
  }

  cancelForm(): void {
    if (this.openedDirectToAdd && this.noteCount === 0) {
      this.close();
      return;
    }
    this.view = 'list';
    this.editingNoteId = null;
    this.resetAttachmentState();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    input.value = '';
    if (!file) {
      return;
    }
    const validationError = this.validateAttachment(file);
    if (validationError) {
      this.feedback.showError(this.ui.attachment, validationError);
      return;
    }
    this.selectedFile = file;
    this.removeExistingAttachment = false;
  }

  clearSelectedFile(): void {
    this.selectedFile = null;
  }

  markRemoveAttachment(): void {
    this.removeExistingAttachment = true;
    this.selectedFile = null;
    this.existingAttachmentName = null;
  }

  openAttachment(row: CandidateNoteItem): void {
    const url = row.attachmentDownloadUrl?.trim();
    if (!url) {
      return;
    }
    const fileName = (row.attachmentFileName ?? '').trim() || 'adjunto';
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  hasDownloadableAttachment(row: CandidateNoteItem): boolean {
    return !!(row.attachmentFileName && row.attachmentDownloadUrl?.trim());
  }

  isNoteLong(text: string | null | undefined): boolean {
    return (text ?? '').length > CandidateNotesDialogComponent.NOTE_LONG_THRESHOLD;
  }

  /** Truncate before 90 chars at the last whole word when text is longer than 100. */
  notePreview(text: string | null | undefined): string {
    const value = text ?? '';
    if (value.length <= CandidateNotesDialogComponent.NOTE_LONG_THRESHOLD) {
      return value;
    }
    const slice = value.slice(0, CandidateNotesDialogComponent.NOTE_PREVIEW_LIMIT);
    const lastSpace = slice.lastIndexOf(' ');
    const cut = lastSpace > 0 ? slice.slice(0, lastSpace) : slice;
    return `${cut.trimEnd()}…`;
  }

  saveNote(): void {
    if (this.noteForm.invalid || this.saving) {
      this.noteForm.markAllAsTouched();
      return;
    }
    const noteText = this.noteForm.controls.noteText.value.trim();
    if (!noteText) {
      return;
    }
    if (this.selectedFile) {
      const validationError = this.validateAttachment(this.selectedFile);
      if (validationError) {
        this.feedback.showError(this.ui.attachment, validationError);
        return;
      }
    }

    this.saving = true;
    const onDone = (): void => {
      this.saving = false;
    };

    if (this.editingNoteId == null) {
      const positionId =
        this.showAssociateCheckbox && this.noteForm.controls.associateToPosition.value
          ? this.data.positionId
          : undefined;
      this.candidateApi
        .createNote(this.data.candidateId, {
          noteText,
          positionId: positionId ?? null,
          file: this.selectedFile,
        })
        .subscribe({
          next: () => {
            onDone();
            this.openedDirectToAdd = false;
            this.feedback.showSuccess(CANDIDATE_NOTES_CREATE_SUCCESS);
            this.pageIndex = 0;
            this.load({ revealList: true });
          },
          error: (err) => {
            onDone();
            this.feedback.showApiError(err, { fallbackMessage: CANDIDATE_NOTES_CREATE_ERROR });
          },
        });
      return;
    }

    this.candidateApi
      .updateNote(this.data.candidateId, this.editingNoteId, {
        noteText,
        file: this.selectedFile,
        removeAttachment: this.removeExistingAttachment && !this.selectedFile,
      })
      .subscribe({
        next: () => {
          onDone();
          this.feedback.showSuccess(CANDIDATE_NOTES_UPDATE_SUCCESS);
          this.load({ revealList: true });
        },
        error: (err) => {
          onDone();
          this.feedback.showApiError(err, { fallbackMessage: CANDIDATE_NOTES_UPDATE_ERROR });
        },
      });
  }

  deleteNote(row: CandidateNoteItem): void {
    if (this.deletingId != null) {
      return;
    }
    this.feedback
      .confirm({
        title: CANDIDATE_NOTES_DELETE_CONFIRM_TITLE,
        message: CANDIDATE_NOTES_DELETE_CONFIRM,
        confirmWarn: true,
        iconType: 'warning',
      })
      .pipe(
        filter((ok) => ok === true),
        switchMap(() => {
          this.deletingId = row.id;
          return this.candidateApi.deleteNote(this.data.candidateId, row.id);
        }),
      )
      .subscribe({
        next: () => {
          this.deletingId = null;
          this.feedback.showSuccess(CANDIDATE_NOTES_DELETE_SUCCESS);
          if (this.rows.length === 1 && this.pageIndex > 0) {
            this.pageIndex -= 1;
          }
          this.load();
        },
        error: (err) => {
          this.deletingId = null;
          this.feedback.showApiError(err, { fallbackMessage: CANDIDATE_NOTES_DELETE_ERROR });
        },
      });
  }

  /** Most recent of createAt / updatedAt (same rule as API list order). */
  noteDisplayDate(row: CandidateNoteItem): string {
    const created = row.createdAt ?? '';
    const updated = (row.updatedAt ?? '').trim();
    const createdMs = Date.parse(created);
    const updatedMs = Date.parse(updated);
    if (!Number.isNaN(updatedMs) && (Number.isNaN(createdMs) || updatedMs >= createdMs)) {
      return updated;
    }
    return created;
  }

  close(): void {
    const result: CandidateNotesDialogResult = { hasNotes: this.hasNotes };
    if (this.showAssociateCheckbox) {
      result.hasNotesForPosition = this.hasNotesForPositionFlag;
    }
    this.dialogRef.close(result);
  }

  private resetAttachmentState(): void {
    this.selectedFile = null;
    this.removeExistingAttachment = false;
    this.existingAttachmentName = null;
  }

  private validateAttachment(file: File): string | null {
    const ext = file.name.includes('.')
      ? file.name.slice(file.name.lastIndexOf('.') + 1).toLowerCase()
      : '';
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return CANDIDATE_NOTES_ATTACHMENT_TYPE_ERROR;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      return CANDIDATE_NOTES_ATTACHMENT_SIZE_ERROR;
    }
    return null;
  }
}
