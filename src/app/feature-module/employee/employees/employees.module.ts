import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { EmployeesRoutingModule } from './employees-routing.module';
import { EmployeesComponent } from './employees.component';
import { EmployeeListComponent } from './all-employee/employee-list/employee-list.component';
import { EmployeePageContentComponent } from './all-employee/employee-page-content/employee-page-content.component';
import { EmployeeModalComponent } from './all-employee/employee-modal/employee-modal.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HolidaysComponent } from './holidays/holidays.component';
import { LeaveAdminComponent } from './leave-admin/leave-admin.component';
import { LeaveEmployeeComponent } from './leave-employee/leave-employee.component';
import { LeaveSettingsComponent } from './leave-settings/leave-settings.component';
import { AttendanceAdminComponent } from './attendance-admin/attendance-admin.component';
import { AttendanceEmployeeComponent } from './attendance-employee/attendance-employee.component';
import { DepartmentsComponent } from './departments/departments.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReportingTeamComponent } from './reporting-team/reporting-team.component';
import { PermissionsComponent } from '../permissions/permissions.component';
import { GeneralSettingsComponent } from '../settings/general-settings/general-settings.component';
import { IntegrationSettingsComponent } from '../settings/integration-settings/integration-settings.component';
import { ProfileSettingsComponent } from '../settings/profile-settings/profile-settings.component';
import { NotificationSettingsComponent } from '../settings/notification-settings/notification-settings.component';
import { FeedbackComponent } from '../feedback/feedback.component';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DecimalDirectiveModule } from 'src/app/shared/decimal-only/decimal.directive';
import { UpdateBankDetailComponent } from './all-employee/employee-update-dialog/update-bank-detail/update-bank-detail.component';
import { UpdatePersonalInfoComponent } from './all-employee/employee-update-dialog/update-personal-info/update-personal-info.component';
import { UpdateEmergencyInfoComponent } from './all-employee/employee-update-dialog/update-emergency-info/update-emergency-info.component';
import { UpdateEducationInfoComponent } from './all-employee/employee-update-dialog/update-education-info/update-education-info.component';
import { UpdateExperienceInfoComponent } from './all-employee/employee-update-dialog/update-experience-info/update-experience-info.component';
// import { OwlDateTimeModule, OwlNativeDateTimeModule } from 'ng-pick-datetime-ex';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatPaginatorModule } from '@angular/material/paginator';
import { PermissionComponent } from './all-employee/permission/permission.component';
import { ChangePasswordModalComponent } from './all-employee/change-password-modal/change-password-modal.component';
import { MatSortModule } from '@angular/material/sort';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { UpdateDesignationComponent } from './all-employee/employee-update-dialog/update-designation/update-designation.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { HolidayDialogComponent } from './holiday-dialog/holiday-dialog.component';
import { EmployeeDetailsComponent } from './all-employee/employee-details/employee-details.component';
import { UpdateExitInfoComponent } from './all-employee/employee-update-dialog/update-exit-info/update-exit-info.component';
import { CalendarMasterComponent } from './calendar-master/calendar-master.component';
import { PoliciesComponent } from './policies/policies.component';
import { PolicyDialogComponent } from './policies/policy-dialog/policy-dialog.component';

@NgModule({
  declarations: [
    EmployeesComponent,
    EmployeeListComponent,
    EmployeePageContentComponent,
    EmployeeModalComponent,
    HolidaysComponent,
    LeaveAdminComponent,
    LeaveEmployeeComponent,
    LeaveSettingsComponent,
    AttendanceAdminComponent,
    AttendanceEmployeeComponent,
    DepartmentsComponent,
    ReportingTeamComponent,
    HolidayDialogComponent,
    PermissionsComponent,
    GeneralSettingsComponent,
    IntegrationSettingsComponent,
    ProfileSettingsComponent,
    NotificationSettingsComponent,
    FeedbackComponent,
    UpdateBankDetailComponent,
    UpdatePersonalInfoComponent,
    UpdateEmergencyInfoComponent,
    UpdateEducationInfoComponent,
    UpdateExperienceInfoComponent,
    PermissionComponent,
    ChangePasswordModalComponent,
    EmployeeDetailsComponent,
    UpdateDesignationComponent,
    UpdateExitInfoComponent,
    CalendarMasterComponent,
    PoliciesComponent,
    PolicyDialogComponent,
  ],
  imports: [
    CommonModule,
    DecimalDirectiveModule,
    EmployeesRoutingModule,
    FormsModule,
    MatDatepickerModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatCheckboxModule,
    SharedModule,
    MatFormFieldModule,
    MatTooltipModule,
    MatPaginatorModule,
    MatSortModule,
  ],
  providers: [DatePipe],
})
export class EmployeesModule {}
