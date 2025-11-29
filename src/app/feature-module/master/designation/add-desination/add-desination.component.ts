import { Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormControl,
  UntypedFormGroup,
  UntypedFormBuilder,
  ValidatorFn,
  AbstractControl,
  FormBuilder,
} from '@angular/forms';
import { catchError, EMPTY, map, startWith, Subscription, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import {
  ActivatedRoute,
  ActivatedRouteSnapshot,
  Router,
} from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MasterService } from '../../master.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-add-desination',
  templateUrl: './add-desination.component.html',
  styleUrl: './add-desination.component.scss',
})
export class AddDesinationComponent implements OnInit {
  public addDesignationForm!: FormGroup;
  authUser!: LoginUserData;

  tittle: string = 'Add Designation';
  constructor(
    private fb: FormBuilder,
    private toast: ToasterService,
    private router: Router,
    private designationService: MasterService,
    public dialogRef: MatDialogRef<AddDesinationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.initdDesignationForm();
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    if (this.data?.designationId) {
      this.addDesignationForm.patchValue({
        designationName: this.data.designationName,
        isActive: this.data.isActive,
      });
    }
  } 

  initdDesignationForm(): void {
    this.addDesignationForm =  this.fb.group({
      designationName: [this.data?.designationName || ''],
      isActive: [this.data ? !this.data?.isActive ? false : true : true, [Validators.required]],
    });
  }

  submit() {
    if (this.addDesignationForm.invalid) {
      this.addDesignationForm.markAllAsTouched();
      return;
    }
    const designationData = {
      designationId: this.data?.designationId || '',
      designationName: this.addDesignationForm.value?.designationName,
      isActive: this.addDesignationForm.value?.isActive,
      edit: this.data?.designationId ? 1 : 0,
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
    };

    this.designationService
      .addDesignation(designationData)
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
