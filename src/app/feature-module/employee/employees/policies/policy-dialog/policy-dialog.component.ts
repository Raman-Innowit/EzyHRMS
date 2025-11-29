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
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { CalendarHoliday } from 'src/app/core/helpers/models/employee.modal';
import { DatePipe } from '@angular/common';
import { CompanyPolicyService } from 'src/app/core/services/company-policy/company-policy.service';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { Department } from 'src/app/core/helpers/models/department.model';

@Component({
  selector: 'app-policy-dialog',
  templateUrl: './policy-dialog.component.html',
  styleUrl: './policy-dialog.component.scss',
})
export class PolicyDialogComponent {
  isSubmitted = false;
  selectedDate!: Date;
  policyForm!: FormGroup;
  authUser!: LoginUserData;
  departmentList: Department[] = [];
  private policyService = inject(CompanyPolicyService);
  private dropdownService = inject(DropdownService);
  private datePipe = inject(DatePipe);
  private toaster = inject(ToasterService);
  isEdit = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<PolicyDialogComponent>
  ) {}

  ngOnInit(): void {
    this.policyFormInit();
    this.getMasterDepartments();
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    if (this.data.policyData) {
      this.patchFormValue(this.data.policyData);
    }
  }

  private patchFormValue(data: CalendarHoliday): void {
    this.policyForm.patchValue({
      policyName: data.calendarDateRemarks,
      appliedDate: new Date(data.calendarDate),
      department: data.calendarDateRemarks,
      uploadDoc: data.calendarDateRemarks,
    });
  }

  private policyFormInit(): void {
    this.policyForm = new FormGroup({
      policyName: new FormControl('', [Validators.required]),
      appliedDate: new FormControl('', [Validators.required]),
      department: new FormControl('', [Validators.required]),
      uploadDoc: new FormControl('', [Validators.required]),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.policyForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  formatTime(date: Date) {
    this.selectedDate = new Date(date);

    return this.datePipe.transform(this.selectedDate, 'yyyy-MM-dd');
  }

  private getMasterDepartments(): void {
    this.dropdownService
      .getMasterDepartmentDropdownList()
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.departmentList = response.data;
          }
        }
      });
  }

  submit(): void {
    this.isSubmitted = true;
    if (this.policyForm.invalid) {
      this.policyForm.markAllAsTouched();
      return;
    }

    const formData = new FormData();
    this.policyService
      .upsertCompanyPolicyDocumentRecord(formData)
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
