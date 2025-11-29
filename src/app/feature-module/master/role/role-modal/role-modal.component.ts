import { Component, Inject, OnInit } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormControl,
  FormBuilder,
} from '@angular/forms';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MasterService } from '../../master.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-role-modal',
  templateUrl: './role-modal.component.html',
  styleUrl: './role-modal.component.scss',
})
export class RoleModalComponent implements OnInit {
  public addRoleForm!: FormGroup;
  authUser!: LoginUserData;

  constructor(
    private fb: FormBuilder,
    private toast: ToasterService,
    private roleService: MasterService,
    public dialogRef: MatDialogRef<RoleModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.createForm();
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    if (this.data?.id) {
      this.addRoleForm.patchValue({
        roleName: this.data.name,
        isActive: this.data.isActive,
      });
    }
  }

  createForm(): void {
    this.addRoleForm = this.fb.group({
      roleName: [this.data?.roleName || ''],
      isActive: [this.data ? !this.data?.isActive ? false : true : true, [Validators.required]],
    });
  }

  submit() {
    if (this.addRoleForm.invalid) {
      this.addRoleForm.markAllAsTouched();
      return;
    }
    const roleData = {
      userId: this.authUser.employeeId,
      id: this.data?.id || '',
      name: this.addRoleForm.value?.roleName,
      isActive: this.addRoleForm.value?.isActive,
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
      edit: this.data?.id ? 1 : 0,
    };

    this.roleService
      .addRole(roleData)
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
