import { Component, inject, OnInit } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormControl,
  ValidatorFn,
  AbstractControl,
} from '@angular/forms';

import { catchError, EMPTY, map, Observable, startWith, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ActivatedRoute, Router } from '@angular/router';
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
import { CandidateAppInfoService } from 'src/app/core/services/candidate-app-info/candidate-app-info.service';
import { CandidateRecord } from 'src/app/core/helpers/constants/candidate.constant';

@Component({
  selector: 'app-add-candidate',
  templateUrl: './add-candidate.component.html',
  styleUrl: './add-candidate.component.scss',
})
export class AddCandidateComponent {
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
  candidateId!: string;
  maxDate = new Date();
  authUser!: LoginUserData;

  public router = inject(Router);
  public dropdownService = inject(DropdownService);
  public candidateService = inject(CandidateService);
  public candidateAppInfoService = inject(CandidateAppInfoService);
  public toast = inject(ToasterService);
  public activateRoute = inject(ActivatedRoute);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    this.activateRoute.params.subscribe((data: any) => {
      this.candidateId = data['id'];

      if (this.candidateId) {
        this.fetchCandiadteDeytailsById(this.candidateId);
      }
    });

    this.accountId = this.authUser.accountId;
    this.locationId = this.authUser.employeeLocation[0].locationId;
    this.initaddCandidateForm();
    this.getLocations();
    this.getStates(101);
    this.getSalutations();
    this.onPresentStateFocus();
    this.onPresentCityFocus();
    this.onPermanentStateFocus();
    this.onPermanentCityFocus();
    this.addCandidateForm
      .get('presentAddress')
      ?.valueChanges.subscribe((val) => {
        if (this.addCandidateForm.get('sameAsPresent')?.value) {
          this.addCandidateForm.get('permanentAddress')?.patchValue(val);
        }
      });
  }

  fetchCandiadteDeytailsById(id: string): void {
    this.candidateAppInfoService
      .getCandidateDetailById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 399) {
          if (res.data) {
            this.patchFormValue(res.data);
          }
        }
      });
  }

  patchFormValue(data: CandidateRecord): void {
    this.addCandidateForm.patchValue({
      salutation: data.salutation,
      FirstName: data.firstName,
      middleName: data.middleName,
      shortName: data.shortName,
      LastName: data.lastName,
      fatherName: data.fatherName,
      motherName: data.motherName,
      sameAsPresent: false, // Set appropriately if needed
      maritalStatus: data.maritalStatus,
      employmentSpouseStatus: data.spouseName,
      bankAccountNumber: data.bankAccountNo,
      bankName: data.bankName,
      ifscCode: data.bankIFSCCode,
      panNumber: data.panCardNumber,
      adharCardNumber: data.adharCardNumber,
      email: data.email,
      mobile: data.mobile,
      dateOfBirth: data.dateOfBirth,
      gender: data.sex,
      presentAddress: {
        resNo: data.presentAddress.resNo,
        resName: data.presentAddress.resName,
        street: data.presentAddress.street,
        locality: data.presentAddress.locality,
        city: data.presentAddress.city,
        state: data.presentAddress.state,
        pincode: data.presentAddress.pincode,
      },
      permanentAddress: {
        resNo: data.permanentAddress.resNo,
        resName: data.permanentAddress.resName,
        street: data.permanentAddress.street,
        locality: data.permanentAddress.locality,
        city: data.permanentAddress.city,
        state: data.permanentAddress.state,
        pincode: data.permanentAddress.pincode,
      },
    });
  }

  onPresentStateFocus(): void {
    this.filteredStates = this.d['state']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._stateFilter(value ? value : ''))
    );
  }

  onPresentCityFocus(): void {
    this.filteredCities = this.d['city']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._cityFilter(value ? value : ''))
    );
  }

  onPermanentStateFocus(): void {
    this.filteredStates = this.p['state']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._stateFilter(value ? value : ''))
    );
  }

  onPermanentCityFocus(): void {
    this.filteredCities = this.p['city']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._cityFilter(value ? value : ''))
    );
  }

  onSameAsPresentChange() {
    const present = this.addCandidateForm.get('presentAddress')?.value;
    const permanent = this.addCandidateForm.get('permanentAddress');

    if (this.addCandidateForm.get('sameAsPresent')?.value) {
      permanent?.patchValue(present);
      permanent?.disable(); // Optional: to prevent editing
    } else {
      permanent?.reset();
      permanent?.enable();
    }
  }

  private getCountries(): void {
    this.dropdownService
      .getCountriesDropdownList()
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.countries = response.data;
        }
      });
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

  private _countryFilter(value: string): CountryModel[] {
    const filterValue = value ? value.toLowerCase() : '';
    return this.countries.filter((option) =>
      option.countryName.toLowerCase().includes(filterValue)
    );
  }

  private _stateFilter(value: string): StateModel[] {
    const filterValue = value ? value.toLowerCase() : '';
    return this.states.filter((option) =>
      option.stateName.toLowerCase().includes(filterValue)
    );
  }

  private _cityFilter(value: string): CityModel[] {
    const filterValue = value ? value.toLowerCase() : '';
    return this.cities.filter((option) =>
      option.cityName.toLowerCase().includes(filterValue)
    );
  }

  onCountrySelected(value: string): void {
    const selectedCountry = value;
    const item = this.countries.find(
      (option) => option.countryName === selectedCountry
    );
    if (item) {
      this.countryId = item.countryId;
      this.getStates(this.countryId);
    }
  }

  onStateSelected(value: string): void {
    const selectedState = value;
    const item = this.states.find(
      (option) => option.stateName === selectedState
    );
    if (item) {
      this.stateId = item.stateId;
      this.getCities(item.stateId);
    }
  }

  onCitySelected(value: string): void {
    const selectedCity = value;
    const item = this.cities.find((option) => option.cityName === selectedCity);
    if (item) {
      this.cityId = item.cityId;
    }
  }

  getStates(countryId: number): void {
    this.dropdownService
      .getStatesDropdownList(countryId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.states = response.data;
        }
      });
  }

  getCities(stateId: number): void {
    this.dropdownService
      .getCitiesDropdownList(stateId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.cities = response.data;
        }
      });
  }

  initaddCandidateForm(): void {
    this.addCandidateForm = new FormGroup({
      salutation: new FormControl('', [Validators.required]),
      FirstName: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
      ]),
      middleName: new FormControl('', [this.noWhitespaceValidator()]),
      shortName: new FormControl('', [this.noWhitespaceValidator()]),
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
      sameAsPresent: new FormControl(''),
      maritalStatus: new FormControl('', [Validators.required]),
      employmentSpouseStatus: new FormControl(''),
      bankAccountNumber: new FormControl('', [Validators.required]),
      bankName: new FormControl('', [Validators.required]),
      ifscCode: new FormControl('', [Validators.required]),
      panNumber: new FormControl('', [Validators.required]),
      location: new FormControl('', [Validators.required]),
      adharCardNumber: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validators.email]),
      mobile: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
      dateOfBirth: new FormControl('', Validators.required),
      gender: new FormControl('', [Validators.required]),
      presentAddress: new FormGroup({
        resNo: new FormControl('', Validators.required),
        resName: new FormControl('', [
          Validators.required,
          this.noWhitespaceValidator(),
        ]),
        street: new FormControl('', Validators.required),
        locality: new FormControl('', Validators.required),
        city: new FormControl('', Validators.required),
        state: new FormControl('', Validators.required),
        pincode: new FormControl('', Validators.required),
      }),
      permanentAddress: new FormGroup({
        resNo: new FormControl('', Validators.required),
        resName: new FormControl('', [
          Validators.required,
          this.noWhitespaceValidator(),
        ]),
        street: new FormControl('', Validators.required),
        locality: new FormControl('', Validators.required),
        city: new FormControl('', Validators.required),
        state: new FormControl('', Validators.required),
        pincode: new FormControl('', Validators.required),
      }),
    });

    this.setupMaritalStatusWatcher();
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

  setupMaritalStatusWatcher(): void {
    this.addCandidateForm
      .get('maritalStatus')
      ?.valueChanges.subscribe((status) => {
        const spouseControl = this.addCandidateForm.get(
          'employmentSpouseStatus'
        );

        if (status === 'married') {
          spouseControl?.setValidators([Validators.required]);
        } else {
          spouseControl?.clearValidators();
        }

        spouseControl?.updateValueAndValidity();
      });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.addCandidateForm.controls;
  }

  get d() {
    return (this.addCandidateForm.get('presentAddress') as FormGroup).controls;
  }

  get p() {
    return (this.addCandidateForm.get('permanentAddress') as FormGroup)
      .controls;
  }

  submit() {
    this.isSubmitted = true;
    if (this.addCandidateForm.invalid) {
      this.addCandidateForm.markAllAsTouched();
      return;
    }

    const payload = {
      firstName: this.addCandidateForm.value?.FirstName,
      lastName: this.addCandidateForm.value?.LastName,
      workType: this.addCandidateForm.value?.workType,
      officialEmail: this.addCandidateForm.value?.officialEmail,
      personalEmail: this.addCandidateForm.value?.personalEmail,
      officialContact: this.addCandidateForm.value?.officeContact,
      personalContact: this.addCandidateForm.value?.personalContact,
      dateOfJoining: this.addCandidateForm.value?.JoinDate,
      dateOfBirth: this.addCandidateForm.value?.dateOfBirth,
      locationId: this.addCandidateForm.value?.location,
      departmentId: this.addCandidateForm.value?.DepartmentId,
      designationId: this.addCandidateForm.value?.Designation,
      address: this.addCandidateForm.value?.address,
      uniqueEmpCode: this.addCandidateForm.value?.uniqueEmpCode || '',
      gender: this.addCandidateForm.value?.gender,
      roleId: this.addCandidateForm.value?.roleId,
      reportManagerId: this.addCandidateForm.value?.ReportManager,
      companyId: this.addCandidateForm.value?.CompanyId,
      employeeTypeId: this.addCandidateForm.value?.employeeType,
      employeeTypeName: this.employeeTypeList.find(
        (e: any) => e.subLookUpId == this.addCandidateForm.value?.employeeType
      )?.subLookUpName,
      companyName: this.accountList.find(
        (e) => e.accountId === this.addCandidateForm.value?.CompanyId
      )?.accountName,
      locationName: this.locationList.find(
        (e) => e.locationId === this.addCandidateForm.value?.location
      )?.locationName,
      departmentName: this.department.find(
        (e) => e.departmentId === this.addCandidateForm.value?.DepartmentId
      )?.departmentName,
      designationName: this.designation.find(
        (e) => e.designationId === this.addCandidateForm.value?.Designation
      )?.designationName,
      reportManagerName:
        this.employeeList.find(
          (e) => e.employeeId === this.addCandidateForm.value?.ReportManager
        )?.employeeName || '',
      accountId: this.authUser.accountId,
      accountName: this.authUser.accountName,
      countryId: this.countryId,
      countryName: this.addCandidateForm.value?.country,
      stateId: this.stateId,
      stateName: this.addCandidateForm.value?.state,
      cityId: this.cityId,
      cityName: this.addCandidateForm.value?.city,
      userId: this.authUser.employeeId,
    };
    // this.empService
    //   .addEmployee(payload)
    //   .pipe(
    //     catchError((error) => {
    //       alert(error);
    //       return EMPTY;
    //     }),
    //     take(1)
    //   )
    //   .subscribe((res: any) => {
    //     if (res?.statusCode < 399) {
    //       this.toast.typeSuccess('Employee added successfully');
    //       this.router.navigate(['/admin/employees/employee-list']);
    //     } else {
    //       this.toast.typeError(res?.message);
    //     }
    //   });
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
