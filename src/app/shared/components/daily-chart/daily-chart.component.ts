import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { catchError, EMPTY, take } from 'rxjs';
import { ChartDetails } from 'src/app/core/helpers/models/attendance.model';
import { ActionTypeRecord } from 'src/app/core/helpers/models/common.model';
import { CommonService } from 'src/app/core/services/common/common.service';
import { AttendanceService } from 'src/app/feature-module/employee/attendance/attendance.service';
import { AddEditOutofdutyComponent } from 'src/app/feature-module/employee/attendance/outofduty/add-edit-outofduty/add-edit-outofduty.component';
import { AddEditOdTimesheetComponent } from 'src/app/feature-module/employee/attendance/outStation-timesheet/add-edit-od-timesheet/add-edit-od-timesheet.component';
import { AddEditTimesheetModalComponent } from 'src/app/feature-module/employee/attendance/timesheet/add-edit-timesheet-modal/add-edit-timesheet-modal.component';
import { LeaveDialogComponent } from '../../dialogs/leave-dialog/leave-dialog.component';
import { ExpenseDialogComponent } from 'src/app/feature-module/employee/attendance/expense/expense-dialog/expense-dialog.component';

@Component({
  selector: 'app-daily-chart',
  templateUrl: './daily-chart.component.html',
  styleUrl: './daily-chart.component.scss',
})
export class DailyChartComponent implements OnInit {
  columnsToDisplay: string[] = [
    'edit',
    'action',
    'date',
    'chartDateType',
    'inTime',
    'outTime',
    'timeDiff',
    'odCount',
    'odDuration',
    'tsCount',
    'extraDuration',
    'expClaimed',
    'expApproved',
  ];
  displayColumns: string[] = ['footer'];
  pageSize = 10;
  totalCount = 0;
  currentPage = 1;
  public actionTypeData: ActionTypeRecord[] = [];
  @Input() employeeList = new MatTableDataSource<ChartDetails>();
  @Input() totalData!: number;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @Output() editBtnClick = new EventEmitter<ChartDetails>();

  public commonService = inject(CommonService);
  private attendanceService = inject(AttendanceService);
  readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    this.getEmpParameterDay();
  }

  ngAfterViewInit(): void {
    if (this.employeeList && this.paginator && this.sort) {
      this.employeeList.paginator = this.paginator;
      this.employeeList.sort = this.sort;
      this.employeeList.paginator._changePageSize(this.pageSize);
    }
  }

  getEmpParameterDay(type?: string): void {
    this.attendanceService
      .getEmpParameterDay(type ? type : '')
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response.statusCode === 200 || response.statusCode === 201) {
          this.actionTypeData = response.data;
        }
      });
  }

  showIcon(value: string, actionType: string): boolean {
    const date = new Date();
    const actionTypeObj = this.actionTypeData.find(
      (e) => e.actionType === actionType
    );
    if (actionTypeObj) {
      const maxDayFuture = actionTypeObj.maxDayFuture;
      const maxDayPast = actionTypeObj.maxDayPast;

      const workingDate = new Date(value);

      const futureDate = new Date(date);
      const pastDate = new Date(date);

      futureDate.setDate(date.getDate() + maxDayFuture);
      pastDate.setDate(date.getDate() - maxDayPast);

      return futureDate >= workingDate && pastDate <= workingDate;
    }
    return false;
  }

  onPageChange(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex + 1;
    if (this.paginator) this.employeeList.paginator = this.paginator;
  }

  editDayChart(data: ChartDetails): void {
    this.editBtnClick.emit(data);
  }
  //Dialog AddTimeSheet
  createTimesheet(): void {
    const dialogRef = this.dialog.open(AddEditTimesheetModalComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Add Timesheet',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  //Dialog Out Of Duty
  createOutOfDuty(): void {
    const dialogRef = this.dialog.open(AddEditOutofdutyComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Add Out of Duty',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
      } else {
        console.log('Dialog was closed without adding a department.');
      }
    });
  }

  //Dialog Out Station
  createOutStation(): void {
    const dialogRef = this.dialog.open(AddEditOdTimesheetComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Add Outstation',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
      } else {
        console.log('Dialog was closed without adding a department.');
      }
    });
  }

  //Dialog Leave Dialog
  addLeave(): void {
    const dialogRef = this.dialog.open(LeaveDialogComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Apply Leave',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  //Dialog Expense
  createExpense(): void {
    const dialogRef = this.dialog.open(ExpenseDialogComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Add Expense',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
      } else {
        console.log('Dialog was closed without adding a department.');
      }
    });
  }
}
