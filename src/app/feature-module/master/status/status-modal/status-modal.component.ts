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
import {
  ClientConstant,
  EmployeeConstant,
  LeadConstant,
  ProjectConstant,
  TaskConstant,
} from 'src/app/core/helpers/constants/common.constant';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-status-modal',
  templateUrl: './status-modal.component.html',
  styleUrl: './status-modal.component.scss',
})
export class StatusModalComponent {
  public addStatusForm!: FormGroup;
  public listData: any;
  public departmentData: any;
  public subLookupList: any = [];
  authUser!: LoginUserData;

  constructor(
    private fb: FormBuilder,
    private masterService: MasterService,
    private dropDownService: DropdownService,
    public dialogRef: MatDialogRef<StatusModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.createForm();
    this.getSubLookupList();
  }

  createForm(): void {
    this.addStatusForm = this.fb.group({
      subLookupId: [this.data?.subLookupId || '', [Validators.required]],
      statusName: [this.data?.name || '', [Validators.required]],
          isActive: [this.data ? !this.data?.isActive ? false : true : true, [Validators.required]],  });

  
  }

  ngAfterViewInit(): void {
    if (this.data?.parentId) {
      this.addStatusForm.get('subLookupId')?.clearValidators();
      this.addStatusForm.get('subLookupId')?.updateValueAndValidity();
    } else {
      this.addStatusForm
        .get('subLookupId')
        ?.setValidators([Validators.required]);
      this.addStatusForm.get('subLookupId')?.updateValueAndValidity();
    }
  }

  submit() {
    if (this.addStatusForm.invalid) {
      this.addStatusForm.markAllAsTouched();
      return;
    }
    let subLookUpName = this.getLookupName();
    const statusData = {
      id: this.data?.id || 0,
      parentId: this.data?.parentId || 0,
      name: this.addStatusForm.value?.statusName,
      statusType: this.data?.statusType ? this.data?.statusType : 'Parent',
      isActive: this.addStatusForm.value?.isActive == 'active' ? true : false,
      subLookUpId: this.addStatusForm.value?.subLookupId,
      subLookUpName: this.subLookupList.find(
        (e: any) => e.subLookUpId == this.addStatusForm.value?.subLookupId
      )?.lookUpName,
      relatedTo: this.getLookupName(),
      locationId: this.authUser.employeeLocation[0].locationId,
      accountId: this.authUser.accountId,
    };
    this.masterService
      .addUpdateStatus(statusData)
      .pipe(
        catchError((error) => {
          alert(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 399) {
          this.dialogRef.close(res);
        }
      });
  }

  getLookupName() {
    let lookupName = this.subLookupList.find(
      (e: any) => e.subLookUpId == this.addStatusForm.value?.subLookupId
    )?.lookUpName;
    switch (lookupName) {
      case 'Task':
        return TaskConstant.relatedTo;
      case 'Lead':
        return LeadConstant.relatedTo;
      case 'Employee':
        return EmployeeConstant.relatedTo;
      case 'Project':
        return ProjectConstant.relatedTo;
      case 'Client':
        return ClientConstant.relatedTo;
      default:
        return lookupName;
    }
  }
  getSubLookupList() {
    let id = '64d12316-ff8d-47e2-99f9-284c7617f58f';
    this.dropDownService
      .getSubLookupList(id)
      .pipe(
        catchError((error) => {
          alert(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 399) {
          this.subLookupList = res?.data?.subLookUpList;
        }
      });
  }
}
