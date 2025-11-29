import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { CountryModel, StateModel, CityModel } from 'src/app/core/helpers/models/common.model';
import { FormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { OutsourceService } from '../outsource.service';

@Component({
  selector: 'app-outsource-client-add',
  templateUrl: './outsource-client-add.component.html',
  styleUrl: './outsource-client-add.component.scss',
})
export class OutsourceClientAddComponent implements OnInit {
  countries: CountryModel[] = [];
  states: StateModel[] = [];
  cities: CityModel[] = [];
  userDetail: any
  locationList: any
  clientForm!: UntypedFormGroup;
  constructor(public dialogRef: MatDialogRef<OutsourceClientAddComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: UntypedFormBuilder,
    private toast: ToasterService,
    private outsourceService: OutsourceService,
    private dropdownService: DropdownService,
  ) {
    this.userDetail = JSON.parse(localStorage.getItem('authObj') || '')
  }
  ngOnInit(): void {
    this.createForm();
    this.getLocationList();
    this.getCountries();
    if (this.data?.clientId) {
      this.getStates(this.data?.countryId)
      this.getCities(this.data?.stateId);
      this.updateContactDetail(this.data?.requestParam);
     
    }    
  }

  createForm() {
    this.clientForm = this.fb.group({
      locationId: [this.data?.locationId, [Validators.required]],
      clientName: [this.data?.clientName, [Validators.required]],
      email: [this.data?.email, [Validators.required]],
      phone: [this.data?.phone, [Validators.required]],
      countryId: [this.data?.countryId, [Validators.required]],
      stateId: [this.data?.stateId, [Validators.required]],
      cityId: [this.data?.cityId, [Validators.required]],
      clientAddress: [this.data?.clientAddress, [Validators.required]],
      rate: [this.data?.rate, [Validators.required]],
      paymentPeriod: [this.data?.paymentPeriod, [Validators.required]],
      replacementPeriod: [this.data?.replacementPeriod, [Validators.required]],
      // contactDetails: this.fb.array([
      //   this.fb.group({
      //     firstName: ['', [Validators.required]],
      //     lastName: ['', [Validators.required]],
      //     email: ['', [Validators.required, Validators.email]],
      //     phone: ['', [Validators.required]]

      //   })
      // ])
    });
  }
  get contactDetails(): FormArray {
    return this.clientForm.get('contactDetails') as FormArray;
  }

  addContactDetail(): void {
    this.contactDetails.push(this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]]
    }));
  }
  updateContactDetail(data: any) {
    if (data && data?.length) {
      this.contactDetails.clear();
      data.forEach((e: any) => {
        this.contactDetails.push(this.fb.group({
          id: [e?.id||null],
          firstName: [e?.firstName, [Validators.required]],
          lastName: [e?.firstName, [Validators.required]],
          email: [e?.email, [Validators.required]],
          phone: [e?.phone, [Validators.required]]
        }))
      });
    }
  }
  removeContactDetail(index: number): void {
    this.contactDetails.removeAt(index);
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
  getLocationList() {

    this.dropdownService.getLocationList(this.userDetail?.accountId).subscribe(res => {
      this.locationList = res?.data
    })
  }
  submit() {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      return
    }
    let formData = this.clientForm.value;
    formData.countryName = this.countries.find(e => e.countryId == formData?.countryId)?.countryName;
    formData.stateName = this.states.find(e => e.stateId == formData?.stateId)?.stateName;
    formData.cityName = this.cities.find(e => e.cityId == formData?.cityId)?.cityName;
    formData.accountId = this.userDetail?.accountId;
    formData.accountName = this.userDetail?.accountName;
    formData.userId = this.userDetail?.employeeId;
    formData.locationName = this.locationList.find((e: any) => e.locationId == formData?.locationId)?.locationName;
    if (this.data?.clientId) {
      formData.clientId = this.data?.clientId;
      // formData.contactDetails=this.getContactDetails();
      this.outsourceService.updateOutsourceClient(formData).pipe(catchError((error: any) => {
        return EMPTY;
      }),
        take(1)).subscribe((res: any) => {
          if (res?.statusCode < 399) {
            this.toast.typeSuccess('Client updated successfully')
            this.dialogRef.close(true)
          }else{
            this.toast.typeError(res?.message)

          }
        })
    } else {
      this.outsourceService.AddOutsourceClient(formData).pipe(catchError((error: any) => {
        return EMPTY;
      }),
        take(1)).subscribe((res: any) => {
          if (res?.statusCode < 399) {
            this.toast.typeSuccess('Client added successfully');
            this.dialogRef.close(true);
          }else{
            this.toast.typeError(res?.message)

          }
        })
    }
  }
  
  getContactDetails() {
    let data = this.clientForm.value.contactDetails;
    data = data.map((e: any) => ({
      id:e?.id||null,
      firstName: e?.firstName,
      lastName: e?.lastName,
      email: e?.email,
      phone: e?.phone,
      locationId: this.clientForm.value?.locationId,
      locationName: this.locationList.find((e: any) => e.locationId == this.clientForm.value?.locationId)?.locationName,
      accountId: this.userDetail?.accountId,
      accountName: this.userDetail?.accountName,
      relatedTo: this.data?.relatedTo || '',
      relatedToId: this.data?.relatedToId || this.data?.clientId ||'',
      relatedToName: this.data?.relatedToName || this.data?.clientName||'',
      userId: this.userDetail?.employeeId
    }))
    return data
  }
}
