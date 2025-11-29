import { Component, inject, Inject, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LeadService } from '../lead.service';
import {
  CityModel,
  CountryModel,
  employeeListModel,
  priorityModel,
  StateModel,
  StatusData,
} from 'src/app/core/helpers/models/common.model';
import { catchError, EMPTY, take } from 'rxjs';
import {
  GetDropdownForStatusMasterSubLookUpId,
  LeadConstant,
  LeadPriorityLookUps,
  StatusLookUps,
} from 'src/app/core/helpers/constants/common.constant';
import { StatusService } from 'src/app/core/services/status/status.service';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ActivatedRoute } from '@angular/router';
import { Lead } from '../lead.model';
import { ActivityService } from 'src/app/core/services/activity/activity.service';

@Component({
  selector: 'app-update-personal-lead-detail',
  templateUrl: './update-personal-lead-detail.component.html',
  styleUrl: './update-personal-lead-detail.component.scss',
})
export class UpdatePersonalLeadDetailComponent implements OnInit {
  private toaster = inject(ToasterService);
  private notesService = inject(NotesService);
  private activityService = inject(ActivityService);
  currentPage = 1;
  notesList: any[] = [];
  activitiesList: any[] = [];
  countries: CountryModel[] = [];
  states: StateModel[] = [];
  cities: CityModel[] = [];
  status: StatusData[] = [];
  public leadPriority: priorityModel[] = [];
  priority: priorityModel[] = [];
  subStatus: StatusData[] = [];
  public leadType: any[] = [];
  public companyList: any[] = [];
  public leadSource: any[] = [];
  leadId: string = '';
  userData: any;
  public companyId: string = '';
  public accountId: string = '';
  public accountName: string = '';
  public locationName: string = '';
  public locationId: string = '';
  infoForm!: UntypedFormGroup;
  public addLeadForm!: UntypedFormGroup;
  todayDate: any;
  leadDetail: any;
  public employees: employeeListModel[] = [];
  statusName!: string;
  subStatusName!: string;
  constructor(
    public dialogRef: MatDialogRef<UpdatePersonalLeadDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: UntypedFormBuilder,
    private leadService: LeadService,
    private route: ActivatedRoute,
    private statusService: StatusService
  ) {
    this.userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = this.userData?.accountId;
    this.accountName = this.userData?.accountName;
    this.locationId = this.userData?.employeeLocation[0]?.locationId;
    this.locationName = this.userData?.employeeLocation[0]?.locationName;
    this.leadDetail = { ...this.data };
    this.leadId = this.leadDetail?.leadId;
  }

  ngOnInit(): void {
    this.getStatusList(this.leadDetail.leadStatusId);
  }



  getLookupPriority(): void {
    let lookUpId = LeadPriorityLookUps.priorityLookUpId;
    this.leadService
      .getSubLookUpById(lookUpId)
      .pipe()
      .subscribe((res) => {
        this.leadPriority = res?.data?.subLookUpList;
      });
  }

  private getStatusList(id: number): void {
    let SubLookUpId = GetDropdownForStatusMasterSubLookUpId.StatusMasterSubLookUpId;
    this.status = [];

    this.statusService
      .getDropdownForStatusMasterListBySubLookUpId(SubLookUpId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.status = response?.data;
          if (this.leadDetail.leadSubStatusId) {
            this.getSubStatus(this.leadDetail.leadStatusId);
          }
        }
      });
  }

  getSubStatus(id: number): void {
    this.subStatus = [];
    this.statusService
      .getDropdownForStatusMasterListByParentId(id)
      .pipe(
        catchError((error: any) => {
          this.toaster.typeError(error?.message)
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response?.statusCode<399) {
          this.subStatus = response?.data;
        }else{
          this.toaster.typeError(response?.message)
        }
      });

  }

  getStatusName(id: number): void {
    const status = this.status.find((x) => x.id === id);
    this.statusName = status ? status.name : '';
  }

  getSubStatusName(id: number): void {
    const subStatus = this.subStatus.find((x) => x.id === id);
    this.subStatusName = subStatus ? subStatus.name : '';
  }

  getEmployeeList(accountId: string, locationId: string): void {
    this.employees = [];
    this.leadService
      .getEmployeeList(accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.employees = response.data;
        }
      });
  }

  selectPriority(event: any): void {
    const dataPriority = event?.value;
    let leadData = this.leadDetail;
    leadData.priorityId = dataPriority;
  }

  selectStatus(event: any): void {
    this.leadDetail.statusName = this.status.find(
      (e: any) => e?.leadStatusId === event?.value
    )?.name;
    this.getSubStatus(event?.value);
  }

  selectSubStatus(event: any) {
    this.leadDetail.subStatusName = this.subStatus.find(
      (e: any) => e?.leadSubStatusId === event?.value
    )?.name;
  }

  selectAssign(event: any): void {
    const assignData = event?.value;
    let leadAssignData = this.leadDetail;
    leadAssignData.assignToId = assignData;
    const assignedEmployee = this.employees.find(
      (e: any) => e.employeeId === assignData
    );

    leadAssignData.assignToName = assignedEmployee?.employeeName || '';

    // this.leadService.updateLeadDetails(leadAssignData).subscribe((response: any) => {

    // })
  }

  submit() {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    // this.leadDetail.priorityName = this.leadPriority.find(
    //   (e) => e.subLookUpId == this.leadDetail.priorityId
    // )?.lookUpName;
    this.leadDetail.leadStatusId = this.leadDetail.leadStatusId;
    this.leadDetail.leadStatusName = this.status.find(
      (e) => e.id == this.leadDetail.leadStatusId
    )?.name;
    this.leadDetail.leadSubStatusId = this.leadDetail.leadSubStatusId;
    this.leadDetail.leadSubStatusName = this.subStatus.find(
      (e) => e.id == this.leadDetail.leadSubStatusId
    )?.name;
    this.leadDetail.assignToName = this.employees.find(
      (e) => e.employeeId == this.leadDetail.assignToId
    )?.employeeName;
    this.leadDetail.userId = userData?.employeeId;
    let payload = {
      leadStatusId: this.leadDetail.leadStatusId,
      leadStatusName: this.leadDetail.leadStatusName,
      leadSubStatusId: this.leadDetail.leadSubStatusId,
      leadSubStatusName: this.leadDetail.subStatusName,
      // leadId: this.leadDetail.leadId,
      // userId: this.leadDetail.userId,
      // ownerId: this.leadDetail.ownerId,
      // leadSource: this.leadDetail.leadTypeId,
      // leadSourceValue: this.leadDetail.leadTypeName,
      // leadContactId: this.leadDetail.leadContactId,
      // leadContactName: this.leadDetail.contactName,
      // leadContactMobile: this.leadDetail.contactMobile,
      // leadContactEmail: this.leadDetail.contactEmail,
      // accountId: this.leadDetail.accountId,
      // locationId: this.leadDetail.locationId,
      // accountName: this.leadDetail.accountName,
      // locationName: this.leadDetail.locationName,
      // leadDescription: this.leadDetail.description,
      // priorityId: this.leadDetail.priorityId,
      // priorityName: this.leadDetail.priorityName,
      // leadTypeId: this.leadDetail.leadTypeId,
      // leadTypeName: this.leadDetail.leadTypeName,
      // cityId: this.leadDetail.cityId,
      // cityName: this.leadDetail.cityName,
      // stateId: this.leadDetail.stateId,
      // stateName: this.leadDetail.stateName,
      // countryId: this.leadDetail.countryId,
      // countryName: this.leadDetail.countryName,
      // assignToId: this.leadDetail.assignToId,
      // assignToName: this.leadDetail.assignToName,
    };
    this.leadService.updateLeadDetails(payload).subscribe((response: any) => {
      // this.getEmployeeList(this.accountId, this.locationId);
      this.toaster.typeSuccess(
        response.data ? response.data.message : response.message,
        'Success'
      );
      this.createActivity();
    });
  }

  createActivity() {
    let description = ''
    if (this.data.leadStatusId != this.leadDetail.leadStatusId) description = `status has been changed from ${this.data.leadStatusName} to ${this.leadDetail.leadStatusName}`;
    if (this.data.leadSubStatusId != this.leadDetail.leadSubStatusId) description += ` sub status has been changed from ${this.data.subStatusName} to ${this.leadDetail.subStatusName}`
    let data = {
      activityActionName: 'UPDATE',
      activityStatus: 'U',
      activityDescription: description,
      activityRelatedToId: this.data?.leadId,
      activityRelatedTo: LeadConstant.relatedTo,
      activityRelatedToName: this.data?.leadCode,
      locationId: this.locationId,
      locationName: this.locationName,
      accountId: this.accountId,
      accountName: this.accountName,
      userId: this.userData?.employeeId
    }
    this.activityService.addActivity(data).pipe(catchError((error: any) => {
      console.error('Error saving documents:', error);
      return EMPTY;
    }), take(1)).subscribe(res => {
      if (res?.statusCode < 399) {
        this.dialogRef.close(true);
      } else {
        this.toaster.typeError(res?.message)
      }
    })
  }







}
