import { Component, inject, Inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { catchError, EMPTY, map, Observable, startWith, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { LeadService } from '../../lead.service';
import {
  CompanyDomainLookUps,
  LeadCompanyCategoryLookUps,
} from 'src/app/core/helpers/constants/common.constant';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import {
  CityModel,
  CountryModel,
  StateModel,
} from 'src/app/core/helpers/models/common.model';

@Component({
  selector: 'app-add-company',
  templateUrl: './add-company.component.html',
  styleUrl: './add-company.component.scss',
})
export class AddCompanyComponent implements OnInit {
  companyForm!: UntypedFormGroup;
  public companyDomain: any[] = [];
  public category: any[] = [];
  countries: CountryModel[] = [];
  filteredCountries!: Observable<CountryModel[]>;
  filteredStates!: Observable<StateModel[]>;
  filteredCities!: Observable<CityModel[]>;
  states: StateModel[] = [];
  cities: CityModel[] = [];
  companyAddressForm!: FormGroup;
  isAddressSubmitted: boolean = false;
  todayDate: any;
  public companyId: string = '';
  public accountId: string = '';
  public locationId: string = '';
  public accountName: string = '';
  public dropdownService = inject(DropdownService);
  constructor(
    public dialogRef: MatDialogRef<AddCompanyComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: UntypedFormBuilder,
    private leadService: LeadService,
    private toast: ToasterService
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
    this.accountName = userData.accountName;
  }

  ngOnInit(): void {
    this.createForm();
    this.getLeadCompanyDomain();
    this.getLeadCompanyCategory();
    this.getCountries();
    this.onCountryFocus();
    this.onStateFocus();
    this.onCityFocus();
  }

  onCountryFocus(): void {
    this.filteredCountries = this.d['countryId']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._countryFilter(value ? value : ''))
    );
  }

  onStateFocus(): void {
    this.filteredStates = this.d['stateId']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._stateFilter(value ? value : ''))
    );
  }

  onCityFocus(): void {
    this.filteredCities = this.d['cityId']?.valueChanges.pipe(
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
      this.getStates(item.countryId);
    }
  }

  onStateSelected(value: string): void {
    const selectedState = value;
    const item = this.states.find(
      (option) => option.stateName === selectedState
    );
    if (item) {
      this.getCities(item.stateId);
    }
  }

  onCitySelected(value: string): void {
    const selectedCity = value;
    const item = this.cities.find((option) => option.cityName === selectedCity);
    console.log(item?.cityId);
  }

  createForm() {
    this.companyForm = this.fb.group({
      locationName: [this.data?.locationName || '', [Validators.required]],
      accountName: [this.data?.accountName || '', [Validators.required]],
      // companyCode:  [this.data?.companyCode || '', [Validators.required]],
      countryId: [this.data?.countryId || '', [Validators.required]],
      countryName: [this.data?.countryName || ''],
      stateId: [this.data?.stateId || '', [Validators.required]],
      stateName: [this.data?.stateName || ''],
      cityId: [this.data?.cityId || '', [Validators.required]],
      cityName: [this.data?.cityName || ''],
      companyAddress: [this.data?.companyAddress || '', [Validators.required]],
      email: [this.data?.email || '', [Validators.required]],
      phone: [this.data?.phone || '', [Validators.required]],
      contactPersonName: [
        this.data?.contactPersonName || '',
        [Validators.required],
      ],
      companyName: [this.data?.companyName || '', [Validators.required]],
      category: [this.data?.category || '', [Validators.required]],
      rating: [this.data?.rating || '', [Validators.required]],
      googleMapsURL: [this.data?.googleMapsURL || '', [Validators.required]],
      companyWebsite: [this.data?.companyWebsite || '', [Validators.required]],
      companyDomain: [this.data?.companyDomain || '', [Validators.required]],
      companylinkedin: [
        this.data?.companylinkedin || '',
        [Validators.required],
      ],
      companyinstagram: [
        this.data?.companyinstagram || '',
        [Validators.required],
      ],
      companyfacebook: [
        this.data?.companyfacebook || '',
        [Validators.required],
      ],
      companyyoutube: [this.data?.companyyoutube || '', [Validators.required]],
      companytwitter: [this.data?.companytwitter || '', [Validators.required]],
      companywhatsapp: [
        this.data?.companywhatsapp || '',
        [Validators.required],
      ],
      pinterest: [this.data?.pinterest || '', [Validators.required]],
    });
  }
  submit() {
    let localData = JSON.parse(localStorage.getItem('authObj') || '');
    const formData = {
      userId: localData.employeeId,
      id: this.data?.id || '',
      ContactPersonName: this.companyForm.value?.ContactPersonName,
      accountId: localData?.accountId,
      locationName: this.companyForm.value?.locationName,
      accountName: localData?.accountName,
      // locationId: localData?.locationId,
      locationId: localData?.employeeLocation[0]?.locationId,
      // companyCode: this.companyForm.value?.companyCode,
      countryId: this.companyForm.value?.countryId,
      countryName: this.countries.find(
        (e: any) => e?.countryId === this.companyForm.value?.countryId
      )?.countryName,
      stateId: this.companyForm.value?.stateId,
      stateName: this.states.find(
        (e: any) => e?.stateId === this.companyForm.value?.stateId
      )?.stateName,
      cityId: this.companyForm.value?.cityId,
      cityName: this.cities.find(
        (e: any) => e?.cityId === this.companyForm.value?.cityId
      )?.cityName,

      companyAddress: this.companyForm.value?.companyAddress,
      email: this.companyForm.value?.email,
      phone: this.companyForm.value?.phone,
      contactPersonName: this.companyForm.value?.contactPersonName,
      companyName: this.companyForm.value?.companyName,
      category: this.companyForm.value?.category,
      rating: this.companyForm.value?.rating,
      googleMapsURL: this.companyForm.value?.googleMapsURL,
      companyWebsite: this.companyForm.value?.companyWebsite,
      companyDomain: this.companyForm.value?.companyDomain,
      companylinkedin: this.companyForm.value?.companylinkedin,
      companyinstagram: this.companyForm.value?.companyinstagram,
      companyfacebook: this.companyForm.value?.companyfacebook,
      companyyoutube: this.companyForm.value?.companyyoutube,
      companytwitter: this.companyForm.value?.companytwitter,
      companywhatsapp: this.companyForm.value?.companywhatsapp,
      pinterest: this.companyForm.value?.pinterest,
    };
    if(this.data?.accountId)
      {
        this.leadService
    .updateCompany(formData)
    .pipe(
      catchError((error) => {
        console.error('Error updating lead:', error);
        alert(error.message || 'Failed to update Company.');
        return EMPTY;
      }),
      take(1)
    )
    .subscribe((res: any) => {
      if (res?.statusCode <= 399) {

        this.dialogRef.close(true);
        this.toast.typeSuccess(
          res?.data?.message || 'Lead updated successfully!'
        );
      }
    });
} else
{
    this.leadService
      .addCompany(formData)
      .pipe(
        catchError((error) => {
          alert(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 399) {
          this.dialogRef.close(true);
          this.toast.typeSuccess(res?.data?.message);
        } else {
          this.toast.typeError(res?.data?.message);
        }
      });
  }
}
  getLeadCompanyDomain() {
    let lookUpId = CompanyDomainLookUps.domainLookUpId;
    this.leadService
      .getSubLookUpById(lookUpId)
      .pipe()
      .subscribe((res) => {
        this.companyDomain = res?.data.subLookUpList;
      });
  }

  getLeadCompanyCategory() {
    let lookUpId = LeadCompanyCategoryLookUps.categoryLookUpId;
    this.leadService
      .getSubLookUpById(lookUpId)
      .pipe()
      .subscribe((res) => {
        this.category = res?.data.subLookUpList;
      });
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
  get d(): { [key: string]: AbstractControl } {
    return this.companyForm.controls;
  }
}
