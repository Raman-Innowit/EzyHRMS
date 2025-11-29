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
import { DatePipe } from '@angular/common';
import { EmpODInsertUpdate } from 'src/app/core/helpers/models/attendance.model';
import { AttendanceService } from 'src/app/feature-module/employee/attendance/attendance.service';
import { ProjectService } from 'src/app/feature-module/employee/projects/project.service';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';

@Component({
  selector: 'app-add-edit-outofduty',
  templateUrl: './add-edit-outofduty.component.html',
  styleUrl: './add-edit-outofduty.component.scss',
})
export class AddEditOutofdutyComponent implements OnInit {
  isSubmitted = false;
  outOfDutyForm!: FormGroup;
  accountList: AccountDropDown[] = [];
  LocationList: AccountLocationDropDown[] = [];
  isEdit = false;
  minDate = new Date();
  time!: string;
  taskId!: string;
  outOfDutyId!: string;
  authUser!: LoginUserData;
  transactionNumber!: string;
  projects: ProjectData[] = [];
  tasks: TaskRecordData[] = [];
  actionTypes: SubLookUpModel[] = [];

  private datePipe = inject(DatePipe);
  private toaster = inject(ToasterService);
  private attendanceService = inject(AttendanceService);
  private projectService = inject(ProjectService);
  private dropdownService = inject(DropdownService);
  readonly dialog = inject(MatDialog);
  locationName!: string;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<AddEditOutofdutyComponent>
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getLocations(this.authUser.accountId);
    this.getProjectList();
    this.outOfDutyFormInit();

    if (this.data.outOfDutyData) {
      this.outOfDutyId = this.data.outOfDutyData.id;
      this.isEdit = true;
      this.getTaskList(this.data.outOfDutyData.taskId);
    }
  }

  private patchFormValues(data: any): void {
    this.outOfDutyForm.patchValue({
      date: new Date(data.date),
      fromTime: this.datePipe.transform(data.fromDateTime, 'hh:mm a', 'UTC'),
      toTime: this.datePipe.transform(data.toDateTime, 'hh:mm a', 'UTC'),
      fromLocation: data.fromLocationId,
      toLocation: data.toLocationName,
      project: data.taskId,
      task: this.taskId,
      remark: data.remarks,
    });

    this.onFromTimeChange();
  }

  private getLocations(accountId: string): void {
    this.dropdownService
      .getLocationList(accountId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.LocationList = response.data;
          }
        }
      });
  }

  private getProjectList(): void {
    this.projectService
      .getProjectList(
        '',
        1,
        100,
        this.authUser.accountId,
        this.authUser.employeeLocation[0].locationId
      )
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.projects = response.data.projectList;
          }
        }
      });
  }

  getTaskList(projectId: string): void {
    this.projectService
      .getTaskByProjectId(projectId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.tasks = response.data;

            if (this.data.outOfDutyData) {
              this.getTaskId(this.data.outOfDutyData.taskNumber);
            }
          }
        }
      });
  }

  getTransactionNumber(id: string): void {
    const task = this.tasks.find((x) => x.id === id);
    this.transactionNumber = task ? task.transactionNumber : '';
  }

  getTaskId(transactionNumber: string): void {
    const task = this.tasks.find(
      (x) => x.transactionNumber === transactionNumber
    );
    this.taskId = task ? task.id : '';
    this.getLocationName(this.data.outOfDutyData.fromLocationId);
    this.getTransactionNumber(this.taskId);
    this.patchFormValues(this.data.outOfDutyData);
  }

  getLocationName(id: string): void {
    const location = this.LocationList.find((x) => x.locationId === id);
    this.locationName = location ? location.locationName : '';
  }

  private outOfDutyFormInit(): void {
    this.outOfDutyForm = new FormGroup({
      date: new FormControl(this.minDate, Validators.required),
      fromTime: new FormControl('', Validators.required),
      toTime: new FormControl('', [Validators.required]),
      fromLocation: new FormControl('', [Validators.required]),
      toLocation: new FormControl('', [Validators.required]),
      project: new FormControl('', [Validators.required]),
      task: new FormControl('', Validators.required),
      remark: new FormControl('', Validators.required),
    });

    this.onFromTimeChange();
  }

  onFromTimeChange() {
    this.outOfDutyForm.get('fromTime')?.valueChanges.subscribe((fromTime) => {
      const toTimeControl = this.outOfDutyForm.get('toTime');
      if (fromTime) {
        toTimeControl?.setValidators([
          Validators.required,
          this.excludeTimeValidator(fromTime),
        ]);
      } else {
        toTimeControl?.clearValidators();
      }
      toTimeControl?.updateValueAndValidity();
    });
  }

  excludeTimeValidator(fromTime: string) {
    return (control: any) => {
      return control.value === fromTime ? { timeDisabled: true } : null;
    };
  }

  get c(): { [key: string]: AbstractControl } {
    return this.outOfDutyForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    this.isSubmitted = true;

    if (this.outOfDutyForm.invalid) {
      return;
    }

    const payload = {
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
      id: this.outOfDutyId ? this.outOfDutyId : '',
      empId: this.authUser.employeeId,
      fromDateTime: this.outOfDutyForm.value.fromTime,
      toDateTime: this.outOfDutyForm.value.toTime,
      fromLocId: this.outOfDutyForm.value.fromLocation,
      fromLoc: this.locationName,
      toLoc: this.outOfDutyForm.value.toLocation,
      date: this.outOfDutyForm.value.date.toISOString(),
      taskId: this.outOfDutyForm.value.project,
      taskNumber: this.transactionNumber,
      remark: this.outOfDutyForm.value.remark,
    };
    const formattedPayload = this.formatTime(payload);

    this.attendanceService
      .empODInsertUpdate(formattedPayload)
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

  formatTime(payload: EmpODInsertUpdate): EmpODInsertUpdate {
    const today = this.outOfDutyForm.value.date;
    const dateStr = this.datePipe.transform(today, 'yyyy-MM-dd');

    // Construct the complete date-time string
    const fromDate = `${dateStr} ${payload.fromDateTime}`;
    const toDate = `${dateStr} ${payload.toDateTime}`;

    payload.fromDateTime = this.datePipe.transform(
      fromDate,
      'yyyy-MM-dd HH:mm:ss'
    );
    payload.toDateTime = this.datePipe.transform(toDate, 'yyyy-MM-dd HH:mm:ss');

    return payload;
  }
}
