import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MonthlyChartRoutingModule } from './monthly-chart-routing.module';
import { MonthlyChartComponent } from './monthly-chart/monthly-chart.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { SharedModule } from 'src/app/shared/shared.module';
import { ExpenseModalComponent } from './expense-modal/expense-modal.component';
import { LeaveModalComponent } from './leave-modal/leave-modal.component';
import { OdModalComponent } from './od-modal/od-modal.component';
import { OutstationModalComponent } from './outstation-modal/outstation-modal.component';
import { TimesheetModalComponent } from './timesheet-modal/timesheet-modal.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';

 

@NgModule({
  declarations: [
    MonthlyChartComponent,
    ExpenseModalComponent,
    LeaveModalComponent,
    OdModalComponent,
    OutstationModalComponent,
    TimesheetModalComponent
  
  ],
  imports: [
    CommonModule,
    MonthlyChartRoutingModule,
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    MatPaginatorModule,
    MatSortModule,
  ]
})
export class MonthlyChartModule { }
