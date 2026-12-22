import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FeedbackDialogService } from '../../../core/feedback/feedback-dialog.service';
import { FEEDBACK_GENERIC_WARNING_TITLE } from '../../../core/i18n/feedback-labels';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import {
  Subscription,
  catchError,
  combineLatest,
  debounceTime,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import {
  PUBTEMPLATES_CANCEL,
  PUBTEMPLATES_DIALOG_EDIT,
  PUBTEMPLATES_DIALOG_NEW,
  PUBTEMPLATES_ERRORS_LOAD,
  PUBTEMPLATES_ERRORS_NO_PLATFORMS,
  PUBTEMPLATES_ERRORS_PREVIEW,
  PUBTEMPLATES_ERRORS_SAVE,
  PUBTEMPLATES_FIELD_ACTIVE,
  PUBTEMPLATES_FIELD_DEFAULT,
  PUBTEMPLATES_FIELD_HTML_BODY,
  PUBTEMPLATES_FIELD_PLATFORM,
  PUBTEMPLATES_FIELD_NAME,
  PUBTEMPLATES_INSERT_VARIABLE,
  PUBTEMPLATES_VARIABLES_HINT,
  PUBTEMPLATES_VARIABLES_LABEL,
  PUBTEMPLATES_PREVIEW_EMPTY,
  PUBTEMPLATES_PREVIEW_LOADING,
  PUBTEMPLATES_PREVIEW_TITLE,
  PUBTEMPLATES_SAVE,
  PUBTEMPLATES_SAVING,
} from '../../../core/i18n/publication-templates-labels';
import { PublicationTemplateApiService } from '../../../core/services/publication-template-api.service';
import { SocialPlatformApiService } from '../../../core/services/social-platform-api.service';
import { PublicationTemplateItem } from '../../../shared/models/publication-template.model';
import {
  ShModalActionsDirective,
  ShModalFormComponent,
} from '../../../shared/components/modal-form/sh-modal-form.component';

import { ShFilterableSelectComponent } from '../../../shared/components/filterable-select/sh-filterable-select.component';

export interface PublicationTemplateFormDialogData {
  templateId?: number;
}

const PUBLICATION_TEMPLATE_VARIABLES = [
  'jobTitle',
  'publicUrl',
  'qrImageDataUrl',
  'contactEmail',
  'contactPhone',
  'brandName',
  'emailSubject',
  'legal',
] as const;

@Component({
  selector: 'sh-publication-template-form-dialog',
  standalone: true,
  imports: [
    ShFilterableSelectComponent,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    ShModalFormComponent,
    ShModalActionsDirective,
  ],
  templateUrl: './publication-template-form-dialog.component.html',
  styleUrl: './publication-template-form-dialog.component.scss',
})
export class PublicationTemplateFormDialogComponent implements OnInit, OnDestroy {
  private readonly dialogRef = inject(MatDialogRef<PublicationTemplateFormDialogComponent, boolean>);
  readonly data = inject<PublicationTemplateFormDialogData>(MAT_DIALOG_DATA);
  private readonly api = inject(PublicationTemplateApiService);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly fb = inject(FormBuilder);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly socialPlatformApi = inject(SocialPlatformApiService);

  @ViewChild('htmlBodyInput') private htmlBodyInput?: ElementRef<HTMLTextAreaElement>;

  platformOptions: { value: number; label: string }[] = [];
  readonly templateVariables = PUBLICATION_TEMPLATE_VARIABLES;
  private htmlCaret: { start: number; end: number } | null = null;

  loading = true;
  saving = false;
  previewing = false;
  previewHtml: SafeHtml | null = null;
  editingId: number | null = this.data.templateId ?? null;

  readonly dialogNew = PUBTEMPLATES_DIALOG_NEW;
  readonly dialogEdit = PUBTEMPLATES_DIALOG_EDIT;
  readonly fieldName = PUBTEMPLATES_FIELD_NAME;
  readonly fieldPlatform = PUBTEMPLATES_FIELD_PLATFORM;
  readonly fieldHtmlBody = PUBTEMPLATES_FIELD_HTML_BODY;
  readonly variablesLabel = PUBTEMPLATES_VARIABLES_LABEL;
  readonly variablesHint = PUBTEMPLATES_VARIABLES_HINT;
  readonly insertVariableLabel = PUBTEMPLATES_INSERT_VARIABLE;
  readonly fieldDefault = PUBTEMPLATES_FIELD_DEFAULT;
  readonly fieldActive = PUBTEMPLATES_FIELD_ACTIVE;
  readonly previewTitle = PUBTEMPLATES_PREVIEW_TITLE;
  readonly previewEmptyLabel = PUBTEMPLATES_PREVIEW_EMPTY;
  readonly previewLoadingLabel = PUBTEMPLATES_PREVIEW_LOADING;
  readonly cancelLabel = PUBTEMPLATES_CANCEL;
  readonly savingLabel = PUBTEMPLATES_SAVING;
  readonly saveLabel = PUBTEMPLATES_SAVE;

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    platformId: [0, Validators.required],
    htmlBody: ['', Validators.required],
    isDefault: [false],
    isActive: [true],
  });

  private previewSub: Subscription | null = null;
  private livePreviewEnabled = false;

  get title(): string {
    return this.editingId ? this.dialogEdit : this.dialogNew;
  }

  ngOnInit(): void {
    this.socialPlatformApi.list({ isActive: true }).subscribe({
      next: (platforms) => {
        this.platformOptions = platforms.map((item) => ({ value: item.id, label: item.name }));
        if (!this.platformOptions.length) {
          this.loading = false;
          this.feedback.showWarning(FEEDBACK_GENERIC_WARNING_TITLE, PUBTEMPLATES_ERRORS_NO_PLATFORMS);
          this.dialogRef.close(false);
          return;
        }
        if (!this.editingId) {
          this.form.controls.platformId.setValue(this.platformOptions[0].value, { emitEvent: false });
          this.loading = false;
          this.enableLivePreview();
          return;
        }
        this.api.getById(this.editingId).subscribe({
          next: (template) => {
            this.patchForm(template);
            this.loading = false;
            this.enableLivePreview();
          },
          error: (err) => {
            this.loading = false;
            this.feedback.showApiError(err, { fallbackMessage: PUBTEMPLATES_ERRORS_LOAD });
            this.enableLivePreview();
          },
        });
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showApiError(err, { fallbackMessage: PUBTEMPLATES_ERRORS_LOAD });
        this.dialogRef.close(false);
      },
    });
  }

  ngOnDestroy(): void {
    this.previewSub?.unsubscribe();
  }

  captureHtmlCaret(): void {
    const el = this.htmlBodyInput?.nativeElement;
    if (!el) {
      return;
    }
    this.htmlCaret = {
      start: el.selectionStart ?? 0,
      end: el.selectionEnd ?? 0,
    };
  }

  insertVariable(variable: string): void {
    const token = `{{${variable}}}`;
    const control = this.form.controls.htmlBody;
    const current = control.value ?? '';
    const el = this.htmlBodyInput?.nativeElement;
    const live =
      el && document.activeElement === el
        ? { start: el.selectionStart ?? 0, end: el.selectionEnd ?? 0 }
        : this.htmlCaret;
    let start = live?.start ?? current.length;
    let end = live?.end ?? current.length;
    start = Math.max(0, Math.min(start, current.length));
    end = Math.max(start, Math.min(end, current.length));

    const before = current.slice(0, start);
    const after = current.slice(end);
    const next = `${before}${token}${after}`;
    const newPos = before.length + token.length;

    control.setValue(next);
    control.markAsDirty();
    this.htmlCaret = { start: newPos, end: newPos };

    queueMicrotask(() => {
      const input = this.htmlBodyInput?.nativeElement;
      if (!input) {
        return;
      }
      input.focus();
      input.setSelectionRange(newPos, newPos);
    });
  }

  private enableLivePreview(): void {
    if (this.livePreviewEnabled) {
      return;
    }
    this.livePreviewEnabled = true;
    this.previewSub = combineLatest([
      this.form.controls.htmlBody.valueChanges.pipe(startWith(this.form.controls.htmlBody.value)),
      this.form.controls.platformId.valueChanges.pipe(startWith(this.form.controls.platformId.value)),
    ])
      .pipe(
        debounceTime(450),
        switchMap(([htmlBody]) => {
          const trimmed = (htmlBody ?? '').trim();
          if (!trimmed) {
            this.previewHtml = null;
            this.previewing = false;
            return of(null);
          }
          this.previewing = true;
          return this.api.preview({ htmlBody: trimmed }).pipe(
            catchError((err) => {
              this.feedback.showApiError(err, { fallbackMessage: PUBTEMPLATES_ERRORS_PREVIEW });
              return of(null);
            }),
          );
        }),
      )
      .subscribe({
        next: (result) => {
          this.previewing = false;
          if (result?.html != null) {
            this.previewHtml = this.sanitizer.bypassSecurityTrustHtml(result.html);
          }
        },
      });
  }

  private patchForm(template: PublicationTemplateItem): void {
    this.form.patchValue({
      name: template.name,
      platformId: template.platformId ?? this.platformOptions[0]?.value ?? 0,
      htmlBody: template.htmlBody,
      isDefault: template.isDefault,
      isActive: template.isActive,
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saving = true;

    const request$ = this.editingId
      ? this.api.update(this.editingId, {
          platformId: value.platformId,
          name: value.name.trim(),
          htmlBody: value.htmlBody,
          isDefault: value.isDefault,
          isActive: value.isActive,
        })
      : this.api.create({
          platformId: value.platformId,
          name: value.name.trim(),
          htmlBody: value.htmlBody,
          isDefault: value.isDefault,
        });

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving = false;
        this.feedback.showApiError(err, { fallbackMessage: PUBTEMPLATES_ERRORS_SAVE });
      },
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
