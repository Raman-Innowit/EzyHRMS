import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { CountryModel, StateModel, CityModel} from 'src/app/core/helpers/models/common.model';
import { UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { LeadService } from '../../crm/leads/lead.service';
import { ConsultancyAgencyService } from '../consultancy-agency.service';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Consultant } from 'src/app/core/helpers/models/team.model';
@Component({
  selector: 'app-consultant-agency-add',
  templateUrl: './consultant-agency-add.component.html',
  styleUrl: './consultant-agency-add.component.scss',
})
export class ConsultantAgencyAddComponent implements OnInit {
  countries: CountryModel[] = [];
  states: StateModel[] = [];
  cities: CityModel[] = [];
  companyForm!: UntypedFormGroup;
  public consultant: Array<Consultant> = [];
  dataSource!: MatTableDataSource<Consultant>;
  public totalPages = 0;
  public searchDataValue = '';
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  constructor(
    public dialogRef: MatDialogRef<ConsultantAgencyAddComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: UntypedFormBuilder,
    private toast: ToasterService,
    private leadService: LeadService,
    private dropdownService: DropdownService,
    private consultancyService: ConsultancyAgencyService
  ) {}
  ngOnInit(): void {
    this.createForm();
    this.getCountries();
    if (this.data?.venderId) {
      this.getStates(this.data?.countryId);
      this.getCities(this.data?.stateId);
    }

    if (this.data?.venderId) {
      this.patchFormValues();
    }
  }

  createForm() {
    this.companyForm = this.fb.group({
      userId: [this.data?.userId || ''],
      venderId: [this.data?.venderId || ''],
      contactPersonName: [
        this.data?.contactPersonName || '',
        [Validators.required],
      ],
      venderName: [this.data?.venderName || '', [Validators.required]],
      email: [this.data?.email || '', [Validators.required, Validators.email]],
      phone: [this.data?.phone || '', [Validators.required]],
      countryId: [this.data?.countryId || '', [Validators.required]],
      countryName: [this.data?.countryName || ''],
      stateId: [this.data?.stateId || '', [Validators.required]],
      stateName: [this.data?.stateName || ''],
      cityId: [this.data?.cityId || '', [Validators.required]],
      cityName: [this.data?.cityName || ''],
      venderAddress: [this.data?.venderAddress || '', [Validators.required]],
      hrmsAccess:[this.data?.hrmsAccess||false],
      password:[this.data?.password || ''],
      // confirmPassword:[this.data?.confirmPassword || ''],
    });
  }
  hrmsAccess(event:any){
    if(event?.checked){
      this.companyForm.get('password')?.setValidators([Validators.required]);
      this.companyForm.get('password')?.updateValueAndValidity();
      // this.companyForm.get('confirmPassword')?.setValidators([Validators.required])
      // this.companyForm.get('confirmPassword')?.updateValueAndValidity();
    }else{
      this.companyForm.get('password')?.clearValidators();
      this.companyForm.get('password')?.updateValueAndValidity();
      // this.companyForm.get('confirmPassword')?.clearValidators();
      // this.companyForm.get('confirmPassword')?.updateValueAndValidity();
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

  submit() {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }
    const localData = JSON.parse(localStorage.getItem('authObj') || '');
    let payload = {
      venderId: this.data?.venderId || '',
      userId: localData?.employeeId,
      accountId: localData?.accountId,
      accountName: localData?.accountName,
      locationId: localData?.employeeLocation[0]?.locationId,
      locationName: localData?.employeeLocation[0]?.locationName,
      venderName: this.companyForm.value?.venderName,
      contactPersonName: this.companyForm.value?.contactPersonName,
      email: this.companyForm.value?.email,
      phone: this.companyForm.value?.phone,
      hrmsAccess:this.companyForm.value?.hrmsAccess,
      password:this.companyForm.value?.password,
      venderAddress: this.companyForm.value?.venderAddress,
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
    };
    if (this.data?.venderId) {
      this.consultancyService
        .updateAgencyDetails(payload)
        .pipe(
          catchError((error) => {
            console.error('Error updating vender:', error);
            alert(error.message || 'Failed to update vender.');
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((res: any) => {
          if (res?.statusCode <= 399) {
            this.dialogRef.close(true);
            this.toast.typeSuccess(
              res?.data?.message || 'vender updated successfully!'
            );
          }
        });
    } else {
      this.consultancyService
        .addAgency(payload)
        .pipe(
          catchError((error) => {
            console.error('Error adding vender:', error);
            alert(error.message || 'Failed to add vender.');
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((res: any) => {
          if (res?.statusCode <= 399) {
            this.dialogRef.close(true);
            this.toast.typeSuccess(
              res?.data?.message || 'vender added successfully!'
            );
          }
        });
    }
  }

  patchFormValues(): void {
    this.companyForm.patchValue({
      venderId: this.data?.venderId,
      venderName: this.data?.venderName,
      contactPersonName: this.data?.contactPersonName,
      email: this.data?.email,
      phone: this.data?.phone,
      venderAddress: this.data?.venderAddress,
      countryId: this.data?.countryId,
      countryName: this.data?.countryName,
      stateId: this.data?.stateId,
      stateName: this.data?.stateName,
      cityId: this.data?.cityId,
      cityName: this.data?.cityName,
    });
  }

  public searchData(value: string): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.consultant = this.dataSource.filteredData;
  }
  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }
}
