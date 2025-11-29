import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { catchError, EMPTY, take } from 'rxjs';
import { routes } from 'src/app/core/helpers/routes/routes';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MatPaginator } from '@angular/material/paginator';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { AttendanceService } from '../../attendance/attendance.service';
import { HolidayDialogComponent } from '../holiday-dialog/holiday-dialog.component';
import { CalendarHoliday } from 'src/app/core/helpers/models/employee.modal';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import {
  CountsDetail,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';

@Component({
  selector: 'app-holidays',
  templateUrl: './holidays.component.html',
  styleUrls: ['./holidays.component.scss'],
})
export class HolidaysComponent implements OnInit {
  cardData: CountsDetail[] = [
    {
      name: HeaderCountName.Total,
      count: 0,
      icon: 'fa-solid fa-user-plus',
      class: 'bg-info text-white',
    },
    {
      name: HeaderCountName.Weekend,
      count: 0,
      icon: 'fa-solid fa-umbrella-beach',
      class: 'bg-success text-white',
    },
    {
      name: HeaderCountName.Holiday,
      count: 0,
      icon: 'fa-solid fa-calendar-alt',
      class: 'bg-danger text-white',
    },
    {
      name: HeaderCountName.WorkingDays,
      count: 0,
      icon: 'fa-solid fa-business-time',
      class: 'bg-primary text-white',
    },
  ];
  holidayData!: DataCount;
  public accountId: string = '';
  public locationId: string = '';
  public routes = routes;
  public searchDataValue = '';
  public pageSize = 10;
  public totalData = 0;
  authUser!: LoginUserData;

  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  //** / pagination variables

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = ['action', 'date', 'type', 'remark'];
  displayColumns: string[] = ['footer'];
  holidays = new MatTableDataSource<CalendarHoliday>();
  private attendanceService = inject(AttendanceService);
  private toaster = inject(ToasterService);
  readonly dialog = inject(MatDialog);

  constructor() {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    this.fetchHolidayCount();
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getHolidays(
      this.authUser.accountId,
      this.authUser.employeeLocation[0].locationId
    );
  }

  ngAfterViewInit() {
    this.holidays.paginator = this.paginator;
    this.holidays.sort = this.sort;
  }

  addHoliday(): void {
    const dialogRef = this.dialog.open(HolidayDialogComponent, {
      width: '400px',
      disableClose: true,
      data: {
        title: 'Add Holiday',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getHolidays(
          this.authUser.accountId,
          this.authUser.employeeLocation[0].locationId
        );
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  editHoliday(data: CalendarHoliday): void {
    const dialogRef = this.dialog.open(HolidayDialogComponent, {
      width: '400px',
      data: {
        title: 'Edit Holiday',
        submitBtn: 'Update',
        closeBtn: 'Close',
        holidayData: data,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getHolidays(
          this.authUser.accountId,
          this.authUser.employeeLocation[0].locationId
        );
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  private getHolidays(accountId: string, locationId: string): void {
    this.attendanceService
      .getHolidayCalendar(accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            const data = response.data.filter(
              (x: CalendarHoliday) =>
                x.calendarDateRemarks !== 'Saturday' &&
                x.calendarDateRemarks !== 'Sunday'
            );

            this.holidays.data = data.sort(
              (a: CalendarHoliday, b: CalendarHoliday) =>
                new Date(a.calendarDate).getTime() -
                new Date(b.calendarDate).getTime()
            );

            this.totalData = data.length;
          }
        }
      });
  }
  public searchData(value: string): void {
    this.holidays.filter = value.trim().toLowerCase();
  }

  public fetchHolidayCount() {
    this.attendanceService
      .getHolidayCount(this.accountId, this.locationId)
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.holidayData = response?.data;
            this.cardData.forEach((e: any) => {
              e.count =
                e.name == 'Total'
                  ? this.holidayData?.total
                  : e.name == 'Weekend'
                  ? this.holidayData?.weeknd
                  : e.name == 'Holiday'
                  ? this.holidayData?.holiday
                  : this.holidayData?.workingDays;
            });
          } else {
            this.toaster.typeError(response?.message);
          }
        }
      });
  }
}
