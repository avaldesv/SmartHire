import { Component, computed, DestroyRef, effect, inject, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormArray, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { PageEvent } from '@angular/material/paginator';
import { ShPaginatorComponent } from '../../../shared/components/paginator/sh-paginator.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router } from '@angular/router';
import { FeedbackDialogService } from '../../../core/feedback/feedback-dialog.service';
import { COMMON_CLEAR_FILTERS, COMMON_SEARCH } from '../../../core/i18n/common-labels';
import { FEEDBACK_GENERIC_WARNING_TITLE } from '../../../core/i18n/feedback-labels';
import { NOTIFICATIONS_NEW_BUTTON } from '../../../core/i18n/notifications-labels';
import { ApiErrorTranslationService } from '../../../core/services/api-error-translation.service';
import { CatalogCareerService } from '../../../core/services/catalog-career.service';
import { CatalogBenefitService } from '../../../core/services/catalog-benefit.service';
import { CatalogBrandService } from '../../../core/services/catalog-brand.service';
import { CatalogClientService } from '../../../core/services/catalog-client.service';
import { CatalogCompanyService } from '../../../core/services/catalog-company.service';
import { CompanyIntegrationsService } from '../../../core/services/company-integrations.service';
import { SocialPlatformApiService } from '../../../core/services/social-platform-api.service';
import { CompanySocialPlatformItem } from '../../../shared/models/social-platform.model';
import { EvaluatestApiService, EvaluatestCredentials } from '../../../core/services/evaluatest-api.service';
import {
  CompanyExamModalityItem,
  ExamModalityApiService,
  examModalityShowsExternalConfig,
  UpsertCompanyExamModalityItemRequest,
  UpsertCompanyExamModalitiesRequest,
} from '../../../core/services/exam-modality-api.service';
import { CompanyIntegrations } from '../../../shared/models/company-integrations.model';
import {
  COMPANY_BTN_CANCEL,
  COMPANY_BTN_SAVE,
  COMPANY_CHANNEL_EMAIL,
  COMPANY_CHANNEL_WHATSAPP,
  COMPANY_COL_API_KEY,
  COMPANY_COL_DESCRIPTION,
  COMPANY_COL_SERVICE,
  COMPANY_DIALOG_SUBTITLE,
  COMPANY_EMAIL_FOOTNOTE,
  COMPANY_EVAL_FOOTNOTE,
  COMPANY_EVAL_SECRET_HINT,
  COMPANY_FIELD_COLORS,
  COMPANY_FIELD_ENABLED,
  COMPANY_FIELD_EVAL_BASE_URL,
  COMPANY_FIELD_EVAL_FOLDER,
  COMPANY_FIELD_EVAL_PASSWORD,
  COMPANY_FIELD_EVAL_SUBSCRIPTION_KEY,
  COMPANY_FIELD_EVAL_UNITY,
  COMPANY_FIELD_EVAL_USER_EMAIL,
  COMPANY_FIELD_MAIL_FROM,
  COMPANY_FIELD_SMTP_HOST,
  COMPANY_FIELD_SMTP_PASSWORD,
  COMPANY_FIELD_SMTP_PORT,
  COMPANY_FIELD_SMTP_USER,
  COMPANY_FIELD_TAX_ID,
  COMPANY_FIELD_URL_OVERRIDE,
  COMPANY_FIELD_WA_BASE_URL,
  COMPANY_FIELD_WA_BEARER,
  COMPANY_FIELD_WA_INSTANCE_ID,
  COMPANY_FIELD_WA_INSTANCE_TOKEN,
  COMPANY_SECTION_CHANNELS,
  COMPANY_SECTION_DOC_SERVICES,
  COMPANY_SECTION_SOCIAL,
  COMPANY_SOCIAL_HINT,
  COMPANY_SECTION_EVALUATEST,
  COMPANY_SECTION_EXAM_MODALITIES,
  COMPANY_SECTION_GENERAL,
  COMPANY_NAV_ARIA,
  COMPANY_EXAM_MODALITY_FIELD_BASE_URL,
  COMPANY_EXAM_MODALITY_FIELD_INSTRUCTIONS,
  COMPANY_EXAM_MODALITY_FIELD_LINK_TOKEN,
  COMPANY_EXAM_MODALITY_FIELD_MODEL,
  COMPANY_EXAM_MODALITY_FIELD_OWNER_ID,
  COMPANY_EXAM_MODALITY_FIELD_PROFILE_TOKEN,
  COMPANY_EXAM_MODALITY_FIELD_SHOW_TRANSCRIPTION,
  COMPANY_EXAM_MODALITY_INSERT_VARIABLE,
  COMPANY_EXAM_MODALITY_INSTRUCTIONS_HINT,
  COMPANY_EXAM_MODALITY_FOOTNOTE,
  COMPANY_EXAM_MODALITY_SECRET_HINT,
  COMPANY_EXAM_MODALITY_VARIABLES_HINT,
  COMPANY_EXAM_MODALITY_VARIABLES_LABEL,
} from '../../../core/i18n/company-integrations-labels';
import {
  COMPANY_FIELD_HIRED_BLOCK_DAYS,
  COMPANY_FIELD_HIRED_BLOCK_ENABLED,
  COMPANY_FIELD_NON_HIRED_BLOCK_ENABLED,
  COMPANY_HIRED_BLOCK_DAYS_ERROR,
  COMPANY_HIRED_BLOCK_DAYS_HINT,
  COMPANY_NON_HIRED_BLOCK_HELP,
  COMPANY_SECTION_CANDIDATE_BLOCK,
} from '../../../core/i18n/company-candidate-block-labels';
import { nonNegativeIntegerValidator } from '../../../shared/utils/non-negative-integer.validator';
import { forkJoin, of, switchMap } from 'rxjs';
import { CatalogCoverageCategoryService } from '../../../core/services/catalog-coverage-category.service';
import { CatalogCoverageCategory } from '../../../shared/models/catalog-coverage-category.model';
import { CatalogCharacteristicService } from '../../../core/services/catalog-characteristic.service';
import { CatalogCharacteristic } from '../../../shared/models/catalog-characteristic.model';
import { CatalogCategoryService } from '../../../core/services/catalog-category.service';
import { CatalogGeneralCategoryService } from '../../../core/services/catalog-general-category.service';
import { CatalogCategory } from '../../../shared/models/catalog-category.model';
import { CatalogGeneralCategory } from '../../../shared/models/catalog-general-category.model';
import { CatalogMaritalStatusService } from '../../../core/services/catalog-marital-status.service';
import { CatalogMaritalStatus } from '../../../shared/models/catalog-marital-status.model';
import { CatalogExperienceLevelService } from '../../../core/services/catalog-experience-level.service';
import { CatalogExperienceLevel } from '../../../shared/models/catalog-experience-level.model';
import { CatalogToolService } from '../../../core/services/catalog-tool.service';
import { CatalogTool } from '../../../shared/models/catalog-tool.model';
import { CatalogWorkScheduleService } from '../../../core/services/catalog-work-schedule.service';
import { CatalogWorkSchedule } from '../../../shared/models/catalog-work-schedule.model';
import { CatalogWorkplaceService } from '../../../core/services/catalog-workplace.service';
import { CatalogWorkplace } from '../../../shared/models/catalog-workplace.model';
import { CatalogRequirementService } from '../../../core/services/catalog-requirement.service';
import { CatalogRequirement } from '../../../shared/models/catalog-requirement.model';
import { CatalogResponsibilityLevelService } from '../../../core/services/catalog-responsibility-level.service';
import { CatalogResponsibilityLevel } from '../../../shared/models/catalog-responsibility-level.model';
import { CatalogDisabilityTypeService } from '../../../core/services/catalog-disability-type.service';
import { CatalogDisabilityType } from '../../../shared/models/catalog-disability-type.model';
import { CatalogBusinessUnitService } from '../../../core/services/catalog-business-unit.service';
import { CatalogBusinessUnit } from '../../../shared/models/catalog-business-unit.model';
import { CatalogPositionTypeService } from '../../../core/services/catalog-position-type.service';
import { CatalogPositionType } from '../../../shared/models/catalog-position-type.model';
import { CatalogCompanyAreaService } from '../../../core/services/catalog-company-area.service';
import { CatalogCompanyArea } from '../../../shared/models/catalog-company-area.model';
import { CatalogCompanyDepartmentService } from '../../../core/services/catalog-company-department.service';
import { CatalogCompanyDepartment } from '../../../shared/models/catalog-company-department.model';
import { CatalogBranchService } from '../../../core/services/catalog-branch.service';
import { CatalogBranch } from '../../../shared/models/catalog-branch.model';
import { SecurityRecruiterGroupService } from '../../../core/services/security-recruiter-group.service';
import { WizardFieldCatalogService } from '../../../core/services/wizard-field-catalog.service';
import { SecurityRecruiterGroup, RecruiterGroupUserSummary } from '../../../shared/models/security-recruiter-group.model';
import {
  RecruiterGroupFormDialogComponent,
  RecruiterGroupFormDialogData,
} from './recruiter-group-form-dialog.component';
import { CatalogFormTplDirective } from './catalog-form-tpl.directive';
import { HistoricEmployeeCatalogPanelComponent } from './historic-employee-catalog-panel.component';
import { ShModalActionsDirective } from '../../../shared/components/modal-form/sh-modal-form.component';
import { ShPhoneFieldsComponent } from '../../../shared/components/phone-fields/sh-phone-fields.component';
import {
  CatalogFormDialogShellComponent,
  CatalogFormDialogData,
  CATALOG_FORM_DIALOG_PANEL_CLASS,
} from './catalog-form-dialog-shell.component';
import { CatalogJobPortalService } from '../../../core/services/catalog-job-portal.service';
import { CatalogJobPortal } from '../../../shared/models/catalog-job-portal.model';
import { QuestionnaireQuestionService } from '../../../core/services/questionnaire-question.service';
import { QuestionnaireQuestion } from '../../../shared/models/questionnaire-question.model';
import { CatalogContractTypeService } from '../../../core/services/catalog-contract-type.service';
import { CatalogEducationLevelService } from '../../../core/services/catalog-education-level.service';
import { CatalogLanguageLevelService } from '../../../core/services/catalog-language-level.service';
import { CatalogRequisitionTypeService } from '../../../core/services/catalog-requisition-type.service';
import { CatalogCoverageTypeService } from '../../../core/services/catalog-coverage-type.service';
import { CatalogCurrencyService } from '../../../core/services/catalog-currency.service';
import { CatalogDocumentTypeService } from '../../../core/services/catalog-document-type.service';
import { CatalogFileExtensionService } from '../../../core/services/catalog-file-extension.service';
import { CatalogGenderService } from '../../../core/services/catalog-gender.service';
import { CatalogGeographyService } from '../../../core/services/catalog-geography.service';
import { UserSettingsApiService } from '../../../core/services/user-settings-api.service';
import { CatalogKinshipService } from '../../../core/services/catalog-kinship.service';
import { CatalogCancellationTypeService } from '../../../core/services/catalog-cancellation-type.service';
import { CatalogCancellationReasonService } from '../../../core/services/catalog-cancellation-reason.service';
import { CatalogPositionStatusService } from '../../../core/services/catalog-position-status.service';
import { CatalogLanguageService } from '../../../core/services/catalog-language.service';
import { CatalogShiftService } from '../../../core/services/catalog-shift.service';
import { CatalogCareer } from '../../../shared/models/catalog-career.model';
import { CatalogBenefit } from '../../../shared/models/catalog-benefit.model';
import { CatalogBrand } from '../../../shared/models/catalog-brand.model';
import { CatalogClient } from '../../../shared/models/catalog-client.model';
import { CatalogCompany } from '../../../shared/models/catalog-company.model';
import { PortalLanguage } from '../../../shared/models/portal-language.model';
import { CatalogContractType } from '../../../shared/models/catalog-contract-type.model';
import { CatalogEducationLevel } from '../../../shared/models/catalog-education-level.model';
import { CatalogLanguageLevel } from '../../../shared/models/catalog-language-level.model';
import { CatalogRequisitionType } from '../../../shared/models/catalog-requisition-type.model';
import { CatalogCoverageType } from '../../../shared/models/catalog-coverage-type.model';
import { CatalogCurrency } from '../../../shared/models/catalog-currency.model';
import { CatalogDocumentType } from '../../../shared/models/catalog-document-type.model';
import { CatalogFileExtension } from '../../../shared/models/catalog-file-extension.model';
import { CatalogDocumentProcessingService } from '../../../shared/models/catalog-document-processing-service.model';
import { CatalogCountry, CatalogMunicipality, CatalogNeighborhood, CatalogState } from '../../../shared/models/catalog-geography.model';
import { CatalogGender } from '../../../shared/models/catalog-gender.model';
import { CatalogKinship } from '../../../shared/models/catalog-kinship.model';
import { CatalogCancellationType } from '../../../shared/models/catalog-cancellation-type.model';
import { CatalogCancellationReason } from '../../../shared/models/catalog-cancellation-reason.model';
import { CatalogPositionStatus } from '../../../shared/models/catalog-position-status.model';
import { CatalogLanguage } from '../../../shared/models/catalog-language.model';
import { CatalogShift } from '../../../shared/models/catalog-shift.model';
import { PermissionService } from '../../../core/services/permission.service';
import { TenantContextService } from '../../../core/services/tenant-context.service';
import { NotificationsAdminComponent } from '../notifications/notifications-admin.component';
import { ScopeBadgeComponent } from '../../../shared/components/scope-badge/scope-badge.component';
import { CatalogListActionsComponent } from './catalog-list-actions.component';
import { CatalogTableImportExportActionsComponent } from './catalog-table-import-export-actions.component';
import { TenantDataScope } from '../../../shared/models/tenant-data-scope.model';
import { canEditScopedRecord } from '../../../shared/utils/tenant-scope.util';
import {
  DEFAULT_PORTAL_ACCENT_COLOR,
  DEFAULT_PORTAL_PRIMARY_COLOR,
  PORTAL_HEX_COLOR_PATTERN,
  PORTAL_SLUG_PATTERN,
  colorPickerValue,
  slugifyCompanyName,
} from '../../../shared/utils/portal-slug.util';
import {
  CATALOG_CATEGORIES,
  CatalogCategoryId,
  CatalogPanelKey,
  ensureValidCatalogSelection,
  getCategoryById,
  resolveVisibleCategories,
} from './catalog-admin.registry';
import {
  CATALOG_COLUMN_AI,
  CATALOG_COLUMN_APPLIES_TO_CAREER,
  CATALOG_COLUMN_CATEGORY,
  CATALOG_COLUMN_COMPANY_AREA,
  CATALOG_COLUMN_CONTACT,
  CATALOG_COLUMN_CORE_APPIAN,
  CATALOG_COLUMN_CORE_ATS,
  CATALOG_COLUMN_DEFAULT_PORTAL_LANGUAGE,
  CATALOG_COLUMN_DENOMINATION,
  CATALOG_COLUMN_CANCELLATION_TYPE,
  CATALOG_COLUMN_EMAIL,
  CATALOG_COLUMN_LEGAL_NAME,
  CATALOG_COLUMN_PHONE,
  CATALOG_COLUMN_POSITION,
  CATALOG_COLUMN_POSTAL_CODE,
  CATALOG_COLUMN_QUESTION,
  CATALOG_COLUMN_REQUIRES_CAREER,
  CATALOG_COLUMN_SORT_ORDER,
  CATALOG_COLUMN_SYMBOL,
  CATALOG_COLUMN_TAX_ID,
  CATALOG_COLUMN_TRADE_NAME,
  CATALOG_COLUMN_TYPE,
  CATALOG_FIELD_ALL_CANCELLATION_TYPES,
  CATALOG_FIELD_ATS_CODE,
  CATALOG_FIELD_BILLING_MESSAGE,
  CATALOG_FIELD_CANCELLATION_TYPE,
  CATALOG_FIELD_COMPANY,
  CATALOG_FIELD_COMPANY_OPTIONAL,
  CATALOG_FIELD_DEFAULT_PORTAL_LANGUAGE,
  CATALOG_FIELD_DOCUMENT_TYPE,
  CATALOG_FIELD_FEDERAL_STATE,
  CATALOG_FIELD_BANNER_URL,
  CATALOG_FIELD_LOGO_URL,
  CATALOG_FIELD_PORTAL_ACCENT_COLOR,
  CATALOG_FIELD_PORTAL_BRANDING,
  CATALOG_FIELD_PORTAL_PRIMARY_COLOR,
  CATALOG_FIELD_PORTAL_SLUG,
  CATALOG_FIELD_PORTAL_SLUG_ERROR,
  CATALOG_COLUMN_PORTAL_SLUG,
  catalogPortalSlugHint,
  CATALOG_FIELD_MANPOWER_ID,
  CATALOG_FIELD_MUNICIPALITY,
  CATALOG_FIELD_NEIGHBORHOOD,
  CATALOG_FIELD_NO_PURCHASE_ORDER,
  CATALOG_FIELD_POSTAL_CODE,
  CATALOG_FIELD_R3_INTERFACE,
  CATALOG_FIELD_SHORT_DESCRIPTION,
  CATALOG_FIELD_SORT_ORDER,
  CATALOG_FIELD_STATE,
  CATALOG_FIELD_STREET,
  CATALOG_FIELD_VALIDATES_AI,
  CATALOG_FIELD_WS_SIGNATURE,
  CATALOGS_NO,
  CATALOGS_SAVE,
  CATALOGS_SAVING,
  CATALOGS_VALUE,
  CATALOGS_YES,
  getCatalogEntryLabel,
} from '../../../core/i18n/catalog-i18n-labels';
import {
  CATALOG_MSG_DELETE_ERROR,
  CATALOG_MSG_DELETE_SUCCESS,
  CATALOG_MSG_LOAD_FORM_CATEGORIES,
  CATALOG_MSG_LOAD_MUNICIPALITIES_SELECTOR,
  CATALOG_MSG_LOAD_PORTAL_LANGUAGES,
  CATALOG_MSG_LOAD_SINGLE_COMPANY,
  CATALOG_MSG_LOAD_STATES_SELECTOR,
  catalogDeleteConfirm,
  catalogLoadListError,
  catalogSaveError,
  catalogSaveSuccess,
} from '../../../core/i18n/catalog-messages-labels';

import { catalogPanelUi } from '../../../core/i18n/catalog-panel-ui-labels';
import {
  cancellationReasonDisplayName,
  cancellationTypeDisplayName,
} from '../../../core/i18n/catalog-cancellation-labels';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { ShFilterableSelectComponent } from '../../../shared/components/filterable-select/sh-filterable-select.component';

/** Survives locale full-page reload so Catalogs keeps the selected entry (not Gender). */
const CATALOGS_SELECTION_SESSION_KEY = 'sh_catalogs_selection';

@Component({
  selector: 'sh-catalogs-admin',
  standalone: true,
  imports: [
    ShFilterableSelectComponent,
    ReactiveFormsModule,
    MatTabsModule,
    MatTableModule,
    ShPaginatorComponent,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatRadioModule,
    MatDialogModule,
    ScopeBadgeComponent,
    NotificationsAdminComponent,
    CatalogListActionsComponent,
    CatalogTableImportExportActionsComponent,
    CatalogFormTplDirective,
    ShModalActionsDirective,
    HistoricEmployeeCatalogPanelComponent,
    ShPhoneFieldsComponent,
  ],
  templateUrl: './catalogs-admin.component.html',
  styleUrl: './catalogs-admin.component.scss',
})
export class CatalogsAdminComponent implements OnInit {
  private readonly permissions = inject(PermissionService);
  private readonly tenantContext = inject(TenantContextService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private tenantReloadReady = false;
  readonly isGlobalAdmin = computed(() => this.permissions.isGlobalAdmin());

  readonly catalogsYes = CATALOGS_YES;
  readonly catalogsNo = CATALOGS_NO;
  readonly catalogsSaving = CATALOGS_SAVING;
  readonly catalogsSave = CATALOGS_SAVE;
  readonly panelUi = catalogPanelUi;
  readonly clearFiltersLabel = COMMON_CLEAR_FILTERS;
  readonly searchLabel = COMMON_SEARCH;
  readonly colTradeName = CATALOG_COLUMN_TRADE_NAME;
  readonly colTaxId = CATALOG_COLUMN_TAX_ID;
  readonly companyDialogSubtitle = COMPANY_DIALOG_SUBTITLE;
  readonly companySectionGeneral = COMPANY_SECTION_GENERAL;
  readonly companySectionCandidateBlock = COMPANY_SECTION_CANDIDATE_BLOCK;
  readonly companyFieldHiredBlockEnabled = COMPANY_FIELD_HIRED_BLOCK_ENABLED;
  readonly companyFieldHiredBlockDays = COMPANY_FIELD_HIRED_BLOCK_DAYS;
  readonly companyHiredBlockDaysHint = COMPANY_HIRED_BLOCK_DAYS_HINT;
  readonly companyHiredBlockDaysError = COMPANY_HIRED_BLOCK_DAYS_ERROR;
  readonly companyFieldNonHiredBlockEnabled = COMPANY_FIELD_NON_HIRED_BLOCK_ENABLED;
  readonly companyNonHiredBlockHelp = COMPANY_NON_HIRED_BLOCK_HELP;
  readonly companySectionChannels = COMPANY_SECTION_CHANNELS;
  readonly companySectionEvaluatest = COMPANY_SECTION_EVALUATEST;
  readonly companySectionExamModalities = COMPANY_SECTION_EXAM_MODALITIES;
  readonly companySectionDocServices = COMPANY_SECTION_DOC_SERVICES;
  readonly companyNavAria = COMPANY_NAV_ARIA;
  readonly companyExamModalityVariablesLabel = COMPANY_EXAM_MODALITY_VARIABLES_LABEL;
  readonly companyExamModalityVariablesHint = COMPANY_EXAM_MODALITY_VARIABLES_HINT;
  readonly companyExamModalityInsertVariable = COMPANY_EXAM_MODALITY_INSERT_VARIABLE;
  readonly companyInstructionVariables = ['puesto', 'idioma', 'nombreEntrevistador', 'nombreEmpresa'] as const;
  companyActiveSection:
    | 'general'
    | 'candidateBlock'
    | 'channels'
    | 'evaluatest'
    | 'examModalities'
    | 'docServices'
    | 'socialNetworks' = 'general';
  readonly companyNavItems: ReadonlyArray<{
    id: 'general' | 'candidateBlock' | 'channels' | 'evaluatest' | 'examModalities' | 'docServices' | 'socialNetworks';
    label: string;
    icon: string;
  }> = [
    { id: 'general', label: COMPANY_SECTION_GENERAL, icon: 'business' },
    { id: 'candidateBlock', label: COMPANY_SECTION_CANDIDATE_BLOCK, icon: 'block' },
    { id: 'channels', label: COMPANY_SECTION_CHANNELS, icon: 'notifications' },
    { id: 'evaluatest', label: COMPANY_SECTION_EVALUATEST, icon: 'psychology' },
    { id: 'examModalities', label: COMPANY_SECTION_EXAM_MODALITIES, icon: 'quiz' },
    { id: 'docServices', label: COMPANY_SECTION_DOC_SERVICES, icon: 'description' },
    { id: 'socialNetworks', label: COMPANY_SECTION_SOCIAL, icon: 'share' },
  ];
  companySocialPlatforms: CompanySocialPlatformItem[] = [];
  readonly companySectionSocial = COMPANY_SECTION_SOCIAL;
  readonly companySocialHint = COMPANY_SOCIAL_HINT;
  readonly companyChannelEmail = COMPANY_CHANNEL_EMAIL;
  readonly companyChannelWhatsapp = COMPANY_CHANNEL_WHATSAPP;
  readonly companyFieldEnabled = COMPANY_FIELD_ENABLED;
  readonly companyFieldMailFrom = COMPANY_FIELD_MAIL_FROM;
  readonly companyFieldSmtpHost = COMPANY_FIELD_SMTP_HOST;
  readonly companyFieldSmtpPort = COMPANY_FIELD_SMTP_PORT;
  readonly companyFieldSmtpUser = COMPANY_FIELD_SMTP_USER;
  readonly companyFieldSmtpPassword = COMPANY_FIELD_SMTP_PASSWORD;
  readonly companyEmailFootnote = COMPANY_EMAIL_FOOTNOTE;
  readonly companyFieldWaBaseUrl = COMPANY_FIELD_WA_BASE_URL;
  readonly companyFieldWaBearer = COMPANY_FIELD_WA_BEARER;
  readonly companyFieldWaInstanceId = COMPANY_FIELD_WA_INSTANCE_ID;
  readonly companyFieldWaInstanceToken = COMPANY_FIELD_WA_INSTANCE_TOKEN;
  readonly companyFieldEvalBaseUrl = COMPANY_FIELD_EVAL_BASE_URL;
  readonly companyFieldEvalSubscriptionKey = COMPANY_FIELD_EVAL_SUBSCRIPTION_KEY;
  readonly companyFieldEvalUserEmail = COMPANY_FIELD_EVAL_USER_EMAIL;
  readonly companyFieldEvalPassword = COMPANY_FIELD_EVAL_PASSWORD;
  readonly companyFieldEvalFolder = COMPANY_FIELD_EVAL_FOLDER;
  readonly companyFieldEvalUnity = COMPANY_FIELD_EVAL_UNITY;
  readonly companyEvalSecretHint = COMPANY_EVAL_SECRET_HINT;
  readonly companyEvalFootnote = COMPANY_EVAL_FOOTNOTE;
  readonly companyExamModalityBaseUrl = COMPANY_EXAM_MODALITY_FIELD_BASE_URL;
  readonly companyExamModalityProfileToken = COMPANY_EXAM_MODALITY_FIELD_PROFILE_TOKEN;
  readonly companyExamModalityLinkToken = COMPANY_EXAM_MODALITY_FIELD_LINK_TOKEN;
  readonly companyExamModalityOwnerId = COMPANY_EXAM_MODALITY_FIELD_OWNER_ID;
  readonly companyExamModalityModel = COMPANY_EXAM_MODALITY_FIELD_MODEL;
  readonly companyExamModalityInstructionsHint = COMPANY_EXAM_MODALITY_INSTRUCTIONS_HINT;
  readonly companyExamModalityShowTranscription = COMPANY_EXAM_MODALITY_FIELD_SHOW_TRANSCRIPTION;
  readonly companyExamModalityInstructions = COMPANY_EXAM_MODALITY_FIELD_INSTRUCTIONS;
  readonly companyExamModalitySecretHint = COMPANY_EXAM_MODALITY_SECRET_HINT;
  readonly companyExamModalityFootnote = COMPANY_EXAM_MODALITY_FOOTNOTE;
  readonly examModalityShowsExternalConfig = examModalityShowsExternalConfig;
  readonly companyColService = COMPANY_COL_SERVICE;
  readonly companyColDescription = COMPANY_COL_DESCRIPTION;
  readonly companyColApiKey = COMPANY_COL_API_KEY;
  readonly companyFieldUrlOverride = COMPANY_FIELD_URL_OVERRIDE;
  readonly companyFieldTaxId = COMPANY_FIELD_TAX_ID;
  readonly companyFieldColors = COMPANY_FIELD_COLORS;
  readonly companyBtnCancel = COMPANY_BTN_CANCEL;
  readonly companyBtnSave = COMPANY_BTN_SAVE;
  showSmtpPassword = false;
  showWaBearer = false;
  showWaInstanceToken = false;
  showEvalSubscriptionKey = false;
  showEvalPassword = false;
  evaluatestSubscriptionKeyConfigured = false;
  evaluatestPasswordConfigured = false;
  evaluatestFolderName: string | null = null;
  evaluatestUnityId: number | null = null;
  examModalityProfileTokenVisible: boolean[] = [];
  examModalityLinkTokenVisible: boolean[] = [];
  examModalityProfileTokenConfigured: boolean[] = [];
  examModalityLinkTokenConfigured: boolean[] = [];
  /** Last caret/selection in instructions textarea per modality (survives chip click blur). */
  private examModalityInstructionsCaret: Array<{ start: number; end: number } | null> = [];
  private examModalityInstructionsEls: Array<HTMLTextAreaElement | null> = [];
  docTokenVisible: boolean[] = [];
  readonly colSymbol = CATALOG_COLUMN_SYMBOL;
  readonly colDenomination = CATALOG_COLUMN_DENOMINATION;
  readonly colType = CATALOG_COLUMN_TYPE;
  readonly colAi = CATALOG_COLUMN_AI;
  readonly colRequiresCareer = CATALOG_COLUMN_REQUIRES_CAREER;
  readonly colAppliesToCareer = CATALOG_COLUMN_APPLIES_TO_CAREER;
  readonly colCategory = CATALOG_COLUMN_CATEGORY;
  readonly colQuestion = CATALOG_COLUMN_QUESTION;
  readonly colCoreAts = CATALOG_COLUMN_CORE_ATS;
  readonly colCoreAppian = CATALOG_COLUMN_CORE_APPIAN;
  readonly colPostalCode = CATALOG_COLUMN_POSTAL_CODE;
  readonly colLegalName = CATALOG_COLUMN_LEGAL_NAME;
  readonly colCompanyArea = CATALOG_COLUMN_COMPANY_AREA;
  readonly colContact = CATALOG_COLUMN_CONTACT;
  readonly colDefaultPortalLanguage = CATALOG_COLUMN_DEFAULT_PORTAL_LANGUAGE;
  readonly colPosition = CATALOG_COLUMN_POSITION;
  readonly colPhone = CATALOG_COLUMN_PHONE;
  readonly colEmail = CATALOG_COLUMN_EMAIL;
  readonly colSortOrder = CATALOG_COLUMN_SORT_ORDER;
  readonly colCancellationType = CATALOG_COLUMN_CANCELLATION_TYPE;
  readonly catalogsValue = CATALOGS_VALUE;
  readonly fieldDefaultPortalLanguage = CATALOG_FIELD_DEFAULT_PORTAL_LANGUAGE;
  readonly fieldBillingMessage = CATALOG_FIELD_BILLING_MESSAGE;
  readonly fieldAtsCode = CATALOG_FIELD_ATS_CODE;
  readonly fieldStreet = CATALOG_FIELD_STREET;
  readonly fieldNeighborhood = CATALOG_FIELD_NEIGHBORHOOD;
  readonly fieldMunicipality = CATALOG_FIELD_MUNICIPALITY;
  readonly fieldState = CATALOG_FIELD_STATE;
  readonly fieldLogoUrl = CATALOG_FIELD_LOGO_URL;
  readonly fieldBannerUrl = CATALOG_FIELD_BANNER_URL;
  readonly fieldPortalSlug = CATALOG_FIELD_PORTAL_SLUG;
  readonly fieldPortalSlugError = CATALOG_FIELD_PORTAL_SLUG_ERROR;
  readonly fieldPortalPrimaryColor = CATALOG_FIELD_PORTAL_PRIMARY_COLOR;
  readonly fieldPortalAccentColor = CATALOG_FIELD_PORTAL_ACCENT_COLOR;
  readonly fieldPortalBranding = CATALOG_FIELD_PORTAL_BRANDING;
  readonly colPortalSlug = CATALOG_COLUMN_PORTAL_SLUG;
  readonly defaultPortalPrimaryColor = DEFAULT_PORTAL_PRIMARY_COLOR;
  readonly defaultPortalAccentColor = DEFAULT_PORTAL_ACCENT_COLOR;
  readonly fieldNoPurchaseOrder = CATALOG_FIELD_NO_PURCHASE_ORDER;
  readonly fieldR3Interface = CATALOG_FIELD_R3_INTERFACE;
  readonly fieldWsSignature = CATALOG_FIELD_WS_SIGNATURE;
  readonly fieldDocumentType = CATALOG_FIELD_DOCUMENT_TYPE;
  readonly fieldCompany = CATALOG_FIELD_COMPANY;
  readonly fieldCompanyOptional = CATALOG_FIELD_COMPANY_OPTIONAL;
  readonly fieldShortDescription = CATALOG_FIELD_SHORT_DESCRIPTION;
  readonly fieldFederalState = CATALOG_FIELD_FEDERAL_STATE;
  readonly fieldPostalCode = CATALOG_FIELD_POSTAL_CODE;
  readonly fieldManpowerId = CATALOG_FIELD_MANPOWER_ID;
  readonly fieldValidatesWithAi = CATALOG_FIELD_VALIDATES_AI;
  readonly fieldSortOrder = CATALOG_FIELD_SORT_ORDER;
  readonly fieldCancellationType = CATALOG_FIELD_CANCELLATION_TYPE;
  readonly fieldAllCancellationTypes = CATALOG_FIELD_ALL_CANCELLATION_TYPES;

  readonly categories = CATALOG_CATEGORIES;
  readonly visibleCategories = computed(() => resolveVisibleCategories(this.isGlobalAdmin()));
  categoryTabIndex = 0;
  selectedCatalogIdByCategory: Record<CatalogCategoryId, string> = {
    generales: 'gender',
    cuestionario: 'questionnaireCategory',
    notificaciones: 'messages',
    empresas: 'companyArea',
    portal: 'jobPortal',
    smarthireOps: 'kinship',
  };

  private readonly genderService = inject(CatalogGenderService);
  private readonly kinshipService = inject(CatalogKinshipService);
  private readonly cancellationTypeService = inject(CatalogCancellationTypeService);
  private readonly cancellationReasonService = inject(CatalogCancellationReasonService);
  private readonly positionStatusService = inject(CatalogPositionStatusService);
  private readonly companyService = inject(CatalogCompanyService);
  private readonly companyIntegrationsService = inject(CompanyIntegrationsService);
  private readonly socialPlatformApi = inject(SocialPlatformApiService);
  private readonly evaluatestApi = inject(EvaluatestApiService);
  private readonly examModalityApi = inject(ExamModalityApiService);
  private readonly currencyService = inject(CatalogCurrencyService);
  private readonly careerService = inject(CatalogCareerService);
  private readonly languageService = inject(CatalogLanguageService);
  private readonly shiftService = inject(CatalogShiftService);
  private readonly benefitService = inject(CatalogBenefitService);
  private readonly brandService = inject(CatalogBrandService);
  private readonly educationLevelService = inject(CatalogEducationLevelService);
  private readonly languageLevelService = inject(CatalogLanguageLevelService);
  private readonly requisitionTypeService = inject(CatalogRequisitionTypeService);
  private readonly clientService = inject(CatalogClientService);
  private readonly recruiterGroupService = inject(SecurityRecruiterGroupService);
  private readonly wizardFieldCatalogService = inject(WizardFieldCatalogService);
  private readonly jobPortalService = inject(CatalogJobPortalService);
  private readonly contractTypeService = inject(CatalogContractTypeService);
  private readonly companyAreaService = inject(CatalogCompanyAreaService);
  private readonly companyDepartmentService = inject(CatalogCompanyDepartmentService);
  private readonly branchService = inject(CatalogBranchService);
  private readonly coverageCategoryService = inject(CatalogCoverageCategoryService);
  private readonly characteristicService = inject(CatalogCharacteristicService);
  private readonly generalCategoryService = inject(CatalogGeneralCategoryService);
  private readonly catalogCategoryService = inject(CatalogCategoryService);
  private readonly questionnaireQuestionService = inject(QuestionnaireQuestionService);
  private readonly maritalStatusService = inject(CatalogMaritalStatusService);
  private readonly experienceLevelService = inject(CatalogExperienceLevelService);
  private readonly toolService = inject(CatalogToolService);
  private readonly workScheduleService = inject(CatalogWorkScheduleService);
  private readonly workplaceService = inject(CatalogWorkplaceService);
  private readonly requirementService = inject(CatalogRequirementService);
  private readonly responsibilityLevelService = inject(CatalogResponsibilityLevelService);
  private readonly disabilityTypeService = inject(CatalogDisabilityTypeService);
  private readonly businessUnitService = inject(CatalogBusinessUnitService);
  private readonly positionTypeService = inject(CatalogPositionTypeService);
  private readonly coverageTypeService = inject(CatalogCoverageTypeService);
  private readonly documentTypeService = inject(CatalogDocumentTypeService);
  private readonly fileExtensionService = inject(CatalogFileExtensionService);
  private readonly geographyService = inject(CatalogGeographyService);
  private readonly userSettingsApi = inject(UserSettingsApiService);
  private readonly feedback = inject(FeedbackDialogService);
  private readonly dialog = inject(MatDialog);
  @ViewChildren(CatalogFormTplDirective) private readonly catalogFormTpls!: QueryList<CatalogFormTplDirective>;
  @ViewChild(NotificationsAdminComponent) private notificationsAdmin?: NotificationsAdminComponent;
  private activeCatalogFormDialog: MatDialogRef<CatalogFormDialogShellComponent, boolean> | null = null;

  private readonly apiError = inject(ApiErrorTranslationService);

  private catalogSuccess(message: string): void {
    this.feedback.showSuccess(message);
  }

  private catalogLoadError(err: unknown, label: string): void {
    this.feedback.showApiError(err, { fallbackMessage: catalogLoadListError(label) });
  }

  private catalogSaveErrorFeedback(err: unknown, label: string): void {
    this.feedback.showApiError(err, { fallbackMessage: catalogSaveError(label) });
  }

  private readonly fb = inject(FormBuilder);

  readonly createScopeForm = this.fb.nonNullable.group({
    scope: ['TENANT' as TenantDataScope],
  });

  constructor() {
    effect(() => {
      this.tenantContext.activeCompanyId();
      this.isGlobalAdmin();
      if (!this.tenantReloadReady) {
        return;
      }
      this.normalizeCatalogSelections();
      this.cancelAllForms();
      this.reloadAllCatalogData();
    });
  }

  private normalizeCatalogSelections(): void {
    const isGlobalAdmin = this.isGlobalAdmin();
    for (const category of CATALOG_CATEGORIES) {
      this.selectedCatalogIdByCategory[category.id] = ensureValidCatalogSelection(
        category.id,
        this.selectedCatalogIdByCategory[category.id],
        isGlobalAdmin,
      );
    }
    const visible = this.visibleCategories();
    if (this.categoryTabIndex >= visible.length) {
      this.categoryTabIndex = 0;
    }
  }

  canEditRecord(companyId?: number | null): boolean {
    return canEditScopedRecord(companyId, this.isGlobalAdmin());
  }

  reloadCatalogAfterImport(panel: CatalogPanelKey): void {
    this.wizardFieldCatalogService.clearCache();
    switch (panel) {
      case 'gender':
        this.loadGenders();
        break;
      case 'career':
        this.loadCareers();
        break;
      case 'currency':
        this.loadCurrencies();
        break;
      case 'shift':
        this.loadShifts();
        break;
      case 'benefit':
        this.loadBenefits();
        break;
      case 'contractType':
        this.loadContractTypes();
        break;
      case 'educationLevel':
        this.loadEducationLevels();
        break;
      case 'languageLevel':
        this.loadLanguageLevels();
        break;
      case 'coverageType':
        this.loadCoverageTypes();
        break;
      case 'coverageCategory':
        this.loadCoverageCategorys();
        break;
      case 'characteristic':
        this.loadCharacteristics();
        break;
      case 'category':
        this.loadCategorys();
        break;
      case 'maritalStatus':
        this.loadMaritalStatuss();
        break;
      case 'experienceLevel':
        this.loadExperienceLevels();
        break;
      case 'tool':
        this.loadTools();
        break;
      case 'workSchedule':
        this.loadWorkSchedules();
        break;
      case 'workplace':
        this.loadWorkplaces();
        break;
      case 'requirement':
        this.loadRequirements();
        break;
      case 'responsibilityLevel':
        this.loadResponsibilityLevels();
        break;
      case 'disabilityType':
        this.loadDisabilityTypes();
        break;
      case 'businessUnit':
        this.loadBusinessUnits();
        break;
      case 'positionType':
        this.loadPositionTypes();
        break;
      case 'brand':
        this.loadBrands();
        break;
      case 'requisitionType':
        this.loadRequisitionTypes();
        break;
      case 'jobPortal':
        this.loadJobPortals();
        break;
      case 'language':
        this.loadLanguages();
        break;
      case 'kinship':
        this.loadKinships();
        break;
      case 'cancellationType':
        this.loadCancellationTypes();
        break;
      case 'cancellationReason':
        this.loadCancellationTypeOptions();
        this.loadCancellationReasons();
        break;
      case 'positionStatus':
        this.loadPositionStatuses();
        break;
      case 'client':
        this.loadClients();
        break;
      case 'documentType':
        this.loadDocumentTypes();
        break;
      case 'fileExtension':
        this.loadFileExtensions();
        break;
      case 'country':
        this.loadCountryRecords();
        this.reloadCountryDropdown();
        break;
      case 'state':
        this.loadStates();
        break;
      case 'municipality':
        this.loadMunicipalities();
        break;
      case 'neighborhood':
        this.loadNeighborhoods();
        break;
      case 'companyArea':
        this.loadCompanyAreas();
        break;
      case 'companyDepartment':
        this.loadCompanyDepartments();
        break;
      case 'branch':
        this.loadBranchs();
        break;
      case 'questionnaireCategory':
        this.loadQuestionnaireCategorys();
        break;
      case 'questionnaireQuestion':
        this.loadQuestionnaireQuestions();
        break;
      case 'recruiterGroup':
        this.loadRecruiterGroups();
        break;
    }
  }

  get activeCategoryId(): CatalogCategoryId {
    return this.visibleCategories()[this.categoryTabIndex]?.id ?? 'generales';
  }

  get activePanel(): CatalogPanelKey | null {
    const catalogId = this.selectedCatalogIdByCategory[this.activeCategoryId];
    const entry = this.visibleCategories()
      .find((category) => category.id === this.activeCategoryId)
      ?.catalogs.find((catalog) => catalog.id === catalogId);
    return entry?.panelKey ?? null;
  }

  isPanelVisible(panel: CatalogPanelKey): boolean {
    return this.activePanel === panel;
  }

  isCatalogImplemented(categoryId: CatalogCategoryId, catalogId: string): boolean {
    const category =
      this.visibleCategories().find((item) => item.id === categoryId) ?? getCategoryById(categoryId);
    return category.catalogs.find((catalog) => catalog.id === catalogId)?.implemented ?? false;
  }

  isActiveCatalogImplemented(): boolean {
    return this.isCatalogImplemented(this.activeCategoryId, this.selectedCatalogIdByCategory[this.activeCategoryId]);
  }

  onCategoryTabChange(index: number): void {
    this.categoryTabIndex = index;
    this.cancelAllForms();
    this.clearCatalogSearchTerm();
    this.loadActiveCatalogData();
    this.persistCatalogSelection();
  }

  onCatalogSelect(categoryId: CatalogCategoryId, catalogId: string): void {
    this.selectedCatalogIdByCategory[categoryId] = catalogId;
    if (categoryId === this.activeCategoryId) {
      this.cancelAllForms();
      this.clearCatalogSearchTerm();
      this.loadActiveCatalogData();
    }
    this.persistCatalogSelection();
  }

  private persistCatalogSelection(): void {
    const category = this.activeCategoryId;
    const catalog = this.selectedCatalogIdByCategory[category];
    const payload = JSON.stringify({ category, catalog });
    sessionStorage.setItem(CATALOGS_SELECTION_SESSION_KEY, payload);
    this.syncCatalogSelectionToUrl();
  }

  private syncCatalogSelectionToUrl(): void {
    const category = this.activeCategoryId;
    const catalog = this.selectedCatalogIdByCategory[category];
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category, catalog },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private restoreCatalogSelection(): void {
    const fromQueryCategory = this.route.snapshot.queryParamMap.get('category');
    const fromQueryCatalog = this.route.snapshot.queryParamMap.get('catalog');
    let category = fromQueryCategory;
    let catalog = fromQueryCatalog;

    if (!category || !catalog) {
      try {
        const raw = sessionStorage.getItem(CATALOGS_SELECTION_SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { category?: string; catalog?: string };
          category = category || parsed.category || null;
          catalog = catalog || parsed.catalog || null;
        }
      } catch {
        /* ignore corrupt session payload */
      }
    }

    if (!category) {
      return;
    }

    const visible = this.visibleCategories();
    const tabIndex = visible.findIndex((item) => item.id === category);
    if (tabIndex < 0) {
      return;
    }

    this.categoryTabIndex = tabIndex;
    const categoryId = visible[tabIndex].id;
    if (catalog) {
      this.selectedCatalogIdByCategory[categoryId] = ensureValidCatalogSelection(
        categoryId,
        catalog,
        this.isGlobalAdmin(),
      );
    }
  }

  private loadActiveCatalogData(): void {
    const panel = this.activePanel;
    if (!panel) {
      return;
    }
    switch (panel) {
      case 'gender':
        this.loadGenders();
        break;
      case 'kinship':
        this.loadKinships();
        break;
      case 'cancellationType':
        this.loadCancellationTypes();
        break;
      case 'cancellationReason':
        this.loadCancellationTypeOptions();
        this.loadCancellationReasons();
        break;
      case 'positionStatus':
        this.loadPositionStatuses();
        break;
      case 'company':
        this.loadCompanies();
        break;
      case 'currency':
        this.loadCurrencies();
        break;
      case 'career':
        this.loadCareers();
        break;
      case 'language':
        this.loadLanguages();
        break;
      case 'shift':
        this.loadShifts();
        break;
      case 'benefit':
        this.loadBenefits();
        break;
      case 'documentType':
        this.loadDocumentTypes();
        break;
      case 'fileExtension':
        this.loadFileExtensions();
        break;
      case 'brand':
        this.loadBrands();
        break;
      case 'contractType':
        this.loadContractTypes();
        break;
      case 'coverageType':
        this.loadCoverageTypes();
        break;
      case 'educationLevel':
        this.loadEducationLevels();
        break;
      case 'languageLevel':
        this.loadLanguageLevels();
        break;
      case 'requisitionType':
        this.loadRequisitionTypes();
        break;
      case 'recruiterGroup':
        this.loadRecruiterGroups();
        break;
      case 'jobPortal':
        this.loadJobPortals();
        break;
      case 'questionnaireCategory':
        this.loadQuestionnaireCategorys();
        break;
      case 'questionnaireQuestion':
        this.loadQuestionnaireCategoryOptions();
        this.loadQuestionnaireQuestions();
        break;
      case 'companyArea':
        this.ensureCompaniesLoaded();
        this.loadCompanyAreas();
        break;
      case 'companyDepartment':
        this.ensureCompaniesLoaded();
        this.loadCompanyDepartments();
        break;
      case 'branch':
        this.ensureCompaniesLoaded();
        this.loadBranchs();
        break;
      case 'client':
        this.loadClients();
        break;
      case 'coverageCategory':
        this.loadCoverageCategorys();
        break;
      case 'characteristic':
        this.loadCharacteristics();
        break;
      case 'category':
        this.loadCategorys();
        break;
      case 'maritalStatus':
        this.loadMaritalStatuss();
        break;
      case 'experienceLevel':
        this.loadExperienceLevels();
        break;
      case 'tool':
        this.loadTools();
        break;
      case 'workSchedule':
        this.loadWorkSchedules();
        break;
      case 'workplace':
        this.loadWorkplaces();
        break;
      case 'requirement':
        this.loadRequirements();
        break;
      case 'responsibilityLevel':
        this.loadResponsibilityLevels();
        break;
      case 'disabilityType':
        this.loadDisabilityTypes();
        break;
      case 'businessUnit':
        this.loadBusinessUnits();
        break;
      case 'positionType':
        this.loadPositionTypes();
        break;
      case 'country':
        this.loadCountryRecords();
        this.reloadCountryDropdown();
        break;
      case 'state':
        this.loadStates();
        break;
      case 'municipality':
        this.loadMunicipalities();
        break;
      case 'neighborhood':
        this.loadNeighborhoods();
        break;
      default:
        break;
    }
  }

  private createScope(): TenantDataScope {
    return this.isGlobalAdmin() ? this.createScopeForm.controls.scope.value : 'TENANT';
  }

  private resetCreateScope(): void {
    this.createScopeForm.controls.scope.setValue('TENANT');
  }

  private withCreateScope<T extends object>(payload: T): T & { scope: TenantDataScope } {
    return { ...payload, scope: this.createScope() };
  }

  countries: CatalogCountry[] = [];
  selectedCountryId: number | null = null;
  stateOptions: CatalogState[] = [];
  selectedStateId: number | null = null;
  municipalityOptions: CatalogMunicipality[] = [];
  selectedMunicipalityId: number | null = null;

  deletingCatalogId: number | null = null;
  genders: CatalogGender[] = [];
  genderTotal = 0;
  genderPageIndex = 0;
  genderPageSize = 10;
  loadingGenders = false;
  savingGender = false;
  editingGenderId: number | null = null;
  showGenderForm = false;

  kinships: CatalogKinship[] = [];
  kinshipTotal = 0;
  kinshipPageIndex = 0;
  kinshipPageSize = 10;
  loadingKinships = false;
  savingKinship = false;
  editingKinshipId: number | null = null;
  showKinshipForm = false;

  cancellationTypes: CatalogCancellationType[] = [];
  cancellationTypeTotal = 0;
  cancellationTypePageIndex = 0;
  cancellationTypePageSize = 10;
  loadingCancellationTypes = false;
  savingCancellationType = false;
  editingCancellationTypeId: number | null = null;
  showCancellationTypeForm = false;
  cancellationTypeOptions: CatalogCancellationType[] = [];

  cancellationReasons: CatalogCancellationReason[] = [];
  cancellationReasonTotal = 0;
  cancellationReasonPageIndex = 0;
  cancellationReasonPageSize = 10;
  loadingCancellationReasons = false;
  savingCancellationReason = false;
  editingCancellationReasonId: number | null = null;
  showCancellationReasonForm = false;
  selectedCancellationTypeFilterId: number | null = null;

  positionStatuses: CatalogPositionStatus[] = [];
  positionStatusTotal = 0;
  positionStatusPageIndex = 0;
  positionStatusPageSize = 10;
  loadingPositionStatuses = false;
  savingPositionStatus = false;
  editingPositionStatusId: number | null = null;
  showPositionStatusForm = false;
  readonly positionStatusTypeOptions = ['INITIAL', 'PROCESS', 'FINAL'] as const;

  clients: CatalogClient[] = [];
  clientTotal = 0;
  clientPageIndex = 0;
  clientPageSize = 10;
  loadingClients = false;
  /** País filter for the Clients list (null = all countries). */
  clientCountryFilterId: number | null = null;
  savingClient = false;
  editingClientId: number | null = null;
  showClientForm = false;

  coverageCategories: CatalogCoverageCategory[] = [];
  coverageCategoryTotal = 0;
  coverageCategoryPageIndex = 0;
  coverageCategoryPageSize = 10;
  loadingCoverageCategories = false;
  savingCoverageCategory = false;
  editingCoverageCategoryId: number | null = null;
  showCoverageCategoryForm = false;
  characteristics: CatalogCharacteristic[] = [];
  characteristicTotal = 0;
  characteristicPageIndex = 0;
  characteristicPageSize = 10;
  loadingCharacteristics = false;
  savingCharacteristic = false;
  editingCharacteristicId: number | null = null;
  showCharacteristicForm = false;
  catalogCategories: CatalogGeneralCategory[] = [];
  categoryTotal = 0;
  categoryPageIndex = 0;
  categoryPageSize = 10;
  loadingCategories = false;
  savingCategory = false;
  editingCategoryId: number | null = null;
  showCategoryForm = false;
  maritalStatuses: CatalogMaritalStatus[] = [];
  maritalStatusTotal = 0;
  maritalStatusPageIndex = 0;
  maritalStatusPageSize = 10;
  loadingMaritalStatuses = false;
  savingMaritalStatus = false;
  editingMaritalStatusId: number | null = null;
  showMaritalStatusForm = false;
  experienceLevels: CatalogExperienceLevel[] = [];
  experienceLevelTotal = 0;
  experienceLevelPageIndex = 0;
  experienceLevelPageSize = 10;
  loadingExperienceLevels = false;
  savingExperienceLevel = false;
  editingExperienceLevelId: number | null = null;
  showExperienceLevelForm = false;
  tools: CatalogTool[] = [];
  toolTotal = 0;
  toolPageIndex = 0;
  toolPageSize = 10;
  loadingTools = false;
  savingTool = false;
  editingToolId: number | null = null;
  showToolForm = false;
  workSchedules: CatalogWorkSchedule[] = [];
  workScheduleTotal = 0;
  workSchedulePageIndex = 0;
  workSchedulePageSize = 10;
  loadingWorkSchedules = false;
  savingWorkSchedule = false;
  editingWorkScheduleId: number | null = null;
  showWorkScheduleForm = false;
  workplaces: CatalogWorkplace[] = [];
  workplaceTotal = 0;
  workplacePageIndex = 0;
  workplacePageSize = 10;
  loadingWorkplaces = false;
  savingWorkplace = false;
  editingWorkplaceId: number | null = null;
  showWorkplaceForm = false;
  requirements: CatalogRequirement[] = [];
  requirementTotal = 0;
  requirementPageIndex = 0;
  requirementPageSize = 10;
  loadingRequirements = false;
  savingRequirement = false;
  editingRequirementId: number | null = null;
  showRequirementForm = false;
  responsibilityLevels: CatalogResponsibilityLevel[] = [];
  responsibilityLevelTotal = 0;
  responsibilityLevelPageIndex = 0;
  responsibilityLevelPageSize = 10;
  loadingResponsibilityLevels = false;
  savingResponsibilityLevel = false;
  editingResponsibilityLevelId: number | null = null;
  showResponsibilityLevelForm = false;
  disabilityTypes: CatalogDisabilityType[] = [];
  disabilityTypeTotal = 0;
  disabilityTypePageIndex = 0;
  disabilityTypePageSize = 10;
  loadingDisabilityTypes = false;
  savingDisabilityType = false;
  editingDisabilityTypeId: number | null = null;
  showDisabilityTypeForm = false;
  businessUnits: CatalogBusinessUnit[] = [];
  businessUnitTotal = 0;
  businessUnitPageIndex = 0;
  businessUnitPageSize = 10;
  loadingBusinessUnits = false;
  savingBusinessUnit = false;
  editingBusinessUnitId: number | null = null;
  showBusinessUnitForm = false;
  positionTypes: CatalogPositionType[] = [];
  positionTypeTotal = 0;
  positionTypePageIndex = 0;
  positionTypePageSize = 10;
  loadingPositionTypes = false;
  savingPositionType = false;
  editingPositionTypeId: number | null = null;
  showPositionTypeForm = false;

  selectedCatalogCompanyId: number | null = null;
  companyAreas: CatalogCompanyArea[] = [];
  companyAreaTotal = 0;
  companyAreaPageIndex = 0;
  companyAreaPageSize = 10;
  loadingCompanyAreas = false;
  savingCompanyArea = false;
  editingCompanyAreaId: number | null = null;
  showCompanyAreaForm = false;
  companyDepartments: CatalogCompanyDepartment[] = [];
  companyDepartmentTotal = 0;
  companyDepartmentPageIndex = 0;
  companyDepartmentPageSize = 10;
  loadingCompanyDepartments = false;
  savingCompanyDepartment = false;
  editingCompanyDepartmentId: number | null = null;
  showCompanyDepartmentForm = false;
  branches: CatalogBranch[] = [];
  branchTotal = 0;
  branchPageIndex = 0;
  branchPageSize = 10;
  loadingBranches = false;
  savingBranch = false;
  editingBranchId: number | null = null;
  showBranchForm = false;

  recruiterGroups: SecurityRecruiterGroup[] = [];
  recruiterGroupTotal = 0;
  recruiterGroupPageIndex = 0;
  recruiterGroupPageSize = 10;
  loadingRecruiterGroups = false;
  readonly catalogSearchForm = this.fb.nonNullable.group({ search: [''] });

  jobPortals: CatalogJobPortal[] = [];
  jobPortalTotal = 0;
  jobPortalPageIndex = 0;
  jobPortalPageSize = 10;
  loadingJobPortals = false;
  savingJobPortal = false;
  editingJobPortalId: number | null = null;
  showJobPortalForm = false;

  questionnaireCategories: CatalogCategory[] = [];
  questionnaireCategoryTotal = 0;
  questionnaireCategoryPageIndex = 0;
  questionnaireCategoryPageSize = 10;
  loadingQuestionnaireCategories = false;
  savingQuestionnaireCategory = false;
  editingQuestionnaireCategoryId: number | null = null;
  showQuestionnaireCategoryForm = false;

  questionnaireQuestions: QuestionnaireQuestion[] = [];
  questionnaireQuestionTotal = 0;
  questionnaireQuestionPageIndex = 0;
  questionnaireQuestionPageSize = 10;
  loadingQuestionnaireQuestions = false;
  savingQuestionnaireQuestion = false;
  editingQuestionnaireQuestionId: number | null = null;
  showQuestionnaireQuestionForm = false;
  questionnaireCategoryOptions: CatalogCategory[] = [];
  loadingQuestionnaireCategoryOptions = false;

  companies: CatalogCompany[] = [];
  portalLanguages: PortalLanguage[] = [];
  loadingCompanyDetail = false;
  companyTotal = 0;
  companyPageIndex = 0;
  companyPageSize = 10;
  loadingCompanies = false;
  savingCompany = false;
  editingCompanyId: number | null = null;
  /** When true, slug is not overwritten from the company name. */
  private portalSlugManual = false;
  showCompanyForm = false;

  currencies: CatalogCurrency[] = [];
  currencyTotal = 0;
  currencyPageIndex = 0;
  currencyPageSize = 10;
  loadingCurrencies = false;
  savingCurrency = false;
  editingCurrencyId: number | null = null;
  showCurrencyForm = false;

  careers: CatalogCareer[] = [];
  careerTotal = 0;
  careerPageIndex = 0;
  careerPageSize = 10;
  loadingCareers = false;
  savingCareer = false;
  editingCareerId: number | null = null;
  showCareerForm = false;

  languages: CatalogLanguage[] = [];
  languageTotal = 0;
  languagePageIndex = 0;
  languagePageSize = 10;
  loadingLanguages = false;
  savingLanguage = false;
  editingLanguageId: number | null = null;
  showLanguageForm = false;

  shifts: CatalogShift[] = [];
  shiftTotal = 0;
  shiftPageIndex = 0;
  shiftPageSize = 10;
  loadingShifts = false;
  savingShift = false;
  editingShiftId: number | null = null;
  showShiftForm = false;

  benefits: CatalogBenefit[] = [];
  benefitTotal = 0;
  benefitPageIndex = 0;
  benefitPageSize = 10;
  loadingBenefits = false;
  savingBenefit = false;
  editingBenefitId: number | null = null;
  showBenefitForm = false;

  documentTypes: CatalogDocumentType[] = [];
  documentTypeTotal = 0;
  documentTypePageIndex = 0;
  documentTypePageSize = 10;
  loadingDocumentTypes = false;
  savingDocumentType = false;
  editingDocumentTypeId: number | null = null;
  showDocumentTypeForm = false;
  fileExtensionOptions: CatalogFileExtension[] = [];
  processingServiceOptions: CatalogDocumentProcessingService[] = [];

  brands: CatalogBrand[] = [];
  brandTotal = 0;
  brandPageIndex = 0;
  brandPageSize = 10;
  loadingBrands = false;
  savingBrand = false;
  editingBrandId: number | null = null;
  showBrandForm = false;

  contractTypes: CatalogContractType[] = [];
  contractTypeTotal = 0;
  contractTypePageIndex = 0;
  contractTypePageSize = 10;
  loadingContractTypes = false;
  savingContractType = false;
  editingContractTypeId: number | null = null;
  showContractTypeForm = false;

  fileExtensions: CatalogFileExtension[] = [];
  fileExtensionTotal = 0;
  fileExtensionPageIndex = 0;
  fileExtensionPageSize = 10;
  loadingFileExtensions = false;
  savingFileExtension = false;
  editingFileExtensionId: number | null = null;
  showFileExtensionForm = false;

  coverageTypes: CatalogCoverageType[] = [];
  coverageTypeTotal = 0;
  coverageTypePageIndex = 0;
  coverageTypePageSize = 10;
  loadingCoverageTypes = false;
  savingCoverageType = false;
  editingCoverageTypeId: number | null = null;
  showCoverageTypeForm = false;

  educationLevels: CatalogEducationLevel[] = [];
  educationLevelTotal = 0;
  educationLevelPageIndex = 0;
  educationLevelPageSize = 10;
  loadingEducationLevels = false;
  savingEducationLevel = false;
  editingEducationLevelId: number | null = null;
  showEducationLevelForm = false;

  languageLevels: CatalogLanguageLevel[] = [];
  languageLevelTotal = 0;
  languageLevelPageIndex = 0;
  languageLevelPageSize = 10;
  loadingLanguageLevels = false;
  savingLanguageLevel = false;
  editingLanguageLevelId: number | null = null;
  showLanguageLevelForm = false;

  requisitionTypes: CatalogRequisitionType[] = [];
  requisitionTypeTotal = 0;
  requisitionTypePageIndex = 0;
  requisitionTypePageSize = 10;
  loadingRequisitionTypes = false;
  savingRequisitionType = false;
  editingRequisitionTypeId: number | null = null;
  showRequisitionTypeForm = false;

  countryRecords: CatalogCountry[] = [];
  countryRecordTotal = 0;
  countryPageIndex = 0;
  countryPageSize = 10;
  loadingCountryRecords = false;
  savingCountry = false;
  editingCountryId: number | null = null;
  showCountryForm = false;

  states: CatalogState[] = [];
  stateTotal = 0;
  statePageIndex = 0;
  statePageSize = 10;
  loadingStates = false;
  savingState = false;
  editingStateId: number | null = null;
  showStateForm = false;

  municipalities: CatalogMunicipality[] = [];
  municipalityTotal = 0;
  municipalityPageIndex = 0;
  municipalityPageSize = 10;
  loadingMunicipalities = false;
  savingMunicipality = false;
  editingMunicipalityId: number | null = null;
  showMunicipalityForm = false;

  neighborhoods: CatalogNeighborhood[] = [];
  neighborhoodTotal = 0;
  neighborhoodPageIndex = 0;
  neighborhoodPageSize = 10;
  loadingNeighborhoods = false;
  savingNeighborhood = false;
  editingNeighborhoodId: number | null = null;
  showNeighborhoodForm = false;

  readonly genderColumns = ['code', 'name', 'value', 'active', 'scope', 'actions'];
  readonly kinshipColumns = ['code', 'name', 'active', 'scope', 'actions'];
  readonly cancellationTypeColumns = ['code', 'name', 'description', 'sortOrder', 'active', 'actions'];
  readonly cancellationReasonColumns = ['cancellationType', 'code', 'name', 'description', 'sortOrder', 'active', 'actions'];
  readonly positionStatusColumns = ['code', 'name', 'type', 'description', 'sortOrder', 'colors', 'active'];
  readonly coverageCategoryColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly characteristicColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly categoryColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly maritalStatusColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly experienceLevelColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly toolColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly workScheduleColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly workplaceColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly requirementColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly responsibilityLevelColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly disabilityTypeColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly businessUnitColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly positionTypeColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly clientColumns = ['code', 'tradeName', 'legalName', 'companyArea', 'contactName', 'active', 'scope', 'actions'];
  readonly companyColumns = ['code', 'name', 'tradeName', 'taxId', 'country', 'defaultPortalLanguage', 'portalSlug', 'active', 'actions'];
  readonly currencyColumns = ['code', 'name', 'symbol', 'denomination', 'active', 'scope', 'actions'];
  readonly careerColumns = ['code', 'name', 'active', 'scope', 'actions'];
  readonly languageColumns = ['code', 'name', 'active', 'scope', 'actions'];
  readonly shiftColumns = ['code', 'name', 'active', 'scope', 'actions'];
  readonly benefitColumns = ['code', 'name', 'active', 'scope', 'actions'];
  readonly documentTypeColumns = [
    'code',
    'name',
    'documentType',
    'defaultProcessingService',
    'validatesWithAi',
    'active',
    'scope',
    'actions',
  ];
  readonly brandColumns = ['code', 'name', 'active', 'scope', 'actions'];
  readonly contractTypeColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly fileExtensionColumns = ['code', 'name', 'mimeType', 'description', 'active', 'scope', 'actions'];
  readonly coverageTypeColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly educationLevelColumns = ['code', 'name', 'description', 'requiresCareer', 'active', 'scope', 'actions'];
  readonly languageLevelColumns = ['code', 'name', 'appliesToCareer', 'active', 'scope', 'actions'];
  readonly requisitionTypeColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly companyAreaColumns = ['name', 'description', 'active', 'scope', 'actions'];
  readonly companyDepartmentColumns = ['name', 'description', 'active', 'scope', 'actions'];
  readonly branchColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];
  readonly recruiterGroupColumns = ['code', 'description', 'responsibleManager', 'recruitersCount', 'legacyManpowerId', 'coreAts', 'coreAppian', 'active', 'scope', 'actions'];

  readonly jobPortalColumns = ['code', 'name', 'description', 'active', 'scope', 'actions'];

  readonly jobPortalForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    isActive: [true],
  });

  readonly questionnaireCategoryColumns = ['code', 'name', 'description', 'active', 'actions'];

  readonly questionnaireCategoryForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    isActive: [true],
  });

  readonly questionnaireQuestionColumns = ['category', 'questionType', 'questionText', 'description', 'active', 'actions'];

  readonly questionnaireQuestionForm = this.fb.nonNullable.group({
    categoryId: [null as number | null, Validators.required],
    questionType: [''],
    questionText: ['', Validators.required],
    description: [''],
    isActive: [true],
  });

  readonly countryColumns = ['code', 'secondaryCode', 'name', 'description', 'manpowerId', 'region', 'active', 'scope', 'actions'];
  readonly stateColumns = ['code', 'name', 'shortDescription', 'active', 'scope', 'actions'];
  readonly municipalityColumns = ['code', 'name', 'active', 'scope', 'actions'];
  readonly neighborhoodColumns = ['name', 'postalCode', 'active', 'scope', 'actions'];

  readonly genderForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    value: [''],
    isActive: [true],
  });

  readonly kinshipForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    isActive: [true],
  });

  readonly cancellationTypeForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    sortOrder: [0, [Validators.required, Validators.min(0)]],
    isActive: [true],
  });

  readonly cancellationReasonForm = this.fb.nonNullable.group({
    cancellationTypeId: [null as number | null, Validators.required],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    sortOrder: [0, [Validators.required, Validators.min(0)]],
    isActive: [true],
  });

  readonly positionStatusForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    type: ['PROCESS', Validators.required],
    sortOrder: [0, [Validators.required, Validators.min(0)]],
    colorHex: [''],
    backgroundColorHex: [''],
    isActive: [true],
  });

  readonly companyForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    tradeName: [''],
    taxId: [''],
    countryId: [null as number | null, Validators.required],
    defaultPortalLanguageId: [null as number | null, Validators.required],
    billingMessage: [''],
    atsCode: [null as number | null],
    noPurchaseOrder: [false],
    street: [''],
    neighborhood: [''],
    municipality: [''],
    stateName: [''],
    logoUrl: [''],
    bannerUrl: [''],
    portalSlug: ['', [Validators.required, Validators.maxLength(64), Validators.pattern(PORTAL_SLUG_PATTERN)]],
    portalPrimaryColor: [
      DEFAULT_PORTAL_PRIMARY_COLOR,
      [Validators.required, Validators.pattern(PORTAL_HEX_COLOR_PATTERN)],
    ],
    portalAccentColor: [
      DEFAULT_PORTAL_ACCENT_COLOR,
      [Validators.required, Validators.pattern(PORTAL_HEX_COLOR_PATTERN)],
    ],
    r3Interface: [false],
    wsSignature: [false],
    hiredCandidateBlockEnabled: [false],
    hiredCandidateBlockDays: [null as number | null, [nonNegativeIntegerValidator()]],
    nonHiredCandidateBlockEnabled: [false],
    isActive: [true],
    email: this.fb.nonNullable.group({
      isEnabled: [false],
      mailFrom: [''],
      smtpHost: [''],
      smtpPort: [null as number | null],
      smtpUsername: [''],
      smtpPassword: [''],
    }),
    whatsapp: this.fb.nonNullable.group({
      isEnabled: [false],
      whatsappBaseUrl: [''],
      whatsappBearer: [''],
      whatsappInstanceId: [''],
      whatsappInstanceToken: [''],
    }),
    evaluatest: this.fb.nonNullable.group({
      isEnabled: [false],
      baseUrl: [''],
      subscriptionKey: [''],
      userEmail: [''],
      password: [''],
    }),
    examModalities: this.fb.array<FormGroup>([]),
    documentServices: this.fb.array<FormGroup>([]),
  });

  get documentServices(): FormArray<FormGroup> {
    return this.companyForm.controls.documentServices;
  }

  get examModalities(): FormArray<FormGroup> {
    return this.companyForm.controls.examModalities;
  }

  readonly coverageCategoryForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly characteristicForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly categoryForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    isActive: [true],
  });
  readonly maritalStatusForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly experienceLevelForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly toolForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly workScheduleForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly workplaceForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly requirementForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly responsibilityLevelForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly disabilityTypeForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly businessUnitForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });
  readonly positionTypeForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    legacyManpowerId: [null as number | null],
    isActive: [true],
  });

  readonly clientForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    companyArea: [''],
    contactName: [''],
    contactPosition: [''],
    phonePrefix: [''],
    phone: [''],
    email: [''],
    tradeName: [''],
    legalName: [''],
    isActive: [true],
  });

  readonly currencyForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    symbol: [''],
    denomination: [''],
    isActive: [true],
  });

  readonly careerForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    isActive: [true],
  });

  readonly languageForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    isActive: [true],
  });

  readonly shiftForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    isActive: [true],
  });

  readonly benefitForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    isActive: [true],
  });

  readonly documentTypeForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    documentType: ['', Validators.required],
    validatesWithAi: [false],
    allowedExtensionIds: [[] as number[]],
    processingServiceIds: [[] as number[]],
    defaultProcessingServiceId: [null as number | null],
    isActive: [true],
  });

  readonly brandForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    isActive: [true],
  });

  readonly contractTypeForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    isActive: [true],
  });

  readonly fileExtensionForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    mimeType: [''],
    description: [''],
    isActive: [true],
  });

  readonly coverageTypeForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    isActive: [true],
    completeInfoRequirePersonal: [{ value: true, disabled: true }],
    completeInfoRequireBeneficiaries: [false],
    completeInfoRequireEmergencyContacts: [false],
  });

  readonly educationLevelForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    requiresCareer: [false],
    isActive: [true],
  });

  readonly languageLevelForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    appliesToCareer: [false],
    isActive: [true],
  });

  readonly requisitionTypeForm = this.fb.nonNullable.group({
    countryId: [null as number | null],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    isActive: [true],
  });

  readonly companyAreaForm = this.fb.nonNullable.group({
    catalogCompanyId: [null as number | null, Validators.required],
    countryId: [null as number | null],
    name: ['', Validators.required],
    description: [''],
    isActive: [true],
  });
  readonly companyDepartmentForm = this.fb.nonNullable.group({
    catalogCompanyId: [null as number | null, Validators.required],
    countryId: [null as number | null],
    name: ['', Validators.required],
    description: [''],
    isActive: [true],
  });
  readonly branchForm = this.fb.nonNullable.group({
    catalogCompanyId: [null as number | null],
    countryId: [null as number | null, Validators.required],
    code: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    isActive: [true],
  });

  readonly countryForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    secondaryCode: [''],
    name: ['', Validators.required],
    description: ['', Validators.required],
    currencyId: [null as number | null],
    languageId: [null as number | null],
    manpowerId: [null as number | null, Validators.required],
    region: ['', Validators.required],
    jobPortalUrl: [''],
    isActive: [true],
  });

  readonly stateForm = this.fb.nonNullable.group({
    countryId: [null as number | null, Validators.required],
    code: ['', Validators.required],
    name: ['', Validators.required],
    shortDescription: [''],
    isActive: [true],
  });

  readonly municipalityForm = this.fb.nonNullable.group({
    stateId: [null as number | null, Validators.required],
    code: ['', Validators.required],
    name: ['', Validators.required],
    isActive: [true],
  });

  readonly neighborhoodForm = this.fb.nonNullable.group({
    municipalityId: [null as number | null, Validators.required],
    name: ['', Validators.required],
    postalCode: ['', [Validators.required, Validators.pattern(/^\d{5}$/)]],
    isActive: [true],
  });


  private reloadAllCatalogData(): void {
    this.loadKinships();
    this.loadCompanies();
    this.loadLanguages();
    this.loadCountryRecords();
    this.reloadCountryDropdown();
  }


  private openCatalogFormDialog(key: string, mode: 'new' | 'edit'): void {
    const tpl = this.catalogFormTpls?.find((t) => t.key === key);
    if (!tpl) {
      return;
    }
    const ui = this.panelUi(key);
    if (!ui) {
      return;
    }
    const title = mode === 'edit' ? ui.editTitle : ui.newTitle;
    const previous = this.activeCatalogFormDialog;
    this.activeCatalogFormDialog = null;
    previous?.close(false);

    const isCompany = key === 'company';
    const ref = this.dialog.open(CatalogFormDialogShellComponent, {
      width: isCompany ? '1080px' : '720px',
      height: isCompany ? '820px' : undefined,
      maxWidth: isCompany ? '94vw' : '95vw',
      maxHeight: isCompany ? '92vh' : undefined,
      autoFocus: 'first-tabbable',
      panelClass: isCompany
        ? [CATALOG_FORM_DIALOG_PANEL_CLASS, 'sh-company-integrations-dialog-panel']
        : CATALOG_FORM_DIALOG_PANEL_CLASS,
      data: {
        title,
        content: tpl.template,
        subtitle: isCompany ? this.companyDialogSubtitle : undefined,
        contentClass: isCompany ? 'company-integrations-dialog-body' : undefined,
      } satisfies CatalogFormDialogData,
    });
    this.activeCatalogFormDialog = ref;
    ref.afterClosed().subscribe(() => {
      if (this.activeCatalogFormDialog === ref) {
        this.activeCatalogFormDialog = null;
      }
    });
  }

  private closeCatalogFormDialog(): void {
    const ref = this.activeCatalogFormDialog;
    this.activeCatalogFormDialog = null;
    ref?.close(false);
  }

  private cancelAllForms(): void {
    this.closeCatalogFormDialog();
    this.cancelGenderForm();
    this.cancelKinshipForm();
    this.cancelCancellationTypeForm();
    this.cancelCancellationReasonForm();
    this.cancelPositionStatusForm();
    this.cancelCompanyForm();
    this.cancelCurrencyForm();
    this.cancelCareerForm();
    this.cancelLanguageForm();
    this.cancelShiftForm();
    this.cancelBenefitForm();
    this.cancelBrandForm();
    this.cancelDocumentTypeForm();
    this.cancelContractTypeForm();
    this.cancelFileExtensionForm();
    this.cancelCoverageTypeForm();
    this.cancelEducationLevelForm();
    this.cancelLanguageLevelForm();
    this.cancelRequisitionTypeForm();
    this.cancelClientForm();
    this.cancelCoverageCategoryForm();
    this.cancelCharacteristicForm();
    this.cancelCategoryForm();
    this.cancelMaritalStatusForm();
    this.cancelExperienceLevelForm();
    this.cancelToolForm();
    this.cancelWorkScheduleForm();
    this.cancelWorkplaceForm();
    this.cancelRequirementForm();
    this.cancelResponsibilityLevelForm();
    this.cancelDisabilityTypeForm();
    this.cancelBusinessUnitForm();
    this.cancelPositionTypeForm();
    this.cancelCompanyAreaForm();
    this.cancelCompanyDepartmentForm();
    this.cancelBranchForm();
    this.cancelQuestionnaireCategoryForm();
    this.cancelQuestionnaireQuestionForm();
    this.cancelJobPortalForm();
    this.cancelCountryForm();
    this.cancelStateForm();
    this.cancelMunicipalityForm();
    this.cancelNeighborhoodForm();
  }

  ngOnInit(): void {
    this.restoreCatalogSelection();
    this.tenantReloadReady = true;
    this.loadKinships();
    this.loadCompanies();
    this.loadLanguages();
    this.loadPortalLanguages();
    this.loadCountryRecords();
    this.reloadCountryDropdown();
    this.catalogSearchForm.controls.search.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.resetActiveCatalogPageIndex();
        this.loadActiveCatalogData();
      });
    this.companyForm.controls.name.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((name) => {
      this.syncPortalSlugFromName(name);
    });
    this.syncCatalogSelectionToUrl();
  }

  private reloadCountryDropdown(): void {
    this.geographyService.listCountries().subscribe({
      next: (countries) => {
        this.countries = countries;
        const mexico = countries.find((c) => c.code === 'MX');
        if (mexico && this.selectedCountryId == null) {
          this.selectedCountryId = mexico.id;
          this.loadStateOptions();
          this.loadCountryCatalogs();
        } else if (this.selectedCountryId != null) {
          this.loadStateOptions();
          this.loadCountryCatalogs();
        }
      },
      error: (err) => this.catalogLoadError(err, getCatalogEntryLabel('country')),
    });
  }

  private loadStateOptions(): void {
    if (this.selectedCountryId == null) return;
    this.geographyService.listStates(this.selectedCountryId).subscribe({
      next: (states) => {
        this.stateOptions = states;
        if (this.selectedStateId == null && states.length > 0) {
          this.selectedStateId = states[0].id;
          this.loadMunicipalityOptions();
          this.loadMunicipalities();
        } else if (this.selectedStateId != null) {
          this.loadMunicipalityOptions();
          this.loadMunicipalities();
        }
      },
      error: (err) => this.feedback.showApiError(err, { fallbackMessage: CATALOG_MSG_LOAD_STATES_SELECTOR }),
    });
  }

  private loadMunicipalityOptions(): void {
    if (this.selectedStateId == null) return;
    this.geographyService.listMunicipalities(this.selectedStateId).subscribe({
      next: (municipalities) => {
        this.municipalityOptions = municipalities;
        if (this.selectedMunicipalityId == null && municipalities.length > 0) {
          this.selectedMunicipalityId = municipalities[0].id;
          this.loadNeighborhoods();
        } else if (this.selectedMunicipalityId != null) {
          this.loadNeighborhoods();
        }
      },
      error: (err) => this.feedback.showApiError(err, { fallbackMessage: CATALOG_MSG_LOAD_MUNICIPALITIES_SELECTOR }),
    });
  }

  private loadCountryCatalogs(): void {
    this.loadGenders();
    this.loadCurrencies();
    this.loadCareers();
    this.loadShifts();
    this.loadBenefits();
    this.loadDocumentTypes();
    this.loadBrands();
    this.loadContractTypes();
    this.loadFileExtensions();
    this.loadCoverageTypes();
    this.loadEducationLevels();
    this.loadLanguageLevels();
    this.loadRequisitionTypes();
    this.loadCoverageCategorys();
    this.loadCharacteristics();
    this.loadCategorys();
    this.loadMaritalStatuss();
    this.loadExperienceLevels();
    this.loadTools();
    this.loadWorkSchedules();
    this.loadWorkplaces();
    this.loadRequirements();
    this.loadResponsibilityLevels();
    this.loadDisabilityTypes();
    this.loadBusinessUnits();
    this.loadPositionTypes();
    this.loadQuestionnaireCategorys();
    this.loadQuestionnaireQuestions();
    this.loadRecruiterGroups();
    this.loadJobPortals();
    this.loadBranchs();
    this.loadCompanies();
    this.loadStates();
  }

  onCountryChange(countryId: number): void {
    this.selectedCountryId = countryId;
    this.selectedStateId = null;
    this.selectedMunicipalityId = null;
    this.genderPageIndex = 0;
    this.currencyPageIndex = 0;
    this.careerPageIndex = 0;
    this.shiftPageIndex = 0;
    this.benefitPageIndex = 0;
    this.documentTypePageIndex = 0;
    this.brandPageIndex = 0;
    this.contractTypePageIndex = 0;
    this.fileExtensionPageIndex = 0;
    this.coverageTypePageIndex = 0;
    this.educationLevelPageIndex = 0;
    this.languageLevelPageIndex = 0;
    this.requisitionTypePageIndex = 0;
    this.coverageCategoryPageIndex = 0;
    this.characteristicPageIndex = 0;
    this.categoryPageIndex = 0;
    this.maritalStatusPageIndex = 0;
    this.experienceLevelPageIndex = 0;
    this.toolPageIndex = 0;
    this.workSchedulePageIndex = 0;
    this.workplacePageIndex = 0;
    this.requirementPageIndex = 0;
    this.responsibilityLevelPageIndex = 0;
    this.disabilityTypePageIndex = 0;
    this.businessUnitPageIndex = 0;
    this.positionTypePageIndex = 0;
    this.questionnaireCategoryPageIndex = 0;
    this.questionnaireQuestionPageIndex = 0;
    this.jobPortalPageIndex = 0;
    this.recruiterGroupPageIndex = 0;
    this.branchPageIndex = 0;
    this.companyPageIndex = 0;
    this.statePageIndex = 0;
    this.municipalityPageIndex = 0;
    this.neighborhoodPageIndex = 0;
    this.cancelGenderForm();
    this.cancelCurrencyForm();
    this.cancelCareerForm();
    this.cancelShiftForm();
    this.cancelBenefitForm();
    this.cancelDocumentTypeForm();
    this.cancelBrandForm();
    this.cancelContractTypeForm();
    this.cancelFileExtensionForm();
    this.cancelCoverageTypeForm();
    this.cancelEducationLevelForm();
    this.cancelLanguageLevelForm();
    this.cancelRequisitionTypeForm();
    this.cancelClientForm();
    this.cancelCoverageCategoryForm();
    this.cancelCharacteristicForm();
    this.cancelCategoryForm();
    this.cancelMaritalStatusForm();
    this.cancelExperienceLevelForm();
    this.cancelToolForm();
    this.cancelWorkScheduleForm();
    this.cancelWorkplaceForm();
    this.cancelRequirementForm();
    this.cancelResponsibilityLevelForm();
    this.cancelDisabilityTypeForm();
    this.cancelBusinessUnitForm();
    this.cancelPositionTypeForm();
    this.cancelQuestionnaireCategoryForm();
    this.cancelQuestionnaireQuestionForm();
    this.cancelRecruiterGroupForm();
    this.cancelJobPortalForm();
    this.cancelBranchForm();
    this.cancelCompanyForm();
    this.cancelStateForm();
    this.cancelMunicipalityForm();
    this.cancelNeighborhoodForm();
    this.loadStateOptions();
    this.loadCountryCatalogs();
  }

  /** Reset country filter to MX (default) for country-scoped catalogs. */
  clearCountryCatalogFilters(): void {
    this.clearCatalogSearchTerm();
    const mexico = this.countries.find((c) => c.code === 'MX');
    const fallback = mexico?.id ?? this.countries[0]?.id;
    if (fallback == null) {
      return;
    }
    this.onCountryChange(fallback);
  }

  clearRecruiterGroupFilters(): void {
    this.recruiterGroupPageIndex = 0;
    this.clearCountryCatalogFilters();
  }

  clearCatalogSearchFilters(): void {
    this.clearCatalogSearchTerm();
    this.resetActiveCatalogPageIndex();
    this.loadActiveCatalogData();
  }

  private catalogSearchTerm(): string | null {
    const term = this.catalogSearchForm.controls.search.value.trim();
    return term || null;
  }

  private clearCatalogSearchTerm(): void {
    this.catalogSearchForm.controls.search.setValue('', { emitEvent: false });
  }

  private resetActiveCatalogPageIndex(): void {
    const panel = this.activePanel;
    if (!panel) {
      return;
    }
    const key = `${panel}PageIndex`;
    if (key in this) {
      (this as unknown as Record<string, number>)[key] = 0;
    }
  }

  clearMunicipalityCatalogFilters(): void {
    this.clearCountryCatalogFilters();
  }

  clearNeighborhoodCatalogFilters(): void {
    this.clearCountryCatalogFilters();
  }

  clearCancellationReasonFilters(): void {
    this.clearCatalogSearchTerm();
    this.onCancellationTypeFilterChange(null);
  }

  clearCompanyCatalogFilters(): void {
    this.clearCatalogSearchTerm();
    const first = this.companies[0]?.id;
    if (first == null) {
      return;
    }
    this.onCatalogCompanyChange(first);
  }

  showCatalogNewButton(): boolean {
    const panel = this.activePanel;
    if (!panel) {
      return false;
    }
    // Read-only panels: no New button in the shell.
    if (
      panel === 'notificationLogs' ||
      panel === 'notificationCoverage' ||
      panel === 'notificationFailed' ||
      panel === 'historicEmployee' ||
      panel === 'positionStatus'
    ) {
      return false;
    }
    return this.isActiveCatalogImplemented();
  }

  isNotificationPanelVisible(): boolean {
    const panel = this.activePanel;
    return (
      panel === 'messages' ||
      panel === 'notificationLogs' ||
      panel === 'notificationCoverage' ||
      panel === 'notificationFailed'
    );
  }

  activeNotificationSection(): 'templates' | 'logs' | 'coverage' | 'failed' {
    switch (this.activePanel) {
      case 'notificationLogs':
        return 'logs';
      case 'notificationCoverage':
        return 'coverage';
      case 'notificationFailed':
        return 'failed';
      default:
        return 'templates';
    }
  }

  activeCatalogNewButtonLabel(): string {
    const panel = this.activePanel;
    if (!panel) {
      return '';
    }
    if (panel === 'messages') {
      return NOTIFICATIONS_NEW_BUTTON;
    }
    return this.panelUi(panel)?.newButton ?? '';
  }

  isCatalogCreateDisabled(): boolean {
    switch (this.activePanel) {
      case 'companyArea':
      case 'companyDepartment':
        return this.selectedCatalogCompanyId == null;
      case 'branch':
      case 'questionnaireCategory':
      case 'questionnaireQuestion':
      case 'jobPortal':
      case 'recruiterGroup':
        return this.selectedCountryId == null;
      default:
        return false;
    }
  }

  openCreateActiveCatalog(): void {
    switch (this.activePanel) {
      case 'gender':
        this.openCreateGender();
        break;
      case 'career':
        this.openCreateCareer();
        break;
      case 'currency':
        this.openCreateCurrency();
        break;
      case 'language':
        this.openCreateLanguage();
        break;
      case 'shift':
        this.openCreateShift();
        break;
      case 'benefit':
        this.openCreateBenefit();
        break;
      case 'contractType':
        this.openCreateContractType();
        break;
      case 'educationLevel':
        this.openCreateEducationLevel();
        break;
      case 'languageLevel':
        this.openCreateLanguageLevel();
        break;
      case 'country':
        this.openCreateCountry();
        break;
      case 'state':
        this.openCreateState();
        break;
      case 'municipality':
        this.openCreateMunicipality();
        break;
      case 'neighborhood':
        this.openCreateNeighborhood();
        break;
      case 'client':
        this.openCreateClient();
        break;
      case 'coverageCategory':
        this.openCreateCoverageCategory();
        break;
      case 'characteristic':
        this.openCreateCharacteristic();
        break;
      case 'category':
        this.openCreateCategory();
        break;
      case 'maritalStatus':
        this.openCreateMaritalStatus();
        break;
      case 'experienceLevel':
        this.openCreateExperienceLevel();
        break;
      case 'tool':
        this.openCreateTool();
        break;
      case 'workSchedule':
        this.openCreateWorkSchedule();
        break;
      case 'workplace':
        this.openCreateWorkplace();
        break;
      case 'requirement':
        this.openCreateRequirement();
        break;
      case 'responsibilityLevel':
        this.openCreateResponsibilityLevel();
        break;
      case 'disabilityType':
        this.openCreateDisabilityType();
        break;
      case 'businessUnit':
        this.openCreateBusinessUnit();
        break;
      case 'positionType':
        this.openCreatePositionType();
        break;
      case 'recruiterGroup':
        this.openCreateRecruiterGroup();
        break;
      case 'kinship':
        this.openCreateKinship();
        break;
      case 'cancellationType':
        this.openCreateCancellationType();
        break;
      case 'cancellationReason':
        this.openCreateCancellationReason();
        break;
      case 'positionStatus':
        this.openCreatePositionStatus();
        break;
      case 'company':
        this.openCreateCompany();
        break;
      case 'brand':
        this.openCreateBrand();
        break;
      case 'documentType':
        this.openCreateDocumentType();
        break;
      case 'fileExtension':
        this.openCreateFileExtension();
        break;
      case 'requisitionType':
        this.openCreateRequisitionType();
        break;
      case 'coverageType':
        this.openCreateCoverageType();
        break;
      case 'companyArea':
        this.openCreateCompanyArea();
        break;
      case 'companyDepartment':
        this.openCreateCompanyDepartment();
        break;
      case 'branch':
        this.openCreateBranch();
        break;
      case 'questionnaireCategory':
        this.openCreateQuestionnaireCategory();
        break;
      case 'questionnaireQuestion':
        this.openCreateQuestionnaireQuestion();
        break;
      case 'jobPortal':
        this.openCreateJobPortal();
        break;
      case 'messages':
        this.notificationsAdmin?.openCreate();
        break;
      default:
        break;
    }
  }

  onGeoStateChange(stateId: number): void {
    this.selectedStateId = stateId;
    this.selectedMunicipalityId = null;
    this.municipalityPageIndex = 0;
    this.neighborhoodPageIndex = 0;
    this.cancelMunicipalityForm();
    this.cancelNeighborhoodForm();
    this.loadMunicipalityOptions();
    this.loadMunicipalities();
  }

  onMunicipalityChange(municipalityId: number): void {
    this.selectedMunicipalityId = municipalityId;
    this.neighborhoodPageIndex = 0;
    this.cancelNeighborhoodForm();
    this.loadNeighborhoods();
  }

  loadGenders(): void {
    if (this.selectedCountryId == null) return;
    this.loadingGenders = true;
    this.genderService.list(this.selectedCountryId, this.genderPageIndex, this.genderPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.genders = res.items;
        this.genderTotal = res.total;
        this.loadingGenders = false;
      },
      error: (err) => {
        this.loadingGenders = false;
        this.catalogLoadError(err, getCatalogEntryLabel('gender'));
      },
    });
  }

  loadKinships(): void {
    this.loadingKinships = true;
    this.kinshipService.list(this.kinshipPageIndex, this.kinshipPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.kinships = res.items;
        this.kinshipTotal = res.total;
        this.loadingKinships = false;
      },
      error: (err) => {
        this.loadingKinships = false;
        this.catalogLoadError(err, getCatalogEntryLabel('kinship'));
      },
    });
  }

  loadCurrencies(): void {
    if (this.selectedCountryId == null) return;
    this.loadingCurrencies = true;
    this.currencyService.list(this.selectedCountryId, this.currencyPageIndex, this.currencyPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.currencies = res.items;
        this.currencyTotal = res.total;
        this.loadingCurrencies = false;
      },
      error: (err) => {
        this.loadingCurrencies = false;
        this.catalogLoadError(err, getCatalogEntryLabel('currency'));
      },
    });
  }

  onGenderPage(e: PageEvent): void {
    this.genderPageIndex = e.pageIndex;
    this.genderPageSize = e.pageSize;
    this.loadGenders();
  }

  onKinshipPage(e: PageEvent): void {
    this.kinshipPageIndex = e.pageIndex;
    this.kinshipPageSize = e.pageSize;
    this.loadKinships();
  }

  loadCancellationTypes(): void {
    this.loadingCancellationTypes = true;
    this.cancellationTypeService.list(this.cancellationTypePageIndex, this.cancellationTypePageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.cancellationTypes = res.items;
        this.cancellationTypeTotal = res.total;
        this.loadingCancellationTypes = false;
      },
      error: (err) => {
        this.loadingCancellationTypes = false;
        this.catalogLoadError(err, getCatalogEntryLabel('cancellationType'));
      },
    });
  }

  loadCancellationTypeOptions(): void {
    this.cancellationTypeService.list(0, 200).subscribe({
      next: (res) => {
        this.cancellationTypeOptions = res.items;
      },
      error: (err) => {
        this.cancellationTypeOptions = [];
      },
    });
  }

  onCancellationTypePage(e: PageEvent): void {
    this.cancellationTypePageIndex = e.pageIndex;
    this.cancellationTypePageSize = e.pageSize;
    this.loadCancellationTypes();
  }

  loadCancellationReasons(): void {
    this.loadingCancellationReasons = true;
    this.cancellationReasonService
      .list(this.cancellationReasonPageIndex, this.cancellationReasonPageSize, this.selectedCancellationTypeFilterId, this.catalogSearchTerm())
      .subscribe({
        next: (res) => {
          this.cancellationReasons = res.items;
          this.cancellationReasonTotal = res.total;
          this.loadingCancellationReasons = false;
        },
        error: (err) => {
          this.loadingCancellationReasons = false;
          this.catalogLoadError(err, getCatalogEntryLabel('cancellationReason'));
        },
      });
  }

  onCancellationReasonPage(e: PageEvent): void {
    this.cancellationReasonPageIndex = e.pageIndex;
    this.cancellationReasonPageSize = e.pageSize;
    this.loadCancellationReasons();
  }

  onCancellationTypeFilterChange(typeId: number | null): void {
    this.selectedCancellationTypeFilterId = typeId;
    this.cancellationReasonPageIndex = 0;
    this.loadCancellationReasons();
  }

  cancellationTypeName(typeId: number): string {
    const type = this.cancellationTypeOptions.find((t) => t.id === typeId);
    return cancellationTypeDisplayName(type?.code, type?.name ?? String(typeId));
  }

  cancellationTypeOptionLabel(type: CatalogCancellationType): string {
    return cancellationTypeDisplayName(type.code, type.name);
  }

  cancellationReasonOptionLabel(row: CatalogCancellationReason): string {
    return cancellationReasonDisplayName(row.code, row.name);
  }

  loadCoverageCategorys(): void {
    if (this.selectedCountryId == null) return;
    this.loadingCoverageCategories = true;
    this.coverageCategoryService.list(this.selectedCountryId, this.coverageCategoryPageIndex, this.coverageCategoryPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.coverageCategories = res.items;
        this.coverageCategoryTotal = res.total;
        this.loadingCoverageCategories = false;
      },
      error: (err) => {
        this.loadingCoverageCategories = false;
        this.catalogLoadError(err, getCatalogEntryLabel('coverageCategory'));
      },
    });
  }

  onCoverageCategoryPage(e: PageEvent): void {
    this.coverageCategoryPageIndex = e.pageIndex;
    this.coverageCategoryPageSize = e.pageSize;
    this.loadCoverageCategorys();
  }
  loadCharacteristics(): void {
    if (this.selectedCountryId == null) return;
    this.loadingCharacteristics = true;
    this.characteristicService.list(this.selectedCountryId, this.characteristicPageIndex, this.characteristicPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.characteristics = res.items;
        this.characteristicTotal = res.total;
        this.loadingCharacteristics = false;
      },
      error: (err) => {
        this.loadingCharacteristics = false;
        this.catalogLoadError(err, getCatalogEntryLabel('characteristic'));
      },
    });
  }

  onCharacteristicPage(e: PageEvent): void {
    this.characteristicPageIndex = e.pageIndex;
    this.characteristicPageSize = e.pageSize;
    this.loadCharacteristics();
  }
  loadCategorys(): void {
    if (this.selectedCountryId == null) return;
    this.loadingCategories = true;
    this.generalCategoryService.list(this.selectedCountryId, this.categoryPageIndex, this.categoryPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.catalogCategories = res.items;
        this.categoryTotal = res.total;
        this.loadingCategories = false;
      },
      error: (err) => {
        this.loadingCategories = false;
        this.catalogLoadError(err, getCatalogEntryLabel('category'));
      },
    });
  }

  onCategoryPage(e: PageEvent): void {
    this.categoryPageIndex = e.pageIndex;
    this.categoryPageSize = e.pageSize;
    this.loadCategorys();
  }
  loadMaritalStatuss(): void {
    if (this.selectedCountryId == null) return;
    this.loadingMaritalStatuses = true;
    this.maritalStatusService.list(this.selectedCountryId, this.maritalStatusPageIndex, this.maritalStatusPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.maritalStatuses = res.items;
        this.maritalStatusTotal = res.total;
        this.loadingMaritalStatuses = false;
      },
      error: (err) => {
        this.loadingMaritalStatuses = false;
        this.catalogLoadError(err, getCatalogEntryLabel('maritalStatus'));
      },
    });
  }

  onMaritalStatusPage(e: PageEvent): void {
    this.maritalStatusPageIndex = e.pageIndex;
    this.maritalStatusPageSize = e.pageSize;
    this.loadMaritalStatuss();
  }
  loadExperienceLevels(): void {
    if (this.selectedCountryId == null) return;
    this.loadingExperienceLevels = true;
    this.experienceLevelService.list(this.selectedCountryId, this.experienceLevelPageIndex, this.experienceLevelPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.experienceLevels = res.items;
        this.experienceLevelTotal = res.total;
        this.loadingExperienceLevels = false;
      },
      error: (err) => {
        this.loadingExperienceLevels = false;
        this.catalogLoadError(err, getCatalogEntryLabel('experienceLevel'));
      },
    });
  }

  onExperienceLevelPage(e: PageEvent): void {
    this.experienceLevelPageIndex = e.pageIndex;
    this.experienceLevelPageSize = e.pageSize;
    this.loadExperienceLevels();
  }
  loadTools(): void {
    if (this.selectedCountryId == null) return;
    this.loadingTools = true;
    this.toolService.list(this.selectedCountryId, this.toolPageIndex, this.toolPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.tools = res.items;
        this.toolTotal = res.total;
        this.loadingTools = false;
      },
      error: (err) => {
        this.loadingTools = false;
        this.catalogLoadError(err, getCatalogEntryLabel('tool'));
      },
    });
  }

  onToolPage(e: PageEvent): void {
    this.toolPageIndex = e.pageIndex;
    this.toolPageSize = e.pageSize;
    this.loadTools();
  }
  loadWorkSchedules(): void {
    if (this.selectedCountryId == null) return;
    this.loadingWorkSchedules = true;
    this.workScheduleService.list(this.selectedCountryId, this.workSchedulePageIndex, this.workSchedulePageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.workSchedules = res.items;
        this.workScheduleTotal = res.total;
        this.loadingWorkSchedules = false;
      },
      error: (err) => {
        this.loadingWorkSchedules = false;
        this.catalogLoadError(err, getCatalogEntryLabel('workSchedule'));
      },
    });
  }

  onWorkSchedulePage(e: PageEvent): void {
    this.workSchedulePageIndex = e.pageIndex;
    this.workSchedulePageSize = e.pageSize;
    this.loadWorkSchedules();
  }
  loadWorkplaces(): void {
    if (this.selectedCountryId == null) return;
    this.loadingWorkplaces = true;
    this.workplaceService.list(this.selectedCountryId, this.workplacePageIndex, this.workplacePageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.workplaces = res.items;
        this.workplaceTotal = res.total;
        this.loadingWorkplaces = false;
      },
      error: (err) => {
        this.loadingWorkplaces = false;
        this.catalogLoadError(err, getCatalogEntryLabel('workplace'));
      },
    });
  }

  onWorkplacePage(e: PageEvent): void {
    this.workplacePageIndex = e.pageIndex;
    this.workplacePageSize = e.pageSize;
    this.loadWorkplaces();
  }
  loadRequirements(): void {
    if (this.selectedCountryId == null) return;
    this.loadingRequirements = true;
    this.requirementService.list(this.selectedCountryId, this.requirementPageIndex, this.requirementPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.requirements = res.items;
        this.requirementTotal = res.total;
        this.loadingRequirements = false;
      },
      error: (err) => {
        this.loadingRequirements = false;
        this.catalogLoadError(err, getCatalogEntryLabel('requirement'));
      },
    });
  }

  onRequirementPage(e: PageEvent): void {
    this.requirementPageIndex = e.pageIndex;
    this.requirementPageSize = e.pageSize;
    this.loadRequirements();
  }
  loadResponsibilityLevels(): void {
    if (this.selectedCountryId == null) return;
    this.loadingResponsibilityLevels = true;
    this.responsibilityLevelService.list(this.selectedCountryId, this.responsibilityLevelPageIndex, this.responsibilityLevelPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.responsibilityLevels = res.items;
        this.responsibilityLevelTotal = res.total;
        this.loadingResponsibilityLevels = false;
      },
      error: (err) => {
        this.loadingResponsibilityLevels = false;
        this.catalogLoadError(err, getCatalogEntryLabel('responsibilityLevel'));
      },
    });
  }

  onResponsibilityLevelPage(e: PageEvent): void {
    this.responsibilityLevelPageIndex = e.pageIndex;
    this.responsibilityLevelPageSize = e.pageSize;
    this.loadResponsibilityLevels();
  }
  loadDisabilityTypes(): void {
    if (this.selectedCountryId == null) return;
    this.loadingDisabilityTypes = true;
    this.disabilityTypeService.list(this.selectedCountryId, this.disabilityTypePageIndex, this.disabilityTypePageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.disabilityTypes = res.items;
        this.disabilityTypeTotal = res.total;
        this.loadingDisabilityTypes = false;
      },
      error: (err) => {
        this.loadingDisabilityTypes = false;
        this.catalogLoadError(err, getCatalogEntryLabel('disabilityType'));
      },
    });
  }

  onDisabilityTypePage(e: PageEvent): void {
    this.disabilityTypePageIndex = e.pageIndex;
    this.disabilityTypePageSize = e.pageSize;
    this.loadDisabilityTypes();
  }
  loadBusinessUnits(): void {
    if (this.selectedCountryId == null) return;
    this.loadingBusinessUnits = true;
    this.businessUnitService.list(this.selectedCountryId, this.businessUnitPageIndex, this.businessUnitPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.businessUnits = res.items;
        this.businessUnitTotal = res.total;
        this.loadingBusinessUnits = false;
      },
      error: (err) => {
        this.loadingBusinessUnits = false;
        this.catalogLoadError(err, getCatalogEntryLabel('businessUnit'));
      },
    });
  }

  onBusinessUnitPage(e: PageEvent): void {
    this.businessUnitPageIndex = e.pageIndex;
    this.businessUnitPageSize = e.pageSize;
    this.loadBusinessUnits();
  }
  loadPositionTypes(): void {
    if (this.selectedCountryId == null) return;
    this.loadingPositionTypes = true;
    this.positionTypeService.list(this.selectedCountryId, this.positionTypePageIndex, this.positionTypePageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.positionTypes = res.items;
        this.positionTypeTotal = res.total;
        this.loadingPositionTypes = false;
      },
      error: (err) => {
        this.loadingPositionTypes = false;
        this.catalogLoadError(err, getCatalogEntryLabel('positionType'));
      },
    });
  }

  onPositionTypePage(e: PageEvent): void {
    this.positionTypePageIndex = e.pageIndex;
    this.positionTypePageSize = e.pageSize;
    this.loadPositionTypes();
  }

  loadClients(): void {
    this.loadingClients = true;
    this.clientService
      .list(this.clientPageIndex, this.clientPageSize, ['tradeName:asc'], [], this.clientCountryFilterId, this.catalogSearchTerm())
      .subscribe({
        next: (res) => {
          this.clients = res.items;
          this.clientTotal = res.total;
          this.loadingClients = false;
        },
        error: (err) => {
          this.loadingClients = false;
          this.catalogLoadError(err, getCatalogEntryLabel('client'));
        },
      });
  }

  onClientCountryFilterChange(countryId: number | null): void {
    this.clientCountryFilterId = countryId;
    this.clientPageIndex = 0;
    this.loadClients();
  }

  clearClientFilters(): void {
    this.clearCatalogSearchTerm();
    this.clientCountryFilterId = null;
    this.clientPageIndex = 0;
    this.loadClients();
  }

  onClientPage(e: PageEvent): void {
    this.clientPageIndex = e.pageIndex;
    this.clientPageSize = e.pageSize;
    this.loadClients();
  }

  loadCompanies(): void {
    this.loadingCompanies = true;
    this.companyService.list(this.companyPageIndex, this.companyPageSize, this.selectedCountryId ?? undefined, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.companies = res.items;
        this.companyTotal = res.total;
        this.loadingCompanies = false;
      },
      error: (err) => {
        this.loadingCompanies = false;
        this.catalogLoadError(err, getCatalogEntryLabel('company'));
      },
    });
  }

  loadPortalLanguages(): void {
    this.userSettingsApi.listPortalLanguages().subscribe({
      next: (languages) => {
        this.portalLanguages = [...languages].sort((a, b) => a.sortOrder - b.sortOrder);
      },
      error: (err) => this.feedback.showApiError(err, { fallbackMessage: CATALOG_MSG_LOAD_PORTAL_LANGUAGES }),
    });
  }

  private defaultPortalLanguageId(): number | null {
    const esMx = this.portalLanguages.find((language) => language.code === 'ES_MX');
    return esMx?.id ?? this.portalLanguages[0]?.id ?? null;
  }

  portalLanguageName(portalLanguageId: number | null | undefined): string {
    if (portalLanguageId == null) {
      return '—';
    }
    return this.portalLanguages.find((language) => language.id === portalLanguageId)?.name ?? String(portalLanguageId);
  }

  onCompanyPage(e: PageEvent): void {
    this.companyPageIndex = e.pageIndex;
    this.companyPageSize = e.pageSize;
    this.loadCompanies();
  }

  countryName(countryId: number | null | undefined): string {
    if (countryId == null) {
      return '—';
    }
    return this.countries.find((country) => country.id === countryId)?.name ?? String(countryId);
  }

  onCurrencyPage(e: PageEvent): void {
    this.currencyPageIndex = e.pageIndex;
    this.currencyPageSize = e.pageSize;
    this.loadCurrencies();
  }

  loadCareers(): void {
    if (this.selectedCountryId == null) return;
    this.loadingCareers = true;
    this.careerService.list(this.selectedCountryId, this.careerPageIndex, this.careerPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.careers = res.items;
        this.careerTotal = res.total;
        this.loadingCareers = false;
      },
      error: (err) => {
        this.loadingCareers = false;
        this.catalogLoadError(err, getCatalogEntryLabel('career'));
      },
    });
  }

  loadLanguages(): void {
    this.loadingLanguages = true;
    this.languageService.list(this.languagePageIndex, this.languagePageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.languages = res.items;
        this.languageTotal = res.total;
        this.loadingLanguages = false;
      },
      error: (err) => {
        this.loadingLanguages = false;
        this.catalogLoadError(err, getCatalogEntryLabel('language'));
      },
    });
  }

  onCareerPage(e: PageEvent): void {
    this.careerPageIndex = e.pageIndex;
    this.careerPageSize = e.pageSize;
    this.loadCareers();
  }

  onLanguagePage(e: PageEvent): void {
    this.languagePageIndex = e.pageIndex;
    this.languagePageSize = e.pageSize;
    this.loadLanguages();
  }

  loadShifts(): void {
    if (this.selectedCountryId == null) return;
    this.loadingShifts = true;
    this.shiftService.list(this.selectedCountryId, this.shiftPageIndex, this.shiftPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.shifts = res.items;
        this.shiftTotal = res.total;
        this.loadingShifts = false;
      },
      error: (err) => {
        this.loadingShifts = false;
        this.catalogLoadError(err, getCatalogEntryLabel('shift'));
      },
    });
  }

  loadBenefits(): void {
    if (this.selectedCountryId == null) return;
    this.loadingBenefits = true;
    this.benefitService.list(this.selectedCountryId, this.benefitPageIndex, this.benefitPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.benefits = res.items;
        this.benefitTotal = res.total;
        this.loadingBenefits = false;
      },
      error: (err) => {
        this.loadingBenefits = false;
        this.catalogLoadError(err, getCatalogEntryLabel('benefit'));
      },
    });
  }

  loadDocumentTypes(): void {
    if (this.selectedCountryId == null) return;
    this.loadingDocumentTypes = true;
    this.documentTypeService.list(this.selectedCountryId, this.documentTypePageIndex, this.documentTypePageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.documentTypes = res.items;
        this.documentTypeTotal = res.total;
        this.loadingDocumentTypes = false;
      },
      error: (err) => {
        this.loadingDocumentTypes = false;
        this.catalogLoadError(err, getCatalogEntryLabel('documentType'));
      },
    });
  }

  onShiftPage(e: PageEvent): void {
    this.shiftPageIndex = e.pageIndex;
    this.shiftPageSize = e.pageSize;
    this.loadShifts();
  }

  onBenefitPage(e: PageEvent): void {
    this.benefitPageIndex = e.pageIndex;
    this.benefitPageSize = e.pageSize;
    this.loadBenefits();
  }

  onDocumentTypePage(e: PageEvent): void {
    this.documentTypePageIndex = e.pageIndex;
    this.documentTypePageSize = e.pageSize;
    this.loadDocumentTypes();
  }

  loadBrands(): void {
    if (this.selectedCountryId == null) return;
    this.loadingBrands = true;
    this.brandService.list(this.selectedCountryId, this.brandPageIndex, this.brandPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.brands = res.items;
        this.brandTotal = res.total;
        this.loadingBrands = false;
      },
      error: (err) => {
        this.loadingBrands = false;
        this.catalogLoadError(err, getCatalogEntryLabel('brand'));
      },
    });
  }

  loadContractTypes(): void {
    if (this.selectedCountryId == null) return;
    this.loadingContractTypes = true;
    this.contractTypeService.list(this.selectedCountryId, this.contractTypePageIndex, this.contractTypePageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.contractTypes = res.items;
        this.contractTypeTotal = res.total;
        this.loadingContractTypes = false;
      },
      error: (err) => {
        this.loadingContractTypes = false;
        this.catalogLoadError(err, getCatalogEntryLabel('contractType'));
      },
    });
  }

  loadCoverageTypes(): void {
    if (this.selectedCountryId == null) return;
    this.loadingCoverageTypes = true;
    this.coverageTypeService.list(this.selectedCountryId, this.coverageTypePageIndex, this.coverageTypePageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.coverageTypes = res.items;
        this.coverageTypeTotal = res.total;
        this.loadingCoverageTypes = false;
      },
      error: (err) => {
        this.loadingCoverageTypes = false;
        this.catalogLoadError(err, getCatalogEntryLabel('mpCoverageType'));
      },
    });
  }

  onBrandPage(e: PageEvent): void {
    this.brandPageIndex = e.pageIndex;
    this.brandPageSize = e.pageSize;
    this.loadBrands();
  }

  onContractTypePage(e: PageEvent): void {
    this.contractTypePageIndex = e.pageIndex;
    this.contractTypePageSize = e.pageSize;
    this.loadContractTypes();
  }

  loadFileExtensions(): void {
    if (this.selectedCountryId == null) return;
    this.loadingFileExtensions = true;
    this.fileExtensionService
      .list(this.selectedCountryId, this.fileExtensionPageIndex, this.fileExtensionPageSize, this.catalogSearchTerm())
      .subscribe({
        next: (res) => {
          this.fileExtensions = res.items;
          this.fileExtensionTotal = res.total;
          this.loadingFileExtensions = false;
        },
        error: (err) => {
          this.loadingFileExtensions = false;
          this.catalogLoadError(err, getCatalogEntryLabel('fileExtension'));
        },
      });
  }

  onFileExtensionPage(e: PageEvent): void {
    this.fileExtensionPageIndex = e.pageIndex;
    this.fileExtensionPageSize = e.pageSize;
    this.loadFileExtensions();
  }

  onCoverageTypePage(e: PageEvent): void {
    this.coverageTypePageIndex = e.pageIndex;
    this.coverageTypePageSize = e.pageSize;
    this.loadCoverageTypes();
  }

  loadEducationLevels(): void {
    if (this.selectedCountryId == null) return;
    this.loadingEducationLevels = true;
    this.educationLevelService
      .list(this.selectedCountryId, this.educationLevelPageIndex, this.educationLevelPageSize, this.catalogSearchTerm())
      .subscribe({
        next: (res) => {
          this.educationLevels = res.items;
          this.educationLevelTotal = res.total;
          this.loadingEducationLevels = false;
        },
        error: (err) => {
          this.loadingEducationLevels = false;
          this.catalogLoadError(err, getCatalogEntryLabel('educationLevel'));
        },
      });
  }

  loadLanguageLevels(): void {
    if (this.selectedCountryId == null) return;
    this.loadingLanguageLevels = true;
    this.languageLevelService
      .list(this.selectedCountryId, this.languageLevelPageIndex, this.languageLevelPageSize, this.catalogSearchTerm())
      .subscribe({
        next: (res) => {
          this.languageLevels = res.items;
          this.languageLevelTotal = res.total;
          this.loadingLanguageLevels = false;
        },
        error: (err) => {
          this.loadingLanguageLevels = false;
          this.catalogLoadError(err, getCatalogEntryLabel('languageLevel'));
        },
      });
  }

  loadRequisitionTypes(): void {
    if (this.selectedCountryId == null) return;
    this.loadingRequisitionTypes = true;
    this.requisitionTypeService
      .list(this.selectedCountryId, this.requisitionTypePageIndex, this.requisitionTypePageSize, this.catalogSearchTerm())
      .subscribe({
        next: (res) => {
          this.requisitionTypes = res.items;
          this.requisitionTypeTotal = res.total;
          this.loadingRequisitionTypes = false;
        },
        error: (err) => {
          this.loadingRequisitionTypes = false;
          this.catalogLoadError(err, getCatalogEntryLabel('requisitionType'));
        },
      });
  }

  loadCompanyAreas(): void {
    if (this.selectedCatalogCompanyId == null) return;
    this.loadingCompanyAreas = true;
    this.companyAreaService.list(this.selectedCatalogCompanyId!, this.companyAreaPageIndex, this.companyAreaPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.companyAreas = res.items;
        this.companyAreaTotal = res.total;
        this.loadingCompanyAreas = false;
      },
      error: (err) => {
        this.loadingCompanyAreas = false;
        this.catalogLoadError(err, getCatalogEntryLabel('companyArea'));
      },
    });
  }

  onCompanyAreaPage(e: PageEvent): void {
    this.companyAreaPageIndex = e.pageIndex;
    this.companyAreaPageSize = e.pageSize;
    this.loadCompanyAreas();
  }
  loadCompanyDepartments(): void {
    if (this.selectedCatalogCompanyId == null) return;
    this.loadingCompanyDepartments = true;
    this.companyDepartmentService.list(this.selectedCatalogCompanyId!, this.companyDepartmentPageIndex, this.companyDepartmentPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.companyDepartments = res.items;
        this.companyDepartmentTotal = res.total;
        this.loadingCompanyDepartments = false;
      },
      error: (err) => {
        this.loadingCompanyDepartments = false;
        this.catalogLoadError(err, getCatalogEntryLabel('companyDepartment'));
      },
    });
  }

  onCompanyDepartmentPage(e: PageEvent): void {
    this.companyDepartmentPageIndex = e.pageIndex;
    this.companyDepartmentPageSize = e.pageSize;
    this.loadCompanyDepartments();
  }
  loadBranchs(): void {
    if (this.selectedCountryId == null) return;
    this.loadingBranches = true;
    this.branchService.list(this.selectedCountryId!, this.branchPageIndex, this.branchPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.branches = res.items;
        this.branchTotal = res.total;
        this.loadingBranches = false;
      },
      error: (err) => {
        this.loadingBranches = false;
        this.catalogLoadError(err, getCatalogEntryLabel('branch'));
      },
    });
  }

  onBranchPage(e: PageEvent): void {
    this.branchPageIndex = e.pageIndex;
    this.branchPageSize = e.pageSize;
    this.loadBranchs();
  }

  ensureCompaniesLoaded(): void {
    if (this.companies.length > 0) return;
    this.companyService.list(0, 200).subscribe({
      next: (res) => {
        this.companies = res.items;
        if (this.selectedCatalogCompanyId == null && res.items.length > 0) {
          this.selectedCatalogCompanyId = res.items[0].id;
        }
      },
    });
  }

  onCatalogCompanyChange(companyId: number): void {
    this.selectedCatalogCompanyId = companyId;
    this.companyAreaPageIndex = 0;
    this.companyDepartmentPageIndex = 0;
    if (this.isPanelVisible('companyArea')) this.loadCompanyAreas();
    if (this.isPanelVisible('companyDepartment')) this.loadCompanyDepartments();
  }



  loadRecruiterGroups(): void {
    if (this.selectedCountryId == null) return;
    this.loadingRecruiterGroups = true;
    this.recruiterGroupService
      .list(
        this.selectedCountryId,
        this.recruiterGroupPageIndex,
        this.recruiterGroupPageSize,
        this.catalogSearchTerm(),
      )
      .subscribe({
        next: (res) => {
          this.recruiterGroups = res.items;
          this.recruiterGroupTotal = res.total;
          this.loadingRecruiterGroups = false;
        },
        error: (err) => {
          this.loadingRecruiterGroups = false;
          this.catalogLoadError(err, getCatalogEntryLabel('recruiterGroup'));
        },
      });
  }

  onRecruiterGroupPage(e: PageEvent): void {
    this.recruiterGroupPageIndex = e.pageIndex;
    this.recruiterGroupPageSize = e.pageSize;
    this.loadRecruiterGroups();
  }

  openCreateRecruiterGroup(): void {
    this.openRecruiterGroupDialog(null);
  }

  openEditRecruiterGroup(row: SecurityRecruiterGroup): void {
    this.openRecruiterGroupDialog(row.id);
  }

  private openRecruiterGroupDialog(groupId: number | null): void {
    const data: RecruiterGroupFormDialogData = {
      groupId,
      selectedCountryId: this.selectedCountryId,
      countries: this.countries,
      isGlobalAdmin: this.isGlobalAdmin(),
    };
    this.dialog
      .open(RecruiterGroupFormDialogComponent, {
        width: '960px',
        maxWidth: '96vw',
        autoFocus: 'first-heading',
        panelClass: CATALOG_FORM_DIALOG_PANEL_CLASS,
        data,
      })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.loadRecruiterGroups();
          this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('recruiterGroup')));
        }
      });
  }

  formatRecruiterGroupUser(user?: RecruiterGroupUserSummary | null): string {
    if (!user) {
      return '—';
    }
    const fullName = [user.name, user.lastName].filter(Boolean).join(' ').trim();
    if (fullName && user.email) {
      return `${fullName} (${user.email})`;
    }
    return user.email ?? fullName ?? '—';
  }

  cancelRecruiterGroupForm(): void {
    // No inline form; kept for cancelAllForms compatibility.
  }

  deleteRecruiterGroup(row: SecurityRecruiterGroup): void {
    this.deleteCatalogRow(
      row,
      row.description || row.code,
      this.recruiterGroupService.delete(row.id),
      () => this.loadRecruiterGroups(),
      null,
      () => this.cancelRecruiterGroupForm(),
    );
  }

  loadJobPortals(): void {
    if (this.selectedCountryId == null) return;
    this.loadingJobPortals = true;
    this.jobPortalService.list(this.selectedCountryId, this.jobPortalPageIndex, this.jobPortalPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.jobPortals = res.items;
        this.jobPortalTotal = res.total;
        this.loadingJobPortals = false;
      },
      error: (err) => {
        this.loadingJobPortals = false;
        this.catalogLoadError(err, getCatalogEntryLabel('jobPortal'));
      },
    });
  }

  onJobPortalPage(e: PageEvent): void {
    this.jobPortalPageIndex = e.pageIndex;
    this.jobPortalPageSize = e.pageSize;
    this.loadJobPortals();
  }

  openCreateJobPortal(): void {
    this.resetCreateScope();
    this.editingJobPortalId = null;
    this.openCatalogFormDialog('jobPortal', 'new');
    this.jobPortalForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      isActive: true,
    });
  }

  openEditJobPortal(row: CatalogJobPortal): void {
    this.editingJobPortalId = row.id;
    this.openCatalogFormDialog('jobPortal', 'edit');
    this.jobPortalForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      isActive: row.isActive,
    });
  }

  cancelJobPortalForm(): void {
    this.closeCatalogFormDialog();
    this.showJobPortalForm = false;
    this.editingJobPortalId = null;
  }

  saveJobPortal(): void {
    if (this.jobPortalForm.invalid) {
      this.jobPortalForm.markAllAsTouched();
      return;
    }
    const value = this.jobPortalForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      isActive: value.isActive,
    };
    this.savingJobPortal = true;
    const request$ =
      this.editingJobPortalId != null
        ? this.jobPortalService.update(this.editingJobPortalId, payload)
        : this.jobPortalService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingJobPortal = false;
        this.cancelJobPortalForm();
        this.loadJobPortals();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('jobPortal')));
      },
      error: (err) => {
        this.savingJobPortal = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('jobPortal'));
      },
    });
  }

  loadQuestionnaireCategorys(): void {
    if (this.selectedCountryId == null) return;
    this.loadingQuestionnaireCategories = true;
    this.catalogCategoryService.list(this.selectedCountryId, this.questionnaireCategoryPageIndex, this.questionnaireCategoryPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.questionnaireCategories = res.items;
        this.questionnaireCategoryTotal = res.total;
        this.loadingQuestionnaireCategories = false;
      },
      error: (err) => {
        this.loadingQuestionnaireCategories = false;
        this.catalogLoadError(err, getCatalogEntryLabel('questionnaireCategory'));
      },
    });
  }

  onQuestionnaireCategoryPage(e: PageEvent): void {
    this.questionnaireCategoryPageIndex = e.pageIndex;
    this.questionnaireCategoryPageSize = e.pageSize;
    this.loadQuestionnaireCategorys();
  }

  openCreateQuestionnaireCategory(): void {
    this.questionnaireCategoryForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      isActive: true,
    });
    this.editingQuestionnaireCategoryId = null;
    this.openCatalogFormDialog('questionnaireCategory', 'new');
  }

  openEditQuestionnaireCategory(row: CatalogCategory): void {
    this.editingQuestionnaireCategoryId = row.id;
    this.openCatalogFormDialog('questionnaireCategory', 'edit');
    this.questionnaireCategoryForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      isActive: row.isActive,
    });
  }

  cancelQuestionnaireCategoryForm(): void {
    this.closeCatalogFormDialog();
    this.showQuestionnaireCategoryForm = false;
    this.editingQuestionnaireCategoryId = null;
  }

  saveQuestionnaireCategory(): void {
    if (this.questionnaireCategoryForm.invalid) {
      this.questionnaireCategoryForm.markAllAsTouched();
      return;
    }
    const value = this.questionnaireCategoryForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      isActive: value.isActive,
    };
    this.savingQuestionnaireCategory = true;
    const request$ =
      this.editingQuestionnaireCategoryId != null
        ? this.catalogCategoryService.update(this.editingQuestionnaireCategoryId, payload)
        : this.catalogCategoryService.create(payload);
    request$.subscribe({
      next: () => {
        this.savingQuestionnaireCategory = false;
        this.cancelQuestionnaireCategoryForm();
        this.loadQuestionnaireCategorys();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('questionnaireCategory')));
      },
      error: (err) => {
        this.savingQuestionnaireCategory = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('questionnaireCategory'));
      },
    });
  }

  deleteQuestionnaireCategory(row: CatalogCategory): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.catalogCategoryService.delete(row.id),
      () => this.loadQuestionnaireCategorys(),
      this.editingQuestionnaireCategoryId,
      () => this.cancelQuestionnaireCategoryForm(),
    );
  }

  loadQuestionnaireCategoryOptions(): void {
    if (this.selectedCountryId == null) return;
    this.loadingQuestionnaireCategoryOptions = true;
    this.catalogCategoryService.list(this.selectedCountryId, 0, 500).subscribe({
      next: (res) => {
        this.questionnaireCategoryOptions = res.items;
        this.loadingQuestionnaireCategoryOptions = false;
      },
      error: (err) => {
        this.loadingQuestionnaireCategoryOptions = false;
        this.feedback.showApiError(err, { fallbackMessage: CATALOG_MSG_LOAD_FORM_CATEGORIES });
      },
    });
  }

  loadQuestionnaireQuestions(): void {
    if (this.selectedCountryId == null) return;
    this.loadingQuestionnaireQuestions = true;
    this.questionnaireQuestionService
      .list(this.selectedCountryId, this.questionnaireQuestionPageIndex, this.questionnaireQuestionPageSize, this.catalogSearchTerm())
      .subscribe({
        next: (res) => {
          this.questionnaireQuestions = res.items;
          this.questionnaireQuestionTotal = res.total;
          this.loadingQuestionnaireQuestions = false;
        },
        error: (err) => {
          this.loadingQuestionnaireQuestions = false;
          this.catalogLoadError(err, getCatalogEntryLabel('questionnaireQuestion'));
        },
      });
  }

  onQuestionnaireQuestionPage(e: PageEvent): void {
    this.questionnaireQuestionPageIndex = e.pageIndex;
    this.questionnaireQuestionPageSize = e.pageSize;
    this.loadQuestionnaireQuestions();
  }

  openCreateQuestionnaireQuestion(): void {
    if (this.selectedCountryId == null) return;
    this.editingQuestionnaireQuestionId = null;
    this.openCatalogFormDialog('questionnaireQuestion', 'new');
    this.catalogCategoryService.list(this.selectedCountryId, 0, 500).subscribe({
      next: (res) => {
        this.questionnaireCategoryOptions = res.items;
        this.questionnaireQuestionForm.reset({
          categoryId: res.items[0]?.id ?? null,
          questionType: '',
          questionText: '',
          description: '',
          isActive: true,
        });
      },
      error: (err) => this.feedback.showApiError(err, { fallbackMessage: CATALOG_MSG_LOAD_FORM_CATEGORIES }),
    });
  }

  openEditQuestionnaireQuestion(row: QuestionnaireQuestion): void {
    if (this.selectedCountryId == null) return;
    this.editingQuestionnaireQuestionId = row.id;
    this.openCatalogFormDialog('questionnaireQuestion', 'edit');
    this.catalogCategoryService.list(this.selectedCountryId, 0, 500).subscribe({
      next: (res) => {
        this.questionnaireCategoryOptions = res.items;
        this.questionnaireQuestionForm.patchValue({
          categoryId: row.categoryId,
          questionType: row.questionType ?? '',
          questionText: row.questionText,
          description: row.description ?? '',
          isActive: row.active,
        });
      },
      error: (err) => this.feedback.showApiError(err, { fallbackMessage: CATALOG_MSG_LOAD_FORM_CATEGORIES }),
    });
  }

  cancelQuestionnaireQuestionForm(): void {
    this.closeCatalogFormDialog();
    this.showQuestionnaireQuestionForm = false;
    this.editingQuestionnaireQuestionId = null;
  }

  saveQuestionnaireQuestion(): void {
    if (this.questionnaireQuestionForm.invalid) {
      this.questionnaireQuestionForm.markAllAsTouched();
      return;
    }
    const value = this.questionnaireQuestionForm.getRawValue();
    if (value.categoryId == null) {
      return;
    }
    const payload = {
      categoryId: value.categoryId,
      questionType: value.questionType || undefined,
      questionText: value.questionText,
      description: value.description || undefined,
      isActive: value.isActive,
    };
    this.savingQuestionnaireQuestion = true;
    const request$ =
      this.editingQuestionnaireQuestionId != null
        ? this.questionnaireQuestionService.update(this.editingQuestionnaireQuestionId, payload)
        : this.questionnaireQuestionService.create(payload);
    request$.subscribe({
      next: () => {
        this.savingQuestionnaireQuestion = false;
        this.cancelQuestionnaireQuestionForm();
        this.loadQuestionnaireQuestions();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('questionnaireQuestion')));
      },
      error: (err) => {
        this.savingQuestionnaireQuestion = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('questionnaireQuestion'));
      },
    });
  }

  deleteQuestionnaireQuestion(row: QuestionnaireQuestion): void {
    this.deleteCatalogRow(
      row,
      row.questionText,
      this.questionnaireQuestionService.delete(row.id),
      () => this.loadQuestionnaireQuestions(),
      this.editingQuestionnaireQuestionId,
      () => this.cancelQuestionnaireQuestionForm(),
    );
  }

  onEducationLevelPage(e: PageEvent): void {
    this.educationLevelPageIndex = e.pageIndex;
    this.educationLevelPageSize = e.pageSize;
    this.loadEducationLevels();
  }

  onLanguageLevelPage(e: PageEvent): void {
    this.languageLevelPageIndex = e.pageIndex;
    this.languageLevelPageSize = e.pageSize;
    this.loadLanguageLevels();
  }

  onRequisitionTypePage(e: PageEvent): void {
    this.requisitionTypePageIndex = e.pageIndex;
    this.requisitionTypePageSize = e.pageSize;
    this.loadRequisitionTypes();
  }

  openCreateGender(): void {
    this.resetCreateScope();
    this.editingGenderId = null;
    this.openCatalogFormDialog('gender', 'new');
    this.genderForm.reset({ countryId: this.selectedCountryId, code: '', name: '', value: '', isActive: true });
  }

  openEditGender(row: CatalogGender): void {
    this.editingGenderId = row.id;
    this.openCatalogFormDialog('gender', 'edit');
    this.genderForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      value: row.value ?? '',
      isActive: row.isActive,
    });
  }

  cancelGenderForm(): void {
    this.closeCatalogFormDialog();
    this.showGenderForm = false;
    this.editingGenderId = null;
  }

  saveGender(): void {
    if (this.genderForm.invalid) {
      this.genderForm.markAllAsTouched();
      return;
    }
    const value = this.genderForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      value: value.value || undefined,
      isActive: value.isActive,
    };
    this.savingGender = true;
    const request$ =
      this.editingGenderId != null
        ? this.genderService.update(this.editingGenderId, payload)
        : this.genderService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingGender = false;
        this.cancelGenderForm();
        this.loadGenders();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('gender')));
      },
      error: (err) => {
        this.savingGender = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('gender'));
      },
    });
  }

  openCreateKinship(): void {
    this.resetCreateScope();
    this.editingKinshipId = null;
    this.openCatalogFormDialog('kinship', 'new');
    this.kinshipForm.reset({ code: '', name: '', isActive: true });
  }

  openEditKinship(row: CatalogKinship): void {
    this.editingKinshipId = row.id;
    this.openCatalogFormDialog('kinship', 'edit');
    this.kinshipForm.patchValue({ code: row.code, name: row.name, isActive: row.isActive });
  }

  cancelKinshipForm(): void {
    this.closeCatalogFormDialog();
    this.showKinshipForm = false;
    this.editingKinshipId = null;
  }

  saveKinship(): void {
    if (this.kinshipForm.invalid) {
      this.kinshipForm.markAllAsTouched();
      return;
    }
    const value = this.kinshipForm.getRawValue();
    this.savingKinship = true;
    const request$ =
      this.editingKinshipId != null
        ? this.kinshipService.update(this.editingKinshipId, value)
        : this.kinshipService.create(this.withCreateScope(value));
    request$.subscribe({
      next: () => {
        this.savingKinship = false;
        this.cancelKinshipForm();
        this.loadKinships();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('kinship')));
      },
      error: (err) => {
        this.savingKinship = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('kinship'));
      },
    });
  }

  openCreateCancellationType(): void {
    this.editingCancellationTypeId = null;
    this.openCatalogFormDialog('cancellationType', 'new');
    this.cancellationTypeForm.reset({ code: '', name: '', description: '', sortOrder: 0, isActive: true });
  }

  openEditCancellationType(row: CatalogCancellationType): void {
    this.editingCancellationTypeId = row.id;
    this.openCatalogFormDialog('cancellationType', 'edit');
    this.cancellationTypeForm.patchValue({
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      sortOrder: row.sortOrder ?? 0,
      isActive: row.isActive,
    });
  }

  cancelCancellationTypeForm(): void {
    this.closeCatalogFormDialog();
    this.showCancellationTypeForm = false;
    this.editingCancellationTypeId = null;
  }

  saveCancellationType(): void {
    if (this.cancellationTypeForm.invalid) {
      this.cancellationTypeForm.markAllAsTouched();
      return;
    }
    const value = this.cancellationTypeForm.getRawValue();
    const payload = {
      code: value.code.trim(),
      name: value.name.trim(),
      description: value.description.trim() || null,
      sortOrder: value.sortOrder,
      isActive: value.isActive,
    };
    this.savingCancellationType = true;
    const request$ =
      this.editingCancellationTypeId != null
        ? this.cancellationTypeService.update(this.editingCancellationTypeId, payload)
        : this.cancellationTypeService.create(payload);
    request$.subscribe({
      next: () => {
        this.savingCancellationType = false;
        this.cancelCancellationTypeForm();
        this.loadCancellationTypes();
        this.loadCancellationTypeOptions();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('cancellationType')));
      },
      error: (err) => {
        this.savingCancellationType = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('cancellationType'));
      },
    });
  }

  loadPositionStatuses(): void {
    this.loadingPositionStatuses = true;
    this.positionStatusService.list(this.positionStatusPageIndex, this.positionStatusPageSize, { search: this.catalogSearchTerm() }).subscribe({
      next: (res) => {
        this.positionStatuses = res.items;
        this.positionStatusTotal = res.total;
        this.loadingPositionStatuses = false;
      },
      error: (err) => {
        this.loadingPositionStatuses = false;
        this.catalogLoadError(err, getCatalogEntryLabel('positionStatus'));
      },
    });
  }

  onPositionStatusPage(e: PageEvent): void {
    this.positionStatusPageIndex = e.pageIndex;
    this.positionStatusPageSize = e.pageSize;
    this.loadPositionStatuses();
  }

  openCreatePositionStatus(): void {
    this.editingPositionStatusId = null;
    this.openCatalogFormDialog('positionStatus', 'new');
    this.positionStatusForm.reset({
      code: '',
      name: '',
      description: '',
      type: 'PROCESS',
      sortOrder: 0,
      colorHex: '',
      backgroundColorHex: '',
      isActive: true,
    });
  }

  openEditPositionStatus(row: CatalogPositionStatus): void {
    this.editingPositionStatusId = row.id;
    this.openCatalogFormDialog('positionStatus', 'edit');
    this.positionStatusForm.patchValue({
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      type: row.type || 'PROCESS',
      sortOrder: row.sortOrder ?? 0,
      colorHex: row.colorHex ?? '',
      backgroundColorHex: row.backgroundColorHex ?? '',
      isActive: row.isActive,
    });
  }

  cancelPositionStatusForm(): void {
    this.closeCatalogFormDialog();
    this.showPositionStatusForm = false;
    this.editingPositionStatusId = null;
  }

  savePositionStatus(): void {
    if (this.positionStatusForm.invalid) {
      this.positionStatusForm.markAllAsTouched();
      return;
    }
    const value = this.positionStatusForm.getRawValue();
    const payload = {
      code: value.code.trim(),
      name: value.name.trim(),
      description: value.description.trim() || null,
      type: value.type,
      sortOrder: value.sortOrder,
      colorHex: value.colorHex.trim() || null,
      backgroundColorHex: value.backgroundColorHex.trim() || null,
      isActive: value.isActive,
    };
    this.savingPositionStatus = true;
    const request$ =
      this.editingPositionStatusId != null
        ? this.positionStatusService.update(this.editingPositionStatusId, payload)
        : this.positionStatusService.create(payload);
    request$.subscribe({
      next: () => {
        this.savingPositionStatus = false;
        this.cancelPositionStatusForm();
        this.loadPositionStatuses();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('positionStatus')));
      },
      error: (err) => {
        this.savingPositionStatus = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('positionStatus'));
      },
    });
  }

  openCreateCancellationReason(): void {
    this.loadCancellationTypeOptions();
    this.editingCancellationReasonId = null;
    this.openCatalogFormDialog('cancellationReason', 'new');
    this.cancellationReasonForm.reset({
      cancellationTypeId: this.selectedCancellationTypeFilterId,
      code: '',
      name: '',
      description: '',
      sortOrder: 0,
      isActive: true,
    });
  }

  openEditCancellationReason(row: CatalogCancellationReason): void {
    this.loadCancellationTypeOptions();
    this.editingCancellationReasonId = row.id;
    this.openCatalogFormDialog('cancellationReason', 'edit');
    this.cancellationReasonForm.patchValue({
      cancellationTypeId: row.cancellationTypeId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      sortOrder: row.sortOrder ?? 0,
      isActive: row.isActive,
    });
  }

  cancelCancellationReasonForm(): void {
    this.closeCatalogFormDialog();
    this.showCancellationReasonForm = false;
    this.editingCancellationReasonId = null;
  }

  saveCancellationReason(): void {
    if (this.cancellationReasonForm.invalid) {
      this.cancellationReasonForm.markAllAsTouched();
      return;
    }
    const value = this.cancellationReasonForm.getRawValue();
    if (value.cancellationTypeId == null) {
      this.cancellationReasonForm.controls.cancellationTypeId.markAsTouched();
      return;
    }
    const payload = {
      cancellationTypeId: value.cancellationTypeId,
      code: value.code.trim(),
      name: value.name.trim(),
      description: value.description.trim() || null,
      sortOrder: value.sortOrder,
      isActive: value.isActive,
    };
    this.savingCancellationReason = true;
    const request$ =
      this.editingCancellationReasonId != null
        ? this.cancellationReasonService.update(this.editingCancellationReasonId, payload)
        : this.cancellationReasonService.create(payload);
    request$.subscribe({
      next: () => {
        this.savingCancellationReason = false;
        this.cancelCancellationReasonForm();
        this.loadCancellationReasons();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('cancellationReason')));
      },
      error: (err) => {
        this.savingCancellationReason = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('cancellationReason'));
      },
    });
  }

  openCreateCoverageCategory(): void {
    this.resetCreateScope();
    this.editingCoverageCategoryId = null;
    this.openCatalogFormDialog('coverageCategory', 'new');
    this.coverageCategoryForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditCoverageCategory(row: CatalogCoverageCategory): void {
    this.editingCoverageCategoryId = row.id;
    this.openCatalogFormDialog('coverageCategory', 'edit');
    this.coverageCategoryForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelCoverageCategoryForm(): void {
    this.closeCatalogFormDialog();
    this.showCoverageCategoryForm = false;
    this.editingCoverageCategoryId = null;
  }

  saveCoverageCategory(): void {
    if (this.coverageCategoryForm.invalid) {
      this.coverageCategoryForm.markAllAsTouched();
      return;
    }
    const value = this.coverageCategoryForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingCoverageCategory = true;
    const request$ =
      this.editingCoverageCategoryId != null
        ? this.coverageCategoryService.update(this.editingCoverageCategoryId, payload)
        : this.coverageCategoryService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingCoverageCategory = false;
        this.cancelCoverageCategoryForm();
        this.loadCoverageCategorys();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('coverageCategory')));
      },
      error: (err) => {
        this.savingCoverageCategory = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('coverageCategory'));
      },
    });
  }
  openCreateCharacteristic(): void {
    this.resetCreateScope();
    this.editingCharacteristicId = null;
    this.openCatalogFormDialog('characteristic', 'new');
    this.characteristicForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditCharacteristic(row: CatalogCharacteristic): void {
    this.editingCharacteristicId = row.id;
    this.openCatalogFormDialog('characteristic', 'edit');
    this.characteristicForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelCharacteristicForm(): void {
    this.closeCatalogFormDialog();
    this.showCharacteristicForm = false;
    this.editingCharacteristicId = null;
  }

  saveCharacteristic(): void {
    if (this.characteristicForm.invalid) {
      this.characteristicForm.markAllAsTouched();
      return;
    }
    const value = this.characteristicForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingCharacteristic = true;
    const request$ =
      this.editingCharacteristicId != null
        ? this.characteristicService.update(this.editingCharacteristicId, payload)
        : this.characteristicService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingCharacteristic = false;
        this.cancelCharacteristicForm();
        this.loadCharacteristics();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('characteristic')));
      },
      error: (err) => {
        this.savingCharacteristic = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('characteristic'));
      },
    });
  }
  openCreateCategory(): void {
    this.resetCreateScope();
    this.editingCategoryId = null;
    this.openCatalogFormDialog('category', 'new');
    this.categoryForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      isActive: true,
    });
  }

  openEditCategory(row: CatalogGeneralCategory): void {
    this.editingCategoryId = row.id;
    this.openCatalogFormDialog('category', 'edit');
    this.categoryForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      isActive: row.isActive,
    });
  }

  cancelCategoryForm(): void {
    this.closeCatalogFormDialog();
    this.showCategoryForm = false;
    this.editingCategoryId = null;
  }

  saveCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }
    const value = this.categoryForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      isActive: value.isActive,
    };
    this.savingCategory = true;
    const request$ =
      this.editingCategoryId != null
        ? this.generalCategoryService.update(this.editingCategoryId, payload)
        : this.generalCategoryService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingCategory = false;
        this.cancelCategoryForm();
        this.loadCategorys();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('category')));
      },
      error: (err) => {
        this.savingCategory = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('category'));
      },
    });
  }
  openCreateMaritalStatus(): void {
    this.resetCreateScope();
    this.editingMaritalStatusId = null;
    this.openCatalogFormDialog('maritalStatus', 'new');
    this.maritalStatusForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditMaritalStatus(row: CatalogMaritalStatus): void {
    this.editingMaritalStatusId = row.id;
    this.openCatalogFormDialog('maritalStatus', 'edit');
    this.maritalStatusForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelMaritalStatusForm(): void {
    this.closeCatalogFormDialog();
    this.showMaritalStatusForm = false;
    this.editingMaritalStatusId = null;
  }

  saveMaritalStatus(): void {
    if (this.maritalStatusForm.invalid) {
      this.maritalStatusForm.markAllAsTouched();
      return;
    }
    const value = this.maritalStatusForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingMaritalStatus = true;
    const request$ =
      this.editingMaritalStatusId != null
        ? this.maritalStatusService.update(this.editingMaritalStatusId, payload)
        : this.maritalStatusService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingMaritalStatus = false;
        this.cancelMaritalStatusForm();
        this.loadMaritalStatuss();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('maritalStatus')));
      },
      error: (err) => {
        this.savingMaritalStatus = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('maritalStatus'));
      },
    });
  }
  openCreateExperienceLevel(): void {
    this.resetCreateScope();
    this.editingExperienceLevelId = null;
    this.openCatalogFormDialog('experienceLevel', 'new');
    this.experienceLevelForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditExperienceLevel(row: CatalogExperienceLevel): void {
    this.editingExperienceLevelId = row.id;
    this.openCatalogFormDialog('experienceLevel', 'edit');
    this.experienceLevelForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelExperienceLevelForm(): void {
    this.closeCatalogFormDialog();
    this.showExperienceLevelForm = false;
    this.editingExperienceLevelId = null;
  }

  saveExperienceLevel(): void {
    if (this.experienceLevelForm.invalid) {
      this.experienceLevelForm.markAllAsTouched();
      return;
    }
    const value = this.experienceLevelForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingExperienceLevel = true;
    const request$ =
      this.editingExperienceLevelId != null
        ? this.experienceLevelService.update(this.editingExperienceLevelId, payload)
        : this.experienceLevelService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingExperienceLevel = false;
        this.cancelExperienceLevelForm();
        this.loadExperienceLevels();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('experienceLevel')));
      },
      error: (err) => {
        this.savingExperienceLevel = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('experienceLevel'));
      },
    });
  }
  openCreateTool(): void {
    this.resetCreateScope();
    this.editingToolId = null;
    this.openCatalogFormDialog('tool', 'new');
    this.toolForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditTool(row: CatalogTool): void {
    this.editingToolId = row.id;
    this.openCatalogFormDialog('tool', 'edit');
    this.toolForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelToolForm(): void {
    this.closeCatalogFormDialog();
    this.showToolForm = false;
    this.editingToolId = null;
  }

  saveTool(): void {
    if (this.toolForm.invalid) {
      this.toolForm.markAllAsTouched();
      return;
    }
    const value = this.toolForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingTool = true;
    const request$ =
      this.editingToolId != null
        ? this.toolService.update(this.editingToolId, payload)
        : this.toolService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingTool = false;
        this.cancelToolForm();
        this.loadTools();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('tool')));
      },
      error: (err) => {
        this.savingTool = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('tool'));
      },
    });
  }
  openCreateWorkSchedule(): void {
    this.resetCreateScope();
    this.editingWorkScheduleId = null;
    this.openCatalogFormDialog('workSchedule', 'new');
    this.workScheduleForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditWorkSchedule(row: CatalogWorkSchedule): void {
    this.editingWorkScheduleId = row.id;
    this.openCatalogFormDialog('workSchedule', 'edit');
    this.workScheduleForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelWorkScheduleForm(): void {
    this.closeCatalogFormDialog();
    this.showWorkScheduleForm = false;
    this.editingWorkScheduleId = null;
  }

  saveWorkSchedule(): void {
    if (this.workScheduleForm.invalid) {
      this.workScheduleForm.markAllAsTouched();
      return;
    }
    const value = this.workScheduleForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingWorkSchedule = true;
    const request$ =
      this.editingWorkScheduleId != null
        ? this.workScheduleService.update(this.editingWorkScheduleId, payload)
        : this.workScheduleService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingWorkSchedule = false;
        this.cancelWorkScheduleForm();
        this.loadWorkSchedules();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('workSchedule')));
      },
      error: (err) => {
        this.savingWorkSchedule = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('workSchedule'));
      },
    });
  }
  openCreateWorkplace(): void {
    this.resetCreateScope();
    this.editingWorkplaceId = null;
    this.openCatalogFormDialog('workplace', 'new');
    this.workplaceForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditWorkplace(row: CatalogWorkplace): void {
    this.editingWorkplaceId = row.id;
    this.openCatalogFormDialog('workplace', 'edit');
    this.workplaceForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelWorkplaceForm(): void {
    this.closeCatalogFormDialog();
    this.showWorkplaceForm = false;
    this.editingWorkplaceId = null;
  }

  saveWorkplace(): void {
    if (this.workplaceForm.invalid) {
      this.workplaceForm.markAllAsTouched();
      return;
    }
    const value = this.workplaceForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingWorkplace = true;
    const request$ =
      this.editingWorkplaceId != null
        ? this.workplaceService.update(this.editingWorkplaceId, payload)
        : this.workplaceService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingWorkplace = false;
        this.cancelWorkplaceForm();
        this.loadWorkplaces();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('workplace')));
      },
      error: (err) => {
        this.savingWorkplace = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('workplace'));
      },
    });
  }
  openCreateRequirement(): void {
    this.resetCreateScope();
    this.editingRequirementId = null;
    this.openCatalogFormDialog('requirement', 'new');
    this.requirementForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditRequirement(row: CatalogRequirement): void {
    this.editingRequirementId = row.id;
    this.openCatalogFormDialog('requirement', 'edit');
    this.requirementForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelRequirementForm(): void {
    this.closeCatalogFormDialog();
    this.showRequirementForm = false;
    this.editingRequirementId = null;
  }

  saveRequirement(): void {
    if (this.requirementForm.invalid) {
      this.requirementForm.markAllAsTouched();
      return;
    }
    const value = this.requirementForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingRequirement = true;
    const request$ =
      this.editingRequirementId != null
        ? this.requirementService.update(this.editingRequirementId, payload)
        : this.requirementService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingRequirement = false;
        this.cancelRequirementForm();
        this.loadRequirements();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('requirement')));
      },
      error: (err) => {
        this.savingRequirement = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('requirement'));
      },
    });
  }
  openCreateResponsibilityLevel(): void {
    this.resetCreateScope();
    this.editingResponsibilityLevelId = null;
    this.openCatalogFormDialog('responsibilityLevel', 'new');
    this.responsibilityLevelForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditResponsibilityLevel(row: CatalogResponsibilityLevel): void {
    this.editingResponsibilityLevelId = row.id;
    this.openCatalogFormDialog('responsibilityLevel', 'edit');
    this.responsibilityLevelForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelResponsibilityLevelForm(): void {
    this.closeCatalogFormDialog();
    this.showResponsibilityLevelForm = false;
    this.editingResponsibilityLevelId = null;
  }

  saveResponsibilityLevel(): void {
    if (this.responsibilityLevelForm.invalid) {
      this.responsibilityLevelForm.markAllAsTouched();
      return;
    }
    const value = this.responsibilityLevelForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingResponsibilityLevel = true;
    const request$ =
      this.editingResponsibilityLevelId != null
        ? this.responsibilityLevelService.update(this.editingResponsibilityLevelId, payload)
        : this.responsibilityLevelService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingResponsibilityLevel = false;
        this.cancelResponsibilityLevelForm();
        this.loadResponsibilityLevels();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('responsibilityLevel')));
      },
      error: (err) => {
        this.savingResponsibilityLevel = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('responsibilityLevel'));
      },
    });
  }
  openCreateDisabilityType(): void {
    this.resetCreateScope();
    this.editingDisabilityTypeId = null;
    this.openCatalogFormDialog('disabilityType', 'new');
    this.disabilityTypeForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditDisabilityType(row: CatalogDisabilityType): void {
    this.editingDisabilityTypeId = row.id;
    this.openCatalogFormDialog('disabilityType', 'edit');
    this.disabilityTypeForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelDisabilityTypeForm(): void {
    this.closeCatalogFormDialog();
    this.showDisabilityTypeForm = false;
    this.editingDisabilityTypeId = null;
  }

  saveDisabilityType(): void {
    if (this.disabilityTypeForm.invalid) {
      this.disabilityTypeForm.markAllAsTouched();
      return;
    }
    const value = this.disabilityTypeForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingDisabilityType = true;
    const request$ =
      this.editingDisabilityTypeId != null
        ? this.disabilityTypeService.update(this.editingDisabilityTypeId, payload)
        : this.disabilityTypeService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingDisabilityType = false;
        this.cancelDisabilityTypeForm();
        this.loadDisabilityTypes();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('disabilityType')));
      },
      error: (err) => {
        this.savingDisabilityType = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('disabilityType'));
      },
    });
  }
  openCreateBusinessUnit(): void {
    this.resetCreateScope();
    this.editingBusinessUnitId = null;
    this.openCatalogFormDialog('businessUnit', 'new');
    this.businessUnitForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditBusinessUnit(row: CatalogBusinessUnit): void {
    this.editingBusinessUnitId = row.id;
    this.openCatalogFormDialog('businessUnit', 'edit');
    this.businessUnitForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelBusinessUnitForm(): void {
    this.closeCatalogFormDialog();
    this.showBusinessUnitForm = false;
    this.editingBusinessUnitId = null;
  }

  saveBusinessUnit(): void {
    if (this.businessUnitForm.invalid) {
      this.businessUnitForm.markAllAsTouched();
      return;
    }
    const value = this.businessUnitForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingBusinessUnit = true;
    const request$ =
      this.editingBusinessUnitId != null
        ? this.businessUnitService.update(this.editingBusinessUnitId, payload)
        : this.businessUnitService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingBusinessUnit = false;
        this.cancelBusinessUnitForm();
        this.loadBusinessUnits();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('businessUnit')));
      },
      error: (err) => {
        this.savingBusinessUnit = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('businessUnit'));
      },
    });
  }
  openCreatePositionType(): void {
    this.resetCreateScope();
    this.editingPositionTypeId = null;
    this.openCatalogFormDialog('positionType', 'new');
    this.positionTypeForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      legacyManpowerId: null,
      isActive: true,
    });
  }

  openEditPositionType(row: CatalogPositionType): void {
    this.editingPositionTypeId = row.id;
    this.openCatalogFormDialog('positionType', 'edit');
    this.positionTypeForm.patchValue({
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      legacyManpowerId: row.legacyManpowerId ?? null,
      isActive: row.isActive,
    });
  }

  cancelPositionTypeForm(): void {
    this.closeCatalogFormDialog();
    this.showPositionTypeForm = false;
    this.editingPositionTypeId = null;
  }

  savePositionType(): void {
    if (this.positionTypeForm.invalid) {
      this.positionTypeForm.markAllAsTouched();
      return;
    }
    const value = this.positionTypeForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      legacyManpowerId: value.legacyManpowerId ?? undefined,
      isActive: value.isActive,
    };
    this.savingPositionType = true;
    const request$ =
      this.editingPositionTypeId != null
        ? this.positionTypeService.update(this.editingPositionTypeId, payload)
        : this.positionTypeService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingPositionType = false;
        this.cancelPositionTypeForm();
        this.loadPositionTypes();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('positionType')));
      },
      error: (err) => {
        this.savingPositionType = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('positionType'));
      },
    });
  }

  openCreateClient(): void {
    this.resetCreateScope();
    this.editingClientId = null;
    this.openCatalogFormDialog('client', 'new');
    this.clientForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      companyArea: '',
      contactName: '',
      contactPosition: '',
      phonePrefix: '',
      phone: '',
      email: '',
      tradeName: '',
      legalName: '',
      isActive: true,
    });
  }

  openEditClient(row: CatalogClient): void {
    this.editingClientId = row.id;
    this.openCatalogFormDialog('client', 'edit');
    this.clientForm.patchValue({
      countryId: row.countryId ?? null,
      code: row.code,
      companyArea: row.companyArea ?? '',
      contactName: row.contactName ?? '',
      contactPosition: row.contactPosition ?? '',
      phonePrefix: row.phonePrefix ?? '',
      phone: row.phone ?? '',
      email: row.email ?? '',
      tradeName: row.tradeName ?? '',
      legalName: row.legalName ?? '',
      isActive: row.isActive,
    });
  }

  cancelClientForm(): void {
    this.closeCatalogFormDialog();
    this.showClientForm = false;
    this.editingClientId = null;
  }

  saveClient(): void {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      return;
    }
    const value = this.clientForm.getRawValue();
    this.savingClient = true;
    const request$ =
      this.editingClientId != null
        ? this.clientService.update(this.editingClientId, value)
        : this.clientService.create(this.withCreateScope(value));
    request$.subscribe({
      next: () => {
        this.savingClient = false;
        this.cancelClientForm();
        this.loadClients();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('client')));
      },
      error: (err) => {
        this.savingClient = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('client'));
      },
    });
  }

  openCreateCompany(): void {
    this.editingCompanyId = null;
    this.companyActiveSection = 'general';
    this.portalSlugManual = false;
    this.showSmtpPassword = false;
    this.showWaBearer = false;
    this.showWaInstanceToken = false;
    this.showEvalSubscriptionKey = false;
    this.showEvalPassword = false;
    this.resetEvaluatestFlags();
    this.resetExamModalityFlags();
    this.examModalities.clear();
    this.openCatalogFormDialog('company', 'new');
    this.loadingCompanyDetail = true;
    this.companyForm.reset({
      code: '',
      name: '',
      description: '',
      tradeName: '',
      taxId: '',
      countryId: this.selectedCountryId,
      defaultPortalLanguageId: this.defaultPortalLanguageId(),
      billingMessage: '',
      atsCode: null,
      noPurchaseOrder: false,
      street: '',
      neighborhood: '',
      municipality: '',
      stateName: '',
      logoUrl: '',
      bannerUrl: '',
      portalSlug: '',
      portalPrimaryColor: DEFAULT_PORTAL_PRIMARY_COLOR,
      portalAccentColor: DEFAULT_PORTAL_ACCENT_COLOR,
      r3Interface: false,
      wsSignature: false,
      hiredCandidateBlockEnabled: false,
      hiredCandidateBlockDays: 0,
      nonHiredCandidateBlockEnabled: false,
      isActive: true,
      email: {
        isEnabled: false,
        mailFrom: '',
        smtpHost: '',
        smtpPort: null,
        smtpUsername: '',
        smtpPassword: '',
      },
      whatsapp: {
        isEnabled: false,
        whatsappBaseUrl: '',
        whatsappBearer: '',
        whatsappInstanceId: '',
        whatsappInstanceToken: '',
      },
      evaluatest: {
        isEnabled: false,
        baseUrl: '',
        subscriptionKey: '',
        userEmail: '',
        password: '',
      },
    });
    this.documentServices.clear();
    this.companySocialPlatforms = [];
    forkJoin({
      integrations: this.companyIntegrationsService.template(),
      examModalities: this.examModalityApi.getCompanyFormTemplate(),
      socialPlatforms: this.isGlobalAdmin()
        ? this.socialPlatformApi.list({ requiresCredentials: true, isActive: true })
        : of([]),
    }).subscribe({
      next: ({ integrations, examModalities, socialPlatforms }) => {
        this.applyIntegrationsToForm(integrations);
        this.applyExamModalitiesToForm(examModalities.items ?? []);
        this.companySocialPlatforms = (socialPlatforms ?? []).map((item) => ({
          platformId: item.id,
          code: item.code,
          name: item.name,
          enabled: false,
          publishEnabled: item.publishEnabled,
        }));
        this.loadingCompanyDetail = false;
      },
      error: (err) => {
        this.loadingCompanyDetail = false;
        this.feedback.showApiError(err, { fallbackMessage: CATALOG_MSG_LOAD_SINGLE_COMPANY });
      },
    });
  }

  openEditCompany(row: CatalogCompany): void {
    this.editingCompanyId = row.id;
    this.companyActiveSection = 'general';
    this.portalSlugManual = true;
    this.showSmtpPassword = false;
    this.showWaBearer = false;
    this.showWaInstanceToken = false;
    this.showEvalSubscriptionKey = false;
    this.showEvalPassword = false;
    this.resetEvaluatestFlags();
    this.resetExamModalityFlags();
    this.openCatalogFormDialog('company', 'edit');
    this.loadingCompanyDetail = true;
    forkJoin({
      company: this.companyService.getById(row.id),
      integrations: this.companyIntegrationsService.get(row.id),
      evaluatest: this.evaluatestApi.getCredentials(row.id),
      examModalities: this.examModalityApi.getByCompany(row.id),
      socialPlatforms: this.isGlobalAdmin()
        ? this.socialPlatformApi.getCompanyPlatforms(row.id)
        : of({ companyId: row.id, platforms: [] }),
    }).subscribe({
      next: ({ company, integrations, evaluatest, examModalities, socialPlatforms }) => {
        this.loadingCompanyDetail = false;
        const existingSlug = company.portalSlug?.trim() ?? '';
        this.portalSlugManual = existingSlug.length > 0;
        this.companyForm.patchValue({
          code: company.code,
          name: company.name,
          description: company.description ?? '',
          tradeName: company.tradeName ?? '',
          taxId: company.taxId ?? '',
          countryId: company.countryId,
          defaultPortalLanguageId: company.defaultPortalLanguageId ?? this.defaultPortalLanguageId(),
          billingMessage: company.billingMessage ?? '',
          atsCode: company.atsCode ?? null,
          noPurchaseOrder: company.noPurchaseOrder ?? false,
          street: company.street ?? '',
          neighborhood: company.neighborhood ?? '',
          municipality: company.municipality ?? '',
          stateName: company.stateName ?? '',
          logoUrl: company.logoUrl ?? '',
          bannerUrl: company.bannerUrl ?? '',
          portalSlug: existingSlug,
          portalPrimaryColor: company.portalPrimaryColor || DEFAULT_PORTAL_PRIMARY_COLOR,
          portalAccentColor: company.portalAccentColor || DEFAULT_PORTAL_ACCENT_COLOR,
          r3Interface: company.r3Interface ?? false,
          wsSignature: company.wsSignature ?? false,
          hiredCandidateBlockEnabled: company.hiredCandidateBlockEnabled ?? false,
          hiredCandidateBlockDays: company.hiredCandidateBlockDays ?? 0,
          nonHiredCandidateBlockEnabled: company.nonHiredCandidateBlockEnabled ?? false,
          isActive: company.isActive,
        });
        this.applyIntegrationsToForm(integrations);
        this.applyEvaluatestToForm(evaluatest);
        this.applyExamModalitiesToForm(examModalities.items ?? []);
        this.companySocialPlatforms = socialPlatforms.platforms ?? [];
        if (!existingSlug) {
          this.syncPortalSlugFromName(company.name);
        }
      },
      error: (err) => {
        this.loadingCompanyDetail = false;
        this.closeCatalogFormDialog();
        this.showCompanyForm = false;
        this.editingCompanyId = null;
        this.feedback.showApiError(err, { fallbackMessage: CATALOG_MSG_LOAD_SINGLE_COMPANY });
      },
    });
  }

  private applyIntegrationsToForm(integrations: CompanyIntegrations): void {
    this.companyForm.controls.email.patchValue({
      isEnabled: integrations.email?.isEnabled ?? false,
      mailFrom: integrations.email?.mailFrom ?? '',
      smtpHost: integrations.email?.smtpHost ?? '',
      smtpPort: integrations.email?.smtpPort ?? null,
      smtpUsername: integrations.email?.smtpUsername ?? '',
      smtpPassword: integrations.email?.smtpPassword ?? '',
    });
    this.companyForm.controls.whatsapp.patchValue({
      isEnabled: integrations.whatsapp?.isEnabled ?? false,
      whatsappBaseUrl: integrations.whatsapp?.whatsappBaseUrl ?? '',
      whatsappBearer: integrations.whatsapp?.whatsappBearer ?? '',
      whatsappInstanceId: integrations.whatsapp?.whatsappInstanceId ?? '',
      whatsappInstanceToken: integrations.whatsapp?.whatsappInstanceToken ?? '',
    });
    this.documentServices.clear();
    this.docTokenVisible = [];
    for (const svc of integrations.documentServices ?? []) {
      const catalogUrl = svc.catalogServiceUrl ?? '';
      const displayUrl = svc.serviceUrlOverride?.trim() || catalogUrl;
      this.documentServices.push(
        this.fb.nonNullable.group({
          documentProcessingServiceId: [svc.documentProcessingServiceId],
          code: [svc.code],
          name: [svc.name],
          description: [svc.description || svc.name],
          catalogServiceUrl: [catalogUrl],
          isEnabled: [svc.isEnabled ?? false],
          apiKeyToken: [svc.apiKeyToken ?? ''],
          serviceUrlOverride: [displayUrl],
        }),
      );
      this.docTokenVisible.push(false);
    }
  }

  private resetEvaluatestFlags(): void {
    this.evaluatestSubscriptionKeyConfigured = false;
    this.evaluatestPasswordConfigured = false;
    this.evaluatestFolderName = null;
    this.evaluatestUnityId = null;
  }

  private applyEvaluatestToForm(credentials: EvaluatestCredentials): void {
    this.evaluatestSubscriptionKeyConfigured = credentials.subscriptionKeyConfigured;
    this.evaluatestPasswordConfigured = credentials.passwordConfigured;
    this.evaluatestFolderName = credentials.folderName ?? null;
    this.evaluatestUnityId = credentials.unityId ?? null;
    this.companyForm.controls.evaluatest.patchValue({
      isEnabled: credentials.isEnabled ?? false,
      baseUrl: credentials.baseUrl ?? '',
      subscriptionKey: '',
      userEmail: credentials.userEmail ?? '',
      password: '',
    });
  }

  private buildEvaluatestPayload() {
    const value = this.companyForm.controls.evaluatest.getRawValue();
    return {
      baseUrl: value.baseUrl.trim() || null,
      subscriptionKey: value.subscriptionKey.trim() || null,
      userEmail: value.userEmail.trim() || null,
      password: value.password.trim() || null,
      isEnabled: value.isEnabled,
    };
  }

  private resetExamModalityFlags(): void {
    this.examModalityProfileTokenVisible = [];
    this.examModalityLinkTokenVisible = [];
    this.examModalityProfileTokenConfigured = [];
    this.examModalityLinkTokenConfigured = [];
    this.examModalityInstructionsCaret = [];
    this.examModalityInstructionsEls = [];
  }

  private applyExamModalitiesToForm(items: CompanyExamModalityItem[]): void {
    this.examModalities.clear();
    this.resetExamModalityFlags();
    for (const item of items) {
      this.examModalities.push(
        this.fb.nonNullable.group({
          examModalityId: [item.examModalityId],
          code: [item.code ?? ''],
          name: [item.name ?? ''],
          description: [item.description ?? ''],
          requiresExternalConfig: [item.requiresExternalConfig ?? false],
          isEnabled: [item.isEnabled ?? false],
          baseUrl: [item.baseUrl ?? ''],
          createProfileToken: [''],
          createLinkToken: [''],
          ownerId: [item.ownerId ?? ''],
          model: [item.model ?? ''],
          showTranscription: [item.showTranscription ?? false],
          instructionsTemplate: [item.instructionsTemplate ?? ''],
        }),
      );
      this.examModalityProfileTokenVisible.push(false);
      this.examModalityLinkTokenVisible.push(false);
      this.examModalityProfileTokenConfigured.push(item.createProfileTokenConfigured);
      this.examModalityLinkTokenConfigured.push(item.createLinkTokenConfigured);
      this.examModalityInstructionsCaret.push(null);
      this.examModalityInstructionsEls.push(null);
    }
  }

  private buildExamModalitiesPayload(): UpsertCompanyExamModalitiesRequest {
    const items: UpsertCompanyExamModalityItemRequest[] = this.examModalities.controls.map((ctrl) => {
      const row = ctrl.getRawValue() as {
        examModalityId: number;
        isEnabled: boolean;
        baseUrl: string;
        createProfileToken: string;
        createLinkToken: string;
        ownerId: string;
        model: string;
        showTranscription: boolean;
        instructionsTemplate: string;
      };
      const item: UpsertCompanyExamModalityItemRequest = {
        examModalityId: row.examModalityId,
        isEnabled: row.isEnabled,
        baseUrl: row.baseUrl.trim() || null,
        ownerId: row.ownerId.trim() || null,
        model: row.model.trim() || null,
        showTranscription: row.showTranscription,
        instructionsTemplate: row.instructionsTemplate.trim() || null,
      };
      const profileToken = row.createProfileToken.trim();
      const linkToken = row.createLinkToken.trim();
      if (profileToken) {
        item.createProfileToken = profileToken;
      }
      if (linkToken) {
        item.createLinkToken = linkToken;
      }
      return item;
    });
    return { items };
  }

  toggleExamModalityProfileTokenVisible(index: number): void {
    this.examModalityProfileTokenVisible[index] = !this.examModalityProfileTokenVisible[index];
  }

  toggleExamModalityLinkTokenVisible(index: number): void {
    this.examModalityLinkTokenVisible[index] = !this.examModalityLinkTokenVisible[index];
  }

  rememberExamModalityInstructionsSelection(index: number, event: Event): void {
    const el = event.target as HTMLTextAreaElement | null;
    if (!el || el.tagName !== 'TEXTAREA') {
      return;
    }
    this.examModalityInstructionsEls[index] = el;
    this.examModalityInstructionsCaret[index] = {
      start: el.selectionStart ?? 0,
      end: el.selectionEnd ?? 0,
    };
  }

  insertExamModalityInstructionVariable(index: number, variable: string): void {
    const control = this.examModalities.at(index)?.get('instructionsTemplate');
    if (!control) {
      return;
    }
    const token = `{{${variable}}}`;
    const current = String(control.value ?? '');
    const el = this.examModalityInstructionsEls[index];
    const live =
      el && document.activeElement === el
        ? { start: el.selectionStart ?? 0, end: el.selectionEnd ?? 0 }
        : this.examModalityInstructionsCaret[index];
    let start = live?.start ?? current.length;
    let end = live?.end ?? current.length;
    start = Math.max(0, Math.min(start, current.length));
    end = Math.max(start, Math.min(end, current.length));

    const before = current.slice(0, start);
    const after = current.slice(end);
    const needsSpace = before.length > 0 && !before.endsWith(' ') && !before.endsWith('\n');
    const insert = `${needsSpace ? ' ' : ''}${token}`;
    const next = `${before}${insert}${after}`;
    const newPos = before.length + insert.length;

    control.setValue(next);
    control.markAsDirty();
    this.examModalityInstructionsCaret[index] = { start: newPos, end: newPos };

    if (el) {
      // Defer so Angular updates the textarea value before restoring caret.
      queueMicrotask(() => {
        el.focus();
        el.setSelectionRange(newPos, newPos);
        this.examModalityInstructionsCaret[index] = { start: newPos, end: newPos };
      });
    }
  }

  toggleDocTokenVisible(index: number): void {
    this.docTokenVisible[index] = !this.docTokenVisible[index];
  }

  private buildIntegrationsPayload() {
    const email = this.companyForm.controls.email.getRawValue();
    const whatsapp = this.companyForm.controls.whatsapp.getRawValue();
    return {
      email: {
        isEnabled: email.isEnabled,
        mailFrom: email.mailFrom || null,
        smtpHost: email.smtpHost || null,
        smtpPort: email.smtpPort,
        smtpUsername: email.smtpUsername || null,
        smtpPassword: email.smtpPassword || null,
      },
      whatsapp: {
        isEnabled: whatsapp.isEnabled,
        whatsappBaseUrl: whatsapp.whatsappBaseUrl || null,
        whatsappBearer: whatsapp.whatsappBearer || null,
        whatsappInstanceId: whatsapp.whatsappInstanceId || null,
        whatsappInstanceToken: whatsapp.whatsappInstanceToken || null,
      },
      documentServices: this.documentServices.controls.map((ctrl) => {
        const row = ctrl.getRawValue() as {
          documentProcessingServiceId: number;
          isEnabled: boolean;
          apiKeyToken: string;
          serviceUrlOverride: string;
          catalogServiceUrl: string;
        };
        const url = (row.serviceUrlOverride ?? '').trim();
        // Blank → null so backend does not overwrite existing override.
        const serviceUrlOverride = url.length === 0 ? null : url;
        return {
          documentProcessingServiceId: row.documentProcessingServiceId,
          isEnabled: row.isEnabled,
          apiKeyToken: row.apiKeyToken?.trim() ? row.apiKeyToken.trim() : null,
          serviceUrlOverride,
        };
      }),
    };
  }

  cancelCompanyForm(): void {
    this.closeCatalogFormDialog();
    this.showCompanyForm = false;
    this.editingCompanyId = null;
    this.loadingCompanyDetail = false;
    this.portalSlugManual = false;
  }

  onPortalSlugManualEdit(): void {
    const current = this.companyForm.controls.portalSlug.value.trim();
    this.portalSlugManual = current.length > 0;
    if (current.length > 0) {
      const normalized = slugifyCompanyName(current);
      if (normalized && normalized !== current) {
        this.companyForm.controls.portalSlug.setValue(normalized, { emitEvent: false });
      }
    }
  }

  onPortalColorPicked(control: 'portalPrimaryColor' | 'portalAccentColor', event: Event): void {
    const hex = (event.target as HTMLInputElement).value?.toUpperCase() ?? '';
    this.companyForm.controls[control].setValue(hex);
    this.companyForm.controls[control].markAsTouched();
  }

  onPortalColorHexTyped(control: 'portalPrimaryColor' | 'portalAccentColor', event: Event): void {
    const raw = ((event.target as HTMLInputElement).value ?? '').toUpperCase();
    this.companyForm.controls[control].setValue(raw);
    this.companyForm.controls[control].markAsTouched();
  }

  portalColorPickerValue(control: 'portalPrimaryColor' | 'portalAccentColor'): string {
    const fallback =
      control === 'portalPrimaryColor' ? DEFAULT_PORTAL_PRIMARY_COLOR : DEFAULT_PORTAL_ACCENT_COLOR;
    return colorPickerValue(this.companyForm.controls[control].value, fallback);
  }

  portalSlugHintText(): string {
    return catalogPortalSlugHint(this.companyForm.controls.portalSlug.value);
  }

  private syncPortalSlugFromName(name: string): void {
    if (this.portalSlugManual) {
      return;
    }
    this.companyForm.controls.portalSlug.setValue(slugifyCompanyName(name), { emitEvent: false });
  }

  saveCompany(): void {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }
    const value = this.companyForm.getRawValue();
    const payload = {
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      tradeName: value.tradeName || undefined,
      taxId: value.taxId || undefined,
      countryId: value.countryId!,
      defaultPortalLanguageId: value.defaultPortalLanguageId!,
      portalSlug: slugifyCompanyName(value.portalSlug) || slugifyCompanyName(value.name),
      portalPrimaryColor: value.portalPrimaryColor.trim().toUpperCase(),
      portalAccentColor: value.portalAccentColor.trim().toUpperCase(),
      atsCode: value.atsCode ?? undefined,
      billingMessage: value.billingMessage || undefined,
      noPurchaseOrder: value.noPurchaseOrder,
      street: value.street || undefined,
      neighborhood: value.neighborhood || undefined,
      municipality: value.municipality || undefined,
      stateName: value.stateName || undefined,
      logoUrl: value.logoUrl || undefined,
      bannerUrl: value.bannerUrl || undefined,
      r3Interface: value.r3Interface,
      wsSignature: value.wsSignature,
      hiredCandidateBlockEnabled: value.hiredCandidateBlockEnabled,
      hiredCandidateBlockDays: value.hiredCandidateBlockDays ?? 0,
      nonHiredCandidateBlockEnabled: value.nonHiredCandidateBlockEnabled,
      isActive: value.isActive,
    };
    const integrationsPayload = this.buildIntegrationsPayload();
    const evaluatestPayload = this.buildEvaluatestPayload();
    const examModalitiesPayload = this.buildExamModalitiesPayload();
    this.savingCompany = true;
    const companyRequest$ =
      this.editingCompanyId != null
        ? this.companyService.update(this.editingCompanyId, payload)
        : this.companyService.create(payload);
    companyRequest$
      .pipe(
        switchMap((company) => {
          const id = company.id ?? this.editingCompanyId;
          if (id == null) {
            return of(company);
          }
          return this.companyIntegrationsService.upsert(id, integrationsPayload).pipe(
            switchMap(() => this.evaluatestApi.upsertCredentials(id, evaluatestPayload)),
            switchMap(() =>
              this.examModalities.controls.length
                ? this.examModalityApi.upsertByCompany(id, examModalitiesPayload)
                : of(null),
            ),
            switchMap(() =>
              this.isGlobalAdmin()
                ? this.socialPlatformApi.upsertCompanyPlatforms(
                    id,
                    this.companySocialPlatforms.filter((item) => item.enabled).map((item) => item.platformId),
                  )
                : of(null),
            ),
            switchMap(() => of(company)),
          );
        }),
      )
      .subscribe({
        next: () => {
          this.savingCompany = false;
          this.cancelCompanyForm();
          this.loadCompanies();
          this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('company')));
        },
        error: (err) => {
          this.savingCompany = false;
          this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('company'));
        },
      });
  }

  toggleCompanySocialPlatform(platformId: number, enabled: boolean): void {
    this.companySocialPlatforms = this.companySocialPlatforms.map((item) =>
      item.platformId === platformId ? { ...item, enabled } : item,
    );
  }

  openCreateCurrency(): void {
    this.resetCreateScope();
    this.editingCurrencyId = null;
    this.openCatalogFormDialog('currency', 'new');
    this.currencyForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      symbol: '',
      denomination: '',
      isActive: true,
    });
  }

  openEditCurrency(row: CatalogCurrency): void {
    this.editingCurrencyId = row.id;
    this.openCatalogFormDialog('currency', 'edit');
    this.currencyForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      symbol: row.symbol ?? '',
      denomination: row.denomination ?? '',
      isActive: row.isActive,
    });
  }

  cancelCurrencyForm(): void {
    this.closeCatalogFormDialog();
    this.showCurrencyForm = false;
    this.editingCurrencyId = null;
  }

  saveCurrency(): void {
    if (this.currencyForm.invalid) {
      this.currencyForm.markAllAsTouched();
      return;
    }
    const value = this.currencyForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      symbol: value.symbol || undefined,
      denomination: value.denomination || undefined,
      isActive: value.isActive,
    };
    this.savingCurrency = true;
    const request$ =
      this.editingCurrencyId != null
        ? this.currencyService.update(this.editingCurrencyId, payload)
        : this.currencyService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingCurrency = false;
        this.cancelCurrencyForm();
        this.loadCurrencies();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('currency')));
      },
      error: (err) => {
        this.savingCurrency = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('currency'));
      },
    });
  }

  openCreateCareer(): void {
    this.resetCreateScope();
    this.editingCareerId = null;
    this.openCatalogFormDialog('career', 'new');
    this.careerForm.reset({ countryId: this.selectedCountryId, code: '', name: '', isActive: true });
  }

  openEditCareer(row: CatalogCareer): void {
    this.editingCareerId = row.id;
    this.openCatalogFormDialog('career', 'edit');
    this.careerForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      isActive: row.isActive,
    });
  }

  cancelCareerForm(): void {
    this.closeCatalogFormDialog();
    this.showCareerForm = false;
    this.editingCareerId = null;
  }

  saveCareer(): void {
    if (this.careerForm.invalid) {
      this.careerForm.markAllAsTouched();
      return;
    }
    const value = this.careerForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      isActive: value.isActive,
    };
    this.savingCareer = true;
    const request$ =
      this.editingCareerId != null
        ? this.careerService.update(this.editingCareerId, payload)
        : this.careerService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingCareer = false;
        this.cancelCareerForm();
        this.loadCareers();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('career')));
      },
      error: (err) => {
        this.savingCareer = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('career'));
      },
    });
  }

  openCreateLanguage(): void {
    this.resetCreateScope();
    this.editingLanguageId = null;
    this.openCatalogFormDialog('language', 'new');
    this.languageForm.reset({ code: '', name: '', isActive: true });
  }

  openEditLanguage(row: CatalogLanguage): void {
    this.editingLanguageId = row.id;
    this.openCatalogFormDialog('language', 'edit');
    this.languageForm.patchValue({ code: row.code, name: row.name, isActive: row.isActive });
  }

  cancelLanguageForm(): void {
    this.closeCatalogFormDialog();
    this.showLanguageForm = false;
    this.editingLanguageId = null;
  }

  saveLanguage(): void {
    if (this.languageForm.invalid) {
      this.languageForm.markAllAsTouched();
      return;
    }
    const value = this.languageForm.getRawValue();
    this.savingLanguage = true;
    const request$ =
      this.editingLanguageId != null
        ? this.languageService.update(this.editingLanguageId, value)
        : this.languageService.create(this.withCreateScope(value));
    request$.subscribe({
      next: () => {
        this.savingLanguage = false;
        this.cancelLanguageForm();
        this.loadLanguages();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('language')));
      },
      error: (err) => {
        this.savingLanguage = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('language'));
      },
    });
  }

  openCreateShift(): void {
    this.resetCreateScope();
    this.editingShiftId = null;
    this.openCatalogFormDialog('shift', 'new');
    this.shiftForm.reset({ countryId: this.selectedCountryId, code: '', name: '', isActive: true });
  }

  openEditShift(row: CatalogShift): void {
    this.editingShiftId = row.id;
    this.openCatalogFormDialog('shift', 'edit');
    this.shiftForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      isActive: row.isActive,
    });
  }

  cancelShiftForm(): void {
    this.closeCatalogFormDialog();
    this.showShiftForm = false;
    this.editingShiftId = null;
  }

  saveShift(): void {
    if (this.shiftForm.invalid) {
      this.shiftForm.markAllAsTouched();
      return;
    }
    const value = this.shiftForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      isActive: value.isActive,
    };
    this.savingShift = true;
    const request$ =
      this.editingShiftId != null
        ? this.shiftService.update(this.editingShiftId, payload)
        : this.shiftService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingShift = false;
        this.cancelShiftForm();
        this.loadShifts();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('shift')));
      },
      error: (err) => {
        this.savingShift = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('shift'));
      },
    });
  }

  openCreateBenefit(): void {
    this.resetCreateScope();
    this.editingBenefitId = null;
    this.openCatalogFormDialog('benefit', 'new');
    this.benefitForm.reset({ countryId: this.selectedCountryId, code: '', name: '', isActive: true });
  }

  openEditBenefit(row: CatalogBenefit): void {
    this.editingBenefitId = row.id;
    this.openCatalogFormDialog('benefit', 'edit');
    this.benefitForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      isActive: row.isActive,
    });
  }

  cancelBenefitForm(): void {
    this.closeCatalogFormDialog();
    this.showBenefitForm = false;
    this.editingBenefitId = null;
  }

  saveBenefit(): void {
    if (this.benefitForm.invalid) {
      this.benefitForm.markAllAsTouched();
      return;
    }
    const value = this.benefitForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      isActive: value.isActive,
    };
    this.savingBenefit = true;
    const request$ =
      this.editingBenefitId != null
        ? this.benefitService.update(this.editingBenefitId, payload)
        : this.benefitService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingBenefit = false;
        this.cancelBenefitForm();
        this.loadBenefits();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('benefit')));
      },
      error: (err) => {
        this.savingBenefit = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('benefit'));
      },
    });
  }

  openCreateDocumentType(): void {
    this.resetCreateScope();
    this.editingDocumentTypeId = null;
    this.openCatalogFormDialog('documentType', 'new');
    this.documentTypeForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      documentType: '',
      validatesWithAi: false,
      allowedExtensionIds: [],
      processingServiceIds: [],
      defaultProcessingServiceId: null,
      isActive: true,
    });
    this.loadDocumentTypeAssociationOptions(this.selectedCountryId);
  }

  openEditDocumentType(row: CatalogDocumentType): void {
    this.editingDocumentTypeId = row.id;
    this.openCatalogFormDialog('documentType', 'edit');
    const processingServiceIds = (row.processingServices ?? []).map((service) => service.id);
    const defaultProcessingServiceId =
      (row.processingServices ?? []).find((service) => service.isDefault)?.id ?? null;
    this.documentTypeForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      documentType: row.documentType,
      validatesWithAi: row.validatesWithAi,
      allowedExtensionIds: row.allowedExtensionIds ?? [],
      processingServiceIds,
      defaultProcessingServiceId,
      isActive: row.isActive,
    });
    this.loadDocumentTypeAssociationOptions(row.countryId);
  }

  cancelDocumentTypeForm(): void {
    this.closeCatalogFormDialog();
    this.showDocumentTypeForm = false;
    this.editingDocumentTypeId = null;
  }

  saveDocumentType(): void {
    if (this.documentTypeForm.invalid) {
      this.documentTypeForm.markAllAsTouched();
      return;
    }
    const value = this.documentTypeForm.getRawValue();
    const processingServiceIds = value.processingServiceIds ?? [];
    let defaultProcessingServiceId = value.defaultProcessingServiceId ?? null;
    if (processingServiceIds.length === 0) {
      defaultProcessingServiceId = null;
    } else if (
      defaultProcessingServiceId != null &&
      !processingServiceIds.includes(defaultProcessingServiceId)
    ) {
      defaultProcessingServiceId = null;
    } else if (processingServiceIds.length === 1 && defaultProcessingServiceId == null) {
      defaultProcessingServiceId = processingServiceIds[0];
    }
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      documentType: value.documentType,
      validatesWithAi: value.validatesWithAi,
      allowedExtensionIds: value.allowedExtensionIds ?? [],
      processingServiceIds,
      defaultProcessingServiceId,
      isActive: value.isActive,
    };
    this.savingDocumentType = true;
    const request$ =
      this.editingDocumentTypeId != null
        ? this.documentTypeService.update(this.editingDocumentTypeId, payload)
        : this.documentTypeService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingDocumentType = false;
        this.cancelDocumentTypeForm();
        this.loadDocumentTypes();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('documentType')));
      },
      error: (err: unknown) => {
        this.savingDocumentType = false;
        this.feedback.showApiError(err, { fallbackMessage: catalogSaveError(getCatalogEntryLabel('documentType')) });
      },
    });
  }

  loadDocumentTypeAssociationOptions(countryId: number | null): void {
    this.fileExtensionService.list(countryId, 0, 200).subscribe({
      next: (res) => {
        this.fileExtensionOptions = res.items;
      },
      error: (err) => {
        this.fileExtensionOptions = [];
        this.catalogLoadError(err, getCatalogEntryLabel('fileExtension'));
      },
    });
    const companyId =
      this.tenantContext.activeCompanyId() ?? this.selectedCatalogCompanyId ?? null;
    if (companyId == null) {
      this.processingServiceOptions = [];
      return;
    }
    this.companyIntegrationsService.get(companyId).subscribe({
      next: (integrations) => {
        this.processingServiceOptions = (integrations.documentServices ?? [])
          .filter((svc) => svc.isEnabled)
          .map((svc) => ({
            id: svc.documentProcessingServiceId,
            code: svc.code,
            name: svc.name,
          }));
      },
      error: (err) => {
        this.processingServiceOptions = [];
        this.catalogLoadError(err, $localize`:@@catalogs.entry.documentProcessingService:Servicio de procesamiento`);
      },
    });
  }

  get selectedProcessingServiceOptions(): CatalogDocumentProcessingService[] {
    const selectedIds = this.documentTypeForm.controls.processingServiceIds.value ?? [];
    return this.processingServiceOptions.filter((option) => selectedIds.includes(option.id));
  }

  onDocumentTypeFormCountryChange(countryId: number | null): void {
    this.documentTypeForm.patchValue({
      countryId,
      allowedExtensionIds: [],
      processingServiceIds: [],
      defaultProcessingServiceId: null,
    });
    this.loadDocumentTypeAssociationOptions(countryId);
  }

  onProcessingServiceIdsChange(): void {
    const selectedIds = this.documentTypeForm.controls.processingServiceIds.value ?? [];
    const currentDefault = this.documentTypeForm.controls.defaultProcessingServiceId.value;
    if (currentDefault != null && !selectedIds.includes(currentDefault)) {
      this.documentTypeForm.controls.defaultProcessingServiceId.setValue(null);
    }
  }

  truncateText(value: string | null | undefined, max = 60): string {
    if (!value) {
      return '—';
    }
    return value.length > max ? `${value.slice(0, max)}…` : value;
  }

  defaultProcessingServiceName(row: CatalogDocumentType): string {
    const service = (row.processingServices ?? []).find((item) => item.isDefault);
    return service?.name ?? '—';
  }

  openCreateBrand(): void {
    this.resetCreateScope();
    this.editingBrandId = null;
    this.openCatalogFormDialog('brand', 'new');
    this.brandForm.reset({ countryId: this.selectedCountryId, code: '', name: '', isActive: true });
  }

  openEditBrand(row: CatalogBrand): void {
    this.editingBrandId = row.id;
    this.openCatalogFormDialog('brand', 'edit');
    this.brandForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      isActive: row.isActive,
    });
  }

  cancelBrandForm(): void {
    this.closeCatalogFormDialog();
    this.showBrandForm = false;
    this.editingBrandId = null;
  }

  saveBrand(): void {
    if (this.brandForm.invalid) {
      this.brandForm.markAllAsTouched();
      return;
    }
    const value = this.brandForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      isActive: value.isActive,
    };
    this.savingBrand = true;
    const request$ =
      this.editingBrandId != null
        ? this.brandService.update(this.editingBrandId, payload)
        : this.brandService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingBrand = false;
        this.cancelBrandForm();
        this.loadBrands();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('brand')));
      },
      error: (err) => {
        this.savingBrand = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('brand'));
      },
    });
  }

  openCreateContractType(): void {
    this.resetCreateScope();
    this.editingContractTypeId = null;
    this.openCatalogFormDialog('contractType', 'new');
    this.contractTypeForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      isActive: true,
    });
  }

  openEditContractType(row: CatalogContractType): void {
    this.editingContractTypeId = row.id;
    this.openCatalogFormDialog('contractType', 'edit');
    this.contractTypeForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      isActive: row.isActive,
    });
  }

  cancelContractTypeForm(): void {
    this.closeCatalogFormDialog();
    this.showContractTypeForm = false;
    this.editingContractTypeId = null;
  }

  saveContractType(): void {
    if (this.contractTypeForm.invalid) {
      this.contractTypeForm.markAllAsTouched();
      return;
    }
    const value = this.contractTypeForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      isActive: value.isActive,
    };
    this.savingContractType = true;
    const request$ =
      this.editingContractTypeId != null
        ? this.contractTypeService.update(this.editingContractTypeId, payload)
        : this.contractTypeService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingContractType = false;
        this.cancelContractTypeForm();
        this.loadContractTypes();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('contractType')));
      },
      error: (err) => {
        this.savingContractType = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('contractType'));
      },
    });
  }

  openCreateFileExtension(): void {
    this.resetCreateScope();
    this.editingFileExtensionId = null;
    this.openCatalogFormDialog('fileExtension', 'new');
    this.fileExtensionForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      mimeType: '',
      description: '',
      isActive: true,
    });
  }

  openEditFileExtension(row: CatalogFileExtension): void {
    this.editingFileExtensionId = row.id;
    this.openCatalogFormDialog('fileExtension', 'edit');
    this.fileExtensionForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      mimeType: row.mimeType ?? '',
      description: row.description ?? '',
      isActive: row.isActive,
    });
  }

  cancelFileExtensionForm(): void {
    this.closeCatalogFormDialog();
    this.showFileExtensionForm = false;
    this.editingFileExtensionId = null;
  }

  saveFileExtension(): void {
    if (this.fileExtensionForm.invalid) {
      this.fileExtensionForm.markAllAsTouched();
      return;
    }
    const value = this.fileExtensionForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      mimeType: value.mimeType || undefined,
      description: value.description || undefined,
      isActive: value.isActive,
    };
    this.savingFileExtension = true;
    const request$ =
      this.editingFileExtensionId != null
        ? this.fileExtensionService.update(this.editingFileExtensionId, payload)
        : this.fileExtensionService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingFileExtension = false;
        this.cancelFileExtensionForm();
        this.loadFileExtensions();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('fileExtension')));
      },
      error: (err) => {
        this.savingFileExtension = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('fileExtension'));
      },
    });
  }

  openCreateCoverageType(): void {
    this.resetCreateScope();
    this.editingCoverageTypeId = null;
    this.openCatalogFormDialog('coverageType', 'new');
    this.coverageTypeForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      isActive: true,
      completeInfoRequirePersonal: true,
      completeInfoRequireBeneficiaries: false,
      completeInfoRequireEmergencyContacts: false,
    });
    this.coverageTypeForm.controls.completeInfoRequirePersonal.disable({ emitEvent: false });
  }

  openEditCoverageType(row: CatalogCoverageType): void {
    this.editingCoverageTypeId = row.id;
    this.openCatalogFormDialog('coverageType', 'edit');
    this.coverageTypeForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      isActive: row.isActive,
      completeInfoRequirePersonal: true,
      completeInfoRequireBeneficiaries: row.completeInfoRequireBeneficiaries ?? false,
      completeInfoRequireEmergencyContacts: row.completeInfoRequireEmergencyContacts ?? false,
    });
    this.coverageTypeForm.controls.completeInfoRequirePersonal.disable({ emitEvent: false });
  }

  cancelCoverageTypeForm(): void {
    this.closeCatalogFormDialog();
    this.showCoverageTypeForm = false;
    this.editingCoverageTypeId = null;
  }

  saveCoverageType(): void {
    if (this.coverageTypeForm.invalid) {
      this.coverageTypeForm.markAllAsTouched();
      return;
    }
    const value = this.coverageTypeForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      isActive: value.isActive,
      completeInfoRequirePersonal: true,
      completeInfoRequireBeneficiaries: value.completeInfoRequireBeneficiaries,
      completeInfoRequireEmergencyContacts: value.completeInfoRequireEmergencyContacts,
    };
    this.savingCoverageType = true;
    const request$ =
      this.editingCoverageTypeId != null
        ? this.coverageTypeService.update(this.editingCoverageTypeId, payload)
        : this.coverageTypeService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingCoverageType = false;
        this.cancelCoverageTypeForm();
        this.loadCoverageTypes();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('mpCoverageType')));
      },
      error: (err) => {
        this.savingCoverageType = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('mpCoverageType'));
      },
    });
  }

  openCreateEducationLevel(): void {
    this.resetCreateScope();
    this.editingEducationLevelId = null;
    this.openCatalogFormDialog('educationLevel', 'new');
    this.educationLevelForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      requiresCareer: false,
      isActive: true,
    });
  }

  openEditEducationLevel(row: CatalogEducationLevel): void {
    this.editingEducationLevelId = row.id;
    this.openCatalogFormDialog('educationLevel', 'edit');
    this.educationLevelForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      requiresCareer: row.requiresCareer,
      isActive: row.isActive,
    });
  }

  cancelEducationLevelForm(): void {
    this.closeCatalogFormDialog();
    this.showEducationLevelForm = false;
    this.editingEducationLevelId = null;
  }

  saveEducationLevel(): void {
    if (this.educationLevelForm.invalid) {
      this.educationLevelForm.markAllAsTouched();
      return;
    }
    const value = this.educationLevelForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      requiresCareer: value.requiresCareer,
      isActive: value.isActive,
    };
    this.savingEducationLevel = true;
    const request$ =
      this.editingEducationLevelId != null
        ? this.educationLevelService.update(this.editingEducationLevelId, payload)
        : this.educationLevelService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingEducationLevel = false;
        this.cancelEducationLevelForm();
        this.loadEducationLevels();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('educationLevel')));
      },
      error: (err) => {
        this.savingEducationLevel = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('educationLevel'));
      },
    });
  }

  openCreateLanguageLevel(): void {
    this.resetCreateScope();
    this.editingLanguageLevelId = null;
    this.openCatalogFormDialog('languageLevel', 'new');
    this.languageLevelForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      appliesToCareer: false,
      isActive: true,
    });
  }

  openEditLanguageLevel(row: CatalogLanguageLevel): void {
    this.editingLanguageLevelId = row.id;
    this.openCatalogFormDialog('languageLevel', 'edit');
    this.languageLevelForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      appliesToCareer: row.appliesToCareer,
      isActive: row.isActive,
    });
  }

  cancelLanguageLevelForm(): void {
    this.closeCatalogFormDialog();
    this.showLanguageLevelForm = false;
    this.editingLanguageLevelId = null;
  }

  saveLanguageLevel(): void {
    if (this.languageLevelForm.invalid) {
      this.languageLevelForm.markAllAsTouched();
      return;
    }
    const value = this.languageLevelForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      appliesToCareer: value.appliesToCareer,
      isActive: value.isActive,
    };
    this.savingLanguageLevel = true;
    const request$ =
      this.editingLanguageLevelId != null
        ? this.languageLevelService.update(this.editingLanguageLevelId, payload)
        : this.languageLevelService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingLanguageLevel = false;
        this.cancelLanguageLevelForm();
        this.loadLanguageLevels();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('languageLevel')));
      },
      error: (err) => {
        this.savingLanguageLevel = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('languageLevel'));
      },
    });
  }

  openCreateRequisitionType(): void {
    this.resetCreateScope();
    this.editingRequisitionTypeId = null;
    this.openCatalogFormDialog('requisitionType', 'new');
    this.requisitionTypeForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      isActive: true,
    });
  }

  openEditRequisitionType(row: CatalogRequisitionType): void {
    this.editingRequisitionTypeId = row.id;
    this.openCatalogFormDialog('requisitionType', 'edit');
    this.requisitionTypeForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      description: row.description ?? '',
      isActive: row.isActive,
    });
  }

  cancelRequisitionTypeForm(): void {
    this.closeCatalogFormDialog();
    this.showRequisitionTypeForm = false;
    this.editingRequisitionTypeId = null;
  }

  saveRequisitionType(): void {
    if (this.requisitionTypeForm.invalid) {
      this.requisitionTypeForm.markAllAsTouched();
      return;
    }
    const value = this.requisitionTypeForm.getRawValue();
    const payload = {
      countryId: value.countryId ?? null,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      isActive: value.isActive,
    };
    this.savingRequisitionType = true;
    const request$ =
      this.editingRequisitionTypeId != null
        ? this.requisitionTypeService.update(this.editingRequisitionTypeId, payload)
        : this.requisitionTypeService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingRequisitionType = false;
        this.cancelRequisitionTypeForm();
        this.loadRequisitionTypes();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('requisitionType')));
      },
      error: (err) => {
        this.savingRequisitionType = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('requisitionType'));
      },
    });
  }

  openCreateCompanyArea(): void {
    this.resetCreateScope();
    this.editingCompanyAreaId = null;
    this.openCatalogFormDialog('companyArea', 'new');
    this.companyAreaForm.reset({
      catalogCompanyId: this.selectedCatalogCompanyId,
      countryId: this.selectedCountryId,
      name: '',
      description: '',
      isActive: true,
    });
  }

  openEditCompanyArea(row: CatalogCompanyArea): void {
    this.editingCompanyAreaId = row.id;
    this.openCatalogFormDialog('companyArea', 'edit');
    this.companyAreaForm.patchValue({
      catalogCompanyId: row.catalogCompanyId ?? this.selectedCatalogCompanyId,
      countryId: row.countryId ?? this.selectedCountryId,
      name: row.name,
      description: row.description ?? '',
      isActive: row.isActive,
    });
  }

  cancelCompanyAreaForm(): void {
    this.closeCatalogFormDialog();
    this.showCompanyAreaForm = false;
    this.editingCompanyAreaId = null;
  }

  saveCompanyArea(): void {
    if (this.companyAreaForm.invalid) {
      this.companyAreaForm.markAllAsTouched();
      return;
    }
    const value = this.companyAreaForm.getRawValue();
    const payload = {
      catalogCompanyId: value.catalogCompanyId!,
      countryId: value.countryId ?? undefined,
      name: value.name,
      description: value.description || undefined,
      isActive: value.isActive,
    };
    this.savingCompanyArea = true;
    const request$ =
      this.editingCompanyAreaId != null
        ? this.companyAreaService.update(this.editingCompanyAreaId, payload)
        : this.companyAreaService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingCompanyArea = false;
        this.cancelCompanyAreaForm();
        this.loadCompanyAreas();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('companyArea')));
      },
      error: (err) => {
        this.savingCompanyArea = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('companyArea'));
      },
    });
  }
  openCreateCompanyDepartment(): void {
    this.resetCreateScope();
    this.editingCompanyDepartmentId = null;
    this.openCatalogFormDialog('companyDepartment', 'new');
    this.companyDepartmentForm.reset({
      catalogCompanyId: this.selectedCatalogCompanyId,
      countryId: this.selectedCountryId,
      name: '',
      description: '',
      isActive: true,
    });
  }

  openEditCompanyDepartment(row: CatalogCompanyDepartment): void {
    this.editingCompanyDepartmentId = row.id;
    this.openCatalogFormDialog('companyDepartment', 'edit');
    this.companyDepartmentForm.patchValue({
      catalogCompanyId: row.catalogCompanyId ?? this.selectedCatalogCompanyId,
      countryId: row.countryId ?? this.selectedCountryId,
      name: row.name,
      description: row.description ?? '',
      isActive: row.isActive,
    });
  }

  cancelCompanyDepartmentForm(): void {
    this.closeCatalogFormDialog();
    this.showCompanyDepartmentForm = false;
    this.editingCompanyDepartmentId = null;
  }

  saveCompanyDepartment(): void {
    if (this.companyDepartmentForm.invalid) {
      this.companyDepartmentForm.markAllAsTouched();
      return;
    }
    const value = this.companyDepartmentForm.getRawValue();
    const payload = {
      catalogCompanyId: value.catalogCompanyId!,
      countryId: value.countryId ?? undefined,
      name: value.name,
      description: value.description || undefined,
      isActive: value.isActive,
    };
    this.savingCompanyDepartment = true;
    const request$ =
      this.editingCompanyDepartmentId != null
        ? this.companyDepartmentService.update(this.editingCompanyDepartmentId, payload)
        : this.companyDepartmentService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingCompanyDepartment = false;
        this.cancelCompanyDepartmentForm();
        this.loadCompanyDepartments();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('companyDepartment')));
      },
      error: (err) => {
        this.savingCompanyDepartment = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('companyDepartment'));
      },
    });
  }
  openCreateBranch(): void {
    this.resetCreateScope();
    this.editingBranchId = null;
    this.openCatalogFormDialog('branch', 'new');
    this.branchForm.reset({
      catalogCompanyId: null,
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      description: '',
      isActive: true,
    });
  }

  openEditBranch(row: CatalogBranch): void {
    this.editingBranchId = row.id;
    this.openCatalogFormDialog('branch', 'edit');
    this.branchForm.patchValue({
      catalogCompanyId: row.catalogCompanyId ?? null,
      countryId: row.countryId ?? this.selectedCountryId,
      code: row.code ?? '',
      name: row.name,
      description: row.description ?? '',
      isActive: row.isActive,
    });
  }

  cancelBranchForm(): void {
    this.closeCatalogFormDialog();
    this.showBranchForm = false;
    this.editingBranchId = null;
  }

  saveBranch(): void {
    if (this.branchForm.invalid) {
      this.branchForm.markAllAsTouched();
      return;
    }
    const value = this.branchForm.getRawValue();
    const payload = {
      catalogCompanyId: value.catalogCompanyId ?? undefined,
      countryId: value.countryId!,
      code: value.code,
      name: value.name,
      description: value.description || undefined,
      isActive: value.isActive,
    };
    this.savingBranch = true;
    const request$ =
      this.editingBranchId != null
        ? this.branchService.update(this.editingBranchId, payload)
        : this.branchService.create(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingBranch = false;
        this.cancelBranchForm();
        this.loadBranchs();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('branch')));
      },
      error: (err) => {
        this.savingBranch = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('branch'));
      },
    });
  }

  loadCountryRecords(): void {
    this.loadingCountryRecords = true;
    this.geographyService.listCountriesPage(this.countryPageIndex, this.countryPageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.countryRecords = res.items;
        this.countryRecordTotal = res.total;
        this.loadingCountryRecords = false;
      },
      error: (err) => {
        this.loadingCountryRecords = false;
        this.catalogLoadError(err, getCatalogEntryLabel('country'));
      },
    });
  }

  loadStates(): void {
    if (this.selectedCountryId == null) return;
    this.loadingStates = true;
    this.geographyService.listStatesPage(this.selectedCountryId, this.statePageIndex, this.statePageSize, this.catalogSearchTerm()).subscribe({
      next: (res) => {
        this.states = res.items;
        this.stateTotal = res.total;
        this.loadingStates = false;
      },
      error: (err) => {
        this.loadingStates = false;
        this.catalogLoadError(err, getCatalogEntryLabel('state'));
      },
    });
  }

  onCountryPage(e: PageEvent): void {
    this.countryPageIndex = e.pageIndex;
    this.countryPageSize = e.pageSize;
    this.loadCountryRecords();
  }

  onStatePage(e: PageEvent): void {
    this.statePageIndex = e.pageIndex;
    this.statePageSize = e.pageSize;
    this.loadStates();
  }

  openCreateCountry(): void {
    this.resetCreateScope();
    this.editingCountryId = null;
    this.openCatalogFormDialog('country', 'new');
    this.countryForm.reset({
      code: '',
      secondaryCode: '',
      name: '',
      description: '',
      currencyId: null,
      languageId: null,
      manpowerId: null,
      region: '',
      jobPortalUrl: '',
      isActive: true,
    });
  }

  openEditCountry(row: CatalogCountry): void {
    this.editingCountryId = row.id;
    this.openCatalogFormDialog('country', 'edit');
    this.countryForm.patchValue({
      code: row.code,
      secondaryCode: row.secondaryCode ?? '',
      name: row.name,
      description: row.description ?? '',
      currencyId: row.currencyId ?? null,
      languageId: row.languageId ?? null,
      manpowerId: row.manpowerId ?? null,
      region: row.region ?? '',
      jobPortalUrl: row.jobPortalUrl ?? '',
      isActive: row.isActive,
    });
  }

  cancelCountryForm(): void {
    this.closeCatalogFormDialog();
    this.showCountryForm = false;
    this.editingCountryId = null;
  }

  saveCountry(): void {
    if (this.countryForm.invalid) {
      this.countryForm.markAllAsTouched();
      return;
    }
    const value = this.countryForm.getRawValue();
    const payload = {
      code: value.code,
      secondaryCode: value.secondaryCode || undefined,
      name: value.name,
      description: value.description,
      currencyId: value.currencyId ?? undefined,
      languageId: value.languageId ?? undefined,
      manpowerId: value.manpowerId!,
      region: value.region,
      jobPortalUrl: value.jobPortalUrl || undefined,
      isActive: value.isActive,
    };
    this.savingCountry = true;
    const request$ =
      this.editingCountryId != null
        ? this.geographyService.updateCountry(this.editingCountryId, payload)
        : this.geographyService.createCountry(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingCountry = false;
        this.cancelCountryForm();
        this.loadCountryRecords();
        this.reloadCountryDropdown();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('mpCountry')));
      },
      error: (err) => {
        this.savingCountry = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('mpCountry'));
      },
    });
  }

  openCreateState(): void {
    this.resetCreateScope();
    this.editingStateId = null;
    this.openCatalogFormDialog('state', 'new');
    this.stateForm.reset({
      countryId: this.selectedCountryId,
      code: '',
      name: '',
      shortDescription: '',
      isActive: true,
    });
  }

  openEditState(row: CatalogState): void {
    this.editingStateId = row.id;
    this.openCatalogFormDialog('state', 'edit');
    this.stateForm.patchValue({
      countryId: row.countryId,
      code: row.code,
      name: row.name,
      shortDescription: row.shortDescription ?? '',
      isActive: row.isActive,
    });
  }

  cancelStateForm(): void {
    this.closeCatalogFormDialog();
    this.showStateForm = false;
    this.editingStateId = null;
  }

  saveState(): void {
    if (this.stateForm.invalid) {
      this.stateForm.markAllAsTouched();
      return;
    }
    const value = this.stateForm.getRawValue();
    const payload = {
      countryId: value.countryId!,
      code: value.code,
      name: value.name,
      shortDescription: value.shortDescription,
      isActive: value.isActive,
    };
    this.savingState = true;
    const request$ =
      this.editingStateId != null
        ? this.geographyService.updateState(this.editingStateId, payload)
        : this.geographyService.createState(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingState = false;
        this.cancelStateForm();
        this.loadStates();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('state')));
      },
      error: (err) => {
        this.savingState = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('state'));
      },
    });
  }

  loadMunicipalities(): void {
    if (this.selectedStateId == null) return;
    this.loadingMunicipalities = true;
    this.geographyService
      .listMunicipalitiesPage(this.selectedStateId, this.municipalityPageIndex, this.municipalityPageSize, this.catalogSearchTerm())
      .subscribe({
        next: (res) => {
          this.municipalities = res.items;
          this.municipalityTotal = res.total;
          this.loadingMunicipalities = false;
        },
        error: (err) => {
          this.loadingMunicipalities = false;
          this.catalogLoadError(err, getCatalogEntryLabel('municipality'));
        },
      });
  }

  loadNeighborhoods(): void {
    if (this.selectedMunicipalityId == null) return;
    this.loadingNeighborhoods = true;
    this.geographyService
      .listNeighborhoodsPage(this.selectedMunicipalityId, this.neighborhoodPageIndex, this.neighborhoodPageSize, this.catalogSearchTerm())
      .subscribe({
        next: (res) => {
          this.neighborhoods = res.items;
          this.neighborhoodTotal = res.total;
          this.loadingNeighborhoods = false;
        },
        error: (err) => {
          this.loadingNeighborhoods = false;
          this.catalogLoadError(err, getCatalogEntryLabel('neighborhood'));
        },
      });
  }

  onMunicipalityPage(e: PageEvent): void {
    this.municipalityPageIndex = e.pageIndex;
    this.municipalityPageSize = e.pageSize;
    this.loadMunicipalities();
  }

  onNeighborhoodPage(e: PageEvent): void {
    this.neighborhoodPageIndex = e.pageIndex;
    this.neighborhoodPageSize = e.pageSize;
    this.loadNeighborhoods();
  }

  openCreateMunicipality(): void {
    this.resetCreateScope();
    this.editingMunicipalityId = null;
    this.openCatalogFormDialog('municipality', 'new');
    this.municipalityForm.reset({ stateId: this.selectedStateId, code: '', name: '', isActive: true });
  }

  openEditMunicipality(row: CatalogMunicipality): void {
    this.editingMunicipalityId = row.id;
    this.openCatalogFormDialog('municipality', 'edit');
    this.municipalityForm.patchValue({
      stateId: row.stateId,
      code: row.code ?? '',
      name: row.name,
      isActive: row.isActive,
    });
  }

  cancelMunicipalityForm(): void {
    this.closeCatalogFormDialog();
    this.showMunicipalityForm = false;
    this.editingMunicipalityId = null;
  }

  saveMunicipality(): void {
    if (this.municipalityForm.invalid) {
      this.municipalityForm.markAllAsTouched();
      return;
    }
    const value = this.municipalityForm.getRawValue();
    const payload = {
      stateId: value.stateId!,
      code: value.code,
      name: value.name,
      isActive: value.isActive,
    };
    this.savingMunicipality = true;
    const request$ =
      this.editingMunicipalityId != null
        ? this.geographyService.updateMunicipality(this.editingMunicipalityId, payload)
        : this.geographyService.createMunicipality(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingMunicipality = false;
        this.cancelMunicipalityForm();
        this.loadMunicipalities();
        this.loadMunicipalityOptions();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('municipality')));
      },
      error: (err) => {
        this.savingMunicipality = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('municipality'));
      },
    });
  }

  openCreateNeighborhood(): void {
    this.resetCreateScope();
    this.editingNeighborhoodId = null;
    this.openCatalogFormDialog('neighborhood', 'new');
    this.neighborhoodForm.reset({
      municipalityId: this.selectedMunicipalityId,
      name: '',
      postalCode: '',
      isActive: true,
    });
  }

  openEditNeighborhood(row: CatalogNeighborhood): void {
    this.editingNeighborhoodId = row.id;
    this.openCatalogFormDialog('neighborhood', 'edit');
    this.neighborhoodForm.patchValue({
      municipalityId: row.municipalityId,
      name: row.name,
      postalCode: row.postalCode,
      isActive: row.isActive,
    });
  }

  cancelNeighborhoodForm(): void {
    this.closeCatalogFormDialog();
    this.showNeighborhoodForm = false;
    this.editingNeighborhoodId = null;
  }

  saveNeighborhood(): void {
    if (this.neighborhoodForm.invalid) {
      this.neighborhoodForm.markAllAsTouched();
      return;
    }
    const value = this.neighborhoodForm.getRawValue();
    const payload = {
      municipalityId: value.municipalityId!,
      name: value.name,
      postalCode: value.postalCode,
      isActive: value.isActive,
    };
    this.savingNeighborhood = true;
    const request$ =
      this.editingNeighborhoodId != null
        ? this.geographyService.updateNeighborhood(this.editingNeighborhoodId, payload)
        : this.geographyService.createNeighborhood(this.withCreateScope(payload));
    request$.subscribe({
      next: () => {
        this.savingNeighborhood = false;
        this.cancelNeighborhoodForm();
        this.loadNeighborhoods();
        this.catalogSuccess(catalogSaveSuccess(getCatalogEntryLabel('neighborhood')));
      },
      error: (err) => {
        this.savingNeighborhood = false;
        this.catalogSaveErrorFeedback(err, getCatalogEntryLabel('neighborhood'));
      },
    });
  }

  private deleteCatalogRow(
    row: { id: number },
    label: string | null | undefined,
    deleteCall: import('rxjs').Observable<unknown>,
    reload: () => void,
    editingId: number | null,
    cancelForm: () => void,
  ): void {
    const display = label?.trim() || `ID ${row.id}`;
    this.feedback
      .confirm({
        title: FEEDBACK_GENERIC_WARNING_TITLE,
        message: catalogDeleteConfirm(display),
        confirmWarn: true,
      })
      .subscribe((ok) => {
        if (!ok) {
          return;
        }
    this.deletingCatalogId = row.id;
    deleteCall.subscribe({
      next: () => {
        this.deletingCatalogId = null;
        if (editingId === row.id) {
          cancelForm();
        }
        reload();
        this.catalogSuccess(CATALOG_MSG_DELETE_SUCCESS);
      },
      error: (err) => {
        this.deletingCatalogId = null;
        this.feedback.showApiError(err, { fallbackMessage: CATALOG_MSG_DELETE_ERROR });
      },
    });
      });
  }

  deleteGender(row: CatalogGender): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.genderService.delete(row.id),
      () => this.loadGenders(),
      this.editingGenderId,
      () => this.cancelGenderForm(),
    );
  }

  deleteKinship(row: CatalogKinship): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.kinshipService.delete(row.id),
      () => this.loadKinships(),
      this.editingKinshipId,
      () => this.cancelKinshipForm(),
    );
  }

  deleteCancellationType(row: CatalogCancellationType): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.cancellationTypeService.delete(row.id),
      () => {
        this.loadCancellationTypes();
        this.loadCancellationTypeOptions();
      },
      this.editingCancellationTypeId,
      () => this.cancelCancellationTypeForm(),
    );
  }

  deletePositionStatus(row: CatalogPositionStatus): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.positionStatusService.delete(row.id),
      () => this.loadPositionStatuses(),
      this.editingPositionStatusId,
      () => this.cancelPositionStatusForm(),
    );
  }

  deleteCancellationReason(row: CatalogCancellationReason): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.cancellationReasonService.delete(row.id),
      () => this.loadCancellationReasons(),
      this.editingCancellationReasonId,
      () => this.cancelCancellationReasonForm(),
    );
  }

  deleteCompany(row: CatalogCompany): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.companyService.delete(row.id),
      () => this.loadCompanies(),
      this.editingCompanyId,
      () => this.cancelCompanyForm(),
    );
  }

  deleteCurrency(row: CatalogCurrency): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.currencyService.delete(row.id),
      () => this.loadCurrencies(),
      this.editingCurrencyId,
      () => this.cancelCurrencyForm(),
    );
  }

  deleteCareer(row: CatalogCareer): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.careerService.delete(row.id),
      () => this.loadCareers(),
      this.editingCareerId,
      () => this.cancelCareerForm(),
    );
  }

  deleteLanguage(row: CatalogLanguage): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.languageService.delete(row.id),
      () => this.loadLanguages(),
      this.editingLanguageId,
      () => this.cancelLanguageForm(),
    );
  }

  deleteShift(row: CatalogShift): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.shiftService.delete(row.id),
      () => this.loadShifts(),
      this.editingShiftId,
      () => this.cancelShiftForm(),
    );
  }

  deleteBenefit(row: CatalogBenefit): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.benefitService.delete(row.id),
      () => this.loadBenefits(),
      this.editingBenefitId,
      () => this.cancelBenefitForm(),
    );
  }

  deleteDocumentType(row: CatalogDocumentType): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.documentTypeService.delete(row.id),
      () => this.loadDocumentTypes(),
      this.editingDocumentTypeId,
      () => this.cancelDocumentTypeForm(),
    );
  }

  deleteBrand(row: CatalogBrand): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.brandService.delete(row.id),
      () => this.loadBrands(),
      this.editingBrandId,
      () => this.cancelBrandForm(),
    );
  }

  deleteContractType(row: CatalogContractType): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.contractTypeService.delete(row.id),
      () => this.loadContractTypes(),
      this.editingContractTypeId,
      () => this.cancelContractTypeForm(),
    );
  }

  deleteFileExtension(row: CatalogFileExtension): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.fileExtensionService.delete(row.id),
      () => this.loadFileExtensions(),
      this.editingFileExtensionId,
      () => this.cancelFileExtensionForm(),
    );
  }

  deleteCoverageType(row: CatalogCoverageType): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.coverageTypeService.delete(row.id),
      () => this.loadCoverageTypes(),
      this.editingCoverageTypeId,
      () => this.cancelCoverageTypeForm(),
    );
  }

  deleteEducationLevel(row: CatalogEducationLevel): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.educationLevelService.delete(row.id),
      () => this.loadEducationLevels(),
      this.editingEducationLevelId,
      () => this.cancelEducationLevelForm(),
    );
  }

  deleteLanguageLevel(row: CatalogLanguageLevel): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.languageLevelService.delete(row.id),
      () => this.loadLanguageLevels(),
      this.editingLanguageLevelId,
      () => this.cancelLanguageLevelForm(),
    );
  }

  deleteRequisitionType(row: CatalogRequisitionType): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.requisitionTypeService.delete(row.id),
      () => this.loadRequisitionTypes(),
      this.editingRequisitionTypeId,
      () => this.cancelRequisitionTypeForm(),
    );
  }

  deleteCompanyArea(row: CatalogCompanyArea): void {
    this.deleteCatalogRow(
      row,
      row.name,
      this.companyAreaService.delete(row.id),
      () => this.loadCompanyAreas(),
      this.editingCompanyAreaId,
      () => this.cancelCompanyAreaForm(),
    );
  }

  deleteCompanyDepartment(row: CatalogCompanyDepartment): void {
    this.deleteCatalogRow(
      row,
      row.name,
      this.companyDepartmentService.delete(row.id),
      () => this.loadCompanyDepartments(),
      this.editingCompanyDepartmentId,
      () => this.cancelCompanyDepartmentForm(),
    );
  }

  deleteBranch(row: CatalogBranch): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.branchService.delete(row.id),
      () => this.loadBranchs(),
      this.editingBranchId,
      () => this.cancelBranchForm(),
    );
  }

  deleteJobPortal(row: CatalogJobPortal): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.jobPortalService.delete(row.id),
      () => this.loadJobPortals(),
      this.editingJobPortalId,
      () => this.cancelJobPortalForm(),
    );
  }

  deleteCoverageCategory(row: CatalogCoverageCategory): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.coverageCategoryService.delete(row.id),
      () => this.loadCoverageCategorys(),
      this.editingCoverageCategoryId,
      () => this.cancelCoverageCategoryForm(),
    );
  }

  deleteCharacteristic(row: CatalogCharacteristic): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.characteristicService.delete(row.id),
      () => this.loadCharacteristics(),
      this.editingCharacteristicId,
      () => this.cancelCharacteristicForm(),
    );
  }

  deleteCategory(row: CatalogGeneralCategory): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.generalCategoryService.delete(row.id),
      () => this.loadCategorys(),
      this.editingCategoryId,
      () => this.cancelCategoryForm(),
    );
  }

  deleteMaritalStatus(row: CatalogMaritalStatus): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.maritalStatusService.delete(row.id),
      () => this.loadMaritalStatuss(),
      this.editingMaritalStatusId,
      () => this.cancelMaritalStatusForm(),
    );
  }

  deleteExperienceLevel(row: CatalogExperienceLevel): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.experienceLevelService.delete(row.id),
      () => this.loadExperienceLevels(),
      this.editingExperienceLevelId,
      () => this.cancelExperienceLevelForm(),
    );
  }

  deleteTool(row: CatalogTool): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.toolService.delete(row.id),
      () => this.loadTools(),
      this.editingToolId,
      () => this.cancelToolForm(),
    );
  }

  deleteWorkSchedule(row: CatalogWorkSchedule): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.workScheduleService.delete(row.id),
      () => this.loadWorkSchedules(),
      this.editingWorkScheduleId,
      () => this.cancelWorkScheduleForm(),
    );
  }

  deleteWorkplace(row: CatalogWorkplace): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.workplaceService.delete(row.id),
      () => this.loadWorkplaces(),
      this.editingWorkplaceId,
      () => this.cancelWorkplaceForm(),
    );
  }

  deleteRequirement(row: CatalogRequirement): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.requirementService.delete(row.id),
      () => this.loadRequirements(),
      this.editingRequirementId,
      () => this.cancelRequirementForm(),
    );
  }

  deleteResponsibilityLevel(row: CatalogResponsibilityLevel): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.responsibilityLevelService.delete(row.id),
      () => this.loadResponsibilityLevels(),
      this.editingResponsibilityLevelId,
      () => this.cancelResponsibilityLevelForm(),
    );
  }

  deleteDisabilityType(row: CatalogDisabilityType): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.disabilityTypeService.delete(row.id),
      () => this.loadDisabilityTypes(),
      this.editingDisabilityTypeId,
      () => this.cancelDisabilityTypeForm(),
    );
  }

  deleteBusinessUnit(row: CatalogBusinessUnit): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.businessUnitService.delete(row.id),
      () => this.loadBusinessUnits(),
      this.editingBusinessUnitId,
      () => this.cancelBusinessUnitForm(),
    );
  }

  deletePositionType(row: CatalogPositionType): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.positionTypeService.delete(row.id),
      () => this.loadPositionTypes(),
      this.editingPositionTypeId,
      () => this.cancelPositionTypeForm(),
    );
  }

  deleteClient(row: CatalogClient): void {
    this.deleteCatalogRow(
      row,
      row.tradeName || row.legalName || row.code,
      this.clientService.delete(row.id),
      () => this.loadClients(),
      this.editingClientId,
      () => this.cancelClientForm(),
    );
  }

  deleteCountry(row: CatalogCountry): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.geographyService.deleteCountry(row.id),
      () => this.loadCountryRecords(),
      this.editingCountryId,
      () => this.cancelCountryForm(),
    );
  }

  deleteState(row: CatalogState): void {
    this.deleteCatalogRow(
      row,
      row.name || row.code,
      this.geographyService.deleteState(row.id),
      () => this.loadStates(),
      this.editingStateId,
      () => this.cancelStateForm(),
    );
  }

  deleteMunicipality(row: CatalogMunicipality): void {
    this.deleteCatalogRow(
      row,
      row.name,
      this.geographyService.deleteMunicipality(row.id),
      () => this.loadMunicipalities(),
      this.editingMunicipalityId,
      () => this.cancelMunicipalityForm(),
    );
  }

  deleteNeighborhood(row: CatalogNeighborhood): void {
    this.deleteCatalogRow(
      row,
      row.name,
      this.geographyService.deleteNeighborhood(row.id),
      () => this.loadNeighborhoods(),
      this.editingNeighborhoodId,
      () => this.cancelNeighborhoodForm(),
    );
  }
}
