import { AppPermissions } from '../auth/app-permissions';

export interface MainNavItem {
  label: string;
  path: string;
  icon: string;
  authority: string;
}

export interface SettingsNavItem {
  label: string;
  path: string;
  authority: string;
}

export interface QuestionnairesNavItem {
  label: string;
  path: string;
  authority: string;
}

export interface SurveysNavItem {
  label: string;
  path: string;
  authority: string;
}

export const MAIN_NAV_ITEMS: MainNavItem[] = [
  {
    label: $localize`:@@nav.main.home:Inicio`,
    path: '/home',
    icon: 'home',
    authority: AppPermissions.HOME_READ,
  },
  {
    label: $localize`:@@nav.main.positions:Posiciones`,
    path: '/positions',
    icon: 'work',
    authority: AppPermissions.REQUISITION_READ,
  },
  {
    label: $localize`:@@nav.main.candidates:Candidatos`,
    path: '/candidates',
    icon: 'people',
    authority: AppPermissions.CANDIDATE_READ,
  },
  {
    label: $localize`:@@nav.main.questionnaires:Cuestionarios`,
    path: '/questionnaires',
    icon: 'quiz',
    authority: AppPermissions.QUESTIONNAIRE_READ,
  },
  {
    label: $localize`:@@nav.main.surveys:Encuestas`,
    path: '/surveys',
    icon: 'poll',
    authority: AppPermissions.SURVEY_READ,
  },
  {
    label: $localize`:@@nav.main.tracking:Seguimiento`,
    path: '/tracking',
    icon: 'timeline',
    authority: AppPermissions.TRACKING_READ,
  },
  {
    label: $localize`:@@nav.main.reports:Reportes`,
    path: '/reports',
    icon: 'bar_chart',
    authority: AppPermissions.REPORT_READ,
  },
  {
    label: $localize`:@@nav.main.settings:Configuraciones`,
    path: '/settings',
    icon: 'settings',
    authority: AppPermissions.SETTINGS_USERS_READ,
  },
  {
    label: $localize`:@@nav.main.candidateAccounts:Cuentas de candidatos`,
    path: '/candidate-accounts',
    icon: 'manage_accounts',
    authority: AppPermissions.CANDIDATE_ACCOUNT_READ,
  },
];

export const QUESTIONNAIRES_NAV_ITEMS: QuestionnairesNavItem[] = [
  {
    label: $localize`:@@questionnaires.nav.questions:Preguntas`,
    path: 'questions',
    authority: AppPermissions.QUESTIONNAIRE_READ,
  },
  {
    label: $localize`:@@questionnaires.nav.questionTypes:Tipos de pregunta`,
    path: 'question-types',
    authority: AppPermissions.QUESTIONNAIRE_READ,
  },
  {
    label: $localize`:@@questionnaires.nav.questionnaires:Cuestionarios`,
    path: 'questionnaires',
    authority: AppPermissions.QUESTIONNAIRE_READ,
  },
  {
    label: $localize`:@@questionnaires.nav.exams:Exámenes`,
    path: 'exams',
    authority: AppPermissions.QUESTIONNAIRE_READ,
  },
  {
    label: $localize`:@@questionnaires.nav.categories:Categorías`,
    path: 'categories',
    authority: AppPermissions.QUESTIONNAIRE_READ,
  },
  {
    label: $localize`:@@questionnaires.nav.questionTags:Preguntas tags`,
    path: 'question-tags',
    authority: AppPermissions.QUESTIONNAIRE_READ,
  },
];

export const SURVEYS_NAV_ITEMS: SurveysNavItem[] = [
  {
    label: $localize`:@@surveys.nav.admin:Encuestas`,
    path: 'list',
    authority: AppPermissions.SURVEY_READ,
  },
  {
    label: $localize`:@@surveys.nav.results:Resultados`,
    path: 'results',
    authority: AppPermissions.SURVEY_RESULTS_READ,
  },
];

export const SETTINGS_NAV_ITEMS: SettingsNavItem[] = [
  {
    label: $localize`:@@nav.settings.users:Usuarios`,
    path: 'users',
    authority: AppPermissions.SETTINGS_USERS_READ,
  },
  {
    label: $localize`:@@nav.settings.userClients:Vínculo usuario-cliente`,
    path: 'user-clients',
    authority: AppPermissions.SETTINGS_USER_CLIENT_READ,
  },
  {
    label: $localize`:@@nav.settings.groups:Grupos`,
    path: 'groups',
    authority: AppPermissions.SETTINGS_GROUPS_READ,
  },
  {
    label: $localize`:@@nav.settings.catalogs:Catálogos`,
    path: 'catalogs',
    authority: AppPermissions.SETTINGS_CATALOGS_READ,
  },
  {
    label: $localize`:@@nav.settings.notifications:Notificaciones`,
    path: 'notifications',
    authority: AppPermissions.SETTINGS_NOTIFICATIONS_READ,
  },
  {
    label: $localize`:@@nav.settings.documents:Documentos`,
    path: 'documents',
    authority: AppPermissions.SETTINGS_SYSTEM_READ,
  },
  {
    label: $localize`:@@nav.settings.prompts:Prompts IA`,
    path: 'prompts',
    authority: AppPermissions.SETTINGS_PROMPTS_READ,
  },
  {
    label: $localize`:@@nav.settings.aiInterviewProfiles:Perfiles Entrevista IA`,
    path: 'ai-interview-profiles',
    authority: AppPermissions.SETTINGS_AI_INTERVIEW_PROFILES_READ,
  },
  {
    label: $localize`:@@nav.settings.publicationTemplates:Plantillas de publicación`,
    path: 'publication-templates',
    authority: AppPermissions.SETTINGS_PUBLICATION_READ,
  },
  {
    label: $localize`:@@nav.settings.socialProfiles:Perfiles de plataformas`,
    path: 'social-profiles',
    authority: AppPermissions.SETTINGS_SOCIAL_PROFILE_READ,
  },
  {
    label: $localize`:@@nav.settings.documentTemplates:Plantillas de Documentos`,
    path: 'document-templates',
    authority: AppPermissions.SETTINGS_CATALOGS_READ,
  },
  {
    label: $localize`:@@nav.settings.cvs:CVs`,
    path: 'cvs',
    authority: AppPermissions.SETTINGS_SYSTEM_READ,
  },
  {
    label: $localize`:@@nav.settings.pipelineStages:Etapas`,
    path: 'pipeline-stages',
    authority: AppPermissions.SETTINGS_SYSTEM_READ,
  },
  {
    label: $localize`:@@nav.settings.requisitionFormConfig:Formulario requisición`,
    path: 'requisition-form-config',
    authority: AppPermissions.REQUISITION_FORM_CONFIG_READ,
  },
  {
    label: $localize`:@@nav.settings.system:Sistema`,
    path: 'system',
    authority: AppPermissions.SETTINGS_SYSTEM_READ,
  },
  {
    label: $localize`:@@nav.settings.audit:Bitácoras`,
    path: 'audit',
    authority: AppPermissions.SETTINGS_SYSTEM_READ,
  },
];

export const SNACK_CLOSE_ACTION = $localize`:@@common.close:Cerrar`;
export const COMMON_CANCEL = $localize`:@@common.cancel:Cancelar`;
