import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MatPaginator } from '@angular/material/paginator';
import { AttendanceService } from '../../attendance/attendance.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexLegend,
  ApexPlotOptions,
  ApexResponsive,
  ApexStroke,
  ApexTitleSubtitle,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
} from 'ng-apexcharts';
import { LeaveDialogComponent } from 'src/app/shared/dialogs/leave-dialog/leave-dialog.component';
import { routes } from 'src/app/core/core.index';
import {
  Count,
  CountsDetail,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { Leave } from 'src/app/core/helpers/models/leave.module';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';

export type ChartOptions = {
  series: ApexAxisChartSeries | any;
  chart: ApexChart | any;
  xaxis: ApexXAxis | any;
  dataLabels: ApexDataLabels | any;
  grid: ApexGrid | any;
  stroke: ApexStroke | any;
  title: ApexTitleSubtitle | any;
  plotOptions: ApexPlotOptions | any;
  yaxis: ApexYAxis | any;
  legend: ApexLegend | any;
  tooltip: ApexTooltip | any;
  responsive: ApexResponsive[] | any;
  fill: ApexFill | any;
  labels: string[] | any;
};

@Component({
  selector: 'app-leave-dashboard',
  templateUrl: './leave-dashboard.component.html',
  styleUrl: './leave-dashboard.component.scss',
})
export class LeaveDashboardComponent {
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
      icon: 'fa-solid fa-hourglass-half',
      class: 'bg-warning text-white',
    },
    {
      name: HeaderCountName.Reject,
      count: 0,
      icon: 'fa-solid fa-thumbs-down',
      class: 'bg-danger text-white',
    },
    {
      name: HeaderCountName.Approved,
      count: 0,
      icon: 'fa-solid fa-thumbs-up',
      class: 'bg-success text-white',
    },
  ];
  public searchDataValue = '';
  public routes = routes;
  public pageSize = 10;
  public totalData = 0;
  public currentPage = 1;
  searchValue = '';
  authUser!: LoginUserData;
  countData!: DataCount;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = [
    'action',
    'leaveType',
    'FromDate',
    'toDate',
    'noOfLeaves',
    'remark',
    'status',
  ];
  leaves = new MatTableDataSource<Leave>();
  displayColumns: string[] = ['footer'];

  private attendanceService = inject(AttendanceService);
  readonly dialog = inject(MatDialog);
  private toaster = inject(ToasterService);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getEmpLeaveList();

    this.getLeaveCount(this.authUser.employeeId);
  }

  ngAfterViewInit() {
    this.leaves.paginator = this.paginator;
    this.leaves.sort = this.sort;
  }

  private getLeaveCount(id: string): void {
    this.attendanceService
      .getLeaveCountByEmployeeId(id)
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
                  ? this.countData?.employeeLeaveCount.totalCount
                  : e.name == 'Pending'
                  ? this.countData?.employeeLeaveCount.pendingCount
                  : e.name == 'Rejected'
                  ? this.countData?.employeeLeaveCount.rejectedCount
                  : this.countData?.employeeLeaveCount.approvedCount;
            });
          } else {
            this.toaster.typeError(response?.message);
          }
        }
      });
  }

  dateDiff(date1: string, date2: string): number {
    const diffInMilliseconds =
      new Date(date2).getTime() - new Date(date1).getTime();
    const dateDifferenceInDays = diffInMilliseconds / (1000 * 3600 * 24);
    return dateDifferenceInDays;
  }

  private getEmpLeaveList(): void {
    this.attendanceService
      .getEmployeeLeaveList(
        this.searchValue,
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
            this.leaves.data = response.data.employeeLeaveList;
            this.totalData = response.data.totalRecords;
          }
        }
      });
  }

  public searchData(value: string): void {
    this.leaves.filter = value.trim().toLowerCase();
  }

  //dialog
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
        this.getEmpLeaveList();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  editLeave(data: any): void {
    const dialogRef = this.dialog.open(LeaveDialogComponent, {
      width: '800px',
      data: {
        title: 'Edit Leave',
        submitBtn: 'Update',
        closeBtn: 'Close',
        leaveData: data,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getEmpLeaveList();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  openDeleteDialog(id: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      data: {
        title: 'Delete Leave',
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.deleteClient(id);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  deleteClient(id: string): void {
    this.attendanceService
      .deleteEmpLeaveByEmpId(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.getEmpLeaveList();
            this.toaster.typeSuccess(
              response.data ? response.data.message : response.message,
              'Success'
            );
          } else {
            this.toaster.typeError(
              response.data ? response.data.message : response.message,
              'Error'
            );
            return;
          }
        }
      });
  }
}
