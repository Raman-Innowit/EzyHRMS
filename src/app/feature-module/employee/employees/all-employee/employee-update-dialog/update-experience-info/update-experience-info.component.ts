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
  EmployeeModal,
  ExperienceDetails,
} from 'src/app/core/helpers/models/employee.modal';
@Component({
  selector: 'app-update-experience-info',
  templateUrl: './update-experience-info.component.html',
  styleUrl: './update-experience-info.component.scss',
})
export class UpdateExperienceInfoComponent implements OnInit {
  experienceInfoForm!: FormGroup;
  infoForm!: FormGroup;
  todayDate = new Date();
  isSubmitted = false;
  isEdit = false;
  authUser!: LoginUserData;
  employeeDetails!: ExperienceDetails;

  private empService = inject(EmployeeService);
  private toasterService = inject(ToasterService);
  readonly dialog = inject(MatDialog);

  constructor(
    public dialogRef: MatDialogRef<UpdateExperienceInfoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.employeeDetails = this.data.data;
    console.log(this.employeeDetails);

    this.isEdit = this.data.isEdit;
    if (this.isEdit) {
      this.editExperienceInfoInit(this.employeeDetails);
    } else {
      this.experienceFormInit();
    }
  }

  private experienceFormInit(): void {
    this.experienceInfoForm = new FormGroup({
      experiences: new FormArray([this.addExperienceInfo()]),
    });
  }

  private editExperienceInfoInit(data: ExperienceDetails): void {
    this.infoForm = new FormGroup({
      companyName: new FormControl(data.companyName, [Validators.required]),
      designationName: new FormControl(data.designationName, [Validators.required]),
      skills: new FormControl(data.skills, [Validators.required]),
      startDate: new FormControl(data.startDate, [Validators.required]),
      endDate: new FormControl(data.endDate, [Validators.required]),
      userId: new FormControl(this.authUser.employeeId, [Validators.required]),
      employeeId: new FormControl(data.employeeId, [Validators.required]),
      experienceId: new FormControl(data.experiancesId, [Validators.required]),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.infoForm.controls;
  }

  addExperienceInfo(): FormGroup {
    return new FormGroup({
      companyName: new FormControl('', [Validators.required]),
      designationName: new FormControl('', [Validators.required]),
      skills: new FormControl('', [Validators.required]),
      startDate: new FormControl('', [Validators.required]),
      endDate: new FormControl('', [Validators.required]),
      userId: new FormControl(this.authUser.employeeId, [Validators.required]),
      employeeId: new FormControl(this.employeeDetails.employeeId, [
        Validators.required,
      ]),
    });
  }

  get experienceArray(): FormArray {
    return this.experienceInfoForm.get('experiences') as FormArray;
  }

  getExperienceControl(index: number): { [key: string]: AbstractControl } {
    const experienceInfoGroup = this.experienceArray.at(index) as FormGroup;
    return experienceInfoGroup.controls;
  }

  addExperienceArray(): void {
    this.experienceArray.push(this.addExperienceInfo());
  }

  removeExperience(index: number): void {
    if (index !== -1) {
      this.experienceArray.removeAt(index);
    }
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(flag: number) {
    this.isSubmitted = true;
    switch (flag) {
      case 0:
        if (this.experienceInfoForm.invalid) {
          this.experienceInfoForm.markAllAsTouched();
          return;
        }
        let empData = this.experienceInfoForm.value;

        this.empService
          .addExperienceInfo(empData)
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
          .updateExperienceInfo(payload)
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
                'Employee experience details updated successfully'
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
