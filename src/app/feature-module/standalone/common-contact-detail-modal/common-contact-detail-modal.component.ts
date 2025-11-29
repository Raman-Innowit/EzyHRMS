import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormsModule, ReactiveFormsModule, UntypedFormGroup, Validators } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ContactDetailService } from 'src/app/core/services/contactDetail/contact-detail.service';

@Component({
  selector: 'app-common-contact-detail-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule
  ],
  templateUrl: './common-contact-detail-modal.component.html',
  styleUrl: './common-contact-detail-modal.component.scss'
})
export class CommonContactDetailModalComponent {
  userDetail: any
  contactForm!: UntypedFormGroup;
  constructor(
    public dialogRef: MatDialogRef<CommonContactDetailModalComponent>,
    private fb: FormBuilder,
    private toast: ToasterService,
    private contactDetailService: ContactDetailService,
    @Inject(MAT_DIALOG_DATA) public data: { relatedToData: any, type: string, contactDetail: any }) {
    this.userDetail = JSON.parse(localStorage.getItem('authObj') || '');
  }
  ngOnInit(): void {
    this.createForm();
    if (this.data?.contactDetail) {
      this.updateContactDetail(this.data?.contactDetail);
    }
  }

  createForm() {
    this.contactForm = this.fb.group({
      contactDetails: this.fb.array([
        this.fb.group({
          name: ['', [Validators.required]],
          email: ['', [Validators.required, Validators.email]],
          phone: ['', [Validators.required]]
        })
      ])
    });
  }
  get contactDetails(): FormArray {
    return this.contactForm.get('contactDetails') as FormArray;
  }

  addContactDetail(): void {
    this.contactDetails.push(this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]]
    }));
  }
  updateContactDetail(data: any) {
    // if (data && data?.length) {
    this.contactDetails.clear();
    this.contactDetails.push(this.fb.group({
      name: [data?.name, [Validators.required]],
      email: [data?.email, [Validators.required]],
      phone: [data?.phone, [Validators.required]]
    }))
    // }
  }
  removeContactDetail(index: number, data?: any): void {
    if (data?.id) {
      this.contactDetailService.deleteContactDetailById(data?.id, this.userDetail?.employeeId).subscribe(res => {
        if (res?.statusCode < 399) {
          this.contactDetails.removeAt(index);
          this.toast.typeSuccess('Contact Deleted Successfully')
        } else {
          this.toast.typeError(res?.message)
        }
      })
    } else {
      this.contactDetails.removeAt(index);
    }
  }

  submit() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return
    }
    if (this.data?.type == 'Save') {

      let data = this.contactForm.value?.contactDetails.map((e: any) => {
        return {
          name: e?.name,
          email: e?.email,
          phone: e?.phone,
          locationId: this.userDetail?.employeeLocation[0]?.locationId,
          locationName: this.userDetail?.employeeLocation[0]?.locationName,
          accountId: this.userDetail?.accountId,
          accountName: this.userDetail?.accountName,
          relatedTo: this.data?.relatedToData?.relatedTo,
          relatedToId: this.data?.relatedToData?.relatedToId,
          relatedToName: this.data?.relatedToData?.relatedToName,
          userId: this.userDetail?.employeeId,
        }
      })

      data = { contactDetails: data }
      this.contactDetailService.addContactDetail(data).pipe().subscribe((res: any) => {
        if (res?.statusCode < 399) {
          this.toast.typeSuccess(res?.message);
          this.dialogRef.close(true);
        } else {
          this.toast.typeError(res?.message);
        }
      })

    } else {
      let data = this.contactForm.value?.contactDetails[0]
      data.id = this.data.contactDetail?.id,
        data.userId = this.userDetail?.employeeId
      this.contactDetailService.updateContactDetail(data).pipe().subscribe((res: any) => {
        if (res?.statusCode < 399) {
          this.toast.typeSuccess(res?.message);
          this.createActivity(data);
        } else {
          this.toast.typeError(res?.message);
        }
      })
    }

  }


  createActivity(FormData:any) {
    // let bankData = this.bankInfoForm.value
    // let description = ''
    // if (this.data?.data?.bankName != bankData?.bankName) description = `Bank Name has been changed from ${this.data?.data?.bankName} to ${bankData?.bankName}`;
    // if (this.data?.data?.bankAccountNumber != bankData?.bankAccountNumber) description += `Bank Account Number has been changed from ${this.data?.data?.bankAccountNumber} to ${bankData?.bankAccountNumber}`;
    // if (this.data?.data?.uanNumber != bankData?.uanNumber) description += `UAN Number has been changed from ${this.data?.data?.uanNumber} to ${bankData?.uanNumber}`;
    // if (this.data?.data?.ifscCode != bankData?.ifscCode) description += `IFSC Code has been changed from ${this.data?.data?.ifscCode} to ${bankData?.ifscCode}`;
    // if (this.data?.data?.panNumber != bankData?.panNumber) description += `Pan Number has been changed from ${this.data?.data?.panNumber} to ${bankData?.panNumber}`;
    // if (this.data?.data?.adharCardNumber != bankData?.adharCardNumber) description += `Adhar Number has been changed from ${this.data?.data?.adharCardNumber} to ${bankData?.adharCardNumber}`;

    // let data = {
    //   activityActionName: 'UPDATE',
    //   activityStatus: 'U',
    //   activityDescription: description,
    //   activityRelatedToId: this.data?.data?.employeeId,
    //   activityRelatedTo: EmployeeConstant.relatedTo,
    //   activityRelatedToName: this.data?.data?.employeeCode,
    //   locationId: this.authUser?.employeeLocation[0]?.locationId,
    //   locationName: this.authUser?.employeeLocation[0]?.locationName,
    //   accountId: this.authUser?.accountId,
    //   accountName: this.authUser?.accountName,
    //   userId: this.authUser?.employeeId
    // }
    // this.activityService.addActivity(data).pipe(catchError((error: any) => {
    //   return EMPTY;
    // }), take(1)).subscribe(res => {
    //   if (res?.statusCode < 399) {
        this.dialogRef.close(FormData);
    //   } else {
    //     this.toast.typeError(res?.message)
    //   }
    // })
  }

}
