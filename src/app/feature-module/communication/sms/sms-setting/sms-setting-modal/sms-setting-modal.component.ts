import { Component, Inject, OnInit } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormControl,
  FormBuilder,
} from '@angular/forms';
import { catchError, EMPTY,take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CategoryModalComponent } from 'src/app/feature-module/master/category/category-modal/category-modal.component';
import { MasterService } from 'src/app/feature-module/master/master.service';

@Component({
  selector: 'app-sms-setting-modal',
   templateUrl: './sms-setting-modal.component.html',
  styleUrl: './sms-setting-modal.component.scss'
})
export class SmsSettingModalComponent  {

  public addSmsForm!: FormGroup;
  public listData: any;
 public departmentData: any;
 
 tittle: string = 'Add SMS Setting';
 constructor(
   private fb: FormBuilder,
   private toast: ToasterService,
   private departmentService: MasterService,
   public dialogRef: MatDialogRef<CategoryModalComponent>,
   @Inject(MAT_DIALOG_DATA) public data: any,
 ) {}

 ngOnInit(): void {
   this.createForm();
 }


 createForm(): void {
   this.addSmsForm = this.fb.group({
    //  categoryName: new FormControl(this.data?.categoryName||'', [Validators.required]),
    //  isActive: new FormControl(this.data?.isActive?'inactive':'active', [Validators.required]),
   });
 }

 submit() {
   if (this.addSmsForm.invalid) {
     this.addSmsForm.markAllAsTouched();
     return;
   }
   const departmentData = {
    //  departmentId: this.data.departmentId || '',
    //  categoryName: this.addSmsForm.value?.categoryName,
    //  isActive: this.addSmsForm.value?.isActive == 'active'? true : false,
    //  edit: this.data.departmentId ? 1 : 0,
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
       this.dialogRef.close(res);
     });
 }
}



