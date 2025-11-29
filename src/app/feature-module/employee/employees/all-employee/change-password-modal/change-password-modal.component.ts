import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { EmployeeService } from '../../employee.service';
import { EMPTY, map, Observable, startWith, take } from 'rxjs';
import { catchError } from 'rxjs/internal/operators/catchError';
@Component({
  selector: 'app-change-password-modal',
  templateUrl: './change-password-modal.component.html',
  styleUrl: './change-password-modal.component.scss'
})
export class ChangePasswordModalComponent implements OnInit {
  resetPasswordForm!: UntypedFormGroup;
  constructor(
    private empService: EmployeeService,
    private fb: UntypedFormBuilder,
    public dialogRef: MatDialogRef<ChangePasswordModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private toast: ToasterService,
  ) { }

  ngOnInit(): void {
    this.createResetPasswordForm();
    // this.resetPasswordForm.get('email').setValue(this.data.email);
  }

  createResetPasswordForm() {
    this.resetPasswordForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6), Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)]],
      confirmPassword: ['', [Validators.required, Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)]],
    }, {
      validator: this.checkPasswords
    });
  }

  checkPasswords(group: UntypedFormGroup) {
    let pass = group.get('password')?.value;
    let confirmPass = group.get('confirmPassword')?.value;
    return pass === confirmPass ? null : { notSame: true }
  }

  submit() {
    if (this.resetPasswordForm.invalid) {
      this.resetPasswordForm.markAllAsTouched();
      return;
    }

    let user = JSON.parse(localStorage.getItem('authObj') || '')
    let data = {
      employeeId: this.data?.employeeId,
      userId: user?.employeeId,
      newPassword: this.resetPasswordForm.value?.password
    }

    this.empService.updatePassword(data).pipe(catchError((error: any) => {
      return EMPTY;
    }),
      take(1)).subscribe(res => {
        if (res?.statusCode < 399) {
          this.toast.typeSuccess('Password Changed Successfully')
          this.dialogRef.close(true);
        } else {
          this.toast.typeError('Password Changed Successfully')
        }
      })


  }




}


