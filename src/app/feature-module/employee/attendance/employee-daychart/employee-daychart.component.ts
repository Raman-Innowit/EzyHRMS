import { Component, inject, ViewChild } from '@angular/core';
import { catchError, EMPTY, take } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmpChartInsert } from 'src/app/core/core.index';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import {
  ActionTypeRecord,
  employeeListModel,
  pageSelection,
} from 'src/app/core/helpers/models/common.model';
import { MonthlyChartService } from 'src/app/feature-module/monthly-chart/monthly-chart/service/monthly-chart.service';
import { EmployeeService } from '../../employees/employee.service';
import { LeadService } from 'src/app/feature-module/crm/leads/lead.service';
import { MatTableDataSource } from '@angular/material/table';
import { CommonService } from 'src/app/core/services/common/common.service';
import { EditDayChartComponent } from './edit-day-chart/edit-day-chart.component';
import { AttendanceService } from '../attendance.service';
import { ChartDetails } from 'src/app/core/helpers/models/attendance.model';

@Component({
  selector: 'app-employee-daychart',
  templateUrl: './employee-daychart.component.html',
  styleUrl: './employee-daychart.component.scss',
})
export class EmployeeDaychartComponent {
  public employees: employeeListModel[] = [];
  public actionTypeData: ActionTypeRecord[] = [];
  public searchDataValue: string = '';
  public accountId: string = '';
  public locationId: string = '';
  selectedEmployeeID: string = '';
  selectedMonth: string = '';
  EmpChartInsertList!: EmpChartInsert;
  searchForm!: FormGroup;

  data: any;
  chartList = new MatTableDataSource<ChartDetails>();
  public totalData = 0;
  userData: any;
  readonly dialog = inject(MatDialog);
  private attendanceService = inject(AttendanceService);
  private toaster = inject(ToasterService);

  constructor(
    private monthlyChartService: MonthlyChartService,
    public empService: EmployeeService,
    public leadService: LeadService,
    public commonService: CommonService,
    private fb: FormBuilder,
    private toast: ToasterService
  ) {
    this.userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = this.userData?.accountId;
    this.locationId = this.userData?.employeeLocation[0]?.locationId;
  }
  ngOnInit(): void {
    this.createSearchFormGroup();
    this.getEmployeeList(this.accountId, this.locationId);
    this.onSearch();
  }

  public searchData(value: string): void {
    this.chartList.filter = value.trim().toLowerCase();
  }

  selectEmployee(employeeId: string) {
    const selectedEmployee = this.employees.find(
      (e: any) => e.employeeId === employeeId
    );
    this.selectedEmployeeID = employeeId;

    if (selectedEmployee) {
      this.searchForm.patchValue({
        employeeName: selectedEmployee.employeeName,
      });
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

  getEmployeeList(accountId: string, locationId: string): void {
    this.employees = [];
    this.leadService
      .getEmployeeList(accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.employees = response.data;
        }
      });
  }

  createSearchFormGroup() {
    const currentDate = new Date();
    const formattedCurrentDate = currentDate.toISOString().split('T')[0];
    const currentMonth = new Date().toISOString().slice(0, 7);

    this.searchForm = this.fb.group({
      employeeID: [''],
      startDate: [formattedCurrentDate, Validators.required],
      endDate: [''],
      ip: [''],
      userId: [''],
      selectedMonth: [currentMonth],
      employeeName: [''],
    });

    this.searchForm
      .get('selectedMonth')
      ?.valueChanges.subscribe((selectedMonth: string) => {
        this.updateStartDate(selectedMonth);
      });
  }

  onSearch() {
    if (this.searchForm.valid) {
      const { startDate, endDate } = this.searchForm.value;
      this.EmpChartInsertList = {
        accountID: this.searchForm.get('accountID')?.value || '',
        locationID: this.searchForm.get('locationID')?.value || '',
        employeeID: this.searchForm.get('employeeID')?.value || '',
        startDate,
        endDate,
        ip: this.searchForm.get('ip')?.value,
        userId: this.searchForm.get('userId')?.value,
      };
      this.getEmployeeDetails();
    } else {
      this.toast.typeError('Please fill all required fields.');
    }
  }

  updateStartDate(selectedMonth: string): void {
    const [year, month] = selectedMonth.split('-').map(Number);
    const firstDayOfSelectedMonth = new Date(year, month - 1, 1);
    const formattedStartDate = firstDayOfSelectedMonth
      .toISOString()
      .split('T')[0];
    this.searchForm.patchValue({
      startDate: formattedStartDate,
    });
  }

  getEmployeeDetails(): void {
    const { startDate, endDate } = this.calculateStartAndEndDates(
      this.searchForm.value.selectedMonth
    );

    const payload = {
      employeeID: this.selectedEmployeeID
        ? this.selectedEmployeeID
        : this.userData.employeeId,
      startDate: startDate,
      endDate,
    };

    this.monthlyChartService
      .getEmployeeChartDetails(payload)
      .subscribe((res: any) => {
        if (res?.data) {
          this.toaster.typeSuccess(res.message, 'Error');
          this.chartList.data = res.data;
          this.totalData = res.data.length;
          this.getEmpParameterDay();
        } else {
          this.toaster.typeError(res.message, 'Error');
          this.chartList.data = [];
        }
      });
  }

  calculateStartAndEndDates(inputDate: string): {
    startDate: string;
    endDate: string;
  } {
    if (!inputDate || !/^\d{4}-\d{2}$/.test(inputDate)) {
      throw new Error('Invalid input date format. Expected YYYY-MM.');
    }

    const [year, month] = inputDate.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    const startDate = this.formatDate(firstDay);
    const endDate = this.formatDate(lastDay);

    return { startDate, endDate };
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  editDayChart(data: ChartDetails): void {
    const dialogRef = this.dialog.open(EditDayChartComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: 'Edit Day Chart',
        submitBtn: 'Update',
        closeBtn: 'Close',
        chartData: data,
        employeeId: this.selectedEmployeeID
          ? this.selectedEmployeeID
          : this.userData.employeeId,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getEmployeeDetails();
      } else {
        console.log('Dialog was closed without adding a department.');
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
}
