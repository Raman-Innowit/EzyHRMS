import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { catchError, EMPTY, take } from 'rxjs';
import { MatPaginator } from '@angular/material/paginator';
import { AttendanceService } from '../../attendance/attendance.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { AddEditTimesheetModalComponent } from './add-edit-timesheet-modal/add-edit-timesheet-modal.component';
import { Count, CountsDetail, DataCount } from 'src/app/core/helpers/models/attendance.model';
import { CommonService } from 'src/app/core/services/common/common.service';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';

@Component({
  selector: 'app-timesheet',
  templateUrl: './timesheet.component.html',
  styleUrls: ['./timesheet.component.scss'],
})
export class TimesheetComponent implements OnInit {
  cardData: CountsDetail[] = [{
          name: HeaderCountName.Total,
          count: 0,
          icon: 'fa-solid fa-user-plus',
          class: 'bg-info text-white'
        }, {
          name: HeaderCountName.Pending,
          count: 0,
          icon: 'fa-solid fa-hourglass-half',
          class: 'bg-warning text-white'
        }, {
          name: HeaderCountName.Reject,
          count: 0,
          icon: 'fa-solid fa-thumbs-down',
          class: 'bg-danger text-white'
        }, {
          name: HeaderCountName.Approved,
          count: 0,
          icon: 'fa-solid fa-thumbs-up',
          class: 'bg-success text-white'
        },];
  public empId: string = '';
  timeSheetCount: any;
  public pageSize = 10;
  public totalData = 0;
  public currentPage = 1;
  authUser!: LoginUserData;
  countData!: DataCount;
  public searchDataValue = '';
   private toaster = inject(ToasterService);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = [
    'action',
    'status',
    'employeeName',
    'taskNumber',
    'date',
    'from',
    'to',
    'duration',
    'actionType',
    'remark',
  ];
  timesheets = new MatTableDataSource<any>();
  displayColumns: string[] = ['footer'];

  private attendanceService = inject(AttendanceService);
  public commonService = inject(CommonService);
  readonly dialog = inject(MatDialog);
  constructor() {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.empId = userData?.employeeId;
  }
  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getTimesheetList();
    this.getTimeSheetCount(this.authUser.employeeId);
  }

  ngAfterViewInit() {
    this.timesheets.paginator = this.paginator;
    this.timesheets.sort = this.sort;
  }

  private getTimesheetList(): void {
    const empIds: string[] = [];
    empIds.push(this.authUser.employeeId);
    this.attendanceService
      .getTimesheetByEmpid(empIds)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.timesheets.data = response.data;
            this.totalData = response.data.length;
          }
        }
      });
  }

  public searchData(value: string): void {
    this.timesheets.filter = value.trim().toLowerCase();
  }

  //dialog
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
        this.getTimesheetList();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  editTimesheet(id: string): void {
    const dialogRef = this.dialog.open(AddEditTimesheetModalComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Edit Timesheet',
        submitBtn: 'Update',
        closeBtn: 'Close',
        id: id,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getTimesheetList();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  private getTimeSheetCount(id: string): void {
    this.attendanceService
      .getTimesheetCountByEmployeeId(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.countData = response?.data;
            this.cardData.forEach((e: any) => {
              e.count =
                e.name == 'Total'
                  ? this.countData?.total
                  : e.name == 'Pending'
                  ? this.countData?.pendingCount
                  : e.name == 'Rejected'
                  ? this.countData?.rejectedCount
                  : this.countData?.approvedCount;
            });
          } else {
            this.toaster.typeError(response?.message);
          }
        }
      });
}
}