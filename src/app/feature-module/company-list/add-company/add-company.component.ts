import { Component, inject, Inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { catchError, EMPTY, map, Observable, startWith, take } from 'rxjs';
import { CompanyListService } from '../company-list.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CompanyCategoryLookUps, CompanyDomainLookUps, LeadLookups } from 'src/app/core/helpers/constants/common.constant';
import { LeadService } from '../../crm/leads/lead.service';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import {
  CountryModel,
  StateModel,
  CityModel,
} from 'src/app/core/helpers/models/common.model';

@Component({
  selector: 'app-add-company',
  templateUrl: './add-company.component.html',
  styleUrl: './add-company.component.scss',
})
export class AddCompanyComponent implements OnInit {
  public companyDomain: any[] = [];
  categoryList: any[] =[];
  countries: CountryModel[] = [];
  filteredCountries!: Observable<CountryModel[]>;
  filteredStates!: Observable<StateModel[]>;
  filteredCities!: Observable<CityModel[]>;
  states: StateModel[] = [];
  cities: CityModel[] = [];
  companyForm!: UntypedFormGroup;
  public locationId: string = '';
  public accountId: string = '';
  todayDate: any;
  public dropdownService = inject(DropdownService);
  constructor(
    public dialogRef: MatDialogRef<AddCompanyComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: UntypedFormBuilder,
    private companyService: CompanyListService,
    private toast: ToasterService,
    private leadService: LeadService
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
     
    this.getCompanyCategory();
    this.getLeadCompanyDomain();
    this.createForm();
    this.getCountries();
    this.onCountryFocus();
    this.onStateFocus();
    this.onCityFocus();
    this.patchFormValue();
  }
  patchFormValue(): void{
    this.companyForm.patchValue({
      categoryName: this.data?.categoryId,
      city: this.data?.cityId,
      companyAddress: this.data?.companyAddress,
      companyName: this.data?.companyName,
      companyWebsite: this.data?.companyWebsite,
      companyfacebook: this.data?.companyfacebook,
      companyinstagram: this.data?.companyinstagram,
      companylinkedin: this.data?.companylinkedin,
      companytwitter: this.data?.companytwitter,
      companywhatsapp: this.data?.companywhatsapp,
      companyyoutube: this.data?.companyyoutube,
      contactPersonName: this.data?.contactPersonName,  
      country: this.data?.countryId,
      googleMapsURL: this.data?.googleMapsURL, 
      phone: this.data?.phone,
      pinterest: this.data?.pinterest,
      rating: this.data?.rating,
      state: this.data?.stateId,
      email: this.data?.email,
      categoryId: this.data?.categoryId,
      companyDomain: this.data?.companyDomain
      
    });
  }
 getCompanyCategory() {
    let lookUpId = CompanyCategoryLookUps.companyCategoryLookUpId;
    this.dropdownService
    .getSUbLookUpDropDownList(lookUpId)
    .pipe(
      catchError((error: any) => {
        return EMPTY;
      }),
      take(1)
    )
    .subscribe((response: any) => {
      if (response && response.message) {
        if (response.statusCode === 200) {
          this.categoryList = response.data;
        }
      }
    });
  }
  onCountryFocus(): void {
    this.filteredCountries = this.d['country']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._countryFilter(value ? value : ''))
    );
  }

  onStateFocus(): void {
    this.filteredStates = this.d['state']?.valueChanges.pipe(
      startWith(''),
      map((value) => this._stateFilter(value ? value : ''))
    );
  }

  onCityFocus(): void {
    this.filteredCities = this.d['city']?.valueChanges.pipe(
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
  
    // const selectedCity = value;
    const item = this.cities.find((option) => option.cityName === value);
    this.companyForm.get('city')?.setValue(item?.cityId)
  }

  createForm() {
    this.companyForm = this.fb.group({
      categoryId: [this.data?.categoryId || '', [Validators.required]],
      categoryName: [this.data?.categoryName || ''],
      // locationName: [this.data?.locationName || '', [Validators.required]],
      accountName: [this.data?.accountName || ''],
      country: [this.data?.countryId || '', [Validators.required]],
      countryName: [this.data?.countryName || ''],
      state: [this.data?.stateId || '', [Validators.required]],
      stateName: [this.data?.stateName || ''],
      city: [this.data?.cityId || '', [Validators.required]],
      cityName: [this.data?.cityName || ''],
      companyAddress: [this.data?.companyAddress || '', [Validators.required]],
      email: [this.data?.email || '', [Validators.required]],
      phone: [this.data?.phone || '', [ Validators.required, Validators.pattern(/^[0-9]{10}$/), ],],
      contactPersonName: [
        this.data?.contactPersonName || '',
        [Validators.required],
      ],
      companyName: [this.data?.companyName || '', [Validators.required]],
      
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

  get d(): { [key: string]: AbstractControl } {
    return this.companyForm.controls;
  }

  submit() {
    this.onCitySelected(this.companyForm.value?.city)
    if(this.companyForm.invalid){
      this.companyForm.markAllAsTouched();
      return
    }
    const localData = JSON.parse(localStorage.getItem('authObj') || '{}');
    const formData = {
      id: this.data?.id || '',
      userId: localData.employeeId,
      ContactPersonName: this.companyForm.value?.contactPersonName,
      accountId: localData?.accountId,
      locationName: this.companyForm.value?.locationName,
      accountName: localData.accountName,
      locationId: localData?.employeeLocation[0]?.locationId,
      state: this.companyForm.value?.state,
      country: this.companyForm.value?.country,
      city: this.companyForm.value?.city,
      companyAddress: this.companyForm.value?.companyAddress,
      email: this.companyForm.value?.email,
      phone: this.companyForm.value?.phone,
      contactPersonName: this.companyForm.value?.contactPersonName,
      companyName: this.companyForm.value?.companyName,
      
      rating: this.companyForm.value?.rating,
      googleMapsURL: this.companyForm.value?.googleMapsURL,
      companyWebsite: this.companyForm.value?.companyWebsite,
     
      companylinkedin: this.companyForm.value?.companylinkedin,
      companyinstagram: this.companyForm.value?.companyinstagram,
      companyfacebook: this.companyForm.value?.companyfacebook,
      companyyoutube: this.companyForm.value?.companyyoutube,
      companytwitter: this.companyForm.value?.companytwitter,
      companywhatsapp: this.companyForm.value?.companywhatsapp,
      pinterest: this.companyForm.value?.pinterest,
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
      categoryId: this.companyForm.value?.categoryId,
      
      categoryName:  this.categoryList.find(
       (e: any) => e?.subLookUpId === this.companyForm.value?.categoryId
      )?.subLookUpName,
      companyDomain:  this.companyDomain.find(
       (e: any) => e?.subLookUpId === this.companyForm.value?.companyDomain
      )?.subLookUpName,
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
    this.dropdownService
    .getSUbLookUpDropDownList(lookUpId)
    .pipe(
      catchError((error: any) => {
        return EMPTY;
      }),
      take(1)
    )
    .subscribe((response: any) => {
      if (response && response.message) {
        if (response.statusCode === 200) {
          this.companyDomain = response.data;
        }
      }
    });
  }
  // getLeadCategory() {
  //   let lookUpId = CompanyDomainLookUps.domainLookUpId;
  //   this.leadService
  //     .getCategoryId(categoryId)
  //     .pipe()
  //     .subscribe((res) => {
  //       this.companyDomain = res?.data?.subLookUpList;
  //     });
  // }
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
}
