import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { permissionGuard } from './core/guards/permission.guard';
import { AppPermissions } from './core/auth/app-permissions';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'auth/callback',
    loadComponent: () => import('./features/auth/callback/auth-callback.component').then((m) => m.AuthCallbackComponent),
  },
  {
    path: 'unauthorized',
    canActivate: [authGuard],
    loadComponent: () => import('./features/auth/unauthorized/unauthorized.component').then((m) => m.UnauthorizedComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./core/layout/shell.component').then((m) => m.ShellComponent),
    children: [
      {
        path: 'home',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.HOME_READ] },
        loadComponent: () => import('./features/home/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'inbox',
        loadComponent: () =>
          import('./features/notifications/inbox/notification-inbox-list.component').then(
            (m) => m.NotificationInboxListComponent,
          ),
      },
      {
        path: 'positions',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.REQUISITION_READ] },
        loadComponent: () => import('./features/positions/list/positions-list.component').then((m) => m.PositionsListComponent),
      },
      {
        path: 'positions/new',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.REQUISITION_CREATE] },
        loadComponent: () => import('./features/positions/wizard/position-wizard.component').then((m) => m.PositionWizardComponent),
      },
      {
        path: 'positions/:id/edit',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.REQUISITION_EDIT] },
        loadComponent: () => import('./features/positions/wizard/position-wizard.component').then((m) => m.PositionWizardComponent),
      },
      {
        path: 'candidates',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.CANDIDATE_READ] },
        loadComponent: () => import('./features/candidates/list/candidates-list.component').then((m) => m.CandidatesListComponent),
      },
      {
        path: 'candidates/new',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.CANDIDATE_CREATE] },
        loadComponent: () => import('./features/candidates/form/candidate-form.component').then((m) => m.CandidateFormComponent),
      },
      {
        path: 'candidates/:id/edit',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.CANDIDATE_EDIT] },
        loadComponent: () => import('./features/candidates/form/candidate-form.component').then((m) => m.CandidateFormComponent),
      },
      {
        path: 'candidates/:id/beneficiary',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.CANDIDATE_EDIT] },
        loadComponent: () =>
          import('./features/candidates/beneficiary-wizard/beneficiary-wizard.component').then((m) => m.BeneficiaryWizardComponent),
      },
      {
        path: 'candidates/:id/emergency-contact',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.CANDIDATE_EDIT] },
        loadComponent: () =>
          import('./features/candidates/emergency-contact/emergency-contact-admin.component').then(
            (m) => m.EmergencyContactAdminComponent,
          ),
      },
      {
        path: 'candidates/:id',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.CANDIDATE_READ] },
        loadComponent: () => import('./features/candidates/profile/candidate-profile.component').then((m) => m.CandidateProfileComponent),
      },
      {
        path: 'selection/:positionId',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.SELECTION_READ] },
        loadComponent: () => import('./features/selection/layout/selection-layout.component').then((m) => m.SelectionLayoutComponent),
        children: [
          { path: '', redirectTo: 'ai', pathMatch: 'full' },
          {
            path: 'ai',
            loadComponent: () => import('./features/selection/ai-chat/ai-chat.component').then((m) => m.AiChatComponent),
          },
          {
            path: 'preselection',
            loadComponent: () => import('./features/selection/preselection/preselection.component').then((m) => m.PreselectionComponent),
          },
          {
            path: 'survey',
            loadComponent: () =>
              import('./features/selection/survey/selection-survey.component').then(
                (m) => m.SelectionSurveyComponent,
              ),
          },
          {
            path: 'analysis',
            loadComponent: () => import('./features/selection/analysis/analysis.component').then((m) => m.AnalysisComponent),
          },
        ],
      },
      {
        path: 'surveys',
        canActivate: [permissionGuard],
        data: {
          authorities: [AppPermissions.SURVEY_READ, AppPermissions.SURVEY_RESULTS_READ],
        },
        loadComponent: () =>
          import('./features/surveys/layout/surveys-layout.component').then((m) => m.SurveysLayoutComponent),
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () =>
              import('./features/surveys/layout/surveys-redirect.component').then(
                (m) => m.SurveysRedirectComponent,
              ),
          },
          {
            path: 'list',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SURVEY_READ] },
            loadComponent: () =>
              import('./features/surveys/surveys-admin.component').then((m) => m.SurveysAdminComponent),
          },
          {
            path: 'admin',
            redirectTo: 'list',
            pathMatch: 'full',
          },
          {
            path: 'results',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SURVEY_RESULTS_READ] },
            loadComponent: () =>
              import('./features/surveys/results/survey-results.component').then(
                (m) => m.SurveyResultsComponent,
              ),
          },
        ],
      },
      {
        path: 'questionnaires',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.QUESTIONNAIRE_READ] },
        loadComponent: () =>
          import('./features/questionnaires/layout/questionnaires-layout.component').then(
            (m) => m.QuestionnairesLayoutComponent,
          ),
        children: [
          { path: '', redirectTo: 'questions', pathMatch: 'full' },
          {
            path: 'categories',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.QUESTIONNAIRE_READ] },
            loadComponent: () =>
              import('./features/questionnaires/categories/categories-shell.component').then(
                (m) => m.CategoriesShellComponent,
              ),
          },
          {
            path: 'question-tags',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.QUESTIONNAIRE_READ] },
            loadComponent: () =>
              import('./features/questionnaires/categories/tags-shell.component').then((m) => m.TagsShellComponent),
          },
          {
            path: 'questions',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.QUESTIONNAIRE_READ] },
            loadComponent: () =>
              import('./features/questionnaires/questions/questions-shell.component').then(
                (m) => m.QuestionsShellComponent,
              ),
          },
          {
            path: 'question-types',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.QUESTIONNAIRE_READ] },
            loadComponent: () =>
              import('./features/questionnaires/question-types/question-types-shell.component').then(
                (m) => m.QuestionTypesShellComponent,
              ),
          },
          {
            path: 'questionnaires',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.QUESTIONNAIRE_READ] },
            loadComponent: () =>
              import('./features/questionnaires/questionnaires/questionnaires-shell.component').then(
                (m) => m.QuestionnairesShellComponent,
              ),
          },
          {
            path: 'exams',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.QUESTIONNAIRE_READ] },
            loadComponent: () =>
              import('./features/questionnaires/exams/exams-shell.component').then((m) => m.ExamsShellComponent),
          },
        ],
      },
      {
        path: 'tracking',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.TRACKING_READ] },
        loadComponent: () => import('./features/tracking/pipeline/tracking-pipeline.component').then((m) => m.TrackingPipelineComponent),
      },
      {
        path: 'reports',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.REPORT_READ] },
        loadComponent: () => import('./features/reports/layout/reports-layout.component').then((m) => m.ReportsLayoutComponent),
        children: [
          { path: '', redirectTo: 'mmr', pathMatch: 'full' },
          {
            path: 'mmr',
            loadComponent: () => import('./features/reports/mmr/mmr-report.component').then((m) => m.MmrReportComponent),
          },
          {
            path: 'recruiter-performance',
            loadComponent: () =>
              import('./features/reports/recruiter-performance/recruiter-performance-report.component').then(
                (m) => m.RecruiterPerformanceReportComponent,
              ),
          },
          {
            path: 'requisitions-by-month',
            loadComponent: () =>
              import('./features/reports/requisitions-by-month/requisitions-by-month-report.component').then(
                (m) => m.RequisitionsByMonthReportComponent,
              ),
          },
          {
            path: 'status-by-requisition',
            loadComponent: () =>
              import('./features/reports/status-by-requisition/status-by-requisition-report.component').then(
                (m) => m.StatusByRequisitionReportComponent,
              ),
          },
          {
            path: 'process-funnel',
            loadComponent: () =>
              import('./features/reports/process-funnel/process-funnel-report.component').then(
                (m) => m.ProcessFunnelReportComponent,
              ),
          },
          {
            path: 'consolidado',
            loadComponent: () =>
              import('./features/reports/consolidado/consolidado-report.component').then(
                (m) => m.ConsolidadoReportComponent,
              ),
          },
          {
            path: 'resumen-segmentado',
            loadComponent: () =>
              import('./features/reports/resumen-segmentado/resumen-segmentado-report.component').then(
                (m) => m.ResumenSegmentadoReportComponent,
              ),
          },
          {
            path: 'tops-incidencias',
            loadComponent: () =>
              import('./features/reports/tops-incidencias/tops-incidencias-report.component').then(
                (m) => m.TopsIncidenciasReportComponent,
              ),
          },
          {
            path: 'metricas',
            loadComponent: () =>
              import('./features/reports/metricas/metricas-report.component').then(
                (m) => m.MetricasReportComponent,
              ),
          },
          {
            path: 'requisitions-in-process',
            loadComponent: () =>
              import('./features/reports/requisitions-in-process/requisitions-in-process-report.component').then(
                (m) => m.RequisitionsInProcessReportComponent,
              ),
          },
          {
            path: 'comportamiento',
            loadComponent: () =>
              import('./features/reports/comportamiento/comportamiento-report.component').then(
                (m) => m.ComportamientoReportComponent,
              ),
          },
          {
            path: 'requisitions-by-source',
            loadComponent: () =>
              import('./features/reports/requisitions-by-source/requisitions-by-source-report.component').then(
                (m) => m.RequisitionsBySourceReportComponent,
              ),
          },
          {
            path: 'view/:slug',
            loadComponent: () => import('./features/reports/report-view/report-view.component').then((m) => m.ReportViewComponent),
          },
        ],
      },
      {
        path: 'settings',
        canActivate: [permissionGuard],
        data: {
          authorities: [
            AppPermissions.SETTINGS_USERS_READ,
            AppPermissions.SETTINGS_USER_CLIENT_READ,
            AppPermissions.SETTINGS_GROUPS_READ,
            AppPermissions.SETTINGS_CATALOGS_READ,
            AppPermissions.SETTINGS_NOTIFICATIONS_READ,
            AppPermissions.SETTINGS_PROMPTS_READ,
            AppPermissions.SETTINGS_SYSTEM_READ,
            AppPermissions.REQUISITION_FORM_CONFIG_READ,
          ],
        },
        loadComponent: () => import('./features/settings/layout/settings-layout.component').then((m) => m.SettingsLayoutComponent),
        children: [
          { path: '', redirectTo: 'users', pathMatch: 'full' },
          {
            path: 'users',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_USERS_READ] },
            loadComponent: () => import('./features/settings/users/users-admin.component').then((m) => m.UsersAdminComponent),
          },
          {
            path: 'user-clients',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_USER_CLIENT_READ] },
            loadComponent: () =>
              import('./features/settings/user-clients/user-clients-admin.component').then(
                (m) => m.UserClientsAdminComponent,
              ),
          },
          {
            path: 'groups',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_GROUPS_READ] },
            loadComponent: () => import('./features/settings/groups/groups-admin.component').then((m) => m.GroupsAdminComponent),
          },
          {
            path: 'catalogs',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_CATALOGS_READ] },
            loadComponent: () => import('./features/settings/catalogs/catalogs-admin.component').then((m) => m.CatalogsAdminComponent),
          },
          {
            path: 'notifications',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_NOTIFICATIONS_READ] },
            loadComponent: () =>
              import('./features/settings/notifications/notifications-admin.component').then((m) => m.NotificationsAdminComponent),
          },
          {
            path: 'documents',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_SYSTEM_READ] },
            loadComponent: () => import('./features/settings/documents/documents-config.component').then((m) => m.DocumentsConfigComponent),
          },
          {
            path: 'prompts',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_PROMPTS_READ] },
            loadComponent: () => import('./features/settings/prompts/prompts-admin.component').then((m) => m.PromptsAdminComponent),
          },
          {
            path: 'ai-interview-profiles',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_AI_INTERVIEW_PROFILES_READ] },
            loadComponent: () =>
              import('./features/settings/ai-interview-profiles/ai-interview-profiles-admin.component').then(
                (m) => m.AiInterviewProfilesAdminComponent,
              ),
          },
          {
            path: 'publication-templates',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_PUBLICATION_READ] },
            loadComponent: () =>
              import('./features/settings/publication-templates/publication-templates-admin.component').then(
                (m) => m.PublicationTemplatesAdminComponent,
              ),
          },
          {
            path: 'social-profiles',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_SOCIAL_PROFILE_READ] },
            loadComponent: () =>
              import('./features/settings/social-profiles/social-profiles-admin.component').then(
                (m) => m.SocialProfilesAdminComponent,
              ),
          },
          {
            path: 'document-templates',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_CATALOGS_READ] },
            loadComponent: () =>
              import('./features/settings/document-templates/document-templates-admin.component').then(
                (m) => m.DocumentTemplatesAdminComponent,
              ),
          },
          {
            path: 'cvs',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_SYSTEM_READ] },
            loadComponent: () => import('./features/settings/cvs/cvs-config.component').then((m) => m.CvsConfigComponent),
          },
          {
            path: 'pipeline-stages',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_SYSTEM_READ] },
            loadComponent: () => import('./features/settings/pipeline-stages/pipeline-stages.component').then((m) => m.PipelineStagesComponent),
          },
          {
            path: 'requisition-form-config',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.REQUISITION_FORM_CONFIG_READ] },
            loadComponent: () =>
              import('./features/settings/requisition-form-config/requisition-form-config.component').then(
                (m) => m.RequisitionFormConfigComponent,
              ),
          },
          {
            path: 'system',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_SYSTEM_READ] },
            loadComponent: () => import('./features/settings/system/system-config.component').then((m) => m.SystemConfigComponent),
          },
          {
            path: 'audit',
            canActivate: [permissionGuard],
            data: { authorities: [AppPermissions.SETTINGS_SYSTEM_READ] },
            loadComponent: () => import('./features/settings/audit/audit-logs.component').then((m) => m.AuditLogsComponent),
          },
        ],
      },
      {
        path: 'candidate-accounts',
        canActivate: [permissionGuard],
        data: { authorities: [AppPermissions.CANDIDATE_ACCOUNT_READ] },
        loadComponent: () =>
          import('./features/candidate-accounts/candidate-accounts-admin.component').then(
            (m) => m.CandidateAccountsAdminComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'home' },
];
