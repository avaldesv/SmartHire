import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FeedbackDialogService } from '../../../core/feedback/feedback-dialog.service';
import { FEEDBACK_GENERIC_WARNING_TITLE } from '../../../core/i18n/feedback-labels';
import {
  SOCIAL_PROFILES_CANCEL,
  SOCIAL_PROFILES_DIALOG_EDIT,
  SOCIAL_PROFILES_DIALOG_NEW,
  SOCIAL_PROFILES_ERRORS_LOAD,
  SOCIAL_PROFILES_ERRORS_NO_PLATFORMS,
  SOCIAL_PROFILES_ERRORS_SAVE,
  SOCIAL_PROFILES_FIELD_ACTIVE,
  SOCIAL_PROFILES_FIELD_NAME,
  SOCIAL_PROFILES_FIELD_PLATFORM,
  SOCIAL_PROFILES_FIELD_TOKEN,
  SOCIAL_PROFILES_FIELD_TOKEN_HINT,
  SOCIAL_PROFILES_SAVE,
  SOCIAL_PROFILES_SAVING,
} from '../../../core/i18n/social-profiles-labels';
import { SocialPlatformApiService } from '../../../core/services/social-platform-api.service';
import { SocialProfileApiService } from '../../../core/services/social-profile-api.service';
import { TenantContextService } from '../../../core/services/tenant-context.service';
import { CompanySocialPlatformItem } from '../../../shared/models/social-platform.model';
import {
  ShModalActionsDirective,
  ShModalFormComponent,
} from '../../../shared/components/modal-form/sh-modal-form.component';
import { ShFilterableSelectComponent } from '../../../shared/components/filterable-select/sh-filterable-select.component';

export interface SocialProfileFormDialogData {
  profileId?: number;
}

@Component({
  selector: 'sh-social-profile-form-dialog',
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
  templateUrl: './social-profile-form-dialog.component.html',
  styleUrl: './social-profile-form-dialog.component.scss',
})
export class SocialProfileFormDialogComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<SocialProfileFormDialogComponent, boolean>);
  readonly data = inject<SocialProfileFormDialogData>(MAT_DIALOG_DATA);
  private readonly api = inject(SocialProfileApiService);
  private readonly platformApi = inject(SocialPlatformApiService);
  private readonly tenantContext = inject(TenantContextService);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly fb = inject(FormBuilder);

  platformOptions: { value: number; label: string }[] = [];
  loading = true;
  saving = false;
  editingId: number | null = this.data.profileId ?? null;

  readonly dialogNew = SOCIAL_PROFILES_DIALOG_NEW;
  readonly dialogEdit = SOCIAL_PROFILES_DIALOG_EDIT;
  readonly fieldName = SOCIAL_PROFILES_FIELD_NAME;
  readonly fieldPlatform = SOCIAL_PROFILES_FIELD_PLATFORM;
  readonly fieldToken = SOCIAL_PROFILES_FIELD_TOKEN;
  readonly fieldTokenHint = SOCIAL_PROFILES_FIELD_TOKEN_HINT;
  readonly fieldActive = SOCIAL_PROFILES_FIELD_ACTIVE;
  readonly cancelLabel = SOCIAL_PROFILES_CANCEL;
  readonly savingLabel = SOCIAL_PROFILES_SAVING;
  readonly saveLabel = SOCIAL_PROFILES_SAVE;

  readonly form = this.fb.nonNullable.group({
    platformId: [0, Validators.required],
    name: ['', Validators.required],
    accessToken: [''],
    isActive: [true],
  });

  get title(): string {
    return this.editingId ? this.dialogEdit : this.dialogNew;
  }

  ngOnInit(): void {
    const companyId = this.tenantContext.getCompanyId();
    this.platformApi.getCompanyPlatforms(companyId).subscribe({
      next: (res) => {
        const enabled = (res.platforms ?? []).filter((item) => item.enabled);
        this.platformOptions = enabled.map((item) => ({ value: item.platformId, label: item.name }));
        if (!this.editingId) {
          if (!this.platformOptions.length) {
            this.loading = false;
            this.feedback.showWarning(FEEDBACK_GENERIC_WARNING_TITLE, SOCIAL_PROFILES_ERRORS_NO_PLATFORMS);
            this.dialogRef.close(false);
            return;
          }
          this.form.controls.platformId.setValue(this.platformOptions[0].value);
          this.form.controls.accessToken.addValidators(Validators.required);
          this.form.controls.accessToken.updateValueAndValidity();
          this.loading = false;
          return;
        }
        this.form.controls.platformId.disable();
        this.api.getById(this.editingId).subscribe({
          next: (profile) => {
            this.ensurePlatformOption(profile.platformId, profile.platformName);
            this.form.patchValue({
              platformId: profile.platformId,
              name: profile.name,
              isActive: profile.isActive,
            });
            this.loading = false;
          },
          error: (err) => {
            this.loading = false;
            this.feedback.showApiError(err, { fallbackMessage: SOCIAL_PROFILES_ERRORS_LOAD });
            this.dialogRef.close(false);
          },
        });
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showApiError(err, { fallbackMessage: SOCIAL_PROFILES_ERRORS_LOAD });
        this.dialogRef.close(false);
      },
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
          name: value.name.trim(),
          accessToken: value.accessToken.trim() || undefined,
          isActive: value.isActive,
        })
      : this.api.create({
          platformId: value.platformId,
          name: value.name.trim(),
          accessToken: value.accessToken.trim(),
        });
    request$.subscribe({
      next: () => {
        this.saving = false;
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.saving = false;
        this.feedback.showApiError(err, { fallbackMessage: SOCIAL_PROFILES_ERRORS_SAVE });
      },
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  private ensurePlatformOption(platformId: number, platformName: string | null): void {
    if (this.platformOptions.some((opt) => opt.value === platformId)) {
      return;
    }
    this.platformOptions = [
      { value: platformId, label: platformName || String(platformId) },
      ...this.platformOptions,
    ];
  }
}
