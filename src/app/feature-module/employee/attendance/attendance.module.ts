import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AttendanceRoutingModule } from './attendance-routing.module';
import { AttendanceComponent } from './attendance.component';
import { AttendanceReportComponent } from './attendance-report/attendance-report.component';
import { AttendanceTrackComponent } from './attendance-track/attendance-track.component';
import { LeaveApprovalComponent } from './leave-approval/leave-approval.component';
import { LeaveBalanceComponent } from './leave-balance/leave-balance.component';
import { LeaveDashboardComponent } from './leave-dashboard/leave-dashboard.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { ExpenseDialogComponent } from './expense/expense-dialog/expense-dialog.component';
import { ExpenseComponent } from './expense/expense.component';
import { AddEditOutofdutyComponent } from './outofduty/add-edit-outofduty/add-edit-outofduty.component';
import { OutofdutyComponent } from './outofduty/outofduty.component';
import { AddEditOdTimesheetComponent } from './outStation-timesheet/add-edit-od-timesheet/add-edit-od-timesheet.component';
import { OdTimesheetComponent } from './outStation-timesheet/od-timesheet.component';
import { OvertimeComponent } from './overtime/overtime.component';
import { ShiftListComponent } from './shift-list/shift-list.component';
import { ShiftScheduleComponent } from './shift-schedule/shift-schedule.component';
import { AddEditTimesheetModalComponent } from './timesheet/add-edit-timesheet-modal/add-edit-timesheet-modal.component';
import { TimesheetComponent } from './timesheet/timesheet.component';
import { EditDayChartComponent } from './employee-daychart/edit-day-chart/edit-day-chart.component';

@NgModule({
  declarations: [
    AttendanceComponent,
    AttendanceReportComponent,
    AttendanceTrackComponent,
    LeaveApprovalComponent,
    LeaveBalanceComponent,
    LeaveDashboardComponent,
    ExpenseComponent,
    ExpenseDialogComponent,
    AddEditTimesheetModalComponent,
    OdTimesheetComponent,
    AddEditOdTimesheetComponent,
    OutofdutyComponent,
    AddEditOutofdutyComponent,
    OvertimeComponent,
    ShiftScheduleComponent,
    ShiftListComponent,
    TimesheetComponent,
    EditDayChartComponent,
  ],
  imports: [CommonModule, AttendanceRoutingModule, SharedModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AttendanceModule {}
