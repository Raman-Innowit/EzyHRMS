import { Component, inject, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { BreakOptions } from 'src/app/core/helpers/constants/modals.constants';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { EmployeeService } from 'src/app/feature-module/employee/employees/employee.service';

@Component({
  selector: 'app-break-dialog',
  templateUrl: './break-dialog.component.html',
  styleUrl: './break-dialog.component.scss',
})
export class BreakDialogComponent {
  reason!: string;
  authUser!: LoginUserData;
  otherReason: boolean = false;
  radioValue!: string;
  breakOptions = BreakOptions.data;
  readonly employeeService = inject(EmployeeService);
  readonly toaster = inject(ToasterService);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<BreakDialogComponent>
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
  }

  close(): void {
    this.dialogRef.close();
  }

  otherFiled(event: string): void {
    this.radioValue = event;

    this.otherReason = this.radioValue === 'otherBreak' ? true : false;
  }

  onSubmit(): void {
    if (!this.radioValue && this.data.isBreakStart) {
      this.toaster.typeError('Please select break reason', 'Error');
      return;
    }
    const currentTime = new Date();
    localStorage.setItem(
      'employeeBreak',
      this.otherReason ? this.reason : this.radioValue
    );
    const payload = {
      startTime: currentTime.toISOString(),
      endTime: '',
      relatedTo: this.data.relatedTo,
      relatedToId: this.data.relatedToId,
      relatedToName: this.data.relatedToName,
      employeeId: this.authUser.employeeId,
      locationId: this.authUser.employeeLocation[0].locationId,
      locationName: this.authUser.employeeLocation[0].locationName,
      accountId: this.authUser.accountId,
      accountName: this.authUser.accountName,
      breakType: this.otherReason ? this.reason : this.radioValue,
      isBreakEnd: this.data.isBreakEnd,
      isBreakStart: this.data.isBreakStart,
      userId: this.authUser.employeeId,
    };

    this.employeeService
      .addEmployeeBreak(payload)
      .pipe(
        catchError(() => EMPTY),
        take(1)
      )
      .subscribe((response: any) => {
        if (response.statusCode === 200 || response.statusCode === 201) {
          this.toaster.typeSuccess(
            response.data ? response.data.message : response.message,
            'Success'
          );
          this.dialogRef.close(true);
        } else {
          this.toaster.typeError(
            response.data ? response.data.message : response.message,
            'Error'
          );
        }
      });
  }
}
