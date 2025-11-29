import { Component, inject, OnInit } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormControl,
  ValidatorFn,
  AbstractControl,
} from '@angular/forms';

import { catchError, EMPTY, Observable, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { Router } from '@angular/router';
import { AddRole, Roles } from 'src/app/core/helpers/models/role.model';
import {
  EmployeeTypeLookUps,
  SalutationLookUps,
} from 'src/app/core/helpers/constants/common.constant';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { Designation } from 'src/app/core/helpers/models/designation.model';
import {
  Department,
  Employee,
} from 'src/app/core/helpers/models/department.model';
import {
  AccountDropDown,
  AccountLocationDropDown,
} from 'src/app/core/helpers/models/account.model';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import {
  CityModel,
  CountryModel,
  StateModel,
} from 'src/app/core/helpers/models/common.model';
import { CandidateService } from 'src/app/core/services/candidate/candidate.service';
import { InfoDialogComponent } from 'src/app/shared/dialogs/info-dialog/info-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-interviewer-process',
  templateUrl: './interviewer-process.component.html',
  styleUrl: './interviewer-process.component.scss',
})
export class InterviewerProcessComponent implements OnInit {
  lookupId = EmployeeTypeLookUps.employeeTypeLookUpId;
  roleData!: AddRole;
  roleForm!: FormGroup;
  isSubmitted = false;
  isEdit = false;
  addCandidateForm!: FormGroup;
  accountId!: string;
  locationId!: string;

  accountList: AccountDropDown[] = [];
  locationList: AccountLocationDropDown[] = [];
  salutationList: any[] = [];
  employeeList: Employee[] = [];
  department: Department[] = [];
  role: Roles[] = [];
  designation: Designation[] = [];
  employeeTypeList: any[] = [];
  countries: CountryModel[] = [];
  filteredCountries!: Observable<CountryModel[]>;
  filteredStates!: Observable<StateModel[]>;
  filteredCities!: Observable<CityModel[]>;
  states: StateModel[] = [];
  cities: CityModel[] = [];
  countryId!: number;
  stateId!: number;
  cityId!: number;
  listData: any;
  data: any;
  empId: any;
  maxDate = new Date();
  tittle: string = 'Add Employee';
  authUser!: LoginUserData;

  public router = inject(Router);
  public dropdownService = inject(DropdownService);
  public candidateService = inject(CandidateService);
  public toast = inject(ToasterService);
  readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.initAddCandidateForm();
    this.getSalutations();
    this.getLocations();
  }

  private getSalutations(): void {
    const lookupId = SalutationLookUps.lookUpId;
    this.dropdownService
      .getSUbLookUpDropDownList(lookupId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.salutationList = response.data;
        }
      });
  }

  private getLocations(): void {
    const lookupId = 'C68E1B06-35A8-4400-8B10-3B3D1FAF23C9';
    this.dropdownService
      .getLocationList(lookupId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.locationList = response.data;
        }
      });
  }

  initAddCandidateForm(): void {
    this.addCandidateForm = new FormGroup({
      salutation: new FormControl('', [Validators.required]),
      FirstName: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
      ]),
      middleName: new FormControl(''),
      LastName: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
      ]),
      fatherName: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
      ]),
      motherName: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
      ]),
      maritalStatus: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validators.email]),
      mobile: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
      dateOfBirth: new FormControl('', Validators.required),
      gender: new FormControl('', [Validators.required]),
      location: new FormControl('', [Validators.required]),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.addCandidateForm.controls;
  }

  submit() {
    this.isSubmitted = true;
    if (this.addCandidateForm.invalid) {
      this.addCandidateForm.markAllAsTouched();
      return;
    }

    const payload = {
      salutation: this.addCandidateForm.value?.salutation,
      firstName: this.addCandidateForm.value?.FirstName,
      middleName: this.addCandidateForm.value?.middleName,
      lastName: this.addCandidateForm.value?.LastName,
      fatherName: this.addCandidateForm.value?.fatherName,
      motherName: this.addCandidateForm.value?.motherName,
      maritalStatus: this.addCandidateForm.value?.maritalStatus,
      email: this.addCandidateForm.value?.email,
      mobile: this.addCandidateForm.value?.mobile,
      dateOfBirth: this.addCandidateForm.value?.dateOfBirth,
      sex: this.addCandidateForm.value?.gender,
      locationId: this.addCandidateForm.value?.location,
      accountId: 'C68E1B06-35A8-4400-8B10-3B3D1FAF23C9',
    };

    this.candidateService
      .candidateRegisteration(payload)
      .pipe(
        catchError((error) => {
          alert(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 399) {
          this.toast.typeSuccess('Candidate added successfully');

          this.openDialog(res.data);
        } else {
          this.toast.typeError(res?.message);
          this.router.navigate(['/registration']);
        }
      });
  }

  openDialog(data: any): void {
    const dialogRef = this.dialog.open(InfoDialogComponent, {
      width: '500px',
      data: {
        title: `Important Note`,
        submitBtn: 'Continue',
        closeBtn: 'Close',
        data: data,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.router.navigate(['/candidate-login']);
      }
    });
  }

  goBack() {
    this.router.navigate(['/admin/employees/employee-list']);
  }

  public noWhitespaceValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const isWhitespace = (control.value || '').trim().length === 0;
      return !isWhitespace ? null : { whitespace: true };
    };
  }
}
