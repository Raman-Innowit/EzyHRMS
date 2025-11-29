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
import { AttendanceService } from '../../../attendance/attendance.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { TravelModeLookUps } from 'src/app/core/helpers/constants/common.constant';
import { EmployeeService } from '../../../employees/employee.service';
import { SubLookUpModel } from 'src/app/core/helpers/models/common.model';

@Component({
  selector: 'app-expense-dialog',
  templateUrl: './expense-dialog.component.html',
  styleUrl: './expense-dialog.component.scss',
})
export class ExpenseDialogComponent implements OnInit {
  lookupId = TravelModeLookUps.travelModeLookUpId;
  isSubmitted = false;
  outOfDuties: any[] = [];
  outStations: any[] = [];
  travelModeList: SubLookUpModel[] = [];
  expenseForm!: FormGroup;
  isEdit = false;
  time!: string;
  expenseId!: string;
  authUser!: LoginUserData;
  selectedODValue: string = 'Select OD';
  selectedOutstationValue: string = 'Select OutStation';

  private toaster = inject(ToasterService);
  private attendanceService = inject(AttendanceService);
  private employeeService = inject(EmployeeService);
  readonly dialog = inject(MatDialog);
  locationName!: string;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<ExpenseDialogComponent>
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.expenseFormInit();
    this.expenseFormInit();
    this.getOutofDutyList();
    this.getOutStationList();
    this.getTravelList();
    if (this.data.expenseData) {
      this.isEdit = true;
      this.expenseId = this.data.expenseData.id;
      this.patchFormValue(this.data.expenseData);
    }
  }

  private getTravelList(): void {
    this.employeeService
      .getSubLookUpById(this.lookupId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.travelModeList = response.data;
          }
        }
      });
  }

  private patchFormValue(data: any): void {
    this.changeExpenseType(data.type);
    this.expenseForm.patchValue({
      expenseType: data.type,
      expenseDate: new Date(data.date),
      amountClaimed: data.amountClaim,
      travelMode: data.travelMode,
      distance: data.distance,
      hotelName: data.hotelName,
      fromDate: data.type === 'conveyance' ? '' : new Date(data.fromDate),
      toDate: data.type === 'conveyance' ? '' : new Date(data.toDate),
      billNo: data.billNumber,
      additionalAmount: data.additionalExpense,
      od: data.oD_Id,
      outStation: data.outstation_Id,
      remark: data.remark,
    });
  }

  private getOutofDutyList(): void {
    this.attendanceService
      .getODByEmpId(this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.outOfDuties = response.data;
            if (this.isEdit) {
              this.getOdName(this.data.expenseData.oD_Id);
            }
          }
        }
      });
  }

  private getOutStationList(): void {
    this.attendanceService
      .getOutstationByEmpId(this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.outStations = response.data;
            if (this.isEdit) {
              this.getOutstationName(this.data.expenseData.outstation_Id);
            }
          }
        }
      });
  }

  private expenseFormInit(): void {
    this.expenseForm = new FormGroup({
      expenseType: new FormControl('conveyance', Validators.required),
      expenseDate: new FormControl('', Validators.required),
      amountClaimed: new FormControl('', Validators.required),
      travelMode: new FormControl('', Validators.required),
      distance: new FormControl('', Validators.required),
      hotelName: new FormControl('', Validators.required),
      fromDate: new FormControl('', Validators.required),
      toDate: new FormControl('', Validators.required),
      billNo: new FormControl('', Validators.required),
      additionalAmount: new FormControl(''),
      od: new FormControl('', Validators.required),
      outStation: new FormControl('', Validators.required),
      remark: new FormControl('', Validators.required),
    });

    this.changeExpenseType(this.c['expenseType'].value);
  }

  get c(): { [key: string]: AbstractControl } {
    return this.expenseForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  changeExpenseType(value: string): void {
    if (value === 'conveyance') {
      this.c['travelMode'].setValidators([Validators.required]);
      this.c['travelMode'].updateValueAndValidity();

      this.c['distance'].setValidators([Validators.required]);
      this.c['distance'].updateValueAndValidity();

      this.c['hotelName'].setValidators(null);
      this.c['hotelName'].updateValueAndValidity();

      this.c['fromDate'].setValidators(null);
      this.c['fromDate'].updateValueAndValidity();

      this.c['toDate'].setValidators(null);
      this.c['toDate'].updateValueAndValidity();
    } else {
      this.c['hotelName'].setValidators([Validators.required]);
      this.c['hotelName'].updateValueAndValidity();

      this.c['fromDate'].setValidators([Validators.required]);
      this.c['fromDate'].updateValueAndValidity();

      this.c['toDate'].setValidators([Validators.required]);
      this.c['toDate'].updateValueAndValidity();

      this.c['travelMode'].setValidators(null);
      this.c['travelMode'].updateValueAndValidity();

      this.c['distance'].setValidators(null);
      this.c['distance'].updateValueAndValidity();
    }
  }

  submit(): void {
    this.isSubmitted = true;
    console.log(this.expenseForm.controls);

    if (this.expenseForm.invalid) {
      this.toaster.typeError('Form is invalid!', 'Error');
      return;
    }

    const payload = {
      id: this.expenseId ? this.expenseId : '',
      type: this.expenseForm.value.expenseType,
      expenseDate: this.expenseForm.value.expenseDate,
      amountClaim: Number(this.expenseForm.value.amountClaimed),
      travelMode: this.expenseForm.value.travelMode,
      isBillAttached: false,
      distance: Number(this.expenseForm.value.distance),
      odId: this.expenseForm.value.od,
      employeeId: this.authUser.employeeId,
      outstationId: this.expenseForm.value.outStation,
      remark: this.expenseForm.value.remark,
      hotelName: this.expenseForm.value.hotelName,
      fromDate: this.expenseForm.value.fromDate,
      toDate: this.expenseForm.value.toDate,
      additionalExpense: Number(this.expenseForm.value.additionalAmount),
      billNumber: Number(this.expenseForm.value.billNo),
    };

    this.attendanceService
      .addUpdateExpense(payload)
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

  selectOd(event: any, control: string) {
    if (control === 'od') {
      this.selectedODValue = event?.toLocationName;
      this.c[control]?.setValue(event?.id);
    } else {
      this.selectedOutstationValue = event?.toLocationName;
      this.c[control]?.setValue(event?.id);
    }
  }

  getOdName(id: string): void {
    const od = this.outOfDuties.find((x: any) => x.id === id);
    this.selectedODValue = od ? od.toLocationName : '';
  }

  getOutstationName(id: string): void {
    const outstation = this.outStations.find((x: any) => x.id === id);
    this.selectedOutstationValue = outstation ? outstation.toLocationName : '';
  }
}
