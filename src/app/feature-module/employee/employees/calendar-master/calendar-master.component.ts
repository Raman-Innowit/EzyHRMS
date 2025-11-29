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
import { DataCount } from 'src/app/core/helpers/models/attendance.model';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { LocationModel } from 'src/app/core/helpers/models/account.model';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';

@Component({
  selector: 'app-calendar-master',
  templateUrl: './calendar-master.component.html',
  styleUrl: './calendar-master.component.scss',
})
export class CalendarMasterComponent {
  holidayData!: DataCount;
  searchForm!: FormGroup;
  isSubmitted = false;
  public accountId: string = '';
  public locationId: string = '';
  public routes = routes;
  public searchDataValue = '';
  public pageSize = 10;
  public totalData = 0;
  initialYear!: number;
  authUser!: LoginUserData;
  years: { year: number; value: number }[] = [];

  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  accountLocations: LocationModel[] = [];
  //** / pagination variables

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = ['date', 'type', 'remark'];
  displayColumns: string[] = ['footer'];
  holidays = new MatTableDataSource<CalendarHoliday>();

  private attendanceService = inject(AttendanceService);
  private dropdownService = inject(DropdownService);
  private toaster = inject(ToasterService);
  readonly dialog = inject(MatDialog);

  constructor() {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.generateYears();
    this.searchFormInit();
    this.getLocationList(this.authUser.accountId);
    this.getMasterCalendar(new Date().getFullYear());
  }

  private searchFormInit(): void {
    this.searchForm = new FormGroup({
      location: new FormControl(
        this.authUser.employeeLocation[0].locationId || '',
        Validators.required
      ),
      year: new FormControl(this.initialYear || '', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.searchForm.controls;
  }

  ngAfterViewInit() {
    this.holidays.paginator = this.paginator;
    this.holidays.sort = this.sort;
  }

  insertMasterCalendar(): void {
    this.isSubmitted = true;
    if (this.searchForm.invalid) {
      return;
    }
    const payload = {
      year: this.searchForm.value.year,
      locationId: this.searchForm.value.location,
      accountId: this.authUser.accountId,
    };
    if (payload) {
      this.attendanceService
        .calenderInsert(payload)
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((response: any) => {
          if (response && response.message) {
            if (response.statusCode === 200) {
              this.toaster.typeSuccess(response.message);
              this.getMasterCalendar(this.searchForm.value.year);
            } else {
              this.toaster.typeError(response.message);
            }
          }
        });
    }
  }

  getMasterCalendar(year: number): void {
    this.holidays.data = [];
    this.attendanceService
      .getMasterCalendar(year)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.holidays.data = response.data;
          }
        }
      });
  }

  getLocationList(accountId: string): void {
    this.dropdownService
      .getLocationList(accountId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.accountLocations = response.data;
          }
        }
      });
  }

  generateYears(): void {
    const currentYear = new Date().getFullYear();
    this.initialYear = currentYear;
    const years = [];

    for (let i = 0; i <= 5; i++) {
      years.push({ year: this.initialYear + i, value: this.initialYear + i });
    }

    this.years = years;
  }

  public searchData(value: string): void {
    this.holidays.filter = value.trim().toLowerCase();
  }
}
