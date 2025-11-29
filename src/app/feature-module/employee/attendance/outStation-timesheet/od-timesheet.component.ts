import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { catchError, EMPTY, take } from 'rxjs';
import { MatPaginator } from '@angular/material/paginator';
import { AttendanceService } from '../../attendance/attendance.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { AddEditOdTimesheetComponent } from './add-edit-od-timesheet/add-edit-od-timesheet.component';
import { Count, CountsDetail, DataCount } from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';

@Component({
  selector: 'app-od-timesheet',
  templateUrl: './od-timesheet.component.html',
  styleUrl: './od-timesheet.component.scss',
})
export class OdTimesheetComponent implements OnInit {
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
  OutStationCount: any;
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
    'fromDate',
    'toDate',
    'fromLocation',
    'toLocation',
    'advance',
    'remark',
  ];
  outStations = new MatTableDataSource<any>();
  displayColumns: string[] = ['footer'];

  private attendanceService = inject(AttendanceService);
  readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getOutStationList();
    this.getOutStationCount(this.authUser.employeeId);
  }

  ngAfterViewInit() {
    this.outStations.paginator = this.paginator;
    this.outStations.sort = this.sort;
  }

  private getOutStationCount(id: string): void {
    this.attendanceService
      .getOutStationCountByEmployeeId(id)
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

  private getOutStationList(): void {
    this.attendanceService
      .getOutstationByEmpId(this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.outStations.data = response.data;
            this.totalData = response.data.length;
          }
        }
      });
  }

  public searchData(value: string): void {
    this.outStations.filter = value.trim().toLowerCase();
  }

  //dialog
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
        this.getOutStationList();
      } else {
        console.log('Dialog was closed without adding a department.');
      }
    });
  }

  editOutstation(data: any): void {
    const dialogRef = this.dialog.open(AddEditOdTimesheetComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Edit Outstation',
        submitBtn: 'Update',
        closeBtn: 'Close',
        outStationData: data,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getOutStationList();
      } else {
        console.log('Dialog was closed without adding a department.');
      }
    });
  }
}
