import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { catchError, finalize, forkJoin, of, switchMap } from 'rxjs';
import { AppPermissions } from '../../../core/auth/app-permissions';
import { FeedbackDialogService } from '../../../core/feedback/feedback-dialog.service';
import {
  AI_INTERVIEW_PROFILES_CARD_FEMALE,
  AI_INTERVIEW_PROFILES_CARD_MALE,
  AI_INTERVIEW_PROFILES_CHANGE_IMAGE,
  AI_INTERVIEW_PROFILES_CHOOSE_IMAGE,
  AI_INTERVIEW_PROFILES_CREATE_BOTH,
  AI_INTERVIEW_PROFILES_CREATE_BUTTON,
  AI_INTERVIEW_PROFILES_CREATING_BOTH,
  AI_INTERVIEW_PROFILES_ERRORS_ACCESS,
  AI_INTERVIEW_PROFILES_ERRORS_CREATE_BOTH,
  AI_INTERVIEW_PROFILES_ERRORS_LIST,
  AI_INTERVIEW_PROFILES_ERRORS_SAVE,
  AI_INTERVIEW_PROFILES_FIELD_ACTIVE,
  AI_INTERVIEW_PROFILES_FIELD_INTERVIEWER_NAME,
  AI_INTERVIEW_PROFILES_FIELD_LANGUAGE,
  AI_INTERVIEW_PROFILES_FIELD_PRINCIPAL,
  AI_INTERVIEW_PROFILES_FIELD_VOICE,
  AI_INTERVIEW_PROFILES_LANGUAGE_EN,
  AI_INTERVIEW_PROFILES_LANGUAGE_ES,
  AI_INTERVIEW_PROFILES_MISSING_PROFILE,
  AI_INTERVIEW_PROFILES_PAGE_TITLE,
  AI_INTERVIEW_PROFILES_PRINCIPAL_HINT,
  AI_INTERVIEW_PROFILES_SUBMIT_CREATE,
  AI_INTERVIEW_PROFILES_SUBMIT_CREATING,
  AI_INTERVIEW_PROFILES_SUBMIT_UPDATE,
  AI_INTERVIEW_PROFILES_SUBMIT_UPDATING,
  AI_INTERVIEW_PROFILES_SUCCESS_CREATE_BOTH,
  AI_INTERVIEW_PROFILES_SUCCESS_SAVED,
} from '../../../core/i18n/ai-interview-profiles-i18n-labels';
import { AiInterviewVoiceApiService, AiInterviewVoiceItem } from '../../../core/services/ai-interview-voice-api.service';
import { CompanyAiInterviewProfileApiService } from '../../../core/services/company-ai-interview-profile-api.service';
import {
  EXAM_MODALITY_CODE_AI_INTERVIEW,
  ExamModalityApiService,
} from '../../../core/services/exam-modality-api.service';
import { PROMPTS_CANCEL } from '../../../core/i18n/prompts-i18n-labels';
import { PermissionService } from '../../../core/services/permission.service';
import { TenantContextService } from '../../../core/services/tenant-context.service';
import {
  AiInterviewProfileGender,
  CompanyAiInterviewProfileItem,
} from '../../../shared/models/company-ai-interview-profile.model';

const GENDERS: readonly AiInterviewProfileGender[] = ['MALE', 'FEMALE'] as const;

const LANGUAGE_OPTIONS = [
  { code: 'ES', label: AI_INTERVIEW_PROFILES_LANGUAGE_ES },
  { code: 'EN', label: AI_INTERVIEW_PROFILES_LANGUAGE_EN },
] as const;

interface GenderCardConfig {
  gender: AiInterviewProfileGender;
  title: string;
}

@Component({
  selector: 'sh-ai-interview-profiles-admin',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './ai-interview-profiles-admin.component.html',
  styleUrl: './ai-interview-profiles-admin.component.scss',
})
export class AiInterviewProfilesAdminComponent implements OnInit {
  private readonly profileApi = inject(CompanyAiInterviewProfileApiService);
  private readonly voiceApi = inject(AiInterviewVoiceApiService);
  private readonly examModalityApi = inject(ExamModalityApiService);
  private readonly permissions = inject(PermissionService);
  private readonly tenantContext = inject(TenantContextService);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly pageTitle = AI_INTERVIEW_PROFILES_PAGE_TITLE;
  readonly fieldInterviewerName = AI_INTERVIEW_PROFILES_FIELD_INTERVIEWER_NAME;
  readonly fieldLanguage = AI_INTERVIEW_PROFILES_FIELD_LANGUAGE;
  readonly fieldVoice = AI_INTERVIEW_PROFILES_FIELD_VOICE;
  readonly fieldPrincipal = AI_INTERVIEW_PROFILES_FIELD_PRINCIPAL;
  readonly fieldActive = AI_INTERVIEW_PROFILES_FIELD_ACTIVE;
  readonly chooseImageLabel = AI_INTERVIEW_PROFILES_CHOOSE_IMAGE;
  readonly changeImageLabel = AI_INTERVIEW_PROFILES_CHANGE_IMAGE;
  readonly createButton = AI_INTERVIEW_PROFILES_CREATE_BUTTON;
  readonly createBothLabel = AI_INTERVIEW_PROFILES_CREATE_BOTH;
  readonly creatingBothLabel = AI_INTERVIEW_PROFILES_CREATING_BOTH;
  readonly submitCreateLabel = AI_INTERVIEW_PROFILES_SUBMIT_CREATE;
  readonly submitUpdateLabel = AI_INTERVIEW_PROFILES_SUBMIT_UPDATE;
  readonly submitCreatingLabel = AI_INTERVIEW_PROFILES_SUBMIT_CREATING;
  readonly submitUpdatingLabel = AI_INTERVIEW_PROFILES_SUBMIT_UPDATING;
  readonly missingProfile = AI_INTERVIEW_PROFILES_MISSING_PROFILE;
  readonly principalHint = AI_INTERVIEW_PROFILES_PRINCIPAL_HINT;
  readonly errorsAccess = AI_INTERVIEW_PROFILES_ERRORS_ACCESS;
  readonly cancelLabel = PROMPTS_CANCEL;
  readonly languageOptions = LANGUAGE_OPTIONS;

  readonly genderCards: GenderCardConfig[] = [
    { gender: 'MALE', title: AI_INTERVIEW_PROFILES_CARD_MALE },
    { gender: 'FEMALE', title: AI_INTERVIEW_PROFILES_CARD_FEMALE },
  ];

  readonly canEdit = this.permissions.hasAuthority(AppPermissions.SETTINGS_AI_INTERVIEW_PROFILES_EDIT);

  loading = true;
  accessDenied = false;
  savingGender: AiInterviewProfileGender | null = null;
  creatingGender: AiInterviewProfileGender | null = null;
  creatingBoth = false;

  private profilesByGender = new Map<AiInterviewProfileGender, CompanyAiInterviewProfileItem>();
  private allVoices: AiInterviewVoiceItem[] = [];
  private pendingImageByGender = new Map<AiInterviewProfileGender, File>();
  private previewUrlByGender = new Map<AiInterviewProfileGender, string>();
  /** Shared S3 plantilla preview (signed/public) per gender — only when no saved profile yet. */
  private defaultPreviewByGender = new Map<AiInterviewProfileGender, string>();
  /** Hide img until browser finishes loading the current preview src (avoids plantilla flash). */
  private previewImageReadyByGender = new Map<AiInterviewProfileGender, boolean>();
  private previewRefreshingByGender = new Set<AiInterviewProfileGender>();

  readonly forms = {
    MALE: this.buildProfileForm(),
    FEMALE: this.buildProfileForm(),
  };

  ngOnInit(): void {
    this.bindLanguageVoiceSync('MALE');
    this.bindLanguageVoiceSync('FEMALE');
    this.loadPage();
  }

  profileFor(gender: AiInterviewProfileGender): CompanyAiInterviewProfileItem | undefined {
    return this.profilesByGender.get(gender);
  }

  /** True when MALE and FEMALE profiles are already saved. */
  get bothProfilesExist(): boolean {
    return !!this.profileFor('MALE') && !!this.profileFor('FEMALE');
  }

  isCreating(gender: AiInterviewProfileGender): boolean {
    return this.creatingGender === gender;
  }

  /** True when the card form is creating a new profile (not editing). */
  isCreateMode(gender: AiInterviewProfileGender): boolean {
    return this.isCreating(gender) || !this.profileFor(gender);
  }

  submitLabel(gender: AiInterviewProfileGender): string {
    const saving = this.savingGender === gender;
    if (this.isCreateMode(gender)) {
      return saving ? this.submitCreatingLabel : this.submitCreateLabel;
    }
    return saving ? this.submitUpdatingLabel : this.submitUpdateLabel;
  }

  /**
   * Create: enabled when the form is valid.
   * Update: enabled only when something changed (form dirty or pending image).
   */
  canSubmit(gender: AiInterviewProfileGender): boolean {
    if (this.savingGender === gender) {
      return false;
    }
    const form = this.forms[gender];
    if (form.invalid) {
      return false;
    }
    if (this.isCreateMode(gender)) {
      return true;
    }
    return form.dirty || this.pendingImageByGender.has(gender);
  }

  createBoth(): void {
    if (!this.canEdit || this.creatingBoth || this.bothProfilesExist || this.loading) {
      return;
    }
    this.creatingBoth = true;
    this.creatingGender = null;
    this.profileApi
      .createBoth()
      .pipe(
        finalize(() => {
          this.creatingBoth = false;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (items) => {
          this.creatingGender = null;
          this.applyProfiles(items ?? []);
          this.feedback.showSuccess(AI_INTERVIEW_PROFILES_SUCCESS_CREATE_BOTH);
        },
        error: (err) => {
          this.feedback.showApiError(err, {
            fallbackMessage: AI_INTERVIEW_PROFILES_ERRORS_CREATE_BOTH,
          });
        },
      });
  }

  voicesFor(gender: AiInterviewProfileGender): AiInterviewVoiceItem[] {
    const languageCode = this.forms[gender].controls.languageCode.value?.trim();
    if (!languageCode) {
      return [];
    }
    return this.allVoices.filter((voice) => {
      const voiceLang = voice.languageCode?.trim().toUpperCase();
      if (voiceLang && voiceLang !== languageCode.toUpperCase()) {
        return false;
      }
      const voiceGender = voice.gender?.trim().toUpperCase();
      if (voiceGender && voiceGender !== gender) {
        return false;
      }
      return true;
    });
  }

  previewUrl(gender: AiInterviewProfileGender): string | null {
    const localOrProfile =
      this.previewUrlByGender.get(gender) ??
      this.profilesByGender.get(gender)?.imagePreviewUrl?.trim() ??
      null;
    if (localOrProfile) {
      return localOrProfile;
    }
    // Plantilla only when there is no saved profile yet (create empty card).
    if (!this.profilesByGender.get(gender)) {
      return this.defaultPreviewByGender.get(gender) ?? null;
    }
    return null;
  }

  isPreviewImageReady(gender: AiInterviewProfileGender): boolean {
    return this.previewImageReadyByGender.get(gender) === true;
  }

  isPreviewRefreshing(gender: AiInterviewProfileGender): boolean {
    return this.previewRefreshingByGender.has(gender);
  }

  onPreviewImageLoad(gender: AiInterviewProfileGender): void {
    this.previewImageReadyByGender.set(gender, true);
    this.previewRefreshingByGender.delete(gender);
  }

  /** Hide broken S3/signed URLs (e.g. legacy plantilla key) so the empty state shows. */
  onPreviewImageError(gender: AiInterviewProfileGender): void {
    const blob = this.previewUrlByGender.get(gender);
    if (blob?.startsWith('blob:')) {
      URL.revokeObjectURL(blob);
    }
    this.previewUrlByGender.delete(gender);
    this.previewImageReadyByGender.delete(gender);
    this.previewRefreshingByGender.delete(gender);
    this.defaultPreviewByGender.delete(gender);
    const profile = this.profilesByGender.get(gender);
    if (profile?.imagePreviewUrl) {
      this.profilesByGender.set(gender, { ...profile, imagePreviewUrl: null });
    }
  }

  startCreate(gender: AiInterviewProfileGender): void {
    if (!this.canEdit) {
      return;
    }
    this.creatingGender = gender;
    this.forms[gender].reset({
      interviewerName: '',
      languageCode: 'ES',
      voiceCode: '',
      principalProfile: false,
      isActive: true,
    });
    this.forms[gender].enable();
    this.ensureVoiceStillValid(gender);
    this.clearPendingImage(gender);
  }

  cancelCreate(gender: AiInterviewProfileGender): void {
    if (this.creatingGender === gender) {
      this.creatingGender = null;
    }
    const profile = this.profilesByGender.get(gender);
    if (profile) {
      this.patchFormFromProfile(gender, profile);
    }
    this.clearPendingImage(gender);
  }

  onImageSelected(gender: AiInterviewProfileGender, event: Event): void {
    if (!this.canEdit) {
      return;
    }
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    const previous = this.previewUrlByGender.get(gender);
    if (previous?.startsWith('blob:')) {
      URL.revokeObjectURL(previous);
    }
    this.pendingImageByGender.set(gender, file);
    this.previewImageReadyByGender.set(gender, false);
    this.previewUrlByGender.set(gender, URL.createObjectURL(file));
    this.forms[gender].markAsDirty();
  }

  save(gender: AiInterviewProfileGender): void {
    if (!this.canEdit) {
      return;
    }
    const form = this.forms[gender];
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }

    const raw = form.getRawValue();
    const pendingFile = this.pendingImageByGender.get(gender);
    const existing = this.profilesByGender.get(gender);
    const isCreate = !existing;

    this.savingGender = gender;

    const save$ = isCreate
      ? this.profileApi.create({
          gender,
          interviewerName: raw.interviewerName.trim(),
          languageCode: raw.languageCode,
          voiceCode: raw.voiceCode,
          principalProfile: raw.principalProfile,
        })
      : this.profileApi.update(existing!.id, {
          interviewerName: raw.interviewerName.trim(),
          languageCode: raw.languageCode,
          voiceCode: raw.voiceCode,
          principalProfile: raw.principalProfile,
          isActive: raw.isActive,
        });

    save$
      .pipe(
        switchMap((saved) => {
          if (pendingFile) {
            return this.profileApi.uploadImage(saved.id, pendingFile);
          }
          return of(saved);
        }),
        finalize(() => {
          this.savingGender = null;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (saved) => {
          this.creatingGender = null;
          this.pendingImageByGender.delete(gender);
          this.feedback.showSuccess(AI_INTERVIEW_PROFILES_SUCCESS_SAVED);
          // Keep local blob until the new signed URL is fully loaded (no plantilla flash).
          this.finishSavePreview(gender, saved);
        },
        error: (err) => {
          this.previewRefreshingByGender.delete(gender);
          this.feedback.showApiError(err, { fallbackMessage: AI_INTERVIEW_PROFILES_ERRORS_SAVE });
        },
      });
  }

  /**
   * Applies the saved profile and only drops the blob preview after the remote image
   * has loaded (or immediately when there is no remote preview URL).
   */
  private finishSavePreview(
    gender: AiInterviewProfileGender,
    saved: CompanyAiInterviewProfileItem,
  ): void {
    const remoteUrl = saved.imagePreviewUrl?.trim() || null;
    const hadLocalBlob = !!this.previewUrlByGender.get(gender)?.startsWith('blob:');

    this.profilesByGender.set(gender, saved);
    this.patchFormFromProfile(gender, saved);
    this.syncVoiceSelections();

    if (!remoteUrl) {
      this.clearLocalPreview(gender);
      this.loadProfiles();
      return;
    }

    if (hadLocalBlob) {
      this.previewRefreshingByGender.add(gender);
      this.preloadImage(remoteUrl)
        .then(() => {
          this.clearLocalPreview(gender);
          this.profilesByGender.set(gender, {
            ...saved,
            imagePreviewUrl: remoteUrl,
          });
          this.previewImageReadyByGender.set(gender, false);
          this.loadProfiles();
        })
        .catch(() => {
          this.clearLocalPreview(gender);
          this.loadProfiles();
        });
      return;
    }

    this.previewImageReadyByGender.set(gender, false);
    this.loadProfiles();
  }

  private preloadImage(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('preview preload failed'));
      img.src = url;
    });
  }

  private clearLocalPreview(gender: AiInterviewProfileGender): void {
    const blobPreview = this.previewUrlByGender.get(gender);
    if (blobPreview?.startsWith('blob:')) {
      URL.revokeObjectURL(blobPreview);
    }
    this.previewUrlByGender.delete(gender);
    this.previewRefreshingByGender.delete(gender);
  }

  private loadPage(): void {
    this.loading = true;
    this.accessDenied = false;

    const companyId = this.tenantContext.getCompanyId();
    const modality$ = this.permissions.isGlobalAdmin()
      ? of(true)
      : this.examModalityApi.getByCompany(companyId).pipe(
          switchMap((response) => {
            const enabled = response.items.some(
              (item) => item.code === EXAM_MODALITY_CODE_AI_INTERVIEW && item.isEnabled === true,
            );
            return of(enabled);
          }),
        );

    modality$
      .pipe(
        switchMap((allowed) => {
          if (!allowed) {
            this.accessDenied = true;
            this.loading = false;
            return of(null);
          }
          return forkJoin({
            profiles: this.profileApi.list(0, 10),
            voices: this.voiceApi.list(0, 500),
            defaults: this.profileApi.listDefaultImagePreviews().pipe(catchError(() => of([]))),
          });
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (result) => {
          if (!result) {
            return;
          }
          this.allVoices = result.voices;
          this.applyDefaultPreviews(result.defaults);
          this.applyProfiles(result.profiles.items);
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.feedback.showApiError(err, { fallbackMessage: AI_INTERVIEW_PROFILES_ERRORS_LIST });
        },
      });
  }

  private loadProfiles(): void {
    this.profileApi
      .list(0, 10)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ items }) => this.applyProfiles(items),
        error: (err) =>
          this.feedback.showApiError(err, { fallbackMessage: AI_INTERVIEW_PROFILES_ERRORS_LIST }),
      });
  }

  private applyDefaultPreviews(
    items: { gender: AiInterviewProfileGender; imagePreviewUrl: string | null }[],
  ): void {
    this.defaultPreviewByGender.clear();
    for (const item of items ?? []) {
      const url = item.imagePreviewUrl?.trim();
      if (url) {
        this.defaultPreviewByGender.set(item.gender, url);
      }
    }
  }

  private applyProfiles(items: CompanyAiInterviewProfileItem[]): void {
    const previousPreview = new Map<AiInterviewProfileGender, string | null>();
    for (const gender of GENDERS) {
      previousPreview.set(gender, this.previewUrl(gender));
    }

    this.profilesByGender.clear();
    for (const gender of GENDERS) {
      const profile = items.find((item) => item.gender === gender);
      if (profile) {
        this.profilesByGender.set(gender, profile);
        this.patchFormFromProfile(gender, profile);
        const nextUrl =
          this.previewUrlByGender.get(gender) ?? profile.imagePreviewUrl?.trim() ?? null;
        // Only reset readiness when the visible URL actually changes (avoids dual-card flash).
        if (!this.previewUrlByGender.get(gender) && nextUrl !== previousPreview.get(gender)) {
          this.previewImageReadyByGender.set(gender, false);
        }
        if (this.creatingGender === gender) {
          this.creatingGender = null;
        }
      } else if (this.creatingGender !== gender) {
        this.forms[gender].reset();
        this.previewImageReadyByGender.delete(gender);
      }
    }
    this.syncVoiceSelections();
    // Voice auto-correct must not leave Update enabled without user edits.
    for (const gender of GENDERS) {
      if (this.profilesByGender.has(gender) && !this.pendingImageByGender.has(gender)) {
        this.forms[gender].markAsPristine();
        this.forms[gender].markAsUntouched();
      }
    }
  }

  private patchFormFromProfile(gender: AiInterviewProfileGender, profile: CompanyAiInterviewProfileItem): void {
    this.forms[gender].patchValue(
      {
        interviewerName: profile.interviewerName ?? '',
        languageCode: profile.languageCode ?? 'ES',
        voiceCode: profile.voiceCode ?? '',
        principalProfile: profile.principalProfile === true,
        isActive: profile.isActive !== false,
      },
      { emitEvent: false },
    );
    if (!this.canEdit) {
      this.forms[gender].disable({ emitEvent: false });
    }
    this.forms[gender].markAsPristine();
    this.forms[gender].markAsUntouched();
  }

  private buildProfileForm() {
    return this.fb.nonNullable.group({
      interviewerName: ['', [Validators.required, Validators.maxLength(200)]],
      languageCode: ['ES', Validators.required],
      voiceCode: ['', Validators.required],
      principalProfile: [false],
      isActive: [true],
    });
  }

  private bindLanguageVoiceSync(gender: AiInterviewProfileGender): void {
    this.forms[gender].controls.languageCode.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.ensureVoiceStillValid(gender));
  }

  private syncVoiceSelections(): void {
    for (const gender of GENDERS) {
      this.ensureVoiceStillValid(gender);
    }
  }

  private ensureVoiceStillValid(gender: AiInterviewProfileGender): void {
    const control = this.forms[gender].controls.voiceCode;
    const options = this.voicesFor(gender);
    if (!options.length) {
      if (control.value) {
        control.setValue('', { emitEvent: false });
      }
      return;
    }
    const current = control.value;
    if (!options.some((voice) => voice.code === current)) {
      control.setValue(options[0].code, { emitEvent: false });
    }
  }

  private clearPendingImage(gender: AiInterviewProfileGender): void {
    this.pendingImageByGender.delete(gender);
    const preview = this.previewUrlByGender.get(gender);
    if (preview?.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }
    this.previewUrlByGender.delete(gender);
  }
}