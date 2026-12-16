import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { catalogDialogConfig } from '../../../core/dialog/catalog-dialog.constants';
import { FeedbackDialogService } from '../../../core/feedback/feedback-dialog.service';
import { FEEDBACK_GENERIC_INFO_TITLE, FEEDBACK_GENERIC_WARNING_TITLE } from '../../../core/i18n/feedback-labels';
import { API_ERROR_CATALOG_REQUISITION } from '../../../core/i18n/api-error-catalog-requisition';
import {
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  filter,
  forkJoin,
  map,
  of,
  Subject,
  switchMap,
  takeUntil,
  tap,
} from 'rxjs';
import { CatalogGeographyService } from '../../../core/services/catalog-geography.service';
import { CatalogPositionService } from '../../../core/services/catalog-position.service';
import { DynamicRequisitionWizardService } from '../../../core/services/dynamic-requisition-wizard.service';
import { PositionService } from '../../../core/services/position.service';
import { CatalogCompanyService } from '../../../core/services/catalog-company.service';
import { TenantContextService } from '../../../core/services/tenant-context.service';
import { SecurityRecruiterGroupService } from '../../../core/services/security-recruiter-group.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import {
  CreatePositionRequest,
  PositionDetail,
  PositionQuestionnaireItem,
} from '../../../shared/models/position.model';
import { ResolvedRequisitionFormConfig } from '../../../shared/models/requisition-wizard.model';
import {
  buildDynamicCreatePayload,
  flattenDynamicFormValues,
  hydrateDynamicFormValues,
  patchDynamicForm,
  refreshDynamicValidators,
  setCompanyCandidateBlockPolicyHook,
} from './dynamic-wizard-payload.util';
import {
  applyCompanyCandidateBlockMasterPolicy,
  CompanyCandidateBlockPolicy,
  mergeCompanyCandidateBlockCreateDefaults,
} from './requisition-candidate-block.util';
import { findResolvedField, isFieldReadOnly } from './dynamic-wizard-rules.util';
import {
  REQUISITION_WIZARD_CANCEL,
  REQUISITION_WIZARD_NEXT,
  REQUISITION_WIZARD_CREATE,
  REQUISITION_WIZARD_CREATING,
  REQUISITION_WIZARD_EDIT_TITLE,
  REQUISITION_WIZARD_LOADING,
  REQUISITION_WIZARD_NEW_TITLE,
  REQUISITION_WIZARD_NO_PUBLISHED_CONFIG_MESSAGE,
  REQUISITION_WIZARD_NO_PUBLISHED_CONFIG_TITLE,
  REQUISITION_WIZARD_PREVIOUS,
  REQUISITION_WIZARD_PROGRESS_ARIA,
  REQUISITION_WIZARD_SAVE,
  REQUISITION_WIZARD_SAVING,
  REQUISITION_WIZARD_CHANGE_SCOPE,
  REQUISITION_WIZARD_BACK_TO_LIST,
  resolveWizardStepLabel,
  requisitionWizardCreateSubtitle,
  requisitionWizardEditSubtitle,
  requisitionWizardStepAria,
  requisitionWizardStepOf,
  REQUISITION_WIZARD_LOAD_COUNTRIES_ERROR,
  REQUISITION_WIZARD_LOAD_LANGUAGES_ERROR,
  REQUISITION_WIZARD_LOAD_STATES_ERROR,
  REQUISITION_WIZARD_LOAD_MUNICIPALITIES_ERROR,
  REQUISITION_WIZARD_LOAD_NEIGHBORHOODS_ERROR,
  REQUISITION_WIZARD_NO_NEIGHBORHOODS,
  REQUISITION_WIZARD_LOAD_POSITION_ERROR,
  REQUISITION_WIZARD_LOAD_CATALOGS_ERROR,
  REQUISITION_WIZARD_VALIDATION_REQUIRED,
  REQUISITION_WIZARD_SAVE_SUCCESS_CREATE,
  REQUISITION_WIZARD_SAVE_SUCCESS_UPDATE,
  REQUISITION_WIZARD_SAVE_ERROR_CREATE,
  REQUISITION_WIZARD_SAVE_ERROR_UPDATE,
  REQUISITION_WIZARD_AI_PROFILE_IMAGE_UPLOAD_ERROR,
  REQUISITION_SCOPE_LOADING,
  REQUISITION_WIZARD_NONE,
  REQUISITION_WIZARD_LOADING_DOCUMENTS,
  REQUISITION_WIZARD_NO_DOCUMENTS,
  REQUISITION_WIZARD_SELECT_COUNTRY_HINT,
  REQUISITION_WIZARD_SELECT_COUNTRY_DOCUMENTS_HINT,
  REQUISITION_LEGACY_CLIENT_COUNTRY,
  REQUISITION_LEGACY_RECRUITMENT_TYPE,
  REQUISITION_LEGACY_COVERAGE_CATEGORY,
  REQUISITION_LEGACY_CONTACT,
  REQUISITION_LEGACY_GENERALS_STEP,
  REQUISITION_LEGACY_WORK_DAYS,
  REQUISITION_LEGACY_POSITIONS_COUNT,
  REQUISITION_LEGACY_STATE,
  resolveRequisitionFieldLabel,
  resolveRequisitionStepLabel,
} from './requisition-wizard-labels';
import { DynamicWizardStepComponent } from './dynamic-wizard-step/dynamic-wizard-step.component';
import { integerValidator } from './requisition-integer.util';
import {
  formatMoneyDisplay,
  maxTwoDecimalsValidator,
  roundMoneyToTwoDecimals,
} from './requisition-money.util';
import { MoneyStepperFieldComponent } from './money-stepper-field/money-stepper-field.component';
import { ShDatepickerFieldComponent } from '../../../shared/components/datepicker-field/sh-datepicker-field.component';
import { formatDateToIso } from '../../../shared/utils/date-value.util';
import {
  RequisitionScopeDialogComponent,
  RequisitionScopeDialogResult,
} from './requisition-scope-dialog/requisition-scope-dialog.component';
import {
  CatalogCountry,
  CatalogMunicipality,
  CatalogNeighborhood,
  CatalogState,
} from '../../../shared/models/catalog-geography.model';
import {
  CatalogBenefit,
  CatalogContractType,
  CatalogCoverageType,
  CatalogDocumentType,
  CatalogEducationLevel,
  CatalogLanguage,
  CatalogLanguageLevel,
  CatalogRequisitionType,
  CatalogShift,
} from '../../../shared/models/catalog-position.model';

import { ShFilterableSelectComponent } from '../../../shared/components/filterable-select/sh-filterable-select.component';

@Component({
  selector: 'sh-position-wizard',
  standalone: true,
  imports: [
    ShFilterableSelectComponent,
    ReactiveFormsModule,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    PageHeaderComponent,
    DynamicWizardStepComponent,
    MoneyStepperFieldComponent,
    ShDatepickerFieldComponent,
  ],
  templateUrl: './position-wizard.component.html',
  styleUrl: './position-wizard.component.scss',
})
export class PositionWizardComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly dialog = inject(MatDialog);
  private readonly geographyService = inject(CatalogGeographyService);
  private readonly catalogService = inject(CatalogPositionService);
  private readonly positionService = inject(PositionService);
  private readonly recruiterGroupService = inject(SecurityRecruiterGroupService);
  private readonly dynamicWizardService = inject(DynamicRequisitionWizardService);
  private readonly companyService = inject(CatalogCompanyService);
  private readonly tenantContext = inject(TenantContextService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  /** Temporarily disables linear guard so Guardar can jump to the first invalid step. */
  private bypassLinearGuard = false;

  useDynamicWizard = false;
  resolvingConfig = false;
  /** Create flow: no published+active form config for country+coverage — block default wizard. */
  missingPublishedFormConfig = false;
  resolvedConfig: ResolvedRequisitionFormConfig | null = null;
  dynamicForm: FormGroup | null = null;

  @ViewChild('dynamicStepper') dynamicStepper?: MatStepper;
  @ViewChild('staticStepper') staticStepper?: MatStepper;
  @ViewChildren(DynamicWizardStepComponent) dynamicStepCmps?: QueryList<DynamicWizardStepComponent>;
  staticSelectedIndex = 0;
  creating = false;
  loadingPosition = false;
  editPositionId: number | null = null;
  /** Preserves AI profile ids/urls across update so replaceQuestionnaire does not wipe them. */
  private loadedQuestionnaireMeta: Pick<
    PositionQuestionnaireItem,
    'aiProfileId' | 'aiProfileSlug' | 'aiPublicUrl' | 'questionnaireId'
  > | null = null;
  requisitionNo: string | null = null;
  dynamicSelectedIndex = 0;
  private suppressCountryCascade = false;
  private suppressScopeResolve = false;
  private activeScopeKey: string | null = null;
  private readonly scopeResolve$ = new Subject<{
    countryId: number;
    coverageTypeId: number;
    preserveValues: boolean;
  }>();
  private readonly dynamicUiStop$ = new Subject<void>();
  /** Cached default group for create payload when the form field is absent. */
  private defaultRecruiterGroupId: number | null = null;
  private companyCandidateBlockPolicy: CompanyCandidateBlockPolicy | null = null;

  get isEditMode(): boolean {
    return this.editPositionId != null;
  }

  countries: CatalogCountry[] = [];
  states: CatalogState[] = [];
  municipalities: CatalogMunicipality[] = [];
  neighborhoods: CatalogNeighborhood[] = [];
  coverageTypes: CatalogCoverageType[] = [];
  shifts: CatalogShift[] = [];
  benefits: CatalogBenefit[] = [];
  languages: CatalogLanguage[] = [];
  languageLevels: CatalogLanguageLevel[] = [];
  documentTypes: CatalogDocumentType[] = [];
  educationLevels: CatalogEducationLevel[] = [];
  contractTypes: CatalogContractType[] = [];
  requisitionTypes: CatalogRequisitionType[] = [];

  loadingCatalog = {
    countries: false,
    requisitionTypes: false,
    coverageTypes: false,
    shifts: false,
    benefits: false,
    languages: false,
    languageLevels: false,
    documentTypes: false,
    educationLevels: false,
    contractTypes: false,
  };

  loadingGeo = {
    states: false,
    municipalities: false,
    neighborhoods: false,
  };

  readonly clientForm = this.fb.nonNullable.group({
    countryId: [null as number | null, Validators.required],
    requisitionTypeId: [null as number | null, Validators.required],
    coverageTypeId: [null as number | null, Validators.required],
    ot: ['', Validators.required],
    clientKey: ['', Validators.required],
    legalName: ['', Validators.required],
    contactName: ['', Validators.required],
    clientPosition: ['', Validators.required],
  });

  readonly generalForm = this.fb.nonNullable.group({
    generalNotes: [''],
    contractTypeId: [null as number | null, Validators.required],
    shiftId: [null as number | null, Validators.required],
    salary: ['0.00', [Validators.required, Validators.min(0), maxTwoDecimalsValidator()]],
    workDays: ['L-V', Validators.required],
  });

  readonly manpowerForm = this.fb.nonNullable.group({
    positionsCount: [1, [Validators.required, Validators.min(1), integerValidator()]],
    headcount: [1, Validators.required],
    budgetType: ['INTERNAL' as 'INTERNAL' | 'EXTERNAL', Validators.required],
    startDate: ['', Validators.required],
  });

  readonly budgetTypeOptions = [
    { value: 'INTERNAL', label: resolveRequisitionFieldLabel('budgetInternal') },
    { value: 'EXTERNAL', label: resolveRequisitionFieldLabel('budgetExternal') },
  ];

  readonly hiringForm = this.fb.nonNullable.group({
    hiringContractTypeId: [null as number | null, Validators.required],
    benefitId: [null as number | null, Validators.required],
    probationDays: [30, Validators.required],
  });

  readonly languagesForm = this.fb.nonNullable.group({
    primaryLanguageId: [null as number | null, Validators.required],
    secondaryLanguageId: [null as number | null],
    languageLevelId: [null as number | null, Validators.required],
  });

  readonly addressForm = this.fb.nonNullable.group({
    address: ['', Validators.required],
    stateId: [{ value: null as number | null, disabled: true }, Validators.required],
    municipalityId: [{ value: null as number | null, disabled: true }, Validators.required],
    postalCode: ['', [Validators.required, Validators.pattern(/^\d{4,5}$/)]],
    neighborhoodId: [{ value: null as number | null, disabled: true }, Validators.required],
    city: ['', Validators.required],
  });

  readonly requirementsForm = this.fb.nonNullable.group({
    requirements: ['', Validators.required],
    educationLevelId: [null as number | null, Validators.required],
    experienceYears: [2, Validators.required],
  });

  readonly selectedDocumentTypeIds = this.fb.nonNullable.control<number[]>([]);

  readonly labels = {
    newTitle: REQUISITION_WIZARD_NEW_TITLE,
    editTitle: REQUISITION_WIZARD_EDIT_TITLE,
    next: REQUISITION_WIZARD_NEXT,
    previous: REQUISITION_WIZARD_PREVIOUS,
    cancel: REQUISITION_WIZARD_CANCEL,
    save: REQUISITION_WIZARD_SAVE,
    create: REQUISITION_WIZARD_CREATE,
    saving: REQUISITION_WIZARD_SAVING,
    creating: REQUISITION_WIZARD_CREATING,
    loading: REQUISITION_WIZARD_LOADING,
    progressAria: REQUISITION_WIZARD_PROGRESS_ARIA,
    noPublishedConfigTitle: REQUISITION_WIZARD_NO_PUBLISHED_CONFIG_TITLE,
    noPublishedConfigMessage: REQUISITION_WIZARD_NO_PUBLISHED_CONFIG_MESSAGE,
    changeScope: REQUISITION_WIZARD_CHANGE_SCOPE,
    backToList: REQUISITION_WIZARD_BACK_TO_LIST,
    loadingOptions: REQUISITION_SCOPE_LOADING,
    none: REQUISITION_WIZARD_NONE,
    loadingDocuments: REQUISITION_WIZARD_LOADING_DOCUMENTS,
    noDocuments: REQUISITION_WIZARD_NO_DOCUMENTS,
    selectCountryHint: REQUISITION_WIZARD_SELECT_COUNTRY_HINT,
    selectCountryDocumentsHint: REQUISITION_WIZARD_SELECT_COUNTRY_DOCUMENTS_HINT,
    clientCountry: REQUISITION_LEGACY_CLIENT_COUNTRY,
    recruitmentType: REQUISITION_LEGACY_RECRUITMENT_TYPE,
    coverageCategory: REQUISITION_LEGACY_COVERAGE_CATEGORY,
    contact: REQUISITION_LEGACY_CONTACT,
    generalsStep: REQUISITION_LEGACY_GENERALS_STEP,
    workDays: REQUISITION_LEGACY_WORK_DAYS,
    positionsCountShort: REQUISITION_LEGACY_POSITIONS_COUNT,
    state: REQUISITION_LEGACY_STATE,
    stepClient: resolveRequisitionStepLabel('client'),
    stepManpower: resolveRequisitionStepLabel('manpower'),
    stepHiring: resolveRequisitionStepLabel('hiring'),
    stepLanguages: resolveRequisitionStepLabel('languages'),
    stepAddress: resolveRequisitionStepLabel('address'),
    stepRequirements: resolveRequisitionStepLabel('requirements'),
    stepDocuments: resolveRequisitionStepLabel('documents'),
    fieldOt: resolveRequisitionFieldLabel('ot'),
    fieldClientKey: resolveRequisitionFieldLabel('clientKey'),
    fieldLegalName: resolveRequisitionFieldLabel('legalName'),
    fieldClientPosition: resolveRequisitionFieldLabel('clientPosition'),
    fieldGeneralNotes: resolveRequisitionFieldLabel('generalNotes'),
    fieldContractType: resolveRequisitionFieldLabel('contractTypeId'),
    fieldShift: resolveRequisitionFieldLabel('shiftId'),
    fieldSalary: resolveRequisitionFieldLabel('salary'),
    fieldHeadcount: resolveRequisitionFieldLabel('headcount'),
    fieldBudgetType: resolveRequisitionFieldLabel('budgetType'),
    fieldStartDate: resolveRequisitionFieldLabel('startDate'),
    fieldHiringContractType: resolveRequisitionFieldLabel('hiringContractTypeId'),
    fieldBenefit: resolveRequisitionFieldLabel('benefitId'),
    fieldProbationDays: resolveRequisitionFieldLabel('probationDays'),
    fieldPrimaryLanguage: resolveRequisitionFieldLabel('primaryLanguageId'),
    fieldSecondaryLanguage: resolveRequisitionFieldLabel('secondaryLanguageId'),
    fieldLanguageLevel: resolveRequisitionFieldLabel('languageLevelId'),
    fieldAddress: resolveRequisitionFieldLabel('address'),
    fieldMunicipality: resolveRequisitionFieldLabel('municipalityId'),
    fieldPostalCode: resolveRequisitionFieldLabel('postalCode'),
    fieldNeighborhood: resolveRequisitionFieldLabel('neighborhoodId'),
    fieldCity: resolveRequisitionFieldLabel('city'),
    fieldRequirements: resolveRequisitionFieldLabel('requirements'),
    fieldEducationLevel: resolveRequisitionFieldLabel('educationLevelId'),
    fieldExperienceYears: resolveRequisitionFieldLabel('experienceYears'),
  };

  get wizardTitle(): string {
    return this.isEditMode ? this.labels.editTitle : this.labels.newTitle;
  }

  get wizardSubtitle(): string {
    if (this.missingPublishedFormConfig && !this.isEditMode) {
      return this.labels.noPublishedConfigTitle;
    }
    const steps = this.useDynamicWizard
      ? (this.resolvedConfig?.steps.length ?? 0)
      : 8;
    const suffix = requisitionWizardEditSubtitle(steps);
    return this.isEditMode && this.requisitionNo
      ? `${this.requisitionNo} — ${suffix}`
      : requisitionWizardCreateSubtitle(steps);
  }

  get wizardStepOfCaption(): string {
    const total = this.resolvedConfig?.steps.length ?? 0;
    return requisitionWizardStepOf(this.dynamicSelectedIndex + 1, total);
  }

  get dynamicCountryId(): number | null {
    if (!this.dynamicForm) {
      return null;
    }
    const clientStep = this.dynamicForm.get('client') as FormGroup | null;
    return (clientStep?.get('countryId')?.value as number | null) ?? this.getDynamicScalarValue('countryId');
  }

  ngOnInit(): void {
    this.setupCompanyCandidateBlockPolicy();
    this.setupScopeResolvePipeline();
    this.setupCountryCascade();
    this.setupResolveWatch();
    this.setupAddressCascade();
    this.loadCountries();
    this.loadLanguages();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.loadPositionForEdit(Number(idParam));
      return;
    }
    this.beginCreateFlow();
  }

  private beginCreateFlow(): void {
    const countryId = Number(this.route.snapshot.queryParamMap.get('countryId'));
    const coverageTypeId = Number(this.route.snapshot.queryParamMap.get('coverageTypeId'));
    if (Number.isFinite(countryId) && countryId > 0 && Number.isFinite(coverageTypeId) && coverageTypeId > 0) {
      this.applyInitialScope(countryId, coverageTypeId);
      return;
    }
    this.openScopeDialogForCreate();
  }

  private openScopeDialogForCreate(): void {
    this.dialog
      .open(RequisitionScopeDialogComponent, {
        ...catalogDialogConfig('720px'),
        disableClose: true,
        data: {},
      })
      .afterClosed()
      .subscribe((result: RequisitionScopeDialogResult | null | undefined) => {
        if (!result) {
          void this.router.navigate(['/positions']);
          return;
        }
        void this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {
            countryId: result.countryId,
            coverageTypeId: result.coverageTypeId,
          },
          replaceUrl: true,
        });
        this.applyInitialScope(result.countryId, result.coverageTypeId);
      });
  }

  private applyInitialScope(countryId: number, coverageTypeId: number): void {
    this.resolvingConfig = true;
    this.suppressCountryCascade = true;
    this.clientForm.patchValue({ countryId, coverageTypeId }, { emitEvent: false });
    this.loadAddressStates(countryId);
    this.suppressCountryCascade = false;
    this.requestScopeResolve(countryId, coverageTypeId, false);
  }

  private setupScopeResolvePipeline(): void {
    this.scopeResolve$
      .pipe(
        debounceTime(200),
        distinctUntilChanged(
          (a, b) =>
            a.countryId === b.countryId &&
            a.coverageTypeId === b.coverageTypeId &&
            a.preserveValues === b.preserveValues,
        ),
        tap(() => {
          this.resolvingConfig = true;
          this.missingPublishedFormConfig = false;
        }),
        switchMap(({ countryId, coverageTypeId, preserveValues }) => {
          const preserved = preserveValues ? this.collectPreservedValues() : {};
          preserved['countryId'] = countryId;
          preserved['coverageTypeId'] = coverageTypeId;
          const scopeKey = `${countryId}:${coverageTypeId}`;
          if (scopeKey === this.activeScopeKey && this.useDynamicWizard && this.dynamicForm) {
            this.resolvingConfig = false;
            return of(null);
          }
          return this.dynamicWizardService.resolve(countryId, coverageTypeId).pipe(
            map((config) => ({ config, countryId, coverageTypeId, preserved, scopeKey, error: null as unknown })),
            catchError((err) =>
              of({ config: null, countryId, coverageTypeId, preserved, scopeKey, error: err }),
            ),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        if (!result) {
          return;
        }
        this.resolvingConfig = false;
        if (result.error) {
          this.handleMissingPublishedFormConfig(result.error, result.preserved);
          return;
        }
        this.activeScopeKey = result.scopeKey;
        if (!this.isEditMode) {
          void this.router.navigate([], {
            relativeTo: this.route,
            queryParams: {
              countryId: result.countryId,
              coverageTypeId: result.coverageTypeId,
            },
            replaceUrl: true,
          });
        }
        if (result.config) {
          this.activateDynamicWizard(result.config, result.preserved);
        } else if (this.isEditMode) {
          this.deactivateDynamicWizard(result.preserved);
        } else {
          this.handleMissingPublishedFormConfig(null, result.preserved);
        }
      });
  }

  private handleMissingPublishedFormConfig(error: unknown, preserved: Record<string, unknown>): void {
    this.activeScopeKey = null;
    const entry = API_ERROR_CATALOG_REQUISITION['REQUISITION_FORM_CONFIG_NOT_PUBLISHED'];
    if (!this.isEditMode) {
      this.useDynamicWizard = false;
      this.dynamicForm = null;
      this.resolvedConfig = null;
      this.missingPublishedFormConfig = true;
      // Inline empty state is the primary UX; toast only for unexpected API failures.
      if (error) {
        this.feedback.showApiError(error, { fallbackMessage: entry.message });
      }
      return;
    }
    this.missingPublishedFormConfig = false;
    if (error) {
      this.feedback.showApiError(error, { fallbackMessage: entry.message });
    } else {
      this.feedback.showError(entry.title, entry.message);
    }
    this.deactivateDynamicWizard(preserved);
  }

  changeCreateScope(): void {
    this.missingPublishedFormConfig = false;
    this.openScopeDialogForCreate();
  }

  private requestScopeResolve(countryId: number, coverageTypeId: number, preserveValues: boolean): void {
    this.scopeResolve$.next({ countryId, coverageTypeId, preserveValues });
  }

  private collectPreservedValues(): Record<string, unknown> {
    if (this.useDynamicWizard && this.dynamicForm) {
      return flattenDynamicFormValues(this.dynamicForm);
    }
    const client = this.clientForm.getRawValue();
    const general = this.generalForm.getRawValue();
    const manpower = this.manpowerForm.getRawValue();
    const hiring = this.hiringForm.getRawValue();
    const languages = this.languagesForm.getRawValue();
    const address = this.addressForm.getRawValue();
    const requirements = this.requirementsForm.getRawValue();
    return {
      ...client,
      ...general,
      ...manpower,
      ...hiring,
      ...languages,
      ...address,
      ...requirements,
      documentTypeIds: this.selectedDocumentTypeIds.value,
    };
  }

  private loadCountries(): void {
    this.loadingCatalog.countries = true;
    this.geographyService.listCountries().subscribe({
      next: (items) => {
        this.countries = items;
        this.loadingCatalog.countries = false;
      },
      error: (err) => {
        this.loadingCatalog.countries = false;
        this.feedback.showApiError(err, { fallbackMessage: REQUISITION_WIZARD_LOAD_COUNTRIES_ERROR });
      },
    });
  }

  private loadLanguages(): void {
    this.loadingCatalog.languages = true;
    this.catalogService.listLanguages().subscribe({
      next: (items) => {
        this.languages = items;
        this.loadingCatalog.languages = false;
        if (!this.isEditMode) {
          const spanish = items.find((l) => l.code === 'ES' || l.name.toLowerCase().includes('espa'));
          if (spanish) {
            this.languagesForm.patchValue({ primaryLanguageId: spanish.id });
          }
        }
      },
      error: (err) => {
        this.loadingCatalog.languages = false;
        this.feedback.showApiError(err, { fallbackMessage: REQUISITION_WIZARD_LOAD_LANGUAGES_ERROR });
      },
    });
  }

  stepLabel(_stepKey: string, _labelI18nKey: string): string {
    return '';
  }

  stepTitle(stepKey: string, labelI18nKey: string): string {
    return resolveWizardStepLabel(stepKey, labelI18nKey);
  }

  get currentDynamicStepTitle(): string {
    const steps = this.resolvedConfig?.steps;
    if (!steps?.length) {
      return '';
    }
    const step = steps[this.dynamicSelectedIndex] ?? steps[0];
    return this.stepTitle(step.stepKey, step.labelI18nKey);
  }

  /** Create mode uses linear=true; Material blocks jumps over invalid stepControls unless we bypass. */
  get isDynamicStepperLinear(): boolean {
    return !this.isEditMode && !this.bypassLinearGuard;
  }

  get isStaticStepperLinear(): boolean {
    return !this.bypassLinearGuard;
  }

  goToDynamicStep(index: number): void {
    if (!this.dynamicStepper || index < 0 || index >= this.dynamicStepper.steps.length) {
      return;
    }
    // CDK linear + stepControl blocks jumps when prior steps are invalid/not interacted,
    // even if `completed` is set. Bypass linear on the instance, then restore.
    this.bypassLinearGuard = true;
    this.dynamicStepper.linear = false;
    const steps = this.dynamicStepper.steps.toArray();
    for (let i = 0; i <= index && i < steps.length; i++) {
      steps[i].completed = true;
      steps[i].interacted = true;
    }
    this.dynamicSelectedIndex = index;
    this.dynamicStepper.selectedIndex = index;
    if (this.dynamicStepper.selectedIndex !== index) {
      (this.dynamicStepper as unknown as { _updateSelectedItemIndex: (i: number) => void })._updateSelectedItemIndex(
        index,
      );
    }
    this.cdr.detectChanges();
    setTimeout(() => {
      this.bypassLinearGuard = false;
      if (this.dynamicStepper) {
        this.dynamicStepper.linear = this.isDynamicStepperLinear;
      }
      this.cdr.markForCheck();
    });
  }

  /** After validation jump, focus the first invalid control in the target step. */
  private focusFirstInvalidDynamicField(stepKey: string): void {
    setTimeout(() => {
      const stepGroup = this.dynamicStepForm(stepKey);
      const firstKey = Object.keys(stepGroup.controls).find((key) => stepGroup.get(key)?.invalid);
      const root = document.querySelector('.wizard-page') ?? document.body;
      const preferred = firstKey
        ? (root.querySelector(
            [
              `[data-wizard-field="${firstKey}"] .preselection-ai-block__photo-box`,
              `[data-wizard-field="${firstKey}"] .preselection-ai-block__photo-pick`,
              `[data-wizard-field="${firstKey}"] .mat-mdc-select-trigger`,
              `[data-wizard-field="${firstKey}"] input:not([disabled])`,
              `[data-wizard-field="${firstKey}"] textarea:not([disabled])`,
              `[data-wizard-field="${firstKey}"]`,
            ].join(', '),
          ) as HTMLElement | null)
        : null;
      const fallback = root.querySelector(
        [
          '.preselection-ai-block__photo--invalid .preselection-ai-block__photo-box',
          'mat-form-field.mat-form-field-invalid .mat-mdc-select-trigger',
          'mat-form-field.mat-form-field-invalid input:not([disabled])',
          'mat-form-field.ng-invalid input:not([disabled])',
          'sh-wizard-client-search-field input:not([disabled])',
        ].join(', '),
      ) as HTMLElement | null;
      const target = preferred ?? fallback;
      if (!target) {
        return;
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.focus();
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        target.select();
      }
    }, 120);
  }

  /** Actions aligned with the page title (same slot as list "Nuevo" buttons). */
  get showWizardHeaderActions(): boolean {
    if (this.loadingPosition || this.resolvingConfig) {
      return false;
    }
    if (this.missingPublishedFormConfig && !this.isEditMode) {
      return false;
    }
    if (this.useDynamicWizard) {
      return this.dynamicForm != null && this.resolvedConfig != null;
    }
    return this.isEditMode;
  }

  get isFirstWizardStep(): boolean {
    if (this.useDynamicWizard) {
      return this.dynamicSelectedIndex <= 0;
    }
    return this.staticSelectedIndex <= 0;
  }

  get isLastWizardStep(): boolean {
    if (this.useDynamicWizard) {
      const total = this.resolvedConfig?.steps.length ?? 0;
      return total === 0 || this.dynamicSelectedIndex >= total - 1;
    }
    const total = this.staticStepper?.steps?.length ?? 0;
    return total === 0 || this.staticSelectedIndex >= total - 1;
  }

  previousWizardStep(): void {
    if (this.useDynamicWizard) {
      const prev = this.dynamicSelectedIndex - 1;
      if (prev >= 0) {
        this.goToDynamicStep(prev);
      }
      return;
    }
    const prev = this.staticSelectedIndex - 1;
    if (prev >= 0) {
      this.goToStaticStep(prev);
    }
  }

  /** Navigation only — does not validate required fields (RF D7). */
  nextWizardStep(): void {
    if (this.useDynamicWizard) {
      const next = this.dynamicSelectedIndex + 1;
      const total = this.resolvedConfig?.steps.length ?? 0;
      if (next < total) {
        this.goToDynamicStep(next);
      }
      return;
    }
    const next = this.staticSelectedIndex + 1;
    const total = this.staticStepper?.steps?.length ?? 0;
    if (next < total) {
      this.goToStaticStep(next);
    }
  }

  goToStaticStep(index: number): void {
    if (!this.staticStepper || index < 0 || index >= this.staticStepper.steps.length) {
      return;
    }
    this.bypassLinearGuard = true;
    this.staticStepper.linear = false;
    const steps = this.staticStepper.steps.toArray();
    for (let i = 0; i <= index && i < steps.length; i++) {
      steps[i].completed = true;
      steps[i].interacted = true;
    }
    this.staticSelectedIndex = index;
    this.staticStepper.selectedIndex = index;
    if (this.staticStepper.selectedIndex !== index) {
      (this.staticStepper as unknown as { _updateSelectedItemIndex: (i: number) => void })._updateSelectedItemIndex(
        index,
      );
    }
    this.cdr.detectChanges();
    setTimeout(() => {
      this.bypassLinearGuard = false;
      if (this.staticStepper) {
        this.staticStepper.linear = this.isStaticStepperLinear;
      }
      this.cdr.markForCheck();
    });
  }

  onStaticStepSelectionChange(event: StepperSelectionEvent): void {
    this.staticSelectedIndex = event.selectedIndex;
  }

  isDynamicStepActive(index: number): boolean {
    return this.dynamicSelectedIndex === index;
  }

  isDynamicStepCompleted(index: number): boolean {
    return index < this.dynamicSelectedIndex;
  }

  onDynamicStepSelectionChange(event: StepperSelectionEvent): void {
    this.dynamicSelectedIndex = event.selectedIndex;
  }

  stepProgressAriaLabel(index: number, stepKey: string, labelI18nKey: string): string {
    const title = this.stepTitle(stepKey, labelI18nKey);
    const total = this.resolvedConfig?.steps.length ?? 0;
    const state = this.isDynamicStepCompleted(index)
      ? 'done'
      : this.isDynamicStepActive(index)
        ? 'current'
        : 'pending';
    return requisitionWizardStepAria(index + 1, total, title, state);
  }

  dynamicStepForm(stepKey: string): FormGroup {
    return this.dynamicForm!.get(stepKey) as FormGroup;
  }

  private setupResolveWatch(): void {
    combineLatest([
      this.clientForm.controls.countryId.valueChanges,
      this.clientForm.controls.coverageTypeId.valueChanges,
    ])
      .pipe(
        debounceTime(200),
        distinctUntilChanged(([a, b], [c, d]) => a === c && b === d),
        filter(([countryId, coverageTypeId]) => countryId != null && coverageTypeId != null),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(([countryId, coverageTypeId]) => {
        if (this.suppressCountryCascade || this.suppressScopeResolve || this.useDynamicWizard) {
          return;
        }
        this.requestScopeResolve(countryId!, coverageTypeId!, true);
      });
  }

  private bindDynamicScopeWatch(): void {
    if (!this.dynamicForm || !this.resolvedConfig) {
      return;
    }
    const countryCtrl = this.findDynamicControl('countryId');
    const coverageCtrl = this.findDynamicControl('coverageTypeId');
    if (!countryCtrl || !coverageCtrl) {
      return;
    }
    combineLatest([countryCtrl.valueChanges, coverageCtrl.valueChanges])
      .pipe(
        debounceTime(250),
        distinctUntilChanged(([a, b], [c, d]) => a === c && b === d),
        filter(([countryId, coverageTypeId]) => countryId != null && coverageTypeId != null),
        takeUntil(this.dynamicUiStop$),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(([countryId, coverageTypeId]) => {
        if (this.suppressScopeResolve || this.suppressCountryCascade) {
          return;
        }
        const scopeKey = `${countryId}:${coverageTypeId}`;
        if (scopeKey === this.activeScopeKey) {
          return;
        }
        this.requestScopeResolve(countryId as number, coverageTypeId as number, true);
      });
  }

  private findDynamicControl(fieldKey: string) {
    if (!this.dynamicForm || !this.resolvedConfig) {
      return null;
    }
    for (const step of this.resolvedConfig.steps) {
      const stepGroup = this.dynamicForm.get(step.stepKey) as FormGroup | null;
      const control = stepGroup?.get(fieldKey);
      if (control) {
        return control;
      }
    }
    return null;
  }

  private activateDynamicWizard(
    config: ResolvedRequisitionFormConfig,
    preservedValues: Record<string, unknown> = {},
  ): void {
    this.suppressScopeResolve = true;
    this.dynamicUiStop$.next();
    this.missingPublishedFormConfig = false;
    this.useDynamicWizard = true;
    this.resolvedConfig = config;
    if (!this.isEditMode && this.companyCandidateBlockPolicy) {
      preservedValues = mergeCompanyCandidateBlockCreateDefaults(
        preservedValues,
        this.companyCandidateBlockPolicy,
      );
    }
    this.dynamicForm = this.dynamicWizardService.buildForm(config);
    this.dynamicSelectedIndex = 0;
    patchDynamicForm(this.dynamicForm, preservedValues, config);
    this.dynamicWizardService.refreshValidators(this.dynamicForm, config);
    this.bindDynamicScopeWatch();
    this.dynamicForm.valueChanges
      .pipe(takeUntil(this.dynamicUiStop$), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (this.dynamicForm && this.resolvedConfig) {
          this.dynamicWizardService.refreshValidators(this.dynamicForm, this.resolvedConfig);
        }
      });
    const countryId =
      (preservedValues['countryId'] as number | null | undefined) ?? this.dynamicCountryId;
    if (!this.isEditMode) {
      this.applyDefaultRecruiterGroup(preservedValues, countryId);
    }
    this.suppressScopeResolve = false;
  }

  private setupCompanyCandidateBlockPolicy(): void {
    setCompanyCandidateBlockPolicyHook((form) => {
      if (this.companyCandidateBlockPolicy) {
        applyCompanyCandidateBlockMasterPolicy(form, this.companyCandidateBlockPolicy);
      }
    });
    this.destroyRef.onDestroy(() => setCompanyCandidateBlockPolicyHook(null));

    this.companyService
      .getById(this.tenantContext.getCompanyId())
      .pipe(
        catchError(() => of(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((company) => {
        if (!company) {
          return;
        }
        this.companyCandidateBlockPolicy = company;
        if (!this.isEditMode && this.dynamicForm && this.resolvedConfig) {
          const merged = mergeCompanyCandidateBlockCreateDefaults(
            flattenDynamicFormValues(this.dynamicForm),
            company,
          );
          patchDynamicForm(this.dynamicForm, merged, this.resolvedConfig);
        }
        if (this.dynamicForm && this.resolvedConfig) {
          applyCompanyCandidateBlockMasterPolicy(this.dynamicForm, company);
          refreshDynamicValidators(this.dynamicForm, this.resolvedConfig);
        }
      });
  }

  /** Preselect lowest-id recruiter group membership for create flow. */
  private applyDefaultRecruiterGroup(
    preservedValues: Record<string, unknown>,
    countryId: number | null | undefined,
  ): void {
    if (this.isRecruiterGroupReadOnly()) {
      return;
    }
    const existing = preservedValues['recruiterGroupId'];
    if (existing != null && existing !== '') {
      this.defaultRecruiterGroupId = typeof existing === 'number' ? existing : Number(existing);
      return;
    }
    const control = this.findDynamicControl('recruiterGroupId');
    if (control && control.value != null && control.value !== '') {
      this.defaultRecruiterGroupId = Number(control.value);
      return;
    }
    this.recruiterGroupService
      .listMine(countryId ?? null)
      .pipe(
        catchError(() => of([] as { id: number }[])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((groups) => {
        if (!groups.length) {
          return;
        }
        const defaultId = groups[0].id;
        this.defaultRecruiterGroupId = defaultId;
        const target = this.findDynamicControl('recruiterGroupId');
        if (target && (target.value == null || target.value === '')) {
          target.setValue(defaultId);
        }
      });
  }

  private deactivateDynamicWizard(preservedValues: Record<string, unknown> = {}): void {
    this.suppressScopeResolve = true;
    this.dynamicUiStop$.next();
    this.useDynamicWizard = false;
    this.resolvedConfig = null;
    this.dynamicForm = null;
    this.applyPreservedValuesToLegacy(preservedValues);
    this.suppressScopeResolve = false;
  }

  private applyPreservedValuesToLegacy(values: Record<string, unknown>): void {
    const asNumber = (key: string): number | null => {
      const raw = values[key];
      return typeof raw === 'number' ? raw : null;
    };
    const asString = (key: string, fallback = ''): string => {
      const raw = values[key];
      return typeof raw === 'string' ? raw : fallback;
    };
    const countryId = asNumber('countryId');
    const coverageTypeId = asNumber('coverageTypeId');
    this.clientForm.patchValue(
      {
        countryId,
        coverageTypeId,
        requisitionTypeId: asNumber('requisitionTypeId'),
        ot: asString('ot'),
        clientKey: asString('clientKey'),
        legalName: asString('legalName'),
        contactName: asString('contactName'),
        clientPosition: asString('clientPosition') || asString('clientContactPosition'),
      },
      { emitEvent: false },
    );
    this.generalForm.patchValue(
      {
        generalNotes: asString('generalNotes'),
        contractTypeId: asNumber('contractTypeId'),
        shiftId: asNumber('shiftId'),
        salary: formatMoneyDisplay(values['salary']) || '0.00',
        workDays: asString('workDays', 'L-V'),
      },
      { emitEvent: false },
    );
    this.manpowerForm.patchValue(
      {
        positionsCount:
          typeof values['positionsCount'] === 'number' ? (values['positionsCount'] as number) : 1,
        headcount: typeof values['headcount'] === 'number' ? (values['headcount'] as number) : 1,
        budgetType:
          values['budgetType'] === 'EXTERNAL' || values['budgetType'] === 'INTERNAL'
            ? (values['budgetType'] as 'INTERNAL' | 'EXTERNAL')
            : 'INTERNAL',
        startDate: formatDateToIso(values['startDate']) ?? '',
      },
      { emitEvent: false },
    );
    this.hiringForm.patchValue(
      {
        hiringContractTypeId: asNumber('hiringContractTypeId'),
        benefitId: asNumber('benefitId'),
        probationDays:
          typeof values['probationDays'] === 'number' ? (values['probationDays'] as number) : 30,
      },
      { emitEvent: false },
    );
    this.languagesForm.patchValue(
      {
        primaryLanguageId: asNumber('primaryLanguageId'),
        secondaryLanguageId: asNumber('secondaryLanguageId'),
        languageLevelId: asNumber('languageLevelId'),
      },
      { emitEvent: false },
    );
    this.addressForm.patchValue(
      {
        address: asString('address') || asString('addressLine'),
        stateId: asNumber('stateId'),
        municipalityId: asNumber('municipalityId'),
        postalCode: asString('postalCode'),
        neighborhoodId: asNumber('neighborhoodId'),
        city: asString('city'),
      },
      { emitEvent: false },
    );
    this.requirementsForm.patchValue(
      {
        requirements: asString('requirements'),
        educationLevelId: asNumber('educationLevelId'),
        experienceYears:
          typeof values['experienceYears'] === 'number' ? (values['experienceYears'] as number) : 2,
      },
      { emitEvent: false },
    );
    if (Array.isArray(values['documentTypeIds'])) {
      this.selectedDocumentTypeIds.setValue(values['documentTypeIds'] as number[]);
    }
    if (countryId != null) {
      this.loadCountryCatalogs(countryId);
      this.loadAddressStates(countryId);
    }
  }

  private getDynamicScalarValue(fieldKey: string): number | null {
    if (!this.dynamicForm || !this.resolvedConfig) {
      return null;
    }
    for (const step of this.resolvedConfig.steps) {
      const stepGroup = this.dynamicForm.get(step.stepKey) as FormGroup | null;
      const control = stepGroup?.get(fieldKey);
      if (control) {
        return control.value as number | null;
      }
    }
    return null;
  }

  private setupCountryCascade(): void {
    this.clientForm.controls.countryId.valueChanges
      .pipe(
        filter((id): id is number => id != null),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((countryId) => {
        if (this.suppressCountryCascade) {
          this.loadCountryCatalogs(countryId);
          this.loadAddressStates(countryId);
          return;
        }
        this.clientForm.patchValue({ coverageTypeId: null, requisitionTypeId: null }, { emitEvent: false });
        this.generalForm.patchValue({ shiftId: null, contractTypeId: null }, { emitEvent: false });
        this.hiringForm.patchValue({ benefitId: null, hiringContractTypeId: null }, { emitEvent: false });
        this.requirementsForm.patchValue({ educationLevelId: null }, { emitEvent: false });
        this.languagesForm.patchValue({ languageLevelId: null }, { emitEvent: false });
        this.selectedDocumentTypeIds.setValue([]);
        this.resetAddressGeo();
        this.loadCountryCatalogs(countryId);
        this.loadAddressStates(countryId);
      });
  }

  private setupAddressCascade(): void {
    this.addressForm.controls.stateId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((stateId) => {
      this.resetAddressMunicipalities();
      this.resetAddressNeighborhoods();
      if (stateId == null) {
        this.addressForm.controls.municipalityId.disable();
        return;
      }
      this.addressForm.controls.municipalityId.enable();
      this.loadAddressMunicipalities(stateId);
    });

    this.addressForm.controls.municipalityId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((municipalityId) => {
      this.resetAddressNeighborhoods();
      if (municipalityId == null) {
        return;
      }
      const municipality = this.municipalities.find((m) => m.id === municipalityId);
      this.addressForm.patchValue({ city: municipality?.name ?? '' }, { emitEvent: false });
      const postalCode = this.addressForm.controls.postalCode.value;
      if (postalCode.length >= 4) {
        this.loadAddressNeighborhoods(postalCode);
      }
    });

    this.addressForm.controls.postalCode.valueChanges
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        filter((cp) => !!cp && cp.length >= 4),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((postalCode) => {
        this.resetAddressNeighborhoods();
        this.loadAddressNeighborhoods(postalCode);
      });
  }

  private loadAddressStates(countryId: number): void {
    this.loadingGeo.states = true;
    this.addressForm.controls.stateId.enable();
    this.geographyService.listStates(countryId).subscribe({
      next: (items) => {
        this.states = items;
        this.loadingGeo.states = false;
      },
      error: (err) => {
        this.states = [];
        this.loadingGeo.states = false;
        this.feedback.showApiError(err, { fallbackMessage: REQUISITION_WIZARD_LOAD_STATES_ERROR });
      },
    });
  }

  private loadAddressMunicipalities(stateId: number): void {
    this.loadingGeo.municipalities = true;
    this.geographyService.listMunicipalities(stateId).subscribe({
      next: (items) => {
        this.municipalities = items;
        this.loadingGeo.municipalities = false;
      },
      error: (err) => {
        this.municipalities = [];
        this.loadingGeo.municipalities = false;
        this.feedback.showApiError(err, { fallbackMessage: REQUISITION_WIZARD_LOAD_MUNICIPALITIES_ERROR });
      },
    });
  }

  private loadAddressNeighborhoods(postalCode: string): void {
    this.loadingGeo.neighborhoods = true;
    this.addressForm.controls.neighborhoodId.disable();
    this.geographyService.listNeighborhoodsByPostalCode(postalCode).subscribe({
      next: (items) => {
        this.neighborhoods = items;
        this.loadingGeo.neighborhoods = false;
        if (items.length) {
          this.addressForm.controls.neighborhoodId.enable();
        } else {
          this.feedback.showInfo(FEEDBACK_GENERIC_INFO_TITLE, REQUISITION_WIZARD_NO_NEIGHBORHOODS);
        }
      },
      error: (err) => {
        this.loadingGeo.neighborhoods = false;
        this.feedback.showApiError(err, { fallbackMessage: REQUISITION_WIZARD_LOAD_NEIGHBORHOODS_ERROR });
      },
    });
  }

  private resetAddressGeo(): void {
    this.states = [];
    this.municipalities = [];
    this.neighborhoods = [];
    this.addressForm.patchValue(
      { stateId: null, municipalityId: null, neighborhoodId: null, city: '', postalCode: '' },
      { emitEvent: false },
    );
    this.addressForm.controls.stateId.disable();
    this.addressForm.controls.municipalityId.disable();
    this.addressForm.controls.neighborhoodId.disable();
  }

  private resetAddressMunicipalities(): void {
    this.municipalities = [];
    this.addressForm.controls.municipalityId.disable();
    this.addressForm.patchValue({ municipalityId: null, city: '' }, { emitEvent: false });
  }

  private resetAddressNeighborhoods(): void {
    this.neighborhoods = [];
    this.addressForm.controls.neighborhoodId.disable();
    this.addressForm.patchValue({ neighborhoodId: null }, { emitEvent: false });
  }

  private loadCountryCatalogs(countryId: number): void {
    // Dynamic wizard loads options per field via WizardFieldCatalogService (cached).
    if (this.useDynamicWizard) {
      return;
    }
    this.loadCoverageTypes(countryId);
    this.loadShifts(countryId);
    this.loadBenefits(countryId);
    this.loadDocumentTypes(countryId);
    this.loadEducationLevels(countryId);
    this.loadContractTypes(countryId);
    this.loadLanguageLevels(countryId);
    this.loadRequisitionTypes(countryId);
  }

  private loadCoverageTypes(countryId: number): void {
    this.loadingCatalog.coverageTypes = true;
    this.catalogService.listCoverageTypes(countryId).subscribe({
      next: (items) => {
        this.coverageTypes = items;
        this.loadingCatalog.coverageTypes = false;
      },
      error: () => {
        this.coverageTypes = [];
        this.loadingCatalog.coverageTypes = false;
      },
    });
  }

  private loadShifts(countryId: number): void {
    this.loadingCatalog.shifts = true;
    this.catalogService.listShifts(countryId).subscribe({
      next: (items) => {
        this.shifts = items;
        this.loadingCatalog.shifts = false;
      },
      error: () => {
        this.shifts = [];
        this.loadingCatalog.shifts = false;
      },
    });
  }

  private loadBenefits(countryId: number): void {
    this.loadingCatalog.benefits = true;
    this.catalogService.listBenefits(countryId).subscribe({
      next: (items) => {
        this.benefits = items;
        this.loadingCatalog.benefits = false;
      },
      error: () => {
        this.benefits = [];
        this.loadingCatalog.benefits = false;
      },
    });
  }

  private loadDocumentTypes(countryId: number): void {
    this.loadingCatalog.documentTypes = true;
    this.catalogService.listDocumentTypes(countryId).subscribe({
      next: (items) => {
        this.documentTypes = items;
        this.loadingCatalog.documentTypes = false;
      },
      error: () => {
        this.documentTypes = [];
        this.loadingCatalog.documentTypes = false;
      },
    });
  }

  private loadEducationLevels(countryId: number): void {
    this.loadingCatalog.educationLevels = true;
    this.catalogService.listEducationLevels(countryId).subscribe({
      next: (items) => {
        this.educationLevels = items;
        this.loadingCatalog.educationLevels = false;
      },
      error: () => {
        this.educationLevels = [];
        this.loadingCatalog.educationLevels = false;
      },
    });
  }

  private loadContractTypes(countryId: number): void {
    this.loadingCatalog.contractTypes = true;
    this.catalogService.listContractTypes(countryId).subscribe({
      next: (items) => {
        this.contractTypes = items;
        this.loadingCatalog.contractTypes = false;
      },
      error: () => {
        this.contractTypes = [];
        this.loadingCatalog.contractTypes = false;
      },
    });
  }

  private loadRequisitionTypes(countryId: number): void {
    this.loadingCatalog.requisitionTypes = true;
    this.catalogService.listRequisitionTypes(countryId).subscribe({
      next: (items) => {
        this.requisitionTypes = items;
        this.loadingCatalog.requisitionTypes = false;
      },
      error: () => {
        this.requisitionTypes = [];
        this.loadingCatalog.requisitionTypes = false;
      },
    });
  }

  private loadLanguageLevels(countryId: number): void {
    this.loadingCatalog.languageLevels = true;
    this.catalogService.listLanguageLevels(countryId).subscribe({
      next: (items) => {
        this.languageLevels = items;
        this.loadingCatalog.languageLevels = false;
      },
      error: () => {
        this.languageLevels = [];
        this.loadingCatalog.languageLevels = false;
      },
    });
  }

  private loadPositionForEdit(id: number): void {
    this.loadingPosition = true;
    this.positionService.getById(id).subscribe({
      next: (position) => {
        this.editPositionId = id;
        this.requisitionNo = position.requisitionNo;
        this.loadedQuestionnaireMeta = position.questionnaire
          ? {
              aiProfileId: position.questionnaire.aiProfileId ?? null,
              aiProfileSlug: position.questionnaire.aiProfileSlug ?? null,
              aiPublicUrl: position.questionnaire.aiPublicUrl ?? null,
              questionnaireId: position.questionnaire.questionnaireId ?? null,
            }
          : null;
        this.dynamicWizardService.resolve(position.countryId, position.coverageTypeId).subscribe({
          next: (config) => {
            this.activeScopeKey = `${position.countryId}:${position.coverageTypeId}`;
            if (config) {
              this.activateDynamicWizard(config);
              this.hydrateDynamicForms(position, config);
            } else {
              this.deactivateDynamicWizard();
              this.hydrateForms(position);
            }
          },
          error: () => {
            this.activeScopeKey = `${position.countryId}:${position.coverageTypeId}`;
            this.deactivateDynamicWizard();
            this.hydrateForms(position);
          },
        });
      },
      error: (err) => {
        this.loadingPosition = false;
        this.feedback.showApiError(err, { fallbackMessage: REQUISITION_WIZARD_LOAD_POSITION_ERROR });
        this.router.navigate(['/positions']);
      },
    });
  }

  private hydrateDynamicForms(position: PositionDetail, config: ResolvedRequisitionFormConfig): void {
    this.suppressCountryCascade = true;
    if (!this.dynamicForm) {
      this.dynamicForm = this.dynamicWizardService.buildForm(config);
    }
    const values = hydrateDynamicFormValues(position, config);
    patchDynamicForm(this.dynamicForm, values, config);
    this.suppressCountryCascade = false;
    this.loadingPosition = false;
    // Hydrate may leave AI fields empty; re-apply company profile defaults into empties only.
    queueMicrotask(() => {
      this.dynamicStepCmps?.forEach((cmp) => cmp.refreshAiInterviewPrefillFromProfile());
    });
  }

  private hydrateForms(position: PositionDetail): void {
    this.suppressCountryCascade = true;
    forkJoin({
      coverageTypes: this.catalogService.listCoverageTypes(position.countryId),
      shifts: this.catalogService.listShifts(position.countryId),
      benefits: this.catalogService.listBenefits(position.countryId),
      documentTypes: this.catalogService.listDocumentTypes(position.countryId),
      educationLevels: this.catalogService.listEducationLevels(position.countryId),
      contractTypes: this.catalogService.listContractTypes(position.countryId),
      languageLevels: this.catalogService.listLanguageLevels(position.countryId),
      requisitionTypes: this.catalogService.listRequisitionTypes(position.countryId),
      states: this.geographyService.listStates(position.countryId),
    })
      .pipe(
        switchMap((catalogs) => {
          this.coverageTypes = catalogs.coverageTypes;
          this.shifts = catalogs.shifts;
          this.benefits = catalogs.benefits;
          this.documentTypes = catalogs.documentTypes;
          this.educationLevels = catalogs.educationLevels;
          this.contractTypes = catalogs.contractTypes;
          this.languageLevels = catalogs.languageLevels;
          this.requisitionTypes = catalogs.requisitionTypes;
          this.states = catalogs.states;
          this.addressForm.controls.stateId.enable();
          return this.geographyService.listMunicipalities(position.stateId);
        }),
        switchMap((municipalities) => {
          this.municipalities = municipalities;
          this.addressForm.controls.municipalityId.enable();
          return this.geographyService.listNeighborhoodsByPostalCode(position.postalCode);
        }),
      )
      .subscribe({
        next: (neighborhoods) => {
          this.neighborhoods = neighborhoods;
          if (neighborhoods.length) {
            this.addressForm.controls.neighborhoodId.enable();
          }
          this.clientForm.patchValue({
            countryId: position.countryId,
            requisitionTypeId: position.requisitionTypeId,
            coverageTypeId: position.coverageTypeId,
            ot: position.ot,
            clientKey: position.clientKey,
            legalName: position.legalName,
            contactName: position.contactName,
            clientPosition: position.clientPosition,
          });
          this.generalForm.patchValue({
            generalNotes: position.generalNotes ?? '',
            contractTypeId: position.contractTypeId,
            shiftId: position.shiftId,
            salary: formatMoneyDisplay(position.salary) || '0.00',
            workDays: position.workDays,
          });
          this.manpowerForm.patchValue({
            positionsCount: position.positionsCount,
            headcount: position.headcount,
            budgetType:
              position.budgetType === 'EXTERNAL' || position.budgetType === 'INTERNAL'
                ? position.budgetType
                : 'INTERNAL',
            startDate: formatDateToIso(position.startDate) ?? '',
          });
          this.hiringForm.patchValue({
            hiringContractTypeId: position.hiringContractTypeId,
            benefitId: position.benefitId,
            probationDays: position.probationDays,
          });
          this.languagesForm.patchValue({
            primaryLanguageId: position.primaryLanguageId,
            secondaryLanguageId: position.secondaryLanguageId,
            languageLevelId: position.languageLevelId,
          });
          this.addressForm.patchValue(
            {
              address: position.address,
              stateId: position.stateId,
              municipalityId: position.municipalityId,
              postalCode: position.postalCode,
              neighborhoodId: position.neighborhoodId,
              city: position.city,
            },
            { emitEvent: false },
          );
          this.requirementsForm.patchValue({
            requirements: position.requirements,
            educationLevelId: position.educationLevelId,
            experienceYears: position.experienceYears,
          });
          this.selectedDocumentTypeIds.setValue(position.documentTypeIds ?? []);
          this.suppressCountryCascade = false;
          this.loadingPosition = false;
        },
        error: (err) => {
          this.suppressCountryCascade = false;
          this.loadingPosition = false;
          this.feedback.showApiError(err, { fallbackMessage: REQUISITION_WIZARD_LOAD_CATALOGS_ERROR });
        },
      });
  }

  isDocumentTypeSelected(id: number): boolean {
    return this.selectedDocumentTypeIds.value.includes(id);
  }

  toggleDocumentType(id: number, checked: boolean): void {
    const current = this.selectedDocumentTypeIds.value;
    this.selectedDocumentTypeIds.setValue(
      checked ? [...current, id] : current.filter((itemId) => itemId !== id),
    );
  }

  private buildDynamicPayload(): CreatePositionRequest {
    if (!this.dynamicForm || !this.resolvedConfig) {
      throw new Error('Dynamic wizard not ready');
    }
    const payload = buildDynamicCreatePayload(
      this.dynamicWizardService.getFlatValues(this.dynamicForm),
      this.resolvedConfig,
      this.isEditMode,
    );
    if (payload.questionnaire && this.loadedQuestionnaireMeta) {
      payload.questionnaire = {
        ...payload.questionnaire,
        aiProfileId:
          payload.questionnaire.aiProfileId ?? this.loadedQuestionnaireMeta.aiProfileId ?? null,
        aiProfileSlug:
          payload.questionnaire.aiProfileSlug ?? this.loadedQuestionnaireMeta.aiProfileSlug ?? null,
        aiPublicUrl:
          payload.questionnaire.aiPublicUrl ?? this.loadedQuestionnaireMeta.aiPublicUrl ?? null,
        questionnaireId:
          payload.questionnaire.questionnaireId ??
          this.loadedQuestionnaireMeta.questionnaireId ??
          null,
      };
    }
    if (
      !this.isEditMode &&
      !this.isRecruiterGroupReadOnly() &&
      payload.recruiterGroupId == null &&
      this.defaultRecruiterGroupId != null
    ) {
      return { ...payload, recruiterGroupId: this.defaultRecruiterGroupId };
    }
    return payload;
  }

  private isRecruiterGroupReadOnly(): boolean {
    if (!this.resolvedConfig) {
      return false;
    }
    const field = findResolvedField(this.resolvedConfig, 'recruiterGroupId');
    return field != null && isFieldReadOnly(field);
  }

  private buildCreatePayload(): CreatePositionRequest {
    const address = this.addressForm.getRawValue();
    const client = this.clientForm.getRawValue();
    const general = this.generalForm.getRawValue();
    const manpower = this.manpowerForm.getRawValue();
    const hiring = this.hiringForm.getRawValue();
    const languages = this.languagesForm.getRawValue();
    const requirements = this.requirementsForm.getRawValue();

    return {
      countryId: client.countryId!,
      brandId: null,
      requisitionTypeId: client.requisitionTypeId!,
      coverageTypeId: client.coverageTypeId!,
      ot: client.ot,
      clientKey: client.clientKey,
      legalName: client.legalName,
      contactName: client.contactName,
      clientPosition: client.clientPosition,
      generalNotes: general.generalNotes,
      contractTypeId: general.contractTypeId!,
      shiftId: general.shiftId!,
      salary: roundMoneyToTwoDecimals(general.salary) ?? 0,
      workDays: general.workDays,
      positionsCount: manpower.positionsCount,
      headcount: manpower.headcount,
      budgetType: manpower.budgetType,
      startDate: formatDateToIso(manpower.startDate) ?? '',
      hiringContractTypeId: hiring.hiringContractTypeId!,
      benefitId: hiring.benefitId!,
      probationDays: hiring.probationDays,
      primaryLanguageId: languages.primaryLanguageId!,
      secondaryLanguageId: languages.secondaryLanguageId,
      languageLevelId: languages.languageLevelId!,
      address: address.address,
      stateId: address.stateId!,
      municipalityId: address.municipalityId!,
      postalCode: address.postalCode,
      neighborhoodId: address.neighborhoodId!,
      city: address.city,
      requirements: requirements.requirements,
      educationLevelId: requirements.educationLevelId!,
      experienceYears: requirements.experienceYears,
      documentTypeIds: this.selectedDocumentTypeIds.value,
    };
  }

  save(): void {
    if (this.useDynamicWizard) {
      this.saveDynamic();
      return;
    }
    const forms = [
      this.clientForm,
      this.generalForm,
      this.manpowerForm,
      this.hiringForm,
      this.languagesForm,
      this.addressForm,
      this.requirementsForm,
    ];
    if (forms.some((f) => f.invalid)) {
      forms.forEach((f) => f.markAllAsTouched());
      const firstInvalid = forms.findIndex((f) => f.invalid);
      if (firstInvalid >= 0) {
        this.goToStaticStep(firstInvalid);
      }
      this.feedback.showWarning(FEEDBACK_GENERIC_WARNING_TITLE, REQUISITION_WIZARD_VALIDATION_REQUIRED);
      return;
    }
    this.persistPosition(() => this.buildCreatePayload());
  }

  private saveDynamic(): void {
    if (!this.dynamicForm || !this.resolvedConfig) {
      return;
    }
    // Sync validators before checking (service.refreshValidators is async via catalog load).
    refreshDynamicValidators(this.dynamicForm, this.resolvedConfig);
    this.dynamicWizardService.refreshValidators(this.dynamicForm, this.resolvedConfig);
    if (this.dynamicForm.invalid) {
      this.dynamicForm.markAllAsTouched();
      // Material step errors / linear checks also look at `interacted`.
      this.dynamicStepper?.steps?.forEach((step) => {
        step.interacted = true;
      });
      const steps = this.resolvedConfig.steps;
      const firstInvalid = steps.findIndex((step) => this.dynamicStepForm(step.stepKey).invalid);
      if (firstInvalid >= 0) {
        this.goToDynamicStep(firstInvalid);
        this.focusFirstInvalidDynamicField(steps[firstInvalid].stepKey);
      }
      this.feedback.showWarning(FEEDBACK_GENERIC_WARNING_TITLE, REQUISITION_WIZARD_VALIDATION_REQUIRED);
      return;
    }
    this.persistPosition(() => this.buildDynamicPayload());
  }

  private persistPosition(buildPayload: () => CreatePositionRequest): void {
    if (this.creating) {
      return;
    }
    this.creating = true;
    const payload = buildPayload();
    const request$ =
      this.isEditMode && this.editPositionId != null
        ? this.positionService.update(this.editPositionId, payload)
        : this.positionService.create(payload);

    request$.subscribe({
      next: (response) => {
        const positionId = response?.id ?? this.editPositionId;
        const pendingFile = this.takePendingAiProfileImageFile();
        if (pendingFile && positionId != null) {
          this.positionService.uploadAiInterviewProfileImage(positionId, pendingFile).subscribe({
            next: (uploadResponse) => {
              this.applyAiProfileImageUploadResponse(uploadResponse);
              this.finishPersistSuccess();
            },
            error: (err) => {
              this.creating = false;
              this.feedback.showApiError(err, {
                fallbackMessage: REQUISITION_WIZARD_AI_PROFILE_IMAGE_UPLOAD_ERROR,
              });
              this.router.navigate(['/positions']);
            },
          });
          return;
        }
        this.finishPersistSuccess();
      },
      error: (err) => {
        this.creating = false;
        this.feedback.showApiError(err, {
          fallbackMessage: this.isEditMode
            ? REQUISITION_WIZARD_SAVE_ERROR_UPDATE
            : REQUISITION_WIZARD_SAVE_ERROR_CREATE,
        });
      },
    });
  }

  private finishPersistSuccess(): void {
    this.creating = false;
    this.feedback.showSuccess(
      this.isEditMode ? REQUISITION_WIZARD_SAVE_SUCCESS_UPDATE : REQUISITION_WIZARD_SAVE_SUCCESS_CREATE,
    );
    this.router.navigate(['/positions']);
  }

  private takePendingAiProfileImageFile(): File | null {
    for (const step of this.dynamicStepCmps ?? []) {
      if (step.hasPendingAiProfileImageFile()) {
        return step.takePendingAiProfileImageFile();
      }
    }
    return null;
  }

  private applyAiProfileImageUploadResponse(response: {
    storageKey: string;
    extension: string;
    previewUrl?: string | null;
    fileName?: string | null;
  }): void {
    for (const step of this.dynamicStepCmps ?? []) {
      step.applyAiProfileImageUploadResponse(response);
    }
  }

  create(): void {
    this.save();
  }

  cancel(): void {
    this.router.navigate(['/positions']);
  }
}
