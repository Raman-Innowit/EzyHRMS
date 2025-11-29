import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, UntypedFormGroup, Validators } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { StatusService } from 'src/app/core/services/status/status.service';
import { catchError, EMPTY, take } from 'rxjs';
import { GetDropdownForCommonServiceMasterSubLookUpId, GetDropdownForStatusMasterSubLookUpId, LeadLookups, LeadPriorityLookUps, StatusLookUps } from 'src/app/core/helpers/constants/common.constant';
import { LeadService } from '../../crm/leads/lead.service';
import { ServiceRequestService } from '../../service-request/service-request.service';
import { ContactDetailService } from 'src/app/core/services/contactDetail/contact-detail.service';
import { StatusData } from 'src/app/core/helpers/models/common.model';

@Component({
  selector: 'app-common-manage-service-request',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule

  ],
  templateUrl: './common-manage-service-request.component.html',
  styleUrl: './common-manage-service-request.component.scss'
})
export class CommonManageServiceRequestComponent {
   lookupId = LeadPriorityLookUps.priorityLookUpId;
  public venderList: any = [];
  public clientList: any = [];
  public servicePriority: any = [];
  userDetail: any
  public statusList: StatusData[] = [];
  public subStatusList: any = []
  public contactDetail: any = []
  requestForm!: UntypedFormGroup
  constructor(
    public dialogRef: MatDialogRef<CommonManageServiceRequestComponent>,
    private fb: FormBuilder,
    private toast: ToasterService,
    private leadService: LeadService,
    private statusService: StatusService,
    private dropDownService: DropdownService,
    private contactDetailService: ContactDetailService,
    private serviceRequestService: ServiceRequestService,
    @Inject(MAT_DIALOG_DATA) public data: any) {
    this.userDetail = JSON.parse(localStorage.getItem('authObj') || '');
    if (this.data.contactDetail){
      this.contactDetail = this.data?.contactDetail
    }
  
  }
  ngOnInit(): void {
    this.createForm();
    this.getVenderList();
    this.getServicePriority(this.lookupId);
    this.getStatusList();
    
    if (this.data.type == 'ForMultipleClients') {
      this.getClientList();
    } else {
      this.requestForm.get('relatedToId')?.setValue(this.data?.clientData?.relatedToId || this.data?.clientData?.clientId);
    }
    if (this.data?.clientData?.id) this.setFormValue();
  }
  setFormValue() {
    this.requestForm.get('relatedToId')?.setValue(this.data?.clientData?.relatedToId || this.data?.clientData?.clientId);
    this.requestForm.get('contactName')?.setValue(this.data?.clientData?.contactName);
    this.requestForm.get('contactEmail')?.setValue(this.data?.clientData?.contactEmail);
    this.requestForm.get('contactMobile')?.setValue(this.data?.clientData?.contactMobile);
    this.requestForm.get('priorityId')?.setValue(this.data?.clientData?.priorityId);
    this.requestForm.get('statusId')?.setValue(this.data?.clientData?.statusId);
    this.requestForm.get('subject')?.setValue(this.data?.clientData?.subject);
    this.requestForm.get('skills')?.setValue(this.data?.clientData?.skills);
    this.requestForm.get('skillsCount')?.setValue(this.data?.clientData?.skillsCount);
    this.requestForm.get('venderIds')?.setValue(this.data?.clientData?.assignToVenderId);
  }
  createForm() {
    this.requestForm = this.fb.group({
      relatedToId: ['', Validators.required],
      contactName: ['', [Validators.required]],
      contactEmail: ['', [Validators.required, Validators.email]],
      contactMobile: ['', [Validators.required]],
      priorityId:  ['', [Validators.required]],
      //  priorityId: [this.data?.priorityId || '', [Validators.required]],
      statusId: ['', [Validators.required]],
      subject: ['', [Validators.required]],
      skills: ['', [Validators.required]],
      skillsCount: [this.data?.skillsCount || '', [Validators.required]],
      venderIds: ['']
    })
  }
  getVenderList() {
    let data = {
      accountId: this.userDetail?.accountId,
      locationId: this.userDetail?.employeeLocation[0]?.locationId
    }
    this.dropDownService.getVenderDropDownList(data).pipe().subscribe(res => {
      if (res?.statusCode < 399) {
        this.venderList = res?.data
      } else {
        this.toast.typeError(res)
      }
    })
  }
  getClientList() {
    let data = {
      accountId: this.userDetail?.accountId,
      locationId: this.userDetail?.employeeLocation[0]?.locationId
    }
    this.dropDownService.getClientDropDownList(data).pipe().subscribe(res => {
      if (res?.statusCode < 399) {
        this.clientList = res?.data
      } else {
        this.toast.typeError(res)
      }
    })
  }

  getStatusList() {
    let SubLookUpId = GetDropdownForCommonServiceMasterSubLookUpId.CommonServiceSubLookUpId;
    this.statusList = [];
    this.statusService
      .getDropdownForStatusMasterListBySubLookUpId(SubLookUpId )
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.statusList = response?.data;
        }
      });
  }
  // getSubStatusList(id:string){
  //   this.dropDownService.getVenderDropDownList().pipe().subscribe(res=>{
  //     if(res?.statusCode<399){
  //       this.venderList=res?.data
  //     }else{
  //       this.toast.typeError(res)
  //     }
  //   })
  // }
  // private getStatusList(id: number): void {
  //   let SubLookUpId = GetDropdownForStatusMasterSubLookUpId.StatusMasterSubLookUpId;
  //   this.status = [];

  //   this.statusService
  //     .getDropdownForStatusMasterListBySubLookUpId(SubLookUpId)
  //     .pipe(
  //       catchError((error: any) => {
  //         return EMPTY;
  //       }),
  //       take(1)
  //     )
  //     .subscribe((response: any) => {
  //       if (response) {
  //        this.statusList = response.data.statusMatserList;
  //       }
  //     });
  // }
  submit() {
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return
    }
    let formData = { ...this.requestForm.value };

    formData.statusName = this.statusList.find((e: any) => e?.id == formData?.statusId)?.name,
      formData.priorityName = this.servicePriority.find((e: any) => e?.subLookUpId == formData?.priorityId)?.subLookUpName,
      formData.locationId = this.userDetail?.employeeLocation[0]?.locationId,
      formData.locationName = this.userDetail?.employeeLocation[0]?.locationName,
      formData.accountId = this.userDetail?.accountId,
      formData.accountName = this.userDetail?.accountName,
      formData.userId = this.userDetail?.employeeId,
      formData.ownerId = this.userDetail?.employeeId,
      formData.venderIds = this.getVenderIds();
    if (this.data?.relatedToId) {
      formData.relatedToName = this.data?.clientName || this.data?.relatedToName,
        formData.ownerId = this.userDetail?.employeeId,
        formData.ownerName = this.userDetail?.employeeName,
        formData.relatedToId = this.data?.clientId || this.data?.relatedToId
    }

    if (this.data?.clientData?.id) {
      formData.id = this.data?.clientData?.id;
      this.serviceRequestService.updateServiceRequest(formData).pipe(catchError((error: any) => {
        return EMPTY;
      })).subscribe(res => {
        if (res?.statusCode < 399) {
          this.toast.typeSuccess('Service request Updated successfully');
          this.dialogRef.close(true)
        } else {
          this.toast.typeError(res?.message);
        }
      })
    } else {
      this.serviceRequestService.addServiceRequest(formData).pipe(catchError((error: any) => {
        return EMPTY;
      })).subscribe(res => {
        if (res?.statusCode < 399) {
          this.toast.typeSuccess('Service request added successfully');
          this.dialogRef.close(true)
        } else {
          this.toast.typeError(res?.message);
        }
      })
    }
  }
  getVenderIds() {
    let vendorIds = ''
    let ids = this.requestForm.value?.venderIds || [];
    if (ids?.length) {
      vendorIds = ids.join(',')
      vendorIds = vendorIds.replace(/^,/, '');
      return vendorIds
    } else {
      return ids
    }
  }

  onClientSelect(id: string) {
    this.requestForm.get('contactName')?.setValue('');
    this.requestForm.get('contactEmail')?.setValue('');
    this.requestForm.get('contactMobile')?.setValue('');
    this.getContactDetailById(id);
  }
  getContactDetailById(clientId: string) {
    this.contactDetailService.getContactDetailById(clientId).pipe().subscribe(res => {
      this.contactDetail = res?.data
      if(this.contactDetail && this.contactDetail.length==0){
        alert('No contact Detail found for this client please contact detail')
      }
    })
  }
  setContactValue(id: string) {
    let contact = this.contactDetail.find((e: any) => e.id == id);
    this.requestForm.get('contactEmail')?.setValue(contact?.email);
    this.requestForm.get('contactMobile')?.setValue(contact?.phone);
  }
 
  private getServicePriority(id: string): void {
    this.dropDownService
      .getSUbLookUpDropDownList(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.servicePriority = response.data;
          }
        }
      });
  }
 
  
}
