import {
  Component,
  DestroyRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, distinctUntilChanged, filter, Subject, take, takeUntil } from 'rxjs';
import { WizardFieldCatalogService } from '../../../../core/services/wizard-field-catalog.service';
import { CompanyAiInterviewProfileApiService } from '../../../../core/services/company-ai-interview-profile-api.service';
import { EXAM_MODALITY_CODE_AI_INTERVIEW } from '../../../../core/services/exam-modality-api.service';
import {
  AiInterviewProfileGender,
  CompanyAiInterviewProfileItem,
} from '../../../../shared/models/company-ai-interview-profile.model';
import {
  AiInterviewPrefillSnapshot,
  emptyAiInterviewPrefillSnapshot,
  findAiInterviewProfileByGender,
  findPrincipalAiInterviewProfile,
  inferGenderFromMatchingProfileDefaults,
  isAiInterviewPrefillFieldCustom,
  isAiInterviewPrefillFieldEmpty,
  normalizeAiInterviewVoiceGender,
  seedLastAppliedFromMatchingProfile,
  shouldApplyAiInterviewPrefillOnGenderChange,
  snapshotFromCompanyProfile,
  voiceOptionMatchesCode,
} from '../ai-interview-profile-prefill.util';
import {
  ResolvedRequisitionFormConfig,
  ResolvedRequisitionFormField,
  ResolvedRequisitionFormStep,
  WizardFieldOption,
} from '../../../../shared/models/requisition-wizard.model';
import {
  buildModalityCodeByIdFromOptions,
  FieldRulesContext,
  isFieldReadOnly,
  isFieldRequired,
  isFieldVisible,
  fieldValueFrom,
  fieldFillFromCatalog,
  updateExamModalityCodeByIdFromOptions,
} from '../dynamic-wizard-rules.util';
import { DynamicRequisitionWizardService } from '../../../../core/services/dynamic-requisition-wizard.service';
import {
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_CHOOSE,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_MODIFY,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_UPLOADING,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_UPLOAD_ERROR,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_EMPTY_FILE,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_CLEAR,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_TOO_LARGE,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_TYPE_NOT_ALLOWED,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_FALLBACK_NAME,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_TOOLTIP_UPLOAD,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_TOOLTIP_UPDATE,
  REQUISITION_WIZARD_AI_VOICE_SELECT_LANGUAGE_FIRST,
  REQUISITION_WIZARD_FIELD_REQUIRED,
} from '../../../../core/i18n/requisition-wizard-labels';
import { WizardAiInterviewProfileImageValue } from '../../../../shared/models/requisition-wizard.model';
import { RequisitionFormFieldRules } from '../../../../shared/models/requisition-form.model';
import { resolveWizardFieldLabel } from '../requisition-wizard-labels';
import {
  REQUISITION_SCOPE_LOADING,
  REQUISITION_WIZARD_ADD_LANGUAGE,
  REQUISITION_WIZARD_LANGUAGE,
  REQUISITION_WIZARD_LANGUAGE_LEVEL,
  REQUISITION_WIZARD_LOADING_DOCUMENTS,
  REQUISITION_WIZARD_NO_DOCUMENTS,
  REQUISITION_WIZARD_NO_EXAMS,
  resolveRequisitionFieldLabel,
} from '../../../../core/i18n/requisition-wizard-labels';
import { DocumentRequirementsEditorComponent } from '../document-requirements-editor/document-requirements-editor.component';
import { flattenDynamicFormValues } from '../dynamic-wizard-payload.util';
import { PublishedPortalsEditorComponent } from '../published-portals-editor/published-portals-editor.component';
import { DynamicWizardFieldComponent } from '../dynamic-wizard-field/dynamic-wizard-field.component';
import { JobDescriptionAiFieldComponent } from '../job-description-ai-field/job-description-ai-field.component';
import { JobRequirementsAiColumnComponent } from '../job-description-ai-field/job-requirements-ai-column.component';
import {
  catalogLabelMapFromOptions,
  type JobDescriptionPromptCatalogLabels,
  type JobDescriptionPromptSnapshot,
} from '../job-description-ai-field/build-job-description-prompt';
import { WizardClientSearchFieldComponent } from '../wizard-client-search-field/wizard-client-search-field.component';
import { EvaluatestRequirementsStepComponent } from '../evaluatest-requirements-step/evaluatest-requirements-step.component';
import { CLIENT_ID_FIELD_KEY } from '../../../../shared/constants/requisition-client-catalog-fill';
import { PositionEvaluatestPayload } from '../../../../shared/models/position.model';

import { ShFilterableSelectComponent } from '../../../../shared/components/filterable-select/sh-filterable-select.component';

const AI_PROFILE_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
const AI_PROFILE_IMAGE_ALLOWED_EXTENSIONS = new Set(['png', 'jpeg', 'jpg', 'webp']);
const AI_PROFILE_IMAGE_ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

@Component({
  selector: 'sh-dynamic-wizard-step',
  standalone: true,
  imports: [
    ShFilterableSelectComponent,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    DynamicWizardFieldComponent,
    DocumentRequirementsEditorComponent,
    PublishedPortalsEditorComponent,
    JobDescriptionAiFieldComponent,
    JobRequirementsAiColumnComponent,
    WizardClientSearchFieldComponent,
    EvaluatestRequirementsStepComponent,
  ],
  templateUrl: './dynamic-wizard-step.component.html',
  styleUrl: './dynamic-wizard-step.component.scss',
})
export class DynamicWizardStepComponent implements OnInit, OnChanges, OnDestroy {
  private readonly catalogService = inject(WizardFieldCatalogService);
  private readonly companyAiProfileApi = inject(CompanyAiInterviewProfileApiService);
  private readonly dynamicWizardService = inject(DynamicRequisitionWizardService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly languageLabel = REQUISITION_WIZARD_LANGUAGE;
  readonly languageLevelLabel = REQUISITION_WIZARD_LANGUAGE_LEVEL;
  readonly addLanguageLabel = REQUISITION_WIZARD_ADD_LANGUAGE;
  readonly examFieldLabel = resolveWizardFieldLabel('exam', 'requisition.field.exam');
  readonly loadingDocumentsLabel = REQUISITION_WIZARD_LOADING_DOCUMENTS;
  readonly noDocumentsLabel = REQUISITION_WIZARD_NO_DOCUMENTS;
  readonly noExamsLabel = REQUISITION_WIZARD_NO_EXAMS;
  readonly loadingOptionsLabel = REQUISITION_SCOPE_LOADING;
  readonly aiProfileImageChooseLabel = REQUISITION_WIZARD_AI_PROFILE_IMAGE_CHOOSE;
  readonly aiProfileImageModifyLabel = REQUISITION_WIZARD_AI_PROFILE_IMAGE_MODIFY;
  readonly aiProfileImageUploadingLabel = REQUISITION_WIZARD_AI_PROFILE_IMAGE_UPLOADING;
  readonly aiProfileImageUploadErrorLabel = REQUISITION_WIZARD_AI_PROFILE_IMAGE_UPLOAD_ERROR;
  readonly aiProfileImageEmptyFileLabel = REQUISITION_WIZARD_AI_PROFILE_IMAGE_EMPTY_FILE;
  readonly aiProfileImageClearLabel = REQUISITION_WIZARD_AI_PROFILE_IMAGE_CLEAR;
  readonly aiProfileImageFallbackLabel = REQUISITION_WIZARD_AI_PROFILE_IMAGE_FALLBACK_NAME;
  readonly aiProfileImageTooltipUpload = REQUISITION_WIZARD_AI_PROFILE_IMAGE_TOOLTIP_UPLOAD;
  readonly aiProfileImageTooltipUpdate = REQUISITION_WIZARD_AI_PROFILE_IMAGE_TOOLTIP_UPDATE;
  readonly aiVoiceSelectLanguageFirstLabel = REQUISITION_WIZARD_AI_VOICE_SELECT_LANGUAGE_FIRST;
  readonly fieldRequiredLabel = REQUISITION_WIZARD_FIELD_REQUIRED;

  @Input({ required: true }) step!: ResolvedRequisitionFormStep;
  @Input({ required: true }) stepForm!: FormGroup;
  @Input({ required: true }) rootForm!: FormGroup;
  @Input({ required: true }) config!: ResolvedRequisitionFormConfig;
  @Input() countryId: number | null = null;
  @Input() isEditMode = false;

  get isEvaluatestJobStep(): boolean {
    return this.step?.stepKey === 'evaluatestJob';
  }

  get evaluatestInitial(): PositionEvaluatestPayload | null {
    const value = this.stepForm?.get('evaluatest')?.value;
    if (value && typeof value === 'object') {
      return value as PositionEvaluatestPayload;
    }
    const flat = flattenDynamicFormValues(this.rootForm);
    const fromRoot = flat['evaluatest'];
    return fromRoot && typeof fromRoot === 'object' ? (fromRoot as PositionEvaluatestPayload) : null;
  }

  visibleFields: ResolvedRequisitionFormField[] = [];
  optionsByField: Partial<Record<string, WizardFieldOption[]>> = {};
  loadingByField: Partial<Record<string, boolean>> = {};
  promptCatalogLabels: JobDescriptionPromptCatalogLabels = {};

  readonly jobDescriptionSnapshotFn = (): JobDescriptionPromptSnapshot =>
    flattenDynamicFormValues(this.rootForm);

  states: WizardFieldOption[] = [];
  municipalities: WizardFieldOption[] = [];
  neighborhoods: WizardFieldOption[] = [];
  documentTypeOptions: WizardFieldOption[] = [];

  private flatValues: Record<string, unknown> = {};
  private geographySetup = false;
  private readonly catalogFillStop$ = new Subject<void>();
  private readonly aiInterviewVoiceStop$ = new Subject<void>();
  private readonly aiProfilePrefillStop$ = new Subject<void>();
  private companyAiInterviewProfiles: CompanyAiInterviewProfileItem[] = [];
  private companyAiProfilesLoading = false;
  private lastAppliedAiDefaults: AiInterviewPrefillSnapshot = emptyAiInterviewPrefillSnapshot();
  private applyingAiProfileDefaults = false;
  private principalAiPrefillDone = false;
  private lastSelectedVoiceGender: AiInterviewProfileGender | null = null;
  private pendingProfileVoiceCode: string | null = null;
  private pendingProfileVoiceMode: 'initial' | 'gender' | null = null;
  imageUploadBusyByField: Partial<Record<string, boolean>> = {};
  imageUploadErrorByField: Partial<Record<string, string | null>> = {};
  private pendingAiImageFiles: Partial<Record<string, File>> = {};
  private pendingAiImageBlobUrls: Partial<Record<string, string>> = {};

  ngOnInit(): void {
    this.rootForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.refreshVisibleFields();
    });
    this.refreshVisibleFields();

    const langField = this.step.fields.find((f) => f.uiType === 'language-grid');
    if (langField) {
      this.catalogService.loadOptions('languages', {}).subscribe({
        next: (opts) => {
          this.optionsByField['__languages__'] = opts;
        },
      });
      this.catalogService.loadOptions('language-levels', { countryId: this.countryId }).subscribe({
        next: (opts) => {
          this.optionsByField['__languageLevels__'] = opts;
        },
      });
    }

    this.loadExamOptions();
    this.loadJobDescriptionPromptCatalogs();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['stepForm'] || changes['config'] || changes['step']) {
      this.refreshVisibleFields();
      this.loadFieldOptions();
      this.loadExamOptions();
      this.loadJobDescriptionPromptCatalogs();
      if (!this.geographySetup) {
        this.setupGeographyCascade();
        this.geographySetup = true;
      }
      this.catalogFillStop$.next();
      this.setupCatalogFill();
      this.setupAiInterviewProfilePrefill();
    }
    if (changes['countryId'] && !changes['countryId'].firstChange) {
      this.loadFieldOptions();
      this.loadStates();
      this.loadJobDescriptionPromptCatalogs();
    }
  }

  fieldControl(fieldKey: string): FormControl {
    return this.stepForm.get(fieldKey) as FormControl;
  }

  /** Resolve a text control from this step or another wizard step (e.g. positionName). */
  textControl(fieldKey: string): FormControl<string | null> {
    const fromStep = this.stepForm.get(fieldKey);
    if (fromStep) {
      return fromStep as FormControl<string | null>;
    }
    for (const step of this.config.steps) {
      const group = this.rootForm.get(step.stepKey) as FormGroup | null;
      const control = group?.get(fieldKey);
      if (control) {
        return control as FormControl<string | null>;
      }
    }
    return this.fb.control<string | null>('');
  }

  isReadOnly(field: ResolvedRequisitionFormField): boolean {
    if (field.fieldKey === 'aiInterviewVoice' && !this.hasAiInterviewLanguageSelected()) {
      return true;
    }
    return isFieldReadOnly(field, this.flatValues, this.fieldRulesContext());
  }

  /** Voice options depend on interview language — keep selector locked until language is set. */
  hasAiInterviewLanguageSelected(): boolean {
    const languageId = this.stepForm?.get('aiInterviewLanguageId')?.value;
    return languageId != null && languageId !== '';
  }

  isRequired(field: ResolvedRequisitionFormField): boolean {
    return isFieldRequired(field, this.flatValues, this.fieldRulesContext());
  }

  private fieldRulesContext(): FieldRulesContext {
    return { modalityCodeById: this.buildModalityCodeById() };
  }

  private buildModalityCodeById(): Map<number, string> {
    const opts = this.optionsByField['examModalityId'] ?? [];
    return buildModalityCodeByIdFromOptions(opts);
  }

  aiProfileImageValue(fieldKey: string): WizardAiInterviewProfileImageValue | null {
    const raw = this.fieldControl(fieldKey).value;
    if (
      raw &&
      typeof raw === 'object' &&
      ('storageKey' in (raw as object) ||
        'previewUrl' in (raw as object) ||
        'fileName' in (raw as object) ||
        'pendingLocal' in (raw as object))
    ) {
      return raw as WizardAiInterviewProfileImageValue;
    }
    return null;
  }

  aiProfileImagePreviewUrl(fieldKey: string): string | null {
    return this.aiProfileImageValue(fieldKey)?.previewUrl?.trim() || null;
  }

  /** Drop a broken signed/public preview URL so the empty person placeholder shows. */
  onAiProfileImagePreviewError(fieldKey: string): void {
    const current = this.aiProfileImageValue(fieldKey);
    if (!current?.previewUrl?.trim()) {
      return;
    }
    if (current.previewUrl.startsWith('blob:')) {
      // Local blob failures should not clear the pending file selection.
      return;
    }
    this.fieldControl(fieldKey).setValue({
      ...current,
      previewUrl: null,
    } satisfies WizardAiInterviewProfileImageValue);
  }

  aiProfileImageFileLabel(fieldKey: string): string | null {
    const value = this.aiProfileImageValue(fieldKey);
    if (!value) {
      return null;
    }
    const fileName = value.fileName?.trim();
    if (fileName) {
      return fileName;
    }
    if (value.previewUrl?.trim() || value.storageKey?.trim()) {
      return this.aiProfileImageFallbackLabel;
    }
    return null;
  }

  onAiProfileImageSelected(fieldKey: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    this.imageUploadErrorByField[fieldKey] = null;

    const validationError = this.validateAiProfileImageFile(file);
    if (validationError) {
      this.imageUploadErrorByField[fieldKey] = validationError;
      input.value = '';
      return;
    }

    this.revokePendingAiImageBlob(fieldKey);
    const previous = this.aiProfileImageValue(fieldKey);
    const blobUrl = URL.createObjectURL(file);
    this.pendingAiImageFiles[fieldKey] = file;
    this.pendingAiImageBlobUrls[fieldKey] = blobUrl;

    this.fieldControl(fieldKey).setValue({
      // Keep previous S3 pointers for update payload until post-save upload.
      storageKey: previous?.storageKey ?? null,
      extension: previous?.extension ?? null,
      fileName: file.name,
      previewUrl: blobUrl,
      pendingLocal: true,
    } satisfies WizardAiInterviewProfileImageValue);
    this.fieldControl(fieldKey).markAsDirty();
    this.fieldControl(fieldKey).updateValueAndValidity();
    input.value = '';
  }

  clearAiProfileImage(fieldKey: string): void {
    this.revokePendingAiImageBlob(fieldKey);
    delete this.pendingAiImageFiles[fieldKey];
    this.fieldControl(fieldKey).setValue(null);
    this.imageUploadErrorByField[fieldKey] = null;
  }

  triggerAiProfileImagePicker(fieldKey: string): void {
    const input = document.getElementById(`ai-profile-image-${fieldKey}`) as HTMLInputElement | null;
    input?.click();
  }

  /** Returns and clears the pending local file (if any) for post-save upload. */
  takePendingAiProfileImageFile(): File | null {
    const fieldKey = 'aiInterviewProfileImage';
    const file = this.pendingAiImageFiles[fieldKey] ?? null;
    if (!file) {
      return null;
    }
    delete this.pendingAiImageFiles[fieldKey];
    this.revokePendingAiImageBlob(fieldKey);
    return file;
  }

  hasPendingAiProfileImageFile(): boolean {
    return !!this.pendingAiImageFiles['aiInterviewProfileImage'];
  }

  applyAiProfileImageUploadResponse(
    response: {
      storageKey: string;
      extension: string;
      previewUrl?: string | null;
      fileName?: string | null;
    },
  ): void {
    const fieldKey = 'aiInterviewProfileImage';
    if (!this.stepForm?.get(fieldKey)) {
      return;
    }
    this.revokePendingAiImageBlob(fieldKey);
    delete this.pendingAiImageFiles[fieldKey];
    this.fieldControl(fieldKey).setValue({
      storageKey: response.storageKey,
      extension: response.extension,
      fileName: response.fileName ?? null,
      previewUrl: response.previewUrl ?? null,
      pendingLocal: false,
    } satisfies WizardAiInterviewProfileImageValue);
  }

  ngOnDestroy(): void {
    for (const fieldKey of Object.keys(this.pendingAiImageBlobUrls)) {
      this.revokePendingAiImageBlob(fieldKey);
    }
    this.pendingAiImageFiles = {};
  }

  private validateAiProfileImageFile(file: File): string | null {
    if (file.size > AI_PROFILE_IMAGE_MAX_BYTES) {
      return REQUISITION_WIZARD_AI_PROFILE_IMAGE_TOO_LARGE;
    }
    const extension = this.extensionOf(file.name);
    const typeOk =
      AI_PROFILE_IMAGE_ALLOWED_TYPES.has((file.type || '').toLowerCase()) ||
      (extension != null && AI_PROFILE_IMAGE_ALLOWED_EXTENSIONS.has(extension));
    if (!typeOk) {
      return REQUISITION_WIZARD_AI_PROFILE_IMAGE_TYPE_NOT_ALLOWED;
    }
    return null;
  }

  private extensionOf(fileName: string): string | null {
    const idx = fileName.lastIndexOf('.');
    if (idx < 0 || idx === fileName.length - 1) {
      return null;
    }
    return fileName.substring(idx + 1).toLowerCase();
  }

  private revokePendingAiImageBlob(fieldKey: string): void {
    const url = this.pendingAiImageBlobUrls[fieldKey];
    if (url) {
      URL.revokeObjectURL(url);
      delete this.pendingAiImageBlobUrls[fieldKey];
    }
  }

  private syncMirroredFields(): void {
    for (const field of this.step.fields) {
      const control = this.stepForm.get(field.fieldKey);
      if (!control) {
        continue;
      }
      if (isFieldReadOnly(field, this.flatValues) && control.enabled) {
        control.disable({ emitEvent: false });
      }
      const sourceKey = fieldValueFrom(field);
      if (!sourceKey) {
        continue;
      }
      const sourceValue = this.flatValues[sourceKey] ?? '';
      if (control.value !== sourceValue) {
        control.setValue(sourceValue, { emitEvent: false });
      }
    }
  }

  private setupCatalogFill(): void {
    if (!this.stepForm) {
      return;
    }
    for (const field of this.step.fields) {
      const fill = fieldFillFromCatalog(field);
      if (!fill) {
        continue;
      }
      const control = this.stepForm.get(field.fieldKey);
      if (!control) {
        continue;
      }
      control.valueChanges
        .pipe(distinctUntilChanged(), takeUntil(this.catalogFillStop$), takeUntilDestroyed(this.destroyRef))
        .subscribe((id) => this.applyCatalogFill(fill, id));
      // Edit opens with the snapshot saved on the position. Refresh from the client catalog.
      this.applyCatalogFill(fill, control.getRawValue());
    }
  }

  private applyCatalogFill(
    fill: NonNullable<RequisitionFormFieldRules['fillFromCatalog']>,
    rawId: unknown,
  ): void {
    const id = typeof rawId === 'number' ? rawId : Number(rawId);
    if (rawId == null || rawId === '' || Number.isNaN(id)) {
      return;
    }
    this.catalogService.loadCatalogItem(fill.dataSourceKey, id).subscribe({
      next: (item) => {
        if (!item) {
          return;
        }
        for (const mapping of fill.mappings) {
          const control = this.findControl(mapping.fieldKey);
          if (!control) {
            continue;
          }
          const value = item[mapping.from];
          const next = value == null ? '' : value;
          if (control.value !== next) {
            control.setValue(next, { emitEvent: false });
          }
        }
        this.refreshVisibleFields();
      },
    });
  }

  private findControl(fieldKey: string): AbstractControl | null {
    const local = this.stepForm.get(fieldKey);
    if (local) {
      return local;
    }
    for (const step of this.config.steps) {
      const group = this.rootForm.get(step.stepKey) as FormGroup | null;
      const ctrl = group?.get(fieldKey) ?? null;
      if (ctrl) {
        return ctrl;
      }
    }
    return null;
  }

  languageArray(fieldKey: string): FormArray {
    return this.stepForm.get(fieldKey) as FormArray;
  }

  questionnaireGroup(fieldKey: string): FormGroup {
    return this.stepForm.get(fieldKey) as FormGroup;
  }

  private refreshVisibleFields(): void {
    this.flatValues = this.flattenRootValues();
    const fields = this.step.fields.filter((f) => this.isRenderableField(f));
    this.visibleFields =
      this.step.stepKey === 'preselection' ? this.sortPreselectionFields(fields) : fields;
    this.syncMirroredFields();
  }

  /**
   * Preselection order: modality|exam, then image+role/language/voice block, description last.
   */
  private sortPreselectionFields(
    fields: ResolvedRequisitionFormField[],
  ): ResolvedRequisitionFormField[] {
    const order = [
      'examModalityId',
      'questionnaire',
      'aiInterviewProfileImage',
      'aiInterviewInterviewerName',
      'aiInterviewRole',
      'aiInterviewLanguageId',
      'aiInterviewVoice',
      'aiInterviewDescription',
    ];
    const rank = new Map(order.map((key, index) => [key, index]));
    return [...fields].sort((a, b) => {
      const ai = rank.get(a.fieldKey) ?? order.length;
      const bi = rank.get(b.fieldKey) ?? order.length;
      return ai - bi;
    });
  }

  private isRenderableField(field: ResolvedRequisitionFormField): boolean {
    if (field.uiType === 'document-config-section') {
      return false;
    }
    const rulesContext = this.fieldRulesContext();
    if (!isFieldVisible(field, this.flatValues, rulesContext)) {
      return false;
    }
    if (field.fieldKey === 'jobPortalId') {
      const multi = this.step.fields.find((f) => f.fieldKey === 'publishedPortals');
      if (multi && isFieldVisible(multi, this.flatValues, rulesContext)) {
        return false;
      }
    }
    return true;
  }

  private flattenRootValues(): Record<string, unknown> {
    const values: Record<string, unknown> = {};
    for (const s of this.config.steps) {
      const group = this.rootForm.get(s.stepKey) as FormGroup | null;
      if (!group) {
        continue;
      }
      for (const key of Object.keys(group.controls)) {
        const ctrl = group.get(key);
        values[key] = ctrl instanceof FormGroup || ctrl instanceof FormArray ? ctrl.getRawValue() : ctrl?.value;
      }
    }
    return values;
  }

  private loadFieldOptions(): void {
    for (const field of this.step.fields) {
      if (field.fieldKey === 'budgetType' && field.uiType === 'select') {
        this.optionsByField[field.fieldKey] = [
          {
            id: 1,
            code: 'INTERNAL',
            label: resolveRequisitionFieldLabel('budgetInternal'),
          },
          {
            id: 2,
            code: 'EXTERNAL',
            label: resolveRequisitionFieldLabel('budgetExternal'),
          },
        ];
        continue;
      }
      if (
        !field.dataSourceKey ||
        field.uiType === 'document-grid' ||
        field.uiType === 'portal-publications-grid' ||
        field.uiType === 'language-grid' ||
        field.uiType === 'questionnaire-picker'
      ) {
        continue;
      }
      if (['states', 'municipalities', 'neighborhoods', 'clients'].includes(field.dataSourceKey)) {
        continue;
      }
      if (field.dataSourceKey === 'ai-interview-voices' || field.fieldKey === 'aiInterviewVoice') {
        continue;
      }
      this.loadingByField[field.fieldKey] = true;
      this.catalogService.loadOptions(field.dataSourceKey, { countryId: this.countryId }).subscribe({
        next: (opts) => {
          this.optionsByField[field.fieldKey] = opts;
          if (field.dataSourceKey === 'exam-modalities') {
            updateExamModalityCodeByIdFromOptions(opts);
            this.refreshVisibleFields();
            this.dynamicWizardService.refreshValidators(this.rootForm, this.config);
          }
          this.loadingByField[field.fieldKey] = false;
        },
        error: () => {
          this.optionsByField[field.fieldKey] = [];
          this.loadingByField[field.fieldKey] = false;
        },
      });
    }
    this.setupAiInterviewVoiceOptions();
    this.setupAiInterviewProfilePrefill();
    if (this.step.fields.some((f) => f.uiType === 'document-grid')) {
      this.loadingByField['__documents__'] = true;
      this.catalogService.loadOptions('document-types', { countryId: this.countryId }).subscribe({
        next: (opts) => {
          this.documentTypeOptions = opts;
          this.loadingByField['__documents__'] = false;
        },
        error: () => {
          this.documentTypeOptions = [];
          this.loadingByField['__documents__'] = false;
        },
      });
    }
    this.loadStates();
  }

  private loadJobDescriptionPromptCatalogs(): void {
    if (!this.step?.fields.some((f) => f.fieldKey === 'jobDescription')) {
      return;
    }
    const ctx = { countryId: this.countryId };
    const sources: Array<[keyof JobDescriptionPromptCatalogLabels, string]> = [
      ['jobPortal', 'job-portals'],
      ['educationLevel', 'education-levels'],
      ['shift', 'shifts'],
      ['workplace', 'workplaces'],
      ['contractType', 'contract-types'],
      ['language', 'languages'],
      ['languageLevel', 'language-levels'],
    ];
    for (const [key, dataSource] of sources) {
      this.catalogService.loadOptions(dataSource, ctx).subscribe({
        next: (opts) => {
          this.promptCatalogLabels = {
            ...this.promptCatalogLabels,
            [key]: catalogLabelMapFromOptions(opts),
          };
        },
      });
    }
  }

  private setupAiInterviewVoiceOptions(): void {
    const voiceField = this.step?.fields.find((f) => f.fieldKey === 'aiInterviewVoice');
    if (!voiceField || !this.stepForm) {
      return;
    }
    this.aiInterviewVoiceStop$.next();
    const languageCtrl = this.stepForm.get('aiInterviewLanguageId');

    const resolveLanguageCode = (languageId: unknown): string | null => {
      const id = typeof languageId === 'number' ? languageId : Number(languageId);
      if (!Number.isFinite(id) || id <= 0) {
        return null;
      }
      const languageOptions = this.optionsByField['aiInterviewLanguageId'] ?? [];
      return languageOptions.find((opt) => opt.id === id)?.code?.trim() || null;
    };

    const reload = (languageId: unknown): void => {
      const languageIdNum =
        typeof languageId === 'number' ? languageId : Number(languageId);
      const hasLanguageId = Number.isFinite(languageIdNum) && languageIdNum > 0;
      const languageOptions = this.optionsByField['aiInterviewLanguageId'] ?? [];
      // Language catalog still loading: keep hydrated voice; do not clear it.
      if (hasLanguageId && languageOptions.length === 0) {
        return;
      }
      const languageCode = resolveLanguageCode(languageId);
      if (!languageCode) {
        this.optionsByField['aiInterviewVoice'] = [];
        this.loadingByField['aiInterviewVoice'] = false;
        const voiceCtrl = this.stepForm.get('aiInterviewVoice');
        if (voiceCtrl && voiceCtrl.value != null && voiceCtrl.value !== '') {
          voiceCtrl.setValue(null, { emitEvent: false });
        }
        return;
      }
      this.loadingByField['aiInterviewVoice'] = true;
      this.catalogService.clearCache('ai-interview-voices');
      this.catalogService
        .loadOptions('ai-interview-voices', { languageCode })
        .pipe(takeUntil(this.aiInterviewVoiceStop$), takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (opts) => {
            this.optionsByField['aiInterviewVoice'] = opts;
            this.loadingByField['aiInterviewVoice'] = false;
            const voiceCtrl = this.stepForm.get('aiInterviewVoice');
            const current = voiceCtrl?.value;
            if (current == null || current === '') {
              return;
            }
            const currentCode = String(current).trim().toLowerCase();
            const stillValid = opts.some(
              (opt) => (opt.code ?? String(opt.id)).trim().toLowerCase() === currentCode,
            );
            if (!stillValid) {
              voiceCtrl?.setValue(null, { emitEvent: false });
            }
            this.tryApplyPendingProfileVoiceFromPrefill();
            // Voices often load after principal prefill; sync gender so woman→man round-trip works.
            this.syncLastSelectedVoiceGenderFromControl();
          },
          error: () => {
            this.optionsByField['aiInterviewVoice'] = [];
            this.loadingByField['aiInterviewVoice'] = false;
          },
        });
    };

    const bind = (): void => {
      languageCtrl?.valueChanges
        .pipe(
          takeUntil(this.aiInterviewVoiceStop$),
          takeUntilDestroyed(this.destroyRef),
          distinctUntilChanged(),
        )
        .subscribe((value) => reload(value));
      reload(languageCtrl?.value);
    };

    const existing = this.optionsByField['aiInterviewLanguageId'];
    if (existing?.length) {
      bind();
      return;
    }
    this.catalogService
      .loadOptions('languages', {})
      .pipe(takeUntil(this.aiInterviewVoiceStop$), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (opts) => {
          this.optionsByField['aiInterviewLanguageId'] = opts;
          bind();
        },
        error: () => {
          this.optionsByField['aiInterviewVoice'] = [];
          this.loadingByField['aiInterviewVoice'] = false;
        },
      });
  }

  private setupAiInterviewProfilePrefill(): void {
    if (this.step?.stepKey !== 'preselection' || !this.stepForm) {
      return;
    }
    this.aiProfilePrefillStop$.next();

    const examModalityCtrl = this.stepForm.get('examModalityId');
    examModalityCtrl?.valueChanges
      .pipe(
        distinctUntilChanged(),
        takeUntil(this.aiProfilePrefillStop$),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        if (!this.isAiInterviewModalitySelected()) {
          this.principalAiPrefillDone = false;
          this.lastSelectedVoiceGender = null;
          this.pendingProfileVoiceCode = null;
          this.pendingProfileVoiceMode = null;
          return;
        }
        // Create + edit: fill empty fields from company principal profile.
        this.ensurePrincipalAiProfilePrefill();
      });

    this.rootForm.valueChanges
      .pipe(
        debounceTime(0),
        takeUntil(this.aiProfilePrefillStop$),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        if (this.isAiInterviewModalitySelected()) {
          this.ensurePrincipalAiProfilePrefill();
        }
      });

    const voiceCtrl = this.stepForm.get('aiInterviewVoice');
    voiceCtrl?.valueChanges
      .pipe(
        distinctUntilChanged(),
        takeUntil(this.aiProfilePrefillStop$),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((voiceValue) => {
        if (this.applyingAiProfileDefaults) {
          return;
        }
        this.onAiInterviewVoiceChangedByUser(voiceValue);
      });

    if (this.isAiInterviewModalitySelected()) {
      this.ensurePrincipalAiProfilePrefill();
    }
  }

  private isAiInterviewModalitySelected(): boolean {
    const raw = this.stepForm?.get('examModalityId')?.value;
    if (raw == null || raw === '') {
      return false;
    }
    const modalityId = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(modalityId)) {
      return false;
    }
    const code = this.buildModalityCodeById().get(modalityId);
    return code === EXAM_MODALITY_CODE_AI_INTERVIEW;
  }

  private loadCompanyAiInterviewProfiles(onLoaded?: () => void): void {
    if (this.companyAiProfilesLoading) {
      return;
    }
    if (this.companyAiInterviewProfiles.length > 0) {
      onLoaded?.();
      return;
    }
    this.companyAiProfilesLoading = true;
    this.companyAiProfileApi
      .list(0, 10, { isActive: true })
      .pipe(takeUntil(this.aiProfilePrefillStop$), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ items }) => {
          this.companyAiInterviewProfiles = items;
          this.companyAiProfilesLoading = false;
          onLoaded?.();
          this.ensurePrincipalAiProfilePrefill();
        },
        error: () => {
          this.companyAiInterviewProfiles = [];
          this.companyAiProfilesLoading = false;
        },
      });
  }

  /**
   * Public hook for the wizard after hydrate: refill empty AI fields from the
   * company principal profile (create + edit). Never overwrites non-empty values.
   */
  refreshAiInterviewPrefillFromProfile(): void {
    this.principalAiPrefillDone = false;
    this.ensurePrincipalAiProfilePrefill();
  }

  private ensurePrincipalAiProfilePrefill(): void {
    if (!this.isAiInterviewModalitySelected() || !this.preselectionAiBlock) {
      return;
    }
    const run = (): void => {
      const principal = findPrincipalAiInterviewProfile(this.companyAiInterviewProfiles);
      if (principal) {
        // mode 'initial' only fills empty controls — safe after edit hydrate
        this.applyCompanyAiProfileDefaults(principal, 'initial');
      }
      this.syncLastSelectedVoiceGenderFromControl();
      this.seedLastAppliedAiDefaultsFromForm();
      this.principalAiPrefillDone = true;
    };
    if (this.companyAiInterviewProfiles.length === 0) {
      this.loadCompanyAiInterviewProfiles(() => this.withAiInterviewLanguageOptions(run));
      return;
    }
    this.withAiInterviewLanguageOptions(run);
  }

  /**
   * Prefer the gender of the voice currently selected; fall back to name/image matching
   * a company profile (edit hydrate often runs before voice options include gender).
   */
  private syncLastSelectedVoiceGenderFromControl(): void {
    const voiceCtrl = this.stepForm?.get('aiInterviewVoice');
    const voiceCode =
      voiceCtrl?.value == null || voiceCtrl.value === ''
        ? null
        : String(voiceCtrl.value).trim() || null;
    const option = voiceOptionMatchesCode(this.optionsByField['aiInterviewVoice'] ?? [], voiceCode);
    const fromVoice = normalizeAiInterviewVoiceGender(option?.gender);
    if (fromVoice) {
      this.lastSelectedVoiceGender = fromVoice;
      return;
    }
    const inferred = this.inferGenderFromCurrentFormDefaults();
    if (inferred) {
      this.lastSelectedVoiceGender = inferred;
    }
  }

  private inferGenderFromCurrentFormDefaults(): AiInterviewProfileGender | null {
    if (!this.stepForm || this.companyAiInterviewProfiles.length === 0) {
      return null;
    }
    return inferGenderFromMatchingProfileDefaults(
      {
        aiInterviewInterviewerName:
          (this.stepForm.get('aiInterviewInterviewerName')?.value as string | null) ?? null,
        aiInterviewVoice: (this.stepForm.get('aiInterviewVoice')?.value as string | null) ?? null,
        aiInterviewProfileImage:
          (this.stepForm.get('aiInterviewProfileImage')?.value as
            | WizardAiInterviewProfileImageValue
            | null) ?? null,
      },
      this.companyAiInterviewProfiles,
      this.optionsByField['aiInterviewLanguageId'] ?? [],
    );
  }

  /**
   * Edit hydrate: name/image already filled from BD never went through setValue of
   * prefill, so lastApplied stayed empty and gender switch treated them as custom.
   * Seed lastApplied when current values still match a company profile default.
   */
  private seedLastAppliedAiDefaultsFromForm(): void {
    if (!this.stepForm || this.companyAiInterviewProfiles.length === 0) {
      return;
    }
    const languageOptions = this.optionsByField['aiInterviewLanguageId'] ?? [];
    const current: AiInterviewPrefillSnapshot = {
      aiInterviewInterviewerName:
        (this.stepForm.get('aiInterviewInterviewerName')?.value as string | null) ?? null,
      aiInterviewLanguageId:
        (this.stepForm.get('aiInterviewLanguageId')?.value as number | null) ?? null,
      aiInterviewVoice: (this.stepForm.get('aiInterviewVoice')?.value as string | null) ?? null,
      aiInterviewProfileImage:
        (this.stepForm.get('aiInterviewProfileImage')?.value as
          | WizardAiInterviewProfileImageValue
          | null) ?? null,
    };
    const seeded = seedLastAppliedFromMatchingProfile(
      current,
      this.companyAiInterviewProfiles,
      languageOptions,
      this.lastSelectedVoiceGender,
    );
    this.lastAppliedAiDefaults = {
      aiInterviewInterviewerName:
        seeded.aiInterviewInterviewerName ?? this.lastAppliedAiDefaults.aiInterviewInterviewerName,
      aiInterviewLanguageId:
        seeded.aiInterviewLanguageId ?? this.lastAppliedAiDefaults.aiInterviewLanguageId,
      aiInterviewVoice: seeded.aiInterviewVoice ?? this.lastAppliedAiDefaults.aiInterviewVoice,
      aiInterviewProfileImage:
        seeded.aiInterviewProfileImage ?? this.lastAppliedAiDefaults.aiInterviewProfileImage,
    };
  }

  private withAiInterviewLanguageOptions(run: () => void): void {
    const existing = this.optionsByField['aiInterviewLanguageId'];
    if (existing?.length) {
      run();
      return;
    }
    this.catalogService
      .loadOptions('languages', {})
      .pipe(take(1), takeUntil(this.aiProfilePrefillStop$), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (opts) => {
          this.optionsByField['aiInterviewLanguageId'] = opts;
          run();
        },
        error: () => run(),
      });
  }

  private onAiInterviewVoiceChangedByUser(voiceValue: unknown): void {
    if (!this.isAiInterviewModalitySelected()) {
      return;
    }
    const voiceCode =
      voiceValue == null || voiceValue === '' ? null : String(voiceValue).trim() || null;
    const voiceOptions = this.optionsByField['aiInterviewVoice'] ?? [];
    const option = voiceOptionMatchesCode(voiceOptions, voiceCode);
    const gender = normalizeAiInterviewVoiceGender(option?.gender);
    if (!gender) {
      return;
    }
    // Round-trip edit: principal prefill may have left lastSelectedVoiceGender=MALE while
    // the form still shows Susana/woman. Infer previous gender from name/image defaults.
    const formGender = this.inferGenderFromCurrentFormDefaults();
    const previousGender =
      formGender && formGender !== gender
        ? formGender
        : (this.lastSelectedVoiceGender ?? formGender);
    this.lastSelectedVoiceGender = gender;
    if (previousGender == null || previousGender === gender) {
      return;
    }
    if (this.companyAiInterviewProfiles.length === 0) {
      this.loadCompanyAiInterviewProfiles(() =>
        this.applyGenderProfileOnVoiceChange(gender, previousGender),
      );
      return;
    }
    this.applyGenderProfileOnVoiceChange(gender, previousGender);
  }

  private applyGenderProfileOnVoiceChange(
    gender: AiInterviewProfileGender,
    previousGender: AiInterviewProfileGender,
  ): void {
    const profile = findAiInterviewProfileByGender(this.companyAiInterviewProfiles, gender);
    if (!profile) {
      return;
    }
    this.withAiInterviewLanguageOptions(() =>
      this.applyCompanyAiProfileDefaults(profile, 'gender', previousGender),
    );
  }

  private applyCompanyAiProfileDefaults(
    profile: CompanyAiInterviewProfileItem,
    mode: 'initial' | 'gender',
    previousGender: AiInterviewProfileGender | null = null,
  ): void {
    const languageOptions = this.optionsByField['aiInterviewLanguageId'] ?? [];
    const snapshot = snapshotFromCompanyProfile(profile, languageOptions);
    const previousGenderProfile =
      mode === 'gender' && previousGender
        ? findAiInterviewProfileByGender(this.companyAiInterviewProfiles, previousGender)
        : null;
    const previousGenderSnapshot = previousGenderProfile
      ? snapshotFromCompanyProfile(previousGenderProfile, languageOptions)
      : null;
    this.applyingAiProfileDefaults = true;
    let languageChanged = false;
    try {
      const interviewerCtrl = this.stepForm.get('aiInterviewInterviewerName');
      if (interviewerCtrl && snapshot.aiInterviewInterviewerName) {
        const shouldApply =
          mode === 'initial'
            ? isAiInterviewPrefillFieldEmpty('aiInterviewInterviewerName', interviewerCtrl.value)
            : shouldApplyAiInterviewPrefillOnGenderChange(
                'aiInterviewInterviewerName',
                interviewerCtrl.value,
                this.lastAppliedAiDefaults,
                previousGenderSnapshot,
              );
        if (shouldApply) {
          interviewerCtrl.setValue(snapshot.aiInterviewInterviewerName, { emitEvent: false });
          this.lastAppliedAiDefaults.aiInterviewInterviewerName = snapshot.aiInterviewInterviewerName;
        }
      }

      const imageFieldKey = 'aiInterviewProfileImage';
      const imageCtrl = this.stepForm.get(imageFieldKey);
      if (imageCtrl && snapshot.aiInterviewProfileImage) {
        const shouldApplyImage =
          mode === 'initial'
            ? isAiInterviewPrefillFieldEmpty(imageFieldKey, imageCtrl.value)
            : shouldApplyAiInterviewPrefillOnGenderChange(
                'aiInterviewProfileImage',
                imageCtrl.value,
                this.lastAppliedAiDefaults,
                previousGenderSnapshot,
              );
        if (shouldApplyImage) {
          this.revokePendingAiImageBlob(imageFieldKey);
          delete this.pendingAiImageFiles[imageFieldKey];
          imageCtrl.setValue(snapshot.aiInterviewProfileImage, { emitEvent: false });
          this.lastAppliedAiDefaults.aiInterviewProfileImage = snapshot.aiInterviewProfileImage;
        }
      }

      const languageCtrl = this.stepForm.get('aiInterviewLanguageId');
      if (languageCtrl && snapshot.aiInterviewLanguageId != null) {
        const shouldApplyLanguage =
          mode === 'initial'
            ? isAiInterviewPrefillFieldEmpty('aiInterviewLanguageId', languageCtrl.value)
            : shouldApplyAiInterviewPrefillOnGenderChange(
                'aiInterviewLanguageId',
                languageCtrl.value,
                this.lastAppliedAiDefaults,
                previousGenderSnapshot,
              );
        if (shouldApplyLanguage) {
          const previousLanguage = languageCtrl.value;
          languageCtrl.setValue(snapshot.aiInterviewLanguageId, { emitEvent: true });
          languageChanged = previousLanguage !== snapshot.aiInterviewLanguageId;
          this.lastAppliedAiDefaults.aiInterviewLanguageId = snapshot.aiInterviewLanguageId;
        }
      }

      if (mode === 'gender') {
        // Voice change is the trigger: keep the voice the user just selected (e.g. Coral)
        // and only reapply name/image/language from the other gender profile (RF D9).
        const voiceCtrl = this.stepForm.get('aiInterviewVoice');
        const selected =
          voiceCtrl?.value == null || voiceCtrl.value === ''
            ? null
            : String(voiceCtrl.value).trim() || null;
        if (selected) {
          this.lastAppliedAiDefaults.aiInterviewVoice = selected;
        }
        this.lastSelectedVoiceGender = profile.gender;
      } else if (snapshot.aiInterviewVoice) {
        if (languageChanged) {
          this.pendingProfileVoiceCode = snapshot.aiInterviewVoice;
          this.pendingProfileVoiceMode = mode;
        } else {
          this.setAiInterviewVoiceFromProfile(snapshot.aiInterviewVoice, mode);
        }
        // Do not force principal gender here — syncLastSelectedVoiceGenderFromControl
        // (and form name/image inference) owns edit-hydrate gender.
      }
    } finally {
      this.applyingAiProfileDefaults = false;
    }
  }

  private setAiInterviewVoiceFromProfile(
    voiceCode: string,
    mode: 'initial' | 'gender',
  ): void {
    const voiceCtrl = this.stepForm.get('aiInterviewVoice');
    if (!voiceCtrl || !voiceCode.trim()) {
      return;
    }
    const shouldApply =
      mode === 'initial'
        ? isAiInterviewPrefillFieldEmpty('aiInterviewVoice', voiceCtrl.value)
        : !isAiInterviewPrefillFieldCustom(
            'aiInterviewVoice',
            voiceCtrl.value,
            this.lastAppliedAiDefaults,
          );
    if (!shouldApply) {
      return;
    }
    const options = this.optionsByField['aiInterviewVoice'] ?? [];
    const match = voiceOptionMatchesCode(options, voiceCode);
    const resolved = match?.code?.trim() || voiceCode.trim();
    voiceCtrl.setValue(resolved, { emitEvent: false });
    this.lastAppliedAiDefaults.aiInterviewVoice = resolved;
  }

  private tryApplyPendingProfileVoiceFromPrefill(): void {
    if (!this.pendingProfileVoiceCode || this.applyingAiProfileDefaults) {
      return;
    }
    const voiceCode = this.pendingProfileVoiceCode;
    const mode = this.pendingProfileVoiceMode ?? 'initial';
    this.pendingProfileVoiceCode = null;
    this.pendingProfileVoiceMode = null;
    this.setAiInterviewVoiceFromProfile(voiceCode, mode);
  }

  private loadExamOptions(): void {
    const questionnaireField = this.step?.fields.find((f) => f.uiType === 'questionnaire-picker');
    if (!questionnaireField) {
      return;
    }
    this.loadingByField[questionnaireField.fieldKey] = true;
    this.catalogService.loadOptions('exams', {}).subscribe({
      next: (opts) => {
        this.optionsByField[questionnaireField.fieldKey] = opts;
        this.loadingByField[questionnaireField.fieldKey] = false;
      },
      error: () => {
        this.optionsByField[questionnaireField.fieldKey] = [];
        this.loadingByField[questionnaireField.fieldKey] = false;
      },
    });
  }

  private loadStates(): void {
    if (!this.countryId || !this.step.fields.some((f) => f.fieldKey === 'stateId')) {
      return;
    }
    this.catalogService.loadOptions('states', { countryId: this.countryId }).subscribe({
      next: (opts) => {
        this.states = opts;
      },
    });
  }

  private setupGeographyCascade(): void {
    const stateCtrl = this.stepForm.get('stateId');
    const municipalityCtrl = this.stepForm.get('municipalityId');
    const postalCtrl = this.stepForm.get('postalCode');
    const neighborhoodCtrl = this.stepForm.get('neighborhoodId');

    stateCtrl?.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((stateId: number | null) => {
        this.municipalities = [];
        municipalityCtrl?.reset(null, { emitEvent: false });
        neighborhoodCtrl?.reset(null, { emitEvent: false });
        this.neighborhoods = [];
        if (stateId != null) {
          this.catalogService.loadOptions('municipalities', { stateId }).subscribe({
            next: (opts) => {
              this.municipalities = opts;
            },
          });
        }
      });

    municipalityCtrl?.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((municipalityId: number | null) => {
        if (municipalityId == null) {
          return;
        }
        const municipality = this.municipalities.find((m) => m.id === municipalityId);
        const cityCtrl = this.stepForm.get('city');
        if (cityCtrl && municipality) {
          cityCtrl.patchValue(municipality.label, { emitEvent: false });
        }
        const postalCode = postalCtrl?.value as string | undefined;
        if (postalCode && postalCode.length >= 4) {
          this.loadNeighborhoods(postalCode);
        }
      });

    postalCtrl?.valueChanges
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        filter((cp) => !!cp && String(cp).length >= 4),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((postalCode) => {
        neighborhoodCtrl?.reset(null, { emitEvent: false });
        this.loadNeighborhoods(String(postalCode));
      });
  }

  private loadNeighborhoods(postalCode: string): void {
    this.catalogService.loadOptions('neighborhoods', { postalCode }).subscribe({
      next: (opts) => {
        this.neighborhoods = opts;
      },
    });
  }

  addLanguageRow(fieldKey: string): void {
    const array = this.languageArray(fieldKey);
    array.push(
      this.fb.nonNullable.group({
        languageId: [null as number | null],
        languageLevelId: [null as number | null],
      }),
    );
    array.updateValueAndValidity({ emitEvent: false });
  }

  removeLanguageRow(fieldKey: string, index: number): void {
    const array = this.languageArray(fieldKey);
    if (array.length > 1) {
      array.removeAt(index);
      array.updateValueAndValidity({ emitEvent: true });
    }
  }

  languageOptions(): WizardFieldOption[] {
    return this.optionsByField['__languages__'] ?? [];
  }

  languageLevelOptions(): WizardFieldOption[] {
    return this.optionsByField['__languageLevels__'] ?? [];
  }

  toggleLegacyDocument(fieldKey: string, documentTypeId: number, checked: boolean): void {
    const control = this.stepForm.get(fieldKey) as FormControl<number[]>;
    const current = control.value ?? [];
    control.setValue(checked ? [...current, documentTypeId] : current.filter((id) => id !== documentTypeId));
  }

  isLegacyDocumentSelected(fieldKey: string, documentTypeId: number): boolean {
    const control = this.stepForm.get(fieldKey) as FormControl<number[]>;
    return (control.value ?? []).includes(documentTypeId);
  }

  private static readonly GENERAL_REQUIREMENTS_BLOCK_KEYS = [
    'jobDescription',
    'requirementsMandatory',
    'requirementsOptional',
    'requirementsDesirable',
  ] as const;

  readonly jobRequirementSectionTitle = $localize`:@@requisition.section.jobRequirement:Requerimiento del Empleo`;

  /** Side-by-side block when jobDescription + three requirements are all visible. */
  get generalRequirementsBlock(): {
    jobDescription: ResolvedRequisitionFormField;
    requirementsMandatory: ResolvedRequisitionFormField;
    requirementsOptional: ResolvedRequisitionFormField;
    requirementsDesirable: ResolvedRequisitionFormField;
  } | null {
    const byKey = new Map(this.visibleFields.map((f) => [f.fieldKey, f]));
    const jobDescription = byKey.get('jobDescription');
    const requirementsMandatory = byKey.get('requirementsMandatory');
    const requirementsOptional = byKey.get('requirementsOptional');
    const requirementsDesirable = byKey.get('requirementsDesirable');
    if (!jobDescription || !requirementsMandatory || !requirementsOptional || !requirementsDesirable) {
      return null;
    }
    return { jobDescription, requirementsMandatory, requirementsOptional, requirementsDesirable };
  }

  isGeneralRequirementsBlockStart(field: ResolvedRequisitionFormField): boolean {
    return field.fieldKey === 'jobDescription' && this.generalRequirementsBlock !== null;
  }

  isConsumedByGeneralRequirementsBlock(fieldKey: string): boolean {
    if (!this.generalRequirementsBlock) {
      return false;
    }
    return (DynamicWizardStepComponent.GENERAL_REQUIREMENTS_BLOCK_KEYS as readonly string[]).includes(
      fieldKey,
    );
  }

  private static readonly PRESELECTION_AI_BLOCK_KEYS = [
    'aiInterviewProfileImage',
    'aiInterviewInterviewerName',
    'aiInterviewRole',
    'aiInterviewLanguageId',
    'aiInterviewVoice',
  ] as const;

  /** Nombre / Rol / Voz left; photo right (rowspan 3); Idioma under the left stack. */
  get preselectionAiBlock(): {
    image: ResolvedRequisitionFormField;
    interviewerName: ResolvedRequisitionFormField;
    role: ResolvedRequisitionFormField;
    language: ResolvedRequisitionFormField;
    voice: ResolvedRequisitionFormField;
  } | null {
    if (this.step?.stepKey !== 'preselection') {
      return null;
    }
    const byKey = new Map(this.visibleFields.map((f) => [f.fieldKey, f]));
    const image = byKey.get('aiInterviewProfileImage');
    const interviewerName = byKey.get('aiInterviewInterviewerName');
    const role = byKey.get('aiInterviewRole');
    const language = byKey.get('aiInterviewLanguageId');
    const voice = byKey.get('aiInterviewVoice');
    if (!image || !interviewerName || !role || !language || !voice) {
      return null;
    }
    return { image, interviewerName, role, language, voice };
  }

  isPreselectionAiBlockStart(field: ResolvedRequisitionFormField): boolean {
    return field.fieldKey === 'aiInterviewProfileImage' && this.preselectionAiBlock !== null;
  }

  isConsumedByPreselectionAiBlock(fieldKey: string): boolean {
    if (!this.preselectionAiBlock) {
      return false;
    }
    return (DynamicWizardStepComponent.PRESELECTION_AI_BLOCK_KEYS as readonly string[]).includes(
      fieldKey,
    );
  }

  fieldLabel(field: ResolvedRequisitionFormField): string {
    return resolveWizardFieldLabel(field.fieldKey, field.labelI18nKey);
  }

  isClientSearchField(field: ResolvedRequisitionFormField): boolean {
    return field.fieldKey === CLIENT_ID_FIELD_KEY || field.dataSourceKey === 'clients';
  }

  /** Config-only document sections: visible when configured and marked visible (default true if absent). */
  documentSectionVisible(fieldKey: string): boolean {
    const field = this.step.fields.find((f) => f.fieldKey === fieldKey);
    if (!field) {
      return true;
    }
    return isFieldVisible(field, this.flatValues, this.fieldRulesContext());
  }

  documentSectionReadOnly(fieldKey: string): boolean {
    const field = this.step.fields.find((f) => f.fieldKey === fieldKey);
    if (!field) {
      return false;
    }
    return isFieldReadOnly(field, this.flatValues, this.fieldRulesContext());
  }
}
