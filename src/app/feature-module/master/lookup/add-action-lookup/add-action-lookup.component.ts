import { Component, Inject, OnInit } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormControl,
  FormBuilder,
} from '@angular/forms';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LookUpAction } from 'src/app/core/core.index';
import { MasterService } from '../../master.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-add-action-lookup',
  templateUrl: './add-action-lookup.component.html',
  styleUrl: './add-action-lookup.component.scss',
})
export class AddActionLookupComponent implements OnInit {
  public addPageForm!: FormGroup;
  public listData: any;
  authUser!: LoginUserData;
  tittle: string = 'Add LookUp Page';
  constructor(
    private fb: FormBuilder,

    private toast: ToasterService,
    private PageService: MasterService,
    public dialogRef: MatDialogRef<AddActionLookupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: LookUpAction | any
  ) {
    // this.data
    //
  }

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.createForm();
  }

  createForm(): void {
    this.addPageForm = this.fb.group({
      lookUpName: new FormControl(this.data?.lookUpName || '', [
        Validators.required,
      ]),
      // order: new FormControl(this.data?.order || '', [Validators.required]),
      // code: new FormControl(this.data?.code || '', [Validators.required]),
      isActive: [
        this.data ? (!this.data?.isActive ? false : true) : true,
        [Validators.required],
      ],

      // isActive: ['active', [Validators.required]],
    });
  }

  submit() {
    if (this.addPageForm.invalid) {
      this.addPageForm.markAllAsTouched();
      return;
    }
    const lookUpData = {
      // subLookUpId: this.data?.subLookUpId || '',
      subLookUpId: this.data?.subLookUpId || '',
      lookUpId: this.data?.lookUpId || '',
      lookUpName: this.addPageForm.value?.lookUpName,
      isActive: this.addPageForm.value?.isActive ? true : false,
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
      userId: this.authUser.employeeId,
    };

    this.PageService.addSubLookUp(lookUpData)
      .pipe(
        catchError((error) => {
          alert(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 399) {
          this.toast.typeSuccess(res?.message);
          this.dialogRef.close(lookUpData);
        } else {
          this.toast.typeError(res?.message);
        }
      });
  }
  onClose(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    // Handle save logic here
    this.dialogRef.close({ success: true });
  }
}
