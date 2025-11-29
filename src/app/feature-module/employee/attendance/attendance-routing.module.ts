import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AttendanceComponent } from './attendance.component';
import { LeaveDashboardComponent } from './leave-dashboard/leave-dashboard.component';
import { AttendanceReportComponent } from './attendance-report/attendance-report.component';
import { AttendanceTrackComponent } from './attendance-track/attendance-track.component';
import { EmployeeDaychartComponent } from './employee-daychart/employee-daychart.component';
import { LeaveApprovalComponent } from './leave-approval/leave-approval.component';
import { LeaveBalanceComponent } from './leave-balance/leave-balance.component';
import { TimesheetComponent } from './timesheet/timesheet.component';
import { OdTimesheetComponent } from './outStation-timesheet/od-timesheet.component';
import { OutofdutyComponent } from './outofduty/outofduty.component';
import { ExpenseComponent } from './expense/expense.component';
import { OvertimeComponent } from './overtime/overtime.component';
import { ShiftScheduleComponent } from './shift-schedule/shift-schedule.component';
import { ShiftListComponent } from './shift-list/shift-list.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: AttendanceComponent,
    children: [
      {
        path: 'leave-dashboard',
        canActivate: [AuthGuard],
        data: { claimType: ['USER_LEAVE']},
        component: LeaveDashboardComponent
      },
      {
        path: 'leave-approval',
        canActivate: [AuthGuard],
        data: { claimType: ['LEAVE_APPRO_VIEW','LEAVE_APPRO_EXPO','LEAVE_APPRO_UPDATE'] },
        component: LeaveApprovalComponent
      },
      {
        path: 'leave-balance',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_LEAV_BAL_VIEW','EMP_LEAV_DEL'] },
        component: LeaveBalanceComponent
      },
      {
        path: 'attendance-track',
        canActivate: [AuthGuard],
        data: { claimType: ['ATTENDANCE_TRACK_VIEW'] },
        component: AttendanceTrackComponent
      },
      {
        path: 'attendance-report',
        canActivate: [AuthGuard],
        data: { claimType: ['ATTEN_REPO_VIEW']},
        component: AttendanceReportComponent
      },
      {
        path: 'emp-daychart',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_CHART_VIEW']},
        component: EmployeeDaychartComponent
      },
      {
        path: 'timesheet',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_TS_EDIT', 'EMP_TS_ADD', 'EMP_TS_VIEW'] },
        component: TimesheetComponent
      },
      {
        path: 'outstation-duty',
        canActivate: [AuthGuard],
        data: { claimType:  ['OUTSTA_ADD','OUTSTA_DUTY_EDIT','OUTSTATION_VIEW'] },
        component: OdTimesheetComponent
      },
      {
        path: 'out-of-duty',
        canActivate: [AuthGuard],
        data: { claimType: ['OUTDUTY_EDIT','OUT_DUTY_ADD','OUTDUTY_VIEW']},
        component: OutofdutyComponent
      },
      {
        path: 'expense',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_EXPENSE_VIEW','EMP_EXPENSE_EDIT','EMP_EXPENSE_ADD' ]},
        component: ExpenseComponent
      },

      {
        path: 'overtime',
        canActivate: [AuthGuard],
        data: { claimType: ['OVERTIME_EDIT', 'OVERTIME_ADD', 'OVERTIME_VIEW']},
        component: OvertimeComponent
      },
      {
        path: 'employee-roaster',
        canActivate: [AuthGuard],
        data: { claimType: ['EMP_Roaster_View', 'EMP_Roaster_Add', 'EMP_Roaster_Edit'] },
        component: ShiftScheduleComponent
      },
      // { path: 'shift-list', component: ShiftListComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AttendanceRoutingModule { }
