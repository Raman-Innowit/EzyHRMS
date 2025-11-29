import { Component, inject, Inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import {
  AccountDropDown,
  AccountLocationDropDown,
} from 'src/app/core/helpers/models/account.model';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import {
  ProjectData,
  TaskRecordData,
} from 'src/app/core/helpers/models/project.model';
import { SubLookUpModel } from 'src/app/core/helpers/models/common.model';
import { LeaveLookups } from 'src/app/core/helpers/constants/common.constant';
import { EmployeeService } from 'src/app/feature-module/employee/employees/employee.service';
import { AttendanceService } from 'src/app/feature-module/employee/attendance/attendance.service';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';

@Component({
  selector: 'app-leave-dialog',
  templateUrl: './leave-dialog.component.html',
  styleUrl: './leave-dialog.component.scss',
})
export class LeaveDialogComponent implements OnInit {
  lookupId = LeaveLookups.leaveTypeLookUpId;
  isSubmitted = false;
  leaveForm!: FormGroup;
  accountList: AccountDropDown[] = [];
  LocationList: AccountLocationDropDown[] = [];
  isEdit = false;
  minDate = new Date();
  time!: string;
  leaveId!: string;
  authUser!: LoginUserData;
  transactionNumber!: string;
  projects: ProjectData[] = [];
  tasks: TaskRecordData[] = [];
  leaveTypes: SubLookUpModel[] = [];

  private toaster = inject(ToasterService);
  private attendanceService = inject(AttendanceService);
  private employeeService = inject(EmployeeService);
  private dropDownService = inject(DropdownService);

  readonly dialog = inject(MatDialog);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<LeaveDialogComponent>
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    this.getActionType(this.lookupId);
    this.leaveFormInit();

    if (this.data.leaveData) {
      this.isEdit = true;
      this.getLeaveByEmpid(this.data.leaveData);
    }
  }

  private getActionType(id: string): void {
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
            this.leaveTypes = response.data;
          }
        }
      });
  }

  getTransactionNumber(id: string): void {
    const task = this.tasks.find((x) => x.id === id);
    this.transactionNumber = task ? task.transactionNumber : '';
  }

  private getLeaveByEmpid(data: any): void {
    this.leaveId = data.leavE_ID;
    this.leaveForm.patchValue({
      leaveType: data.leavE_TYPE_REQUEST,
      fromDate: new Date(data.leavE_FROM_DATETIME),
      toDate: new Date(data.leavE_TO_DATETIME),
      noOfDays: data.leavE_TYPE_APPROVE_COUNT,
      emergencyContact: data.leavE_EMERGENCY_NO,
      remark: data.leavE_REMARK,
    });
  }

  private leaveFormInit(): void {
    this.leaveForm = new FormGroup({
      leaveType: new FormControl('', Validators.required),
      fromDate: new FormControl('', Validators.required),
      toDate: new FormControl('', Validators.required),
      noOfDays: new FormControl({ value: '', disabled: true }),
      emergencyContact: new FormControl(''),
      remark: new FormControl('', Validators.required),
    });

    // Subscribe to changes in createdDate and modifiedDate
    this.c['fromDate'].valueChanges.subscribe(() =>
      this.calculateDays(this.c['fromDate'].value, this.c['toDate'].value)
    );
    this.c['toDate'].valueChanges.subscribe(() =>
      this.calculateDays(this.c['fromDate'].value, this.c['toDate'].value)
    );

    // Initial calculation
    this.calculateDays(this.c['fromDate'].value, this.c['toDate'].value);
  }

  calculateDays(date1: string, date2: string): void {
    // Convert the date strings to Date objects
    const startDate = new Date(date1);
    const endDate = new Date(date2);

    // Get the time difference in milliseconds
    const timeDifference = Math.abs(endDate.getTime() - startDate.getTime());

    // Convert time difference from milliseconds to days
    const dayDifference = Math.ceil(timeDifference / (1000 * 3600 * 24));

    this.c['noOfDays'].setValue(dayDifference || 0, {
      emitEvent: false,
    });
  }

  excludeTimeValidator(fromTime: string) {
    return (control: any) => {
      return control.value === fromTime ? { timeDisabled: true } : null;
    };
  }

  get c(): { [key: string]: AbstractControl } {
    return this.leaveForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    this.isSubmitted = true;

    if (this.leaveForm.invalid) {
      return;
    }

    this.leaveForm.get('noOfDays')?.enable();

    const payload = {
      leaveId: this.leaveId ? this.leaveId : '',
      leaveEmpId: this.authUser.employeeId,
      leaveTypeRequest: this.leaveForm.value.leaveType,
      leaveFromDateTime: this.leaveForm.value.fromDate.toISOString(),
      leaveToDateTime: this.leaveForm.value.toDate.toISOString(),
      leaveHalf: '',
      leaveRemark: this.leaveForm.value.remark,
      leaveEmergencyNo: this.leaveForm.value.emergencyContact,
      leaveStatus: '',
      employeeId: this.authUser.employeeId,
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
      accountName: this.authUser.accountName,
      locationName: this.authUser.employeeLocation[0].locationName,
    };

    this.attendanceService
      .saveAndUpdateEmpLeave(payload)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.dialogRef.close(response);
            this.toaster.typeSuccess(
              response.data ? response.data.message : response.message,
              'Success'
            );
          } else {
            this.toaster.typeError(
              response.data ? response.data.message : response.message,
              'Error'
            );
            return;
          }
        }
      });
  }
}
