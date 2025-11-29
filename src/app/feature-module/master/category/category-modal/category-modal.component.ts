import { Component, Inject } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormBuilder,
} from '@angular/forms';
import { catchError, EMPTY,take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MasterService } from '../../master.service';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
 
@Component({
  selector: 'app-category-modal',
  templateUrl: './category-modal.component.html',
  styleUrl: './category-modal.component.scss'
})
export class CategoryModalComponent {
  public subLookupList: any = [];
  public tableList: any = [];
  userData: any;
  public addCategoryForm!: FormGroup;
  public listData: any;
 public categoryData: any;
 public accountId: string = '';
 public locationId: string = '';
 public userId: string = '';
 constructor(
   private fb: FormBuilder,
   private toast: ToasterService,
   private dropdownService: DropdownService,
   private departmentService: MasterService,
   
   public dialogRef: MatDialogRef<CategoryModalComponent>,
   @Inject(MAT_DIALOG_DATA) public data: any,
 ) {
  this.userData = JSON.parse(localStorage.getItem('authObj') || '');
  this.accountId = this.userData?.accountId;
  this.userId = this.userData?.employeeId;
  this.locationId = this.userData?.employeeLocation[0]?.locationId;
 }

 ngOnInit(): void {
   this.createForm();
   this.getTablesRecordList();
   if(this.data?.parentId){
    this.addCategoryForm.get('objectName')?.clearValidators();
    this.addCategoryForm.get('objectName')?.updateValueAndValidity();
   }
  //  this.getSubLookupList();
 }


//  createForm(): void {
//    this.addCategoryForm = this.fb.group({
//     subLookupId: [this.data?.subLookupId || '', [Validators.required]],
//     // categoryId:  [this.data?.categoryId, ''],
//      categoryName:  [this.data?.categoryName || '', [Validators.required]],
//     //  categoryType:  [this.data?.categoryType || '', [Validators.required]],
//      isActive: [this.data?.isActive?'inactive':'active', [Validators.required]],
//    });
//  }
createForm(): void {
 
  this.addCategoryForm = this.fb.group({
    objectName: [this.data?.objectName || '', [Validators.required]],
    categoryName: [this.data?.categoryName || '', [Validators.required]],
    isActive: [this.data?.isActive==false?false:true, [Validators.required]]})
    // isActive: [this.data?this.data?.isActive==false?false:true : true, [Validators.required]]});
}

getTablesRecordList() {
  let lookupId='64d12316-ff8d-47e2-99f9-284c7617f58f'
  this.dropdownService.getSubLookupList(lookupId).pipe(
    catchError((error) => {
      alert(error);
      return EMPTY;
    }),
    take(1)
  ).subscribe(
    (res: any) => {
      if (res?.statusCode === 200) {
        this.tableList = res?.data?.subLookUpList; // Store API response
      } else {
        console.error('Failed to fetch dropdown data:', res?.message);
      }
    },
   
  );
}
 submit() {
  if (this.addCategoryForm.invalid) {
    this.addCategoryForm.markAllAsTouched();
    return;
  }

  const localData = JSON.parse(localStorage.getItem('authObj') || '{}');
  const categoryId = this.data?.categoryId || null;  

  const categoryData = {
    // id: this.data?.id || 0,
    parentId: this.data?.parentId || '',
    accountId: localData?.accountId,
    locationId: localData?.locationId,
    userId: localData?.employeeId,
    categoryId: categoryId,
    categoryName: this.addCategoryForm.value?.categoryName,
    objectName: this.addCategoryForm.value?.objectName,
    categoryType: this.data?.parentId? 'Child':'Parent',
    isActive: this.addCategoryForm.value?.isActive,
    // relatedTo: ServiceRequestConstant.relatedTo,
  };

  console.log('Payload being sent:', categoryData);
   this.dropdownService
     .addCategoryDownList(categoryData)
     .pipe(
       catchError((error) => {
         alert(error);
         return EMPTY;
       }),
       take(1)
     )
     .subscribe((res: any) => {
      if (res?.statusCode < 399) {
        this.dialogRef.close(true);
        this.toast.typeSuccess(res?.data?.message);
      } else {
        this.toast.typeError(res?.data?.message);
      }
    });
 }
//  getLookupName() {
//      let lookupName = this.subLookupList.find(
//        (e: any) => e.subLookUpId == this.addCategoryForm.value?.subLookupId
//      )?.lookUpName;
//      switch (lookupName) {
//        case 'Task':
//          return TaskConstant.relatedTo;
//        case 'Lead':
//          return LeadConstant.relatedTo;
//        case 'Employee':
//          return EmployeeConstant.relatedTo;
//        case 'Project':
//          return ProjectConstant.relatedTo;
//        case 'Client':
//          return ClientConstant.relatedTo;
//        default:
//          return lookupName;
//      }
//    }
//  getSubLookupList() {
//   let id ='64d12316-ff8d-47e2-99f9-284c7617f58f'
//   this.dropdownService
//     .getSubLookupList(id)
//     .pipe(
//       catchError((error) => {
//         alert(error);
//         return EMPTY;
//       }),
//       take(1)
//     )
//     .subscribe((res: any) => {
//       if (res?.statusCode < 399) {
//         this.subLookupList = res?.data?.subLookUpList;
//       }
//     });
// }
}