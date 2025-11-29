import { Component, inject, Inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { EmployeeService } from '../../../employee.service';
import { EmployeeModal } from 'src/app/core/helpers/models/employee.modal';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { EmployeeConstant } from 'src/app/core/helpers/constants/common.constant';
import { ActivityService } from 'src/app/core/services/activity/activity.service';

@Component({
  selector: 'app-update-bank-detail',
  templateUrl: './update-bank-detail.component.html',
  styleUrl: './update-bank-detail.component.scss',
})
export class UpdateBankDetailComponent implements OnInit {
  bankInfoForm!: FormGroup;
  isSubmitted = false;
  employeeDetails!: EmployeeModal;
  authUser!: LoginUserData;
  private activityService = inject(ActivityService);
  private empService = inject(EmployeeService);
  private toasterService = inject(ToasterService);

  constructor(
    public dialogRef: MatDialogRef<UpdateBankDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}
  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.employeeDetails = this.data.data;
    this.bankFormInit();
    if (this.employeeDetails) {
      this.fetchFormValue(this.employeeDetails);
    }
  }

  fetchFormValue(data: EmployeeModal): void {
    this.bankInfoForm.patchValue({
      bankName: data.bankName,
      bankAccountNumber: data.bankAccountNumber,
      uanNumber: data.uanNumber,
      ifscCode: data.ifscCode,
      panNumber: data.panNumber,
      adharCardNumber: data.adharCardNumber,
    });
  }

  private bankFormInit(): void {
    this.bankInfoForm = new FormGroup({
      bankName: new FormControl('', Validators.required),
      bankAccountNumber: new FormControl('', Validators.required),
      ifscCode: new FormControl('', Validators.required),
      reBankName: new FormControl('',),
      reBankAccountNumber: new FormControl('',),
      reIfscCode: new FormControl('',),
      uanNumber: new FormControl(''),
      panNumber: new FormControl('', Validators.required),
      adharCardNumber: new FormControl('', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.bankInfoForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  submit() {
    if (this.bankInfoForm.invalid) {
      this.bankInfoForm.markAllAsTouched();
      return;
    }
    const empData = this.bankInfoForm.value;
    const payload = {
      bankName: empData.bankName,
      bankAccountNumber: empData.bankAccountNumber,
      ifscCode: empData.ifscCode,
      panNumber: empData.panNumber,
      reBankName:empData?.reBankName||'' ,
      reBankAccountNumber:empData?.reBankAccountNumber||'',
      reIfscCode:empData?.reIfscCode|| '',
      adharCardNumber: empData.adharCardNumber,
      uanNumber: empData.uanNumber,
      userId: this.authUser.employeeId,
      employeeId: this.employeeDetails.employeeId,
    };
    this.empService
      .updateBankInfo(payload)
      .pipe(
        catchError((error: any) => {
          this.toasterService.typeError(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode === 200) {
          this.toasterService.typeSuccess(
            'Employee bank detail updated successfully'
          );
          this.createActivity();
        } else {
          this.toasterService.typeError(res?.message);
        }
      });
  }

  createActivity() {
    let bankData = this.bankInfoForm.value;
    let description = '';
    if (this.data?.data?.bankName != bankData?.bankName)
      description = `Bank Name has been changed from ${this.data?.data?.bankName} to ${bankData?.bankName} |`;
    if (this.data?.data?.bankAccountNumber != bankData?.bankAccountNumber)
      description += `Bank Account Number has been changed from ${this.data?.data?.bankAccountNumber} to ${bankData?.bankAccountNumber} | `;
    if (this.data?.data?.uanNumber != bankData?.uanNumber)
      description += `UAN Number has been changed from ${this.data?.data?.uanNumber} to ${bankData?.uanNumber} | `;
    if (this.data?.data?.ifscCode != bankData?.ifscCode)
      description += `IFSC Code has been changed from ${this.data?.data?.ifscCode} to ${bankData?.ifscCode} | `;
    if (this.data?.data?.panNumber != bankData?.panNumber)
      description += `Pan Number has been changed from ${this.data?.data?.panNumber} to ${bankData?.panNumber} | `;
    if (this.data?.data?.adharCardNumber != bankData?.adharCardNumber)
      description += `Adhar Number has been changed from ${this.data?.data?.adharCardNumber} to ${bankData?.adharCardNumber} | `;

    let data = {
      activityActionName: 'UPDATE',
      activityStatus: 'U',
      activityDescription: description,
      activityRelatedToId: this.data?.data?.employeeId,
      activityRelatedTo: EmployeeConstant.relatedTo,
      activityRelatedToName: this.data?.data?.employeeCode,
      locationId: this.authUser?.employeeLocation[0]?.locationId,
      locationName: this.authUser?.employeeLocation[0]?.locationName,
      accountId: this.authUser?.accountId,
      accountName: this.authUser?.accountName,
      userId: this.authUser?.employeeId,
    };
    this.activityService
      .addActivity(data)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res) => {
        if (res?.statusCode < 399) {
          this.dialogRef.close(true);
        } else {
          this.toasterService.typeError(res?.message);
        }
      });
  }
}
