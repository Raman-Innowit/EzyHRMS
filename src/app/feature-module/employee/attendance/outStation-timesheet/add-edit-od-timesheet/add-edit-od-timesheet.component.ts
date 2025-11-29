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
import { AccountLocationDropDown } from 'src/app/core/helpers/models/account.model';
import { AttendanceService } from '../../../attendance/attendance.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import {
  ProjectData,
  TaskRecordData,
} from 'src/app/core/helpers/models/project.model';
import { SubLookUpModel } from 'src/app/core/helpers/models/common.model';
import { TimesheetLookups } from 'src/app/core/helpers/constants/common.constant';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';

@Component({
  selector: 'app-add-edit-od-timesheet',
  templateUrl: './add-edit-od-timesheet.component.html',
  styleUrl: './add-edit-od-timesheet.component.scss',
})
export class AddEditOdTimesheetComponent implements OnInit {
  lookupId = TimesheetLookups.timesheetTypeLookUpId;
  isSubmitted = false;
  outStationForm!: FormGroup;
  LocationList: AccountLocationDropDown[] = [];
  isEdit = false;
  minDate = new Date();
  time!: string;
  outStationId!: string;
  authUser!: LoginUserData;
  projects: ProjectData[] = [];
  tasks: TaskRecordData[] = [];
  actionTypes: SubLookUpModel[] = [];

  private toaster = inject(ToasterService);
  private attendanceService = inject(AttendanceService);
  private dropdownService = inject(DropdownService);
  readonly dialog = inject(MatDialog);
  locationName!: string;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<AddEditOdTimesheetComponent>
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getLocations(this.authUser.accountId);
    this.outStationFormInit();

    if (this.data.outStationData) {
      this.isEdit = true;
      this.outStationId = this.data.outStationData.id;
      this.patchFormValue(this.data.outStationData);
    }
  }

  private patchFormValue(data: any): void {
    this.outStationForm.patchValue({
      fromDate: new Date(data.fromDateTime),
      toDate: new Date(data.toDateTime),
      fromLocation: data.fromLocationId,
      toLocation: data.toLocationName,
      advance: data.advanceRequired,
      remark: data.remarks,
    });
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
            if (this.data.outStationData)
              this.getLocationName(this.data.outStationData.fromLocationId);
          }
        }
      });
  }

  private outStationFormInit(): void {
    this.outStationForm = new FormGroup({
      fromDate: new FormControl(this.minDate, Validators.required),
      toDate: new FormControl('', Validators.required),
      fromLocation: new FormControl('', [Validators.required]),
      toLocation: new FormControl('', [Validators.required]),
      advance: new FormControl('', Validators.required),
      remark: new FormControl('', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.outStationForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  getLocationName(id: string): void {
    const location = this.LocationList.find((x) => x.locationId === id);
    this.locationName = location ? location.locationName : '';
  }

  submit(): void {
    this.isSubmitted = true;

    if (this.outStationForm.invalid) {
      return;
    }

    const payload = {
      outstationId: this.outStationId ? this.outStationId : '',
      empId: this.authUser.employeeId,
      fromLocId: this.outStationForm.value.fromLocation,
      fromLocName: this.locationName,
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
      toLocName: this.outStationForm.value.toLocation,
      fromDateTime: this.outStationForm.value.fromDate,
      toDateTime: this.outStationForm.value.toDate,
      remark: this.outStationForm.value.remark,
      amountRequired: this.outStationForm.value.advance,
    };

    this.attendanceService
      .empOutstationInsertUpdate(payload)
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
