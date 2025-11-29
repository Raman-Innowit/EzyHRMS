import { Component, Inject, OnInit } from '@angular/core';
import { FormGroup, Validators, FormControl, FormBuilder } from '@angular/forms';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MasterService } from '../../master.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-add-department',
  templateUrl: './add-department.component.html',
  styleUrl: './add-department.component.scss',
})
export class AddDepartmentComponent implements OnInit {
  public addDepartmentForm!: FormGroup;
  authUser!: LoginUserData;

  tittle: string = 'Add Department';
  constructor(
     private fb: FormBuilder,
    private toast: ToasterService,
    private departmentService: MasterService,
    public dialogRef: MatDialogRef<AddDepartmentComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.createForm();
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    if (this.data?.departmentId) {
      this.addDepartmentForm.patchValue({
        departmentName: this.data.departmentName,
        isActive: this.data.isActive,
      });
    }
  }

  createForm(): void {
    this.addDepartmentForm =  this.fb.group({
      departmentName: [this.data?.departmentName || ''],
      isActive: [this.data ? !this.data?.isActive ? false : true : true, [Validators.required]],
    });
  }

  submit() {
    if (this.addDepartmentForm.invalid) {
      this.addDepartmentForm.markAllAsTouched();
      return;
    }
    const departmentData = {
      userId: this.authUser.employeeId,
      departmentId: this.data?.departmentId || '',
      departmentName: this.addDepartmentForm.value?.departmentName?.trim(),
      isActive: this.addDepartmentForm.value?.isActive,
      edit: this.data?.departmentId ? 1 : 0,
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
    };

    this.departmentService
      .addDepartment(departmentData)
      .pipe(
        catchError((error) => {
          alert(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode === 200 || res?.statusCode === 201) {
          this.toast.typeSuccess(
            res.data ? res.data.message : res.message,
            'Success'
          );
          this.dialogRef.close(true);
        } else {
          this.toast.typeError(
            res.data ? res.data.message : res.message,
            'Error'
          );
        }
      });
  }
}
