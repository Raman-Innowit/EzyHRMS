import { Component, inject, Inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AttendanceService } from '../../attendance.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ChartDetails } from 'src/app/core/helpers/models/attendance.model';
import { CommonService } from 'src/app/core/services/common/common.service';
import { EmployeeService } from '../../../employees/employee.service';
import { catchError, EMPTY, take } from 'rxjs';
import { EmployeeModal } from 'src/app/core/helpers/models/employee.modal';

@Component({
  selector: 'app-edit-day-chart',
  templateUrl: './edit-day-chart.component.html',
  styleUrl: './edit-day-chart.component.scss',
})
export class EditDayChartComponent implements OnInit {
  isSubmitted = false;
  dailyChartForm!: FormGroup;
  chartData!: ChartDetails;
  employeeDetails!: EmployeeModal;

  private attendanceService = inject(AttendanceService);
  private toaster = inject(ToasterService);
  private commonService = inject(CommonService);
  private employeeService = inject(EmployeeService);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<EditDayChartComponent>
  ) {}

  ngOnInit(): void {
    console.log(this.data);

    this.chartData = this.data.chartData;
    this.infoFormInit();

    if (this.chartData) {
      this.patchFormValue(this.chartData);
      this.getEmployeeDetails(this.data.employeeId);
    }
  }

  private patchFormValue(data: ChartDetails): void {
    this.dailyChartForm.patchValue({
      date: new Date(data.workingDate),
      checkIn:
        this.commonService.formatTime(data.inTime) === '-'
          ? '00:00'
          : this.commonService.formatTime(data.inTime),
      checkOut:
        this.commonService.formatTime(data.outTime) === '-'
          ? '00:00'
          : this.commonService.formatTime(data.outTime),
    });
  }

  private infoFormInit(): void {
    this.dailyChartForm = new FormGroup({
      date: new FormControl({ value: '', disabled: true }, Validators.required),
      checkIn: new FormControl('', Validators.required),
      checkOut: new FormControl('', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.dailyChartForm.controls;
  }

  getEmployeeDetails(id: string): void {
    this.employeeService
      .getEmployeeById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.employeeDetails = response.data;
          }
        }
      });
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    this.isSubmitted = true;
    if (this.dailyChartForm.invalid) {
      return;
    }
    this.dailyChartForm.get('date')?.enable();
    const localDate = this.dailyChartForm.value.date;

    const localDateISOString = new Date(
      localDate.getTime() - localDate.getTimezoneOffset() * 60000
    ).toISOString();

    const payload = {
      accountId: this.employeeDetails.accountId,
      locationId: this.employeeDetails.locationId,
      inTime: this.convertTimeToNumber(this.dailyChartForm.value.checkIn),
      outTime: this.convertTimeToNumber(this.dailyChartForm.value.checkOut),
      currentDate: localDateISOString,
      empId: this.employeeDetails.employeeId,
    };

    this.attendanceService
      .empInoutTimeUpdate(payload)
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.dialogRef.close(response);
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

  convertTimeToNumber(time: string): number {
    // Split the time into time part and period (AM/PM)
    const [timePart, period] = time.split(' ');

    // Split the time part into hours and minutes
    const [hours, minutes] = timePart.split(':').map(Number);

    // Convert to 24-hour format
    let hourIn24 = hours;
    if (period.toUpperCase() === 'PM' && hours !== 12) {
      hourIn24 += 12;
    } else if (period.toUpperCase() === 'AM' && hours === 12) {
      hourIn24 = 0;
    }

    // Return the time in HHmm format (e.g., 930)
    return hourIn24 * 100 + minutes;
  }
}
