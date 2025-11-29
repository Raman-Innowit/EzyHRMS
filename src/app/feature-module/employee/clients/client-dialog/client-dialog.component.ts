import { Component, inject, Inject } from '@angular/core';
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
import { catchError, EMPTY, map, Observable, startWith, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import {
  AccountDropDown,
  AccountLocationDropDown,
} from 'src/app/core/helpers/models/account.model';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { ClientService } from '../client.service';
import {
  CityModel,
  CountryModel,
  StateModel,
} from 'src/app/core/helpers/models/common.model';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-client-dialog',
  templateUrl: './client-dialog.component.html',
  styleUrl: './client-dialog.component.scss',
})
export class ClientDialogComponent {
  isSubmitted = false;
  clientForm!: FormGroup;
  teamId!: string;
  accountList: AccountDropDown[] = [];
  LocationList: AccountLocationDropDown[] = [];
  countries: CountryModel[] = [];
  filteredCountries!: Observable<CountryModel[]>;
  filteredStates!: Observable<StateModel[]>;
  filteredCities!: Observable<CityModel[]>;
  states: StateModel[] = [];
  cities: CityModel[] = [];
  countryId!: number;
  stateId!: number;
  cityId!: number;
  authUser!: LoginUserData;
  isEdit = false;
  accountName!: string;
  locationName!: string;
  clientId!: string;

  private dropdownService = inject(DropdownService);
  private toaster = inject(ToasterService);
  private clientService = inject(ClientService);
  readonly dialog = inject(MatDialog);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<ClientDialogComponent>
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getAccounts();
    this.clientFormInit();
    this.getCountries();
    this.onCountryFocus();
    this.onStateFocus();
    this.onCityFocus();

    if (this.data.id) {
      this.isEdit = true;
      this.getClientDataById(this.data.id);
    }
  }

  onCountryFocus(): void {
    this.filteredCountries = this.c['country']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._countryFilter(value ? value : ''))
    );
  }

  onStateFocus(): void {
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
      this.getCities(this.stateId);
    }
  }

  onCitySelected(value: string): void {
    const selectedCity = value;
    const item = this.cities.find((option) => option.cityName === selectedCity);
    if (item) {
      this.cityId = item.cityId;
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

  private getClientDataById(id: string): void {
    this.clientService
      .getClientById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.clientId = response.data.clientId;
            this.countryId = response.data.countryId;
            this.stateId = response.data.stateId;
            this.cityId = response.data.cityId;
            this.getLocations(response.data.accountId);
            this.clientForm.patchValue({
              firstName: response.data.firstName,
              lastName: response.data.lastName,
              email: response.data.email,
              phone: response.data.phone,
              location: response.data.locationId,
              account: response.data.accountId,
              companyName: response.data.companyName,
              companyAddress: response.data.companyAddress,
              country: response.data.countryName,
              state: response.data.stateName,
              city: response.data.cityName,
            });
            this.getStates(this.countryId);
            this.getCities(this.stateId);
          }
        }
      });
  }

  private clientFormInit(): void {
    this.clientForm = new FormGroup({
      firstName: new FormControl('', Validators.required),
      lastName: new FormControl('', Validators.required),
      email: new FormControl('', [Validators.required, Validators.email]),
      phone: new FormControl('', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
      location: new FormControl('', Validators.required),
      account: new FormControl('', Validators.required),
      companyName: new FormControl('', Validators.required),
      companyAddress: new FormControl('', Validators.required),
      country: new FormControl(''),
      state: new FormControl(''),
      city: new FormControl(''),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.clientForm.controls;
  }

  private getAccounts(): void {
    this.dropdownService
      .getAccountList()
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.accountList = response.data;
          }
        }
      });
  }

  private getLocations(id: string): void {
    this.dropdownService
      .getLocationList(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.LocationList = response.data;
          }
        }
      });
  }

  getAccountName(id: string): void {
    const account = this.accountList.find((x) => x.accountId === id);
    this.accountName = account ? account.accountName : '';
    this.getLocations(id);
  }

  getLocationName(id: string): void {
    const account = this.LocationList.find((x) => x.locationId === id);
    this.locationName = account ? account.locationName : '';
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    this.isSubmitted = true;

    if (this.clientForm.invalid) {
      return;
    }

    const payload = {
      clientId: this.clientId ? this.clientId : '',
      locationId: this.clientForm.value.location,
      accountId: this.clientForm.value.account,
      countryName: this.clientForm.value.country,
      stateName: this.clientForm.value.state,
      cityName: this.clientForm.value.city,
      companyAddress: this.clientForm.value.companyAddress,
      email: this.clientForm.value.email,
      phone: this.clientForm.value.phone,
      firstName: this.clientForm.value.firstName,
      lastName: this.clientForm.value.lastName,
      companyName: this.clientForm.value.companyName,
      locationName: this.locationName ? this.locationName : '',
      accountName: this.accountName ? this.accountName : '',
      userId: this.authUser.employeeId,
      countryId: this.countryId,
      stateId: this.stateId,
      cityId: this.cityId,
    };

    this.clientService
      .saveAndUpdateClient(payload)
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
