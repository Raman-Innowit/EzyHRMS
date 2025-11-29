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
  selector: 'app-update-emergency-info',
  templateUrl: './update-emergency-info.component.html',
  styleUrl: './update-emergency-info.component.scss',
})
export class UpdateEmergencyInfoComponent implements OnInit {
  emergencyInfoForm!: FormGroup;
  isSubmitted = false;
  employeeDetails!: EmployeeModal;
  authUser!: LoginUserData;

  private empService = inject(EmployeeService);
  private toasterService = inject(ToasterService);

  constructor(
    public dialogRef: MatDialogRef<UpdateEmergencyInfoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.employeeDetails = this.data.data;
    this.emergencyFormInit();
    if (this.employeeDetails) {
      this.fetchFormValue(this.employeeDetails);
    }
  }

  fetchFormValue(data: EmployeeModal): void {
    this.emergencyInfoForm.patchValue({
      contactName: data.contactName,
      emergencyContactNo: data.emergencyContactNo,
      relationshipName: data.relationshipName,
    });
  }

  private emergencyFormInit(): void {
    this.emergencyInfoForm = new FormGroup({
      contactName: new FormControl('', Validators.required),
      emergencyContactNo: new FormControl('', Validators.required),
      relationshipName: new FormControl('', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.emergencyInfoForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    if (this.emergencyInfoForm.invalid) {
      this.emergencyInfoForm.markAllAsTouched();
      return;
    }
    const empData = this.emergencyInfoForm.value;
    const payload = {
      contactName: empData.contactName,
      relationshipName: empData.relationshipName,
      emergencyContactNo: empData.emergencyContactNo,
      userId: this.authUser.employeeId,
      employeeId: this.employeeDetails.employeeId,
    };

    this.empService
      .updateEmergencyInfo(payload)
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
            'Employee emergency detail updated successfully'
          );
          this.dialogRef.close(true);
        } else {
          this.toasterService.typeError(res?.message);
        }
      });
  }
}
