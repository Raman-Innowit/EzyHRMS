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
  selector: 'app-add-product',
  templateUrl: './add-product.component.html',
  styleUrl: './add-product.component.scss'
})
export class AddProductComponent implements OnInit {
  public addProductForm!: FormGroup;
  authUser!: LoginUserData;
  public accountId: string = '';
  public locationId: string = '';
  public employeeId: string = '';
  constructor(
    private toast: ToasterService,
    private masterService: MasterService,
    public dialogRef: MatDialogRef<AddProductComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
      let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
    this.employeeId = userData.employeeId;
  }

  ngOnInit(): void {
    this.createForm();
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
        if (this.data?.productId) {
        this.patchFormValues();
      }
  }
  createForm(): void {
    this.addProductForm = new FormGroup({
      productId: new FormControl(''),
      productName: new FormControl('', [Validators.required]),
      productDescription: new FormControl('', [Validators.required]),
      isActive: new FormControl(true, [Validators.required]),
    });
  }
  patchFormValues(){
     
  this.addProductForm.patchValue({
    productName: this.data?.productName,
    productDescription: this.data?.productDescription,
    isActive: this.data?.isActive,
  });
}

  submit() {
    if (this.addProductForm.invalid) {
      this.addProductForm.markAllAsTouched();
      return;
    }
    const productData = {
      productId: this.data?.productId || '',
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
      employeeId: this.authUser.employeeId,
      productName: this.addProductForm.value?.productName?.trim(),
      productDescription: this.addProductForm.value?.productDescription?.trim(),
      isActive: this.addProductForm.value?.isActive,
    
    };
if(this.data?.productId){
  this.masterService
  .updateProductDetails(productData)
  .pipe(
    catchError((error) => {
      alert(error);
      return EMPTY;
    }),
    take(1)
  )
  .subscribe((res: any) => {
    if (res?.statusCode <= 399) {
      this.dialogRef.close(true);
      this.toast.typeSuccess(res?.data?.message || 'Product updated successfully!');
    }
  });
}
else
{
  this.masterService
  .saveProductDetail(productData)
  .pipe(
    catchError((error) => {
      alert(error);
      return EMPTY;
    }),
    take(1)
  )
  .subscribe((res: any) => {
    if (res?.statusCode <= 399) {
      this.dialogRef.close(true);
      this.toast.typeSuccess(res?.data?.message || 'Product added successfully!');
    }
  });
}
   
  }
}



