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
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MasterService } from '../../master.service';
import { LookUp, LookUpPageAction, PageAction } from 'src/app/core/core.index';
import { PagesService } from 'src/app/feature-module/page/pages/pages.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-add-lookup',
  templateUrl: './add-lookup.component.html',
  styleUrl: './add-lookup.component.scss',
})
export class AddLookupComponent implements OnInit {
  public generalValueForm!: FormGroup;
  public title: string = 'Add LookUp Action';
  authUser!: LoginUserData;

  constructor(
    private fb: FormBuilder,
    private toast: ToasterService,
    private pageService: MasterService,
    public dialogRef: MatDialogRef<AddLookupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: LookUpPageAction | any
  ) { }

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.createForm();
  }

  private createForm(): void {
    this.generalValueForm =  this.fb.group({
      name: [this.data?.designationName || ''],
      isActive: [this.data ? !this.data?.isActive ? false : true : true, [Validators.required]],
    });

     
  }

  submit(): void {
    if (this.generalValueForm.invalid) {
      this.generalValueForm.markAllAsTouched();
      this.toast.typeError('Please fill out all required fields');
      return;
    }

    const pageData = {
      lookUpId: this.data?.lookUpId || '',
      lookUpName: this.generalValueForm.get('name')?.value,
      isActive:
        this.generalValueForm.value?.isActive == 'active' ? true : false,
      edit: this.data?.lookUpId ? 1 : 0,
      userId: this.authUser.employeeId,
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
    };

    this.pageService
      .addLookUp(pageData)
      .pipe(
        take(1),
        catchError((error) => {
          this.toast.typeError('An error occurred while saving the data');
          console.error(error);
          return EMPTY;
        })
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 398) {
          this.toast.typeSuccess('LookUp saved successfully');
          this.dialogRef.close(true);
        } else {
          this.toast.typeError('Failed to save action');
        }
      });
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
//   public addLookupForm!: FormGroup;
//   public department: any[] = [];
//   public designation: any[] = [];
//   public listData: any;
//   public lookupdata: any;
//   public lookId: any;
//   tittle: string = 'Add Lookup';
//   constructor(
//     private fb: FormBuilder,

//     private toast: ToasterService,
//     private router: Router,
//     private routes: ActivatedRoute,
//     private lookupService: MasterService,
//     public dialogRef: MatDialogRef<AddLookupComponent>,
//     @Inject(MAT_DIALOG_DATA) public data: LookUp | any,
//   ) { }

//   ngOnInit(): void {
//     this.createForm();
//   }

//   createForm(): void {
//     this.addLookupForm = this.fb.group({
//       LookupName: new FormControl(this.data?.lookUpName || '', [Validators.required]),
//       isActive: new FormControl(this.data?.isActive ? 'active' : 'inactive', [Validators.required]),
//     });
//   }

//   submit() {
//     if (this.addLookupForm.invalid) {
//       this.addLookupForm.markAllAsTouched();
//       return;
//     }
//     const lookupData = {
//       lookUpId: this.data.lookUpId || '',
//       LookupName: this.addLookupForm.value?.LookupName,
//       isActive: this.addLookupForm.value?.isActive == 'active' ? true : false,
//       edit: this.data.lookUpId ? 1 : 0,

//     };

//     this.lookupService
//       .addlookUp(lookupData)
//       .pipe(
//         catchError((error) => {
//           alert(error);
//           return EMPTY;
//         }),
//         take(1)
//       )
//       .subscribe((res: any) => {
//         if (res?.statusCode < 400) {
//           this.toast.typeSuccess(res?.message)
//           this.dialogRef.close(true);
//         }

//       });
//   }
// }
