import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { routes } from 'src/app/core/core.index';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  Subject,
  take,
} from 'rxjs';
import { ProjectData } from 'src/app/core/helpers/models/project.model';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { MatPaginator } from '@angular/material/paginator';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { CountsDetail } from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ProjectService } from 'src/app/feature-module/employee/projects/project.service';
import { ProjectDialogComponent } from 'src/app/feature-module/employee/projects/project-dialog/project-dialog.component';
import { AttendanceService } from '../attendance.service';

@Component({
  selector: 'app-leave-approval',
  templateUrl: './leave-approval.component.html',
  styleUrl: './leave-approval.component.scss',
})
export class LeaveApprovalComponent implements OnInit {
  cardData: CountsDetail[] = [
    {
      name: HeaderCountName.Total,
      count: 0,
      icon: 'fa-solid fa-user-plus',
      class: 'bg-info text-white',
    },
    {
      name: HeaderCountName.Pending,
      count: 0,
      icon: 'fa-solid fa-door-open',
      class: 'bg-primary text-white',
    },
    {
      name: HeaderCountName.Reject,
      count: 0,
      icon: 'fa-solid fa fa-times',
      class: 'bg-danger text-white',
    },
    {
      name: HeaderCountName.Approved,
      count: 0,
      icon: 'fa-solid fa-user-clock',
      class: 'bg-warning text-white',
    },
  ];
  public accountId: string = '';
  public locationId: string = '';
  public searchDataValue = '';
  public routes = routes;
  // pagination variables
  public lastIndex = 0;
  public pageSize = 10;
  public totalData = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;
  authUser!: LoginUserData;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = [
    'action',
    'employee',
    'department',
    'leaveType',
    'noOfDays',
    'mgrStatus',
    'hrStatus',
    'status',
    'description',
    'approver',
    // 'mgrRemark',
    // 'hrRemark',
    // 'mgrDate',
    // 'hrDate',
  ];
  projects = new MatTableDataSource<ProjectData>();
  displayColumns: string[] = ['footer'];
  //** / pagination variables
  public searchFilter$: Subject<string> = new Subject<string>();
  private projectService = inject(ProjectService);
  private attendanceService = inject(AttendanceService);
  readonly dialog = inject(MatDialog);
  private toaster = inject(ToasterService);

  constructor() {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.accountId = this.authUser.accountId;
    this.locationId = this.authUser.employeeLocation[0]?.locationId;
    this.getLeaveList();
    this.searchFilter$
      .pipe(debounceTime(1000), distinctUntilChanged())
      .subscribe((c) => {
        this.searchDataValue = c;
        this.getLeaveList();
      });
  }

  loadMore(event: any) {
    this.currentPage = event?.pageIndex + 1;
    this.pageSize = event?.pageSize;
    this.getLeaveList();
  }

  getLeaveList(): void {
    if (
      this.authUser.designationName === 'Manager' ||
      this.authUser.roleName === 'Admin' ||
      this.authUser.roleName === 'Super Admin'
    ) {
      this.attendanceService
        .getEmployeeLeaveListByAdmin(
          this.searchDataValue,
          this.authUser.employeeId,
          this.currentPage,
          this.pageSize
        )
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((response: any) => {
          if (response && response.message) {
            if (response.statusCode === 200) {
              this.projects.data = response?.data?.employeeLeaveList;
              this.totalData = response?.data?.totalRecords;
            }
          }
        });
    } else if (
      this.authUser.employeeRoles.find((e) => e.roleName === 'Hr')?.roleName
    ) {
      this.attendanceService
        .getEmployeeLeaveListByHR(
          this.searchDataValue,
          'approved',
          this.authUser.employeeId,
          this.currentPage,
          this.pageSize
        )
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((response: any) => {
          if (response && response.message) {
            if (response.statusCode === 200) {
              this.projects.data = response?.data?.employeeLeaveList;
              this.totalData = response?.data?.totalRecords;
            }
          }
        });
    }
  }

  public searchData(value: string): void {
    this.searchFilter$.next(value);
  }

  dateDiff(date1: string, date2: string): number {
    const diffInMilliseconds =
      new Date(date2).getTime() - new Date(date1).getTime();
    let dateDifferenceInDays = diffInMilliseconds / (1000 * 3600 * 24);
    return Math.ceil(dateDifferenceInDays);
  }

  openDialog(flag: string, leaveData: any): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: `${flag} Leave`,
        submitBtn: flag,
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.updateLeaveStatusRecord(leaveData, flag);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  updateLeaveStatusRecord(leaveData: any, flag: string): void {
    const payload = {
      id: leaveData.leavE_ID,
      userId: this.authUser.employeeId,
      leaveStatus: flag === 'Approve' ? 'Approved' : 'Rejected',
      remarks: leaveData.leavE_REMARK,
      actionType: 'EmpLeave',
    };
    console.log(payload);

    if (
      this.authUser.designationName === 'Manager' ||
      this.authUser.roleName === 'Admin' ||
      this.authUser.roleName === 'Super Admin'
    ) {
      this.attendanceService
        .updateEmpApprovalByManager(payload)
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((response: any) => {
          if (response && response.message) {
            if (response.statusCode === 200) {
              this.toaster.typeSuccess(
                response.data ? response.data.message : response.message,
                'Success'
              );
              this.getLeaveList();
            } else {
              this.toaster.typeError(
                response.data ? response.data.message : response.message,
                'Error'
              );
            }
          }
        });
    } else if (
      this.authUser.employeeRoles.find((e) => e.roleName === 'Hr')?.roleName
    ) {
      this.attendanceService
        .updateEmpApprovalByHR(payload)
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((response: any) => {
          if (response && response.message) {
            if (response.statusCode === 200) {
              this.toaster.typeSuccess(
                response.data ? response.data.message : response.message,
                'Success'
              );
              this.getLeaveList();
            } else {
              this.toaster.typeError(
                response.data ? response.data.message : response.message,
                'Error'
              );
            }
          }
        });
    }
  }
}
