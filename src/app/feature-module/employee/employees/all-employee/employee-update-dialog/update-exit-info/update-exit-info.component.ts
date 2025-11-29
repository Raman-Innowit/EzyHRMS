import { Component, Inject, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { EmployeeService } from '../../../employee.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { EmployeeModal } from 'src/app/core/helpers/models/employee.modal';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-update-exit-info',
  templateUrl: './update-exit-info.component.html',
  styleUrl: './update-exit-info.component.scss',
})
export class UpdateExitInfoComponent {
  exitInfoForm!: FormGroup;
  isSubmitted = false;
  todayDate = new Date();
  employeeDetails!: EmployeeModal;
  authUser!: LoginUserData;

  private empService = inject(EmployeeService);
  private toasterService = inject(ToasterService);

  constructor(
    public dialogRef: MatDialogRef<UpdateExitInfoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.employeeDetails = this.data.data;
    this.exitFormInit();
    if (this.employeeDetails) {
      this.fetchFormValue(this.employeeDetails);
    }
  }

  fetchFormValue(data: EmployeeModal): void {
    this.exitInfoForm.patchValue({
      resignationDate: data.resignationDate,
      exitDate: data.exitDate,
      remarks: data.remarks,
    });
  }

  private exitFormInit(): void {
    this.exitInfoForm = new FormGroup({
      resignationDate: new FormControl('', Validators.required),
      exitDate: new FormControl('', Validators.required),
      remarks: new FormControl('', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.exitInfoForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    if (this.exitInfoForm.invalid) {
      this.exitInfoForm.markAllAsTouched();
      return;
    }
    const empData = this.exitInfoForm.value;
    const payload = {
      resignationDate: empData.resignationDate,
      exitDate: empData.exitDate,
      remarks: empData.remarks,
      employeeId: this.employeeDetails.employeeId,
      userId: this.authUser.employeeId,
    };

    this.empService
      .updateEmployeeResignationRecord(payload)
      .pipe(
        catchError((error: any) => {
          this.toasterService.typeError(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode == 200) {
          this.toasterService.typeSuccess(
            'Employee Exit detail updated successfully'
          );
          this.dialogRef.close(true);
        } else {
          this.toasterService.typeError(res?.message);
        }
      });
  }
}
