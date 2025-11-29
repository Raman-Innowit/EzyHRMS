import { Component, inject, Inject } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { AttendanceService } from '../../attendance/attendance.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { CalendarHoliday } from 'src/app/core/helpers/models/employee.modal';
import { DatePipe } from '@angular/common';
@Component({
  selector: 'app-holiday-dialog',
  templateUrl: './holiday-dialog.component.html',
  styleUrl: './holiday-dialog.component.scss',
})
export class HolidayDialogComponent {
  isSubmitted = false;
  selectedDate!: Date;
  holidayForm!: FormGroup;
  authUser!: LoginUserData;
  private attendanceService = inject(AttendanceService);
  private datePipe = inject(DatePipe);
  private toaster = inject(ToasterService);
  isEdit = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<HolidayDialogComponent>
  ) {}

  ngOnInit(): void {
    this.holidayFormInit();
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    if (this.data.holidayData) {
      this.patchFormValue(this.data.holidayData);
    }
  }

  private patchFormValue(data: CalendarHoliday): void {
    this.holidayForm.patchValue({
      date: new Date(data.calendarDate),
      remark: data.calendarDateRemarks,
    });
  }

  private holidayFormInit(): void {
    this.holidayForm = new FormGroup({
      date: new FormControl('', [Validators.required]),
      remark: new FormControl('', [Validators.required]),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.holidayForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  formatTime(date: Date) {
    this.selectedDate = new Date(date);

    return this.datePipe.transform(this.selectedDate, 'yyyy-MM-dd');
  }

  submit(): void {
    this.isSubmitted = true;
    if (this.holidayForm.invalid) {
      this.holidayForm.markAllAsTouched();
      return;
    }

    const payload = {
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
      calenderDate: this.formatTime(this.holidayForm.value.date),
      remark: this.holidayForm.value.remark,
      userId: this.authUser.employeeId,
    };
    this.attendanceService
      .calenderHolidayUpdate(payload)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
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
}
