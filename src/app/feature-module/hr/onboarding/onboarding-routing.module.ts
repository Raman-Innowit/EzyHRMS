import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DocumentVerificationComponent } from './document-verification/document-verification.component';
import { OnboardingComponent } from './onboarding.component';
import { AppointmentScheduleComponent } from './appointment-schedule/appointment-schedule.component';
import { OfferLetterComponent } from './offer-letter/offer-letter.component';
import { ConfirmationProcessComponent } from './confirmation-process/confirmation-process.component';
import { HirePortalComponent } from './hire-portal/hire-portal.component';
import { InterviewFeedbackComponent } from './interview-feedback/interview-feedback.component';
import { MultiPayrollComplianceComponent } from './multi-payroll-compliance/multi-payroll-compliance.component';
import { OnboardingChecklistManagementComponent } from './onboarding-checklist-management/onboarding-checklist-management.component';
import { PayrollConfigurationInterfaceComponent } from './payroll-configuration-interface/payroll-configuration-interface.component';
import { ReportingAnalyticsComponent } from './reporting-analytics/reporting-analytics.component';
import { TaskAutomationComponent } from './task-automation/task-automation.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { CandidateListComponent } from './candidate-list/candidate-list.component';
import { AddCandidateComponent } from './candidate-list/add-candidate/add-candidate.component';
import { SiteDetailsComponent } from './site-details/site-details.component';
import { CandidateDetailsComponent } from './candidate-list/candidate-details/candidate-details.component';
import { CandidatePermissionComponent } from './candidate-list/candidate-permission/candidate-permission.component';

const routes: Routes = [
  {
    path: '',
    component: OnboardingComponent,
    children: [
      {
        path: 'candidate-list',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: CandidateListComponent,
      },
      {
        path: 'candidate-add',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: AddCandidateComponent,
      },
      {
        path: 'candidate-edit/:id',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: AddCandidateComponent,
      },
      {
        path: 'candidate-details/:id',
        canActivate: [AuthGuard],
        component: CandidateDetailsComponent,
      },
      {
        path: 'candidate-permission/:id',
        canActivate: [AuthGuard],
        component: CandidatePermissionComponent,
      },
      {
        path: 'hr-details',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: SiteDetailsComponent,
      },
      {
        path: 'offer-letter',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: OfferLetterComponent,
      },
      {
        path: 'document-verify',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: DocumentVerificationComponent,
      },
      {
        path: 'appointment',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: AppointmentScheduleComponent,
      },
      {
        path: 'confirmation',
        canActivate: [AuthGuard],
        data: { claimType: ['APT_SCH_VIEW'] },
        component: ConfirmationProcessComponent,
      },
      {
        path: 'interview-feedback',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: InterviewFeedbackComponent,
      },
      {
        path: 'multi-payroll',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: MultiPayrollComplianceComponent,
      },
      {
        path: 'payroll-confirguration',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: PayrollConfigurationInterfaceComponent,
      },
      {
        path: 'onboarding-checklist',
        component: OnboardingChecklistManagementComponent,
      },
      { path: 'vender', component: OnboardingChecklistManagementComponent },
      {
        path: 'hire-portal',
        canActivate: [AuthGuard],
        data: { claimType: ['HR_VIEW'] },
        component: HirePortalComponent,
      },
      { path: 'reporting-analytics', component: ReportingAnalyticsComponent },
      { path: 'task-automation', component: TaskAutomationComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OnboardingRoutingModule {}
