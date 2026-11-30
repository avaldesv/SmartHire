import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { filter, switchMap } from 'rxjs';
import { AppPermissions } from '../../../../core/auth/app-permissions';
import { catalogDialogConfig } from '../../../../core/dialog/catalog-dialog.constants';
import { FeedbackDialogService } from '../../../../core/feedback/feedback-dialog.service';
import {
  CANDIDATE_NOTES_ADD,
  CANDIDATE_NOTES_ASSOCIATE_REQUISITION,
  CANDIDATE_NOTES_CANCEL,
  CANDIDATE_NOTES_CLOSE,
  CANDIDATE_NOTES_COL_DATE,
  CANDIDATE_NOTES_COL_SCOPE,
  CANDIDATE_NOTES_COL_TEXT,
  CANDIDATE_NOTES_COL_USER,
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
  CANDIDATE_NOTES_SHOW_LESS,
  CANDIDATE_NOTES_SHOW_MORE,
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
import { TableRowActionsComponent } from '../../../../shared/components/table-row-actions/table-row-actions.component';
import { CandidateNoteItem } from '../../../../shared/models/candidate.model';

export interface CandidateNotesDialogData {
  candidateId: number;
  firstName: string;
  lastName: string;
  /** When true, new notes are always global (candidates list). */
  globalOnly?: boolean;
  /** Context position for L5 associate checkbox (hidden when globalOnly). */
  positionId?: number;
  hasNotes?: boolean;
  hasNotesForPosition?: boolean;
}

export interface CandidateNotesDialogResult {
  hasNotes: boolean;
  hasNotesForPosition?: boolean;
}

export type CandidateNotesDialogView = 'list' | 'form';

export function candidateNotesDialogConfig(
  data: CandidateNotesDialogData,
  extra: MatDialogConfig = {},
): MatDialogConfig<CandidateNotesDialogData> {
  // Former 900px + 40% → extra width reserved for the Nota column.
  return catalogDialogConfig('1260px', { data, ...extra }) as MatDialogConfig<CandidateNotesDialogData>;
}

@Component({
  selector: 'sh-candidate-notes-dialog',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    ShPaginatorComponent,
    ShModalFormComponent,
    ShModalActionsDirective,
    TableRowActionsComponent,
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
    colDate: CANDIDATE_NOTES_COL_DATE,
    colUser: CANDIDATE_NOTES_COL_USER,
    colScope: CANDIDATE_NOTES_COL_SCOPE,
    colText: CANDIDATE_NOTES_COL_TEXT,
    empty: CANDIDATE_NOTES_EMPTY,
    add: CANDIDATE_NOTES_ADD,
    fieldText: CANDIDATE_NOTES_FIELD_TEXT,
    save: CANDIDATE_NOTES_SAVE,
    cancel: CANDIDATE_NOTES_CANCEL,
    close: CANDIDATE_NOTES_CLOSE,
    associate: CANDIDATE_NOTES_ASSOCIATE_REQUISITION,
    showMore: CANDIDATE_NOTES_SHOW_MORE,
    showLess: CANDIDATE_NOTES_SHOW_LESS,
    editLabel: COMMON_EDIT,
    deleteLabel: COMMON_DELETE,
  };
  readonly scopeLabel = candidateNoteScopeLabel;
  readonly notePreviewLength = 100;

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

  readonly columns = ['createdAt', 'userDisplayName', 'scope', 'noteText', 'actions'];
  readonly listColumns = this.canEdit ? this.columns : this.columns.filter((c) => c !== 'actions');

  /** True until the first notes fetch finishes — avoids empty/list flash. */
  initialLoading = true;
  refreshing = false;
  saving = false;
  deletingId: number | null = null;
  rows: CandidateNoteItem[] = [];
  total = 0;
  pageIndex = 0;
  pageSize = 10;
  private readonly expandedNoteIds = new Set<number>();

  get candidateName(): string {
    return `${this.data.firstName ?? ''} ${this.data.lastName ?? ''}`.trim();
  }

  get formTitle(): string {
    return this.editingNoteId == null ? this.ui.add : this.ui.editLabel;
  }

  get hasNotes(): boolean {
    return this.noteCount > 0;
  }

  ngOnInit(): void {
    this.hasNotesForPositionFlag = this.data.hasNotesForPosition === true;
    this.loadInitial();
  }

  private loadInitial(): void {
    this.initialLoading = true;
    this.candidateApi.listNotes(this.data.candidateId, this.pageIndex, this.pageSize).subscribe({
      next: (res) => {
        this.applyListResult(res.items, res.total);
        if (res.total === 0 && this.canEdit) {
          this.openedDirectToAdd = true;
          this.view = 'form';
          this.editingNoteId = null;
          this.noteForm.reset({ noteText: '', associateToPosition: true });
        } else {
          this.view = 'list';
        }
        // Reveal content only after notes are loaded and view is decided.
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
    this.candidateApi.listNotes(this.data.candidateId, this.pageIndex, this.pageSize).subscribe({
      next: (res) => {
        this.applyListResult(res.items, res.total);
        if (options?.revealList) {
          this.view = 'list';
          this.editingNoteId = null;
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
    this.expandedNoteIds.clear();
    this.refreshPositionNoteIndicator(total);
  }

  private refreshPositionNoteIndicator(total: number): void {
    if (!this.showAssociateCheckbox || this.data.positionId == null) {
      return;
    }
    if (total === 0) {
      this.hasNotesForPositionFlag = false;
      return;
    }
    const pageSize = Math.min(Math.max(total, 1), 200);
    this.candidateApi.listNotes(this.data.candidateId, 0, pageSize).subscribe({
      next: (res) => {
        this.hasNotesForPositionFlag = res.items.some(
          (note) => note.positionId != null && note.positionId === this.data.positionId,
        );
      },
    });
  }

  onPage(e: PageEvent): void {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.load();
  }

  openAdd(): void {
    this.view = 'form';
    this.editingNoteId = null;
    this.noteForm.reset({ noteText: '', associateToPosition: true });
  }

  openEdit(row: CandidateNoteItem): void {
    this.view = 'form';
    this.editingNoteId = row.id;
    this.noteForm.patchValue({ noteText: row.noteText, associateToPosition: true });
  }

  cancelForm(): void {
    if (this.openedDirectToAdd && this.noteCount === 0) {
      this.close();
      return;
    }
    this.view = 'list';
    this.editingNoteId = null;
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
        .createNote(this.data.candidateId, { noteText, positionId: positionId ?? null })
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

    this.candidateApi.updateNote(this.data.candidateId, this.editingNoteId, { noteText }).subscribe({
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

  isNoteTruncated(text: string): boolean {
    return (text ?? '').length > this.notePreviewLength;
  }

  isNoteExpanded(id: number): boolean {
    return this.expandedNoteIds.has(id);
  }

  notePreview(text: string): string {
    return (text ?? '').slice(0, this.notePreviewLength);
  }

  expandNote(id: number): void {
    this.expandedNoteIds.add(id);
  }

  collapseNote(id: number): void {
    this.expandedNoteIds.delete(id);
  }

  close(): void {
    const result: CandidateNotesDialogResult = { hasNotes: this.hasNotes };
    if (this.showAssociateCheckbox) {
      result.hasNotesForPosition = this.hasNotesForPositionFlag;
    }
    this.dialogRef.close(result);
  }
}