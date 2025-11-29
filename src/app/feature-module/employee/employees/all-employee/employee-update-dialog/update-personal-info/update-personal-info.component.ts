import { Component, inject, Inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { catchError, EMPTY, map, Observable, startWith, take } from 'rxjs';
import { EmployeeService } from '../../../employee.service';
import { EmployeeModal } from 'src/app/core/helpers/models/employee.modal';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import {
  CityModel,
  CountryModel,
  StateModel,
} from 'src/app/core/helpers/models/common.model';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';

@Component({
  selector: 'app-update-personal-info',
  templateUrl: './update-personal-info.component.html',
  styleUrl: './update-personal-info.component.scss',
})
export class UpdatePersonalInfoComponent implements OnInit {
  infoForm!: FormGroup;
  todayDate: Date = new Date();
  isSubmitted = false;
  employeeDetails!: EmployeeModal;
  authUser!: LoginUserData;
  countries: CountryModel[] = [];
  filteredCountries!: Observable<CountryModel[]>;
  filteredStates!: Observable<StateModel[]>;
  filteredCities!: Observable<CityModel[]>;
  states: StateModel[] = [];
  cities: CityModel[] = [];
  countryId!: number;
  stateId!: number;
  cityId!: number;

  private empService = inject(EmployeeService);
  private toasterService = inject(ToasterService);
  private dropdownService = inject(DropdownService);

  constructor(
    public dialogRef: MatDialogRef<UpdatePersonalInfoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    this.employeeDetails = this.data.data;
    this.infoFormInit();
    this.getCountries();
    this.onCountryFocus();
    this.onStateFocus();
    this.onCityFocus();
    if (this.employeeDetails) {
      this.fetchFormValue(this.employeeDetails);
    }
  }

  onCountryFocus(): void {
    this.filteredCountries = this.c['country']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._countryFilter(value ? value : ''))
    );
  }

  onStateFocus(): void {
    this.onCountrySelected(this.c['country'].value);
    this.filteredStates = this.c['state']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._stateFilter(value ? value : ''))
    );
  }

  onCityFocus(): void {
    this.filteredCities = this.c['city']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._cityFilter(value ? value : ''))
    );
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
    const item = this.states.find((option) => {
      option.stateName === selectedState;
    });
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

  fetchFormValue(data: EmployeeModal): void {
    this.infoForm.patchValue({
      firstName: data.firstName,
      lastName: data.lastName,
      officialEmail: data?.officialEmail,
      personalEmail: data?.personalEmail,
      officeContact: data?.officeContact,
      personalContact:data?.personalContact,
      nationality: data.nationality,
      religion: data.religion,
      passportNo: data.passportNo,
      passportExpiryDate:data?.passportExpiryDate? new Date(data.passportExpiryDate):'',
      maritalStatus: data.maritalStatus,
      employmentSpouseStatus: data.employmentSpouseStatus,
      dateOfBirth:data?.dateOfBirth? new Date(data.dateOfBirth):'',
      joinDate: data?.dateOfJoining?new Date(data.dateOfJoining):'',
      address: data.address,
      country: data.countryName,
      state: data.stateName,
      city: data.cityName,
    });

    this.getStates(data.countryId);
    this.getCities(data.stateId);
  }

  private infoFormInit(): void {
    this.infoForm = new FormGroup({
      firstName: new FormControl('', Validators.required),
      lastName: new FormControl('', Validators.required),
      officialEmail: new FormControl('', [Validators.email]),
      personalEmail: new FormControl('', [Validators.required,Validators.email]),
      officeContact: new FormControl(''),
      personalContact: new FormControl('', [ Validators.required,Validators.minLength(10),Validators.maxLength(15)]),
      nationality: new FormControl('', Validators.required),
      religion: new FormControl('', Validators.required),
      passportNo: new FormControl(''),
      passportExpiryDate: new FormControl(''),
      maritalStatus: new FormControl('', Validators.required),
      employmentSpouseStatus: new FormControl(''),
      dateOfBirth: new FormControl('', Validators.required),
      joinDate: new FormControl(''),
      address: new FormControl('', Validators.required),
      city: new FormControl('', Validators.required),
      state: new FormControl('', Validators.required),
      country: new FormControl('', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.infoForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  submit() {
    this.isSubmitted = true;
    if (this.infoForm.invalid) {
      this.infoForm.markAllAsTouched();
      return;
    }
    const empData = this.infoForm.value;
    const payload = {
      passportNo: empData.passportNo||'',
      passportExpiryDate: empData.passportExpiryDate||'',
      employeeContactNo: empData.phone,
      nationality: empData.nationality,
      religion: empData.religion,
      maritalStatus: empData.maritalStatus,
      employmentSpouseStatus: empData.employmentSpouseStatus||'None',
      dateOfBirth: empData.dateOfBirth,
      joinDate: empData.joinDate,
      address: empData.address,
      userId: this.authUser.employeeId,
      employeeId: this.employeeDetails.employeeId,
      firstName: empData.firstName,
      lastName: empData.lastName,
      officialEmail:empData?.officialEmail || '',
      personalEmail:empData?.personalEmail,
      officeContact:empData?.officeContact ||'',
      personalContact:empData?.personalContact,
      countryId: this.countryId,
      countryName: empData.country,
      stateId: this.stateId,
      stateName: empData.state,
      cityId: this.cityId,
      cityName: empData.city,
    };

    this.empService
      .updatePersonalInfo(payload)
      .pipe(
        catchError((error: any) => {
          this.toasterService.typeError(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode == 200) {
          this.dialogRef.close(true);
          this.toasterService.typeSuccess(res.message, 'Success');
        } else {
          this.toasterService.typeError(res.message, 'Error');
          return;
        }
      });
  }
}
