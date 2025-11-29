import { Component, inject, Inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialog,
} from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { EmployeeService } from '../../../employee.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import {
  EducationDetails,
  EmployeeModal,
} from 'src/app/core/helpers/models/employee.modal';
import { stream } from 'xlsx';
@Component({
  selector: 'app-update-education-info',
  templateUrl: './update-education-info.component.html',
  styleUrl: './update-education-info.component.scss',
})
export class UpdateEducationInfoComponent implements OnInit {
  educationInfoForm!: FormGroup;
  infoForm!: FormGroup;
  todayDate = new Date();
  isSubmitted = false;
  isEdit = false;
  authUser!: LoginUserData;
  employeeDetails!: EducationDetails;

  private empService = inject(EmployeeService);
  private toasterService = inject(ToasterService);
  readonly dialog = inject(MatDialog);

  constructor(
    public dialogRef: MatDialogRef<UpdateEducationInfoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.employeeDetails = this.data.data;
    this.isEdit = this.data.isEdit;
    if (this.isEdit) {
      this.editEducationInfoInit(this.employeeDetails);
    } else {
      this.educationFormInit();
    }
  }

  private educationFormInit(): void {
    this.educationInfoForm = new FormGroup({
      educationalInformation: new FormArray([this.addEducationInfo()]),
    });
  }

  private editEducationInfoInit(data: EducationDetails): void {
    this.infoForm = new FormGroup({
      collageName: new FormControl(data.collageName, [Validators.required]),
      courseName: new FormControl(data.courseName, [Validators.required]),
      stream: new FormControl('', []),
      startYear: new FormControl(data.startYear, [Validators.required]),
      passingYear: new FormControl(data.passingYear, [Validators.required]),
      marksPercentage: new FormControl(data.marksPercentage, [
        Validators.required,
      ]),
      userId: new FormControl(this.authUser.employeeId, [Validators.required]),
      employeeId: new FormControl(this.employeeDetails.employeeId, [
        Validators.required,
      ]),
      educationId: new FormControl(this.employeeDetails.educationId, [
        Validators.required,
      ]),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.infoForm.controls;
  }

  addEducationInfo(): FormGroup {
    return new FormGroup({
      collageName: new FormControl('', [Validators.required]),
      courseName: new FormControl('', [Validators.required]),
      stream: new FormControl('', []),
      startYear: new FormControl('', [Validators.required]),
      passingYear: new FormControl('', [Validators.required]),
      marksPercentage: new FormControl('', [Validators.required]),
      userId: new FormControl(this.authUser.employeeId, [Validators.required]),
      employeeId: new FormControl(this.employeeDetails.employeeId, [
        Validators.required,
      ]),
    });
  }

  get educationArray(): FormArray {
    return this.educationInfoForm.get('educationalInformation') as FormArray;
  }

  getEducationControl(index: number): { [key: string]: AbstractControl } {
    const educationInfoGroup = this.educationArray.at(index) as FormGroup;
    return educationInfoGroup.controls;
  }

  addEducationArray(): void {
    this.educationArray.push(this.addEducationInfo());
  }

  removeEducation(index: number): void {
    if (index !== -1) {
      this.educationArray.removeAt(index);
    }
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(flag: number) {
    this.isSubmitted = true;
    switch (flag) {
      case 0:
        if (this.educationInfoForm.invalid) {
          this.educationInfoForm.markAllAsTouched();
          return;
        }
        let empData = this.educationInfoForm.value;

        this.empService
          .addEducationInfo(empData)
          .pipe(
            catchError((error: any) => {
              this.toasterService.typeError(error);
              return EMPTY;
            }),
            take(1)
          )
          .subscribe((res: any) => {
            if (
              res?.successMessage[0].statusCode === 200 ||
              res?.successMessage[0].statusCode === 201
            ) {
              this.toasterService.typeSuccess(res?.successMessage[0].message);
              this.dialogRef.close(true);
            } else {
              this.toasterService.typeError(res?.errorMessage[0].message);
            }
          });
        break;
      case 1:
        if (this.infoForm.invalid) {
          this.infoForm.markAllAsTouched();
          return;
        }
        const payload = this.infoForm.value;

        this.empService
          .updateEducationInfo(payload)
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
                'Employee education detail updated successfully'
              );
              this.dialogRef.close(true);
            } else {
              this.toasterService.typeError(res?.message);
            }
          });
        break;
    }
  }
}
