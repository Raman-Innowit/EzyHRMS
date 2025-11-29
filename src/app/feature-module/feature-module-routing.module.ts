import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FeatureModuleComponent } from './feature-module.component';
import { ChangePasswordComponent } from './auth/change-password/change-password.component';
import { AuthGuard } from '../core/guards/auth.guard';
import { SuperAdminDashboardComponent } from './super-admin-dashboard/super-admin-dashboard.component';

const routes: Routes = [
  // {
  //   path: '',
  //   redirectTo: 'login',
  //   pathMatch: 'full',
  // },
  {
    path: '',
    component: FeatureModuleComponent,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('../feature-module/main/dashboard/dashboard.module').then(
            (m) => m.DashboardModule
          ),
        canLoad: [AuthGuard],
      },
      {
        path: 'master',
        loadChildren: () =>
          import('../feature-module/master/master.module').then(
            (m) => m.MasterModule
          ),
      },
      {
        path: 'apps',
        loadChildren: () =>
          import('./main/apps/apps.module').then((m) => m.AppsModule),
      },
      {
        path: 'employees',
        loadChildren: () =>
          import('../feature-module/employee/employees/employees.module').then(
            (m) => m.EmployeesModule
          ),
      },
      {
        path: 'leaves',
        loadChildren: () =>
          import('../feature-module/hr/leave/leave.module').then(
            (m) => m.LeaveModule
          ),
      },
      {
        path: 'leave-config',
        loadChildren: () =>
          import(
            '../feature-module/hr/leave-configuration/leave-configuration.module'
          ).then((m) => m.LeaveConfigurationModule),
      },
      {
        path: 'clients',
        loadChildren: () =>
          import('./employee/clients/clients.module').then(
            (m) => m.ClientsModule
          ),
      },
      {
        path: 'attendance',
        loadChildren: () =>
          import('./employee/attendance/attendance.module').then(
            (m) => m.AttendanceModule
          ),
      },
      {
        path: 'accounts',
        loadChildren: () =>
          import('./account/account-module.module').then(
            (m) => m.AccountModuleModule
          ),
      },
      {
        path: 'tickets',
        loadChildren: () =>
          import('./employee/tickets/tickets.module').then(
            (m) => m.TicketsModule
          ),
      },
      {
        path: 'sales',
        loadChildren: () =>
          import('./hr/sales/sales.module').then((m) => m.SalesModule),
      },
      {
        path: 'accounting',
        loadChildren: () =>
          import('./hr/accounting/accounting.module').then(
            (m) => m.AccountingModule
          ),
      },
      {
        path: 'templates',
        loadChildren: () =>
          import('./hr/templates/templates.module').then(
            (m) => m.TemplatesModule
          ),
      },
      {
        path: 'onboarding',
        loadChildren: () =>
          import('./hr/onboarding/onboarding.module').then(
            (m) => m.OnboardingModule
          ),
      },
      {
        path: 'employee-management',
        loadChildren: () =>
          import('./hr/employee-management/employee-management.module').then(
            (m) => m.EmployeeManagementModule
          ),
      },
      {
        path: 'communication',
        loadChildren: () =>
          import('./communication/communication.module').then(
            (m) => m.CommunicationModule
          ),
      },
      {
        path: 'payroll',
        loadChildren: () =>
          import('./hr/payroll/payroll.module').then((m) => m.PayrollModule),
      },
      {
        path: 'policies',
        loadChildren: () =>
          import('./hr/policies/policies.module').then((m) => m.PoliciesModule),
      },
      {
        path: 'document',
        loadChildren: () =>
          import('./hr/onboarding/onboarding.module').then(
            (m) => m.OnboardingModule
          ),
      },

      {
        path: 'vender',
        loadChildren: () =>
          import('./hr/vender/vender.module').then((m) => m.VenderModule),
      },

      {
        path: 'reports',
        loadChildren: () =>
          import('./hr/reports/reports.module').then((m) => m.ReportsModule),
      },
      {
        path: 'performance',
        loadChildren: () =>
          import('./performances/performance/performance.module').then(
            (m) => m.PerformanceModule
          ),
      },

      {
        path: 'training',
        loadChildren: () =>
          import('./performances/training/training.module').then(
            (m) => m.TrainingModule
          ),
      },
      {
        path: 'promotion',
        loadChildren: () =>
          import('./performances/promotion/promotion.module').then(
            (m) => m.PromotionModule
          ),
      },
      {
        path: 'resignation',
        loadChildren: () =>
          import('./performances/resignation/resignation.module').then(
            (m) => m.ResignationModule
          ),
      },
      {
        path: 'termination',
        loadChildren: () =>
          import('./performances/termination/termination.module').then(
            (m) => m.TerminationModule
          ),
      },
      {
        path: 'assets',
        loadChildren: () =>
          import('./administration/assets/assets.module').then(
            (m) => m.AssetsModule
          ),
      },
      {
        path: 'knowledgebase',
        loadChildren: () =>
          import('./administration/knowledgebase/knowledgebase.module').then(
            (m) => m.KnowledgebaseModule
          ),
      },
      {
        path: 'users',
        loadChildren: () =>
          import('./administration/users/users.module').then(
            (m) => m.UsersModule
          ),
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('./administration/settings/settings.module').then(
            (m) => m.SettingsModule
          ),
      },
      {
        path: 'transactions',
        loadChildren: () =>
          import('./transactions/transactions.module').then(
            (m) => m.TransactionsModule
          ),
      },
      {
        path: 'packages',
        loadChildren: () =>
          import('./packages/packages.module').then((m) => m.PackagesModule),
      },
      {
        path: 'subscriptions',
        loadChildren: () =>
          import('./subscriptions/subscriptions.module').then(
            (m) => m.SubscriptionsModule
          ),
      },
      {
        path: 'profile',
        loadChildren: () =>
          import('./page/profile/profile.module').then((m) => m.ProfileModule),
      },
      {
        path: 'candidate-profile',
        loadChildren: () =>
          import('./page/candidate-profile/candidate-profile.module').then(
            (m) => m.CandidateProfileModule
          ),
      },
      {
        path: 'super-admin-dashboard',
        canActivate: [AuthGuard],
        data: { claimType: ['DASH_SADMIN'] },
        component: SuperAdminDashboardComponent,
      },
      {
        path: 'outsource-client',
        loadChildren: () =>
          import('./outsource-client/outsource-client.module').then(
            (m) => m.OutsourceClientModule
          ),
      },
      {
        path: 'candidates',
        loadChildren: () =>
          import('./candidates/candidates.module').then(
            (m) => m.CandidatesModule
          ),
      },
      {
        path: 'consultant',
        loadChildren: () =>
          import('./consultancy-agency/consultancy-agency.module').then(
            (m) => m.ConsultancyAgencyModule
          ),
      },
      {
        path: 'service-request',
        loadChildren: () =>
          import('./service-request/service-request.module').then(
            (m) => m.ServiceRequestModule
          ),
      },
      {
        path: 'subscriptions',
        loadChildren: () =>
          import('./page/subscriptions/subscriptions.module').then(
            (m) => m.SubscriptionsModule
          ),
      },
      {
        path: 'pages',
        loadChildren: () =>
          import('./page/pages/pages.module').then((m) => m.PagesModule),
      },
      {
        path: 'table',
        loadChildren: () =>
          import('./table/table.module').then((m) => m.TableModule),
      },
      {
        path: 'chart',
        loadChildren: () =>
          import('./monthly-chart/monthly-chart.module').then(
            (m) => m.MonthlyChartModule
          ),
      },
      {
        path: 'elements',
        loadChildren: () =>
          import('./ui-interface/elements/elements.module').then(
            (m) => m.ElementsModule
          ),
      },
      {
        path: 'icon',
        loadChildren: () =>
          import('./ui-interface/icon/icon.module').then((m) => m.IconModule),
      },
      {
        path: 'base-ui',
        loadChildren: () =>
          import('./ui-interface/base-ui/base-ui.module').then(
            (m) => m.BaseUiModule
          ),
      },
      {
        path: 'table',
        loadChildren: () =>
          import('./ui-interface/table/table.module').then(
            (m) => m.TableModule
          ),
      },
      {
        path: 'forms',
        loadChildren: () =>
          import('./ui-interface/forms/forms.module').then(
            (m) => m.FormsModule
          ),
      },
      {
        path: 'advanced-ui',
        loadChildren: () =>
          import('./ui-interface/advanced-ui/advanced-ui.module').then(
            (m) => m.AdvancedUiModule
          ),
      },
      {
        path: 'crm',
        loadChildren: () => import('./crm/crm.module').then((m) => m.CrmModule),
      },
      {
        path: 'projects',
        loadChildren: () =>
          import('../feature-module/employee/projects/projects.module').then(
            (m) => m.ProjectsModule
          ),
      },
      {
        path: 'goals',
        loadChildren: () =>
          import('./performances/goals/goals.module').then(
            (m) => m.GoalsModule
          ),
      },
      {
        path: 'jobs',
        loadChildren: () =>
          import('../feature-module/administration/jobs/jobs.module').then(
            (m) => m.JobsModule
          ),
      },
    ],
  },
  {
    path: 'error-404',
    loadChildren: () =>
      import('./page/error-pages/error404/error404.module').then(
        (m) => m.Error404Module
      ),
  },
  {
    path: 'error-500',
    loadChildren: () =>
      import('./page/error-pages/error500/error500.module').then(
        (m) => m.Error500Module
      ),
  },
  {
    path: 'leads',
    loadChildren: () =>
      import('./crm/leads/leads.module').then((m) => m.LeadsModule),
  },

  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FeatureModuleRoutingModule {}
