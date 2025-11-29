import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmployeeListComponent } from './all-employee/employee-list/employee-list.component';
import { EmployeePageContentComponent } from './all-employee/employee-page-content/employee-page-content.component';
import { AttendanceAdminComponent } from './attendance-admin/attendance-admin.component';
import { AttendanceEmployeeComponent } from './attendance-employee/attendance-employee.component';
import { EmployeesComponent } from './employees.component';
import { HolidaysComponent } from './holidays/holidays.component';
import { LeaveAdminComponent } from './leave-admin/leave-admin.component';
import { LeaveEmployeeComponent } from './leave-employee/leave-employee.component';
import { LeaveSettingsComponent } from './leave-settings/leave-settings.component';
import { EmployeeModalComponent } from './all-employee/employee-modal/employee-modal.component';
import { PermissionComponent } from './all-employee/permission/permission.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { EmployeeDetailsComponent } from './all-employee/employee-details/employee-details.component';
import { CalendarMasterComponent } from './calendar-master/calendar-master.component';
import { PoliciesComponent } from './policies/policies.component';

const routes: Routes = [
  {
    path: '',
    component: EmployeesComponent,
    children: [
      {
        path: '',
        component: EmployeeListComponent,
        data: { claimType: ['EMP_ADD', 'EMP_VIEW', 'EMP_UPDATE', 'EMP_DEL'] },
        canActivate: [AuthGuard],
      },
      {
        path: 'employee-list',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_ADD', 'EMP_VIEW', 'EMP_UPDATE', 'EMP_DEL'] },
        component: EmployeeListComponent,
      },
      {
        path: 'add-employee',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_ADD'] },
        component: EmployeeModalComponent,
      },
      {
        path: 'edit-employee/:id',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_UPDATE'] },
        component: EmployeeModalComponent,
      },
      {
        path: 'employee-page',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_VIEW', 'EMP_UPDATE'] },
        component: EmployeePageContentComponent,
      },
      {
        path: 'employee-details/:id',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_VIEW', 'EMP_UPDATE'] },
        component: EmployeeDetailsComponent,
      },
      {
        path: 'holidays',
        canActivate: [AuthGuard],
        data: {
          claimType: [
            'EMP_HOLI_VIEW',
            'EMP_HOLI_DEL',
            'EMP_HOLI_ADD',
            'EMP_HOLI_EDIT',
          ],
        },
        component: HolidaysComponent,
      },
      {
        path: 'policies',
        canActivate: [AuthGuard],
        data: {
          claimType: [
            'EMP_HOLI_VIEW',
            'EMP_HOLI_DEL',
            'EMP_HOLI_ADD',
            'EMP_HOLI_EDIT',
          ],
        },
        component: PoliciesComponent,
      },
      {
        path: 'calendar-master',
        canActivate: [AuthGuard],
        data: {
          claimType: [
            'CALNDER_ADD',
            'CALENDER_VIEW',
            'CALENDER_DEL',
            'CALENDER_EDIT',
            'CALENDER_EXPO',
          ],
        },
        component: CalendarMasterComponent,
      },
      {
        path: 'leave-admin',
        canActivate: [AuthGuard],
        data: {
          claimType: [
            'EMP_LEAVE_ADM_VIEW',
            'EMP_LEAV_ADM_EDIT',
            'EMP_LEAVE_ADM_ADD',
            'EMP_LEAVE_ADM_DEL',
          ],
        },
        component: LeaveAdminComponent,
      },
      {
        path: 'leave-employee',
        canActivate: [AuthGuard],
        data: {
          claimType: [
            'EMP_LEAVE_ADD',
            'EMP_LEAVE_VIEW',
            'EMP_LEAVE_EDIT',
            'EMP_LEAVE_EDIT',
          ],
        },
        component: LeaveEmployeeComponent,
      },
      {
        path: 'leave-settings',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_LEAVE_SET_EDIT'] },
        component: LeaveSettingsComponent,
      },
      {
        path: 'attendance-admin',
        canActivate: [AuthGuard],
        data: {
          claimType: [
            'EMP_ATD_ADM_VIEW',
            'EMP_ATD_ADM_ADD',
            'EMP_ATD_ADM_EDIT',
            'EMP_ATD_ADM_DELETE',
          ],
        },
        component: AttendanceAdminComponent,
      },
      {
        path: 'attendance-employee',
        canActivate: [AuthGuard],
        data: {
          claimType: [
            'EMP_ATD_ADD',
            'EMP_ATD_EMP_VIEW',
            'EMP_ATD_EDIT',
            'EMP_ATD_EMP_DEL',
          ],
        },
        component: AttendanceEmployeeComponent,
      },
      {
        path: 'permission/:id',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_PERMIS_VIEW', 'EMP_PERMIS_ADD'] },
        component: PermissionComponent,
      },
      // { path: 'general-setting', component: GeneralSettingsComponent },
      // {
      //   path: 'notification-setting',
      //   component: NotificationSettingsComponent,
      // },
      // { path: 'integration-setting', component: IntegrationSettingsComponent },
      // { path: 'profile-setting', component: ProfileSettingsComponent },
      // { path: 'feedback', component: FeedbackComponent },
      { path: '**', redirectTo: '', pathMatch: 'full' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EmployeesRoutingModule {}
