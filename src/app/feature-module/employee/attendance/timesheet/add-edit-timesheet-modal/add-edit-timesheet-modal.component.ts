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
import { AttendanceService } from '../../../attendance/attendance.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ProjectService } from '../../../projects/project.service';
import {
  ProjectData,
  TaskRecordData,
} from 'src/app/core/helpers/models/project.model';
import { SubLookUpModel } from 'src/app/core/helpers/models/common.model';
import { DatePipe } from '@angular/common';
import { EmpTimesheetInsertUpdate } from 'src/app/core/helpers/models/attendance.model';
import { TimesheetLookups } from 'src/app/core/helpers/constants/common.constant';
import { EmployeeService } from '../../../employees/employee.service';

@Component({
  selector: 'app-add-edit-timesheet-modal',
  templateUrl: './add-edit-timesheet-modal.component.html',
  styleUrl: './add-edit-timesheet-modal.component.scss',
})
export class AddEditTimesheetModalComponent implements OnInit {
  lookupId = TimesheetLookups.timesheetTypeLookUpId;
  isSubmitted = false;
  timesheetForm!: FormGroup;
  accountList: AccountDropDown[] = [];
  LocationList: AccountLocationDropDown[] = [];
  isEdit = false;
  minDate = new Date();
  time!: string;
  timesheetId!: string;
  authUser!: LoginUserData;
  transactionNumber!: string;
  projects: ProjectData[] = [];
  tasks: TaskRecordData[] = [];
  actionTypes: SubLookUpModel[] = [];

  private datePipe = inject(DatePipe);
  private toaster = inject(ToasterService);
  private attendanceService = inject(AttendanceService);
  private projectService = inject(ProjectService);
  private employeeService = inject(EmployeeService);
  readonly dialog = inject(MatDialog);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<AddEditTimesheetModalComponent>
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getProjectList();
    this.getActionType(this.lookupId);
    this.timesheetFormInit();

    if (this.data.id) {
      this.isEdit = true;
      this.getTimesheetByTimesheetId(this.data.id);
    }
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

  private getActionType(id: string): void {
    this.employeeService
      .getEmployeeTypeList(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.actionTypes = response.data.subLookUpList;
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
          }
        }
      });
  }

  getTransactionNumber(id: string): void {
    const task = this.tasks.find((x) => x.id === id);
    this.transactionNumber = task ? task.transactionNumber : '';
  }

  private getTimesheetByTimesheetId(id: string): void {
    this.attendanceService
      .getTimesheetByTimesheetId(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.timesheetId = response.data.id;
            this.getTaskList(response.data.projectId);
            this.timesheetForm.patchValue({
              date: new Date(response.data.timesheetDate),
              project: response.data.projectId,
              fromTime: this.datePipe.transform(
                response.data.fromDateTime,
                'hh:mm a',
                'UTC'
              ),
              toTime: this.datePipe.transform(
                response.data.toDateTime,
                'hh:mm a',
                'UTC'
              ),
              task: response.data.taskId,
              actionType: response.data.actionType,
              remark: response.data.remarks,
            });
          }
        }
      });
  }

  private timesheetFormInit(): void {
    this.timesheetForm = new FormGroup({
      date: new FormControl(this.minDate, Validators.required),
      fromTime: new FormControl('', Validators.required),
      toTime: new FormControl('', [Validators.required]),
      project: new FormControl('', [Validators.required]),
      task: new FormControl('', Validators.required),
      actionType: new FormControl('', Validators.required),
      remark: new FormControl('', Validators.required),
    });

    this.onFromTimeChange();
  }

  onFromTimeChange() {
    this.timesheetForm.get('fromTime')?.valueChanges.subscribe((fromTime) => {
      const toTimeControl = this.timesheetForm.get('toTime');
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
    return this.timesheetForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    this.isSubmitted = true;

    if (this.timesheetForm.invalid) {
      return;
    }

    const payload = {
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
      id: this.timesheetId ? this.timesheetId : '',
      employeeId: this.authUser.employeeId,
      fromTime: this.timesheetForm.value.fromTime,
      toTime: this.timesheetForm.value.toTime,
      date: this.timesheetForm.value.date.toISOString(),
      actionType: this.timesheetForm.value.actionType,
      taskId: this.timesheetForm.value.task,
      projectId: this.timesheetForm.value.project,
      taskNumber: this.transactionNumber,
      remark: this.timesheetForm.value.remark,
    };
    const formattedPayload = this.formatTime(payload);

    this.attendanceService
      .empTimesheetInsertUpdate(formattedPayload)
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

  formatTime(payload: EmpTimesheetInsertUpdate): EmpTimesheetInsertUpdate {
    const today = this.timesheetForm.value.date;
    const dateStr = this.datePipe.transform(today, 'yyyy-MM-dd');

    // Construct the complete date-time string
    const fromDate = `${dateStr} ${payload.fromTime}`;
    const toDate = `${dateStr} ${payload.toTime}`;

    payload.fromTime = this.datePipe.transform(fromDate, 'yyyy-MM-dd HH:mm:ss');
    payload.toTime = this.datePipe.transform(toDate, 'yyyy-MM-dd HH:mm:ss');

    return payload;
  }
}
