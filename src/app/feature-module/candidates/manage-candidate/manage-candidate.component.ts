import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { CountryModel,StateModel,CityModel,StatusData} from 'src/app/core/helpers/models/common.model';
import { UntypedFormBuilder,UntypedFormGroup, Validators} from '@angular/forms';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CandidateService } from '../candidate.service';
import {CandidateConstant,CandidateModuleLookUps} from 'src/app/core/helpers/constants/common.constant';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import { StatusService } from 'src/app/core/services/status/status.service';
import {
  SearchCountryField,
  CountryISO,
  PhoneNumberFormat,
} from 'ngx-intl-tel-input';

@Component({
  selector: 'app-manage-candidate',
  templateUrl: './manage-candidate.component.html',
  styleUrl: './manage-candidate.component.scss',
})
export class ManageCandidateComponent implements OnInit {
  countries: CountryModel[] = [];
  states: StateModel[] = [];
  cities: CityModel[] = [];
  status: StatusData[] = [];
  subStatus: StatusData[] = [];
  userDetail: any;
  sourceList: any;
  attachment: any = '';
  candidateForm!: UntypedFormGroup;

  // separateDialCode = false;
  // SearchCountryField = SearchCountryField;
  // CountryISO = CountryISO;
  // PhoneNumberFormat = PhoneNumberFormat;
  // preferredCountries: CountryISO[] = [
  //   CountryISO.UnitedStates,
  //   CountryISO.UnitedKingdom,
  // ];
  constructor(
    public dialogRef: MatDialogRef<ManageCandidateComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: UntypedFormBuilder,
    private toast: ToasterService,
    private candidateService: CandidateService,
    private documentService: DocumentsService,
    private dropdownService: DropdownService,
    private statusService: StatusService
  ) {
    this.userDetail = JSON.parse(localStorage.getItem('authObj') || '');
  }
  ngOnInit(): void {
    console.log(this.data);

    this.getCountries();
    this.getSourceList();
    this.getStatusList();
    if (this.data?.candidateId) {
      this.getStates(this.data?.countryId);
      this.getCities(this.data?.stateId);
      this.getSubStatus(this.data.statusId);
    }
    this.createForm();
  }

  // changePreferredCountries() {
  //   this.preferredCountries = [CountryISO.India, CountryISO.Canada];
  // }

  createForm() {
    this.candidateForm = this.fb.group({
      firstName: [this.data?.firstName, [Validators.required]],
      lastName: [this.data?.lastName, [Validators.required]],
      email: [this.data?.email, [Validators.required, Validators.email]],
      phone: [this.data?.phone, [Validators.required]],
      phone2: [this.data?.phone2],
      countryId: [this.data?.countryId, [Validators.required]],
      stateId: [this.data?.stateId, [Validators.required]],
      cityId: [this.data?.cityId, [Validators.required]],
      jobTitle: [this.data?.jobTitle, [Validators.required]],
      skills: [this.data?.skills, [Validators.required]],
      experience: [this.data?.experience, [Validators.required]],
      address: [this.data?.address, [Validators.required]],
      source: [this.data?.source, [Validators.required]],
      ctc: [this.data?.ctc, [Validators.required]],
      etc: [this.data?.etc, [Validators.required]],
      noticePeriod: [this.data?.noticePeriod, [Validators.required]],
      statusId: [this.data?.statusId, [Validators.required]],
      subStatusId: [this.data?.subStatusId, [Validators.required]],
    });
  }

  private getStatusList(): void {
    let SubLookUpId = CandidateModuleLookUps.candidateModelLookUpId;
    this.status = [];
    this.statusService
      .getDropdownForStatusMasterListBySubLookUpId(SubLookUpId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.status = response?.data;
        }
      });
  }

  getSubStatus(id: number): void {
    this.subStatus = [];
    this.statusService
      .getDropdownForStatusMasterListByParentId(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.subStatus = response?.data;
        }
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

  getSourceList() {
    let lookupId = 'ad187583-dc94-449a-a66f-6cbe53c5e401';
    this.dropdownService.getSUbLookUpDropDownList(lookupId).subscribe((res) => {
      this.sourceList = res?.data;
    });
  }
  submit() {
    if (this.candidateForm.invalid) {
      this.candidateForm.markAllAsTouched();
      return;
    }

    if (this.data?.serviceRequestId && !this.attachment) {
      this.toast.typeError('Please add cv for candidate');
      return;
    }

    let formData = this.candidateForm.value;
    formData.countryName = this.countries.find(
      (e) => e.countryId == formData?.countryId
    )?.countryName;
    formData.stateName = this.states.find(
      (e) => e.stateId == formData?.stateId
    )?.stateName;
    formData.cityName = this.cities.find(
      (e) => e.cityId == formData?.cityId
    )?.cityName;
    formData.accountId = this.userDetail?.accountId;
    formData.accountName = this.userDetail?.accountName;
    formData.userId = this.userDetail?.employeeId;
    formData.locationName = this.userDetail?.employeeLocation[0]?.locationName;
    formData.locationId = this.userDetail?.employeeLocation[0]?.locationId;
    formData.serviceRequestId = this.data?.serviceRequestId || '';
    formData.noticePeriod = formData?.noticePeriod || '';

    if (this.data?.candidateId) {
      formData.candidateId = this.data?.candidateId;
      this.candidateService
        .updateCandidate(formData)
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((res: any) => {
          if (res?.statusCode < 399) {
            this.toast.typeSuccess('Candidate updated successfully');
            this.dialogRef.close(true);
          } else {
            this.toast.typeError(res?.message);
          }
        });
    } else {
      this.candidateService
        .addCandidate(formData)
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((res: any) => {
          if (res?.statusCode < 399) {
            this.toast.typeSuccess('Candidate added successfully');
            this.data.serviceRequestId
              ? this.uploadDocs(res)
              : this.dialogRef.close(true);
          } else {
            this.toast.typeError(res?.message);
          }
        });
    }
  }
  uploadDocs(res: any) {
    const formData = new FormData();
    formData.append('Documents', this.attachment, this.attachment?.name);
    formData.append('userId', this.userDetail?.employeeId);
    formData.append('RelatedToId', res.data?.candidateId);
    formData.append('RelatedTo', CandidateConstant.relatedTo);
    formData.append('RelatedToName', CandidateConstant.relatedToName);
    formData.append('AccountId', this.userDetail.accountId);
    formData.append(
      'LocationId',
      this.userDetail.employeeLocation[0].locationId
    );
    this.documentService
      .saveAndUpdateDocument(formData)
      .pipe(
        catchError((error: any) => {
          console.error('Error saving documents:', error);
          return EMPTY; // Gracefully handle error
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.toast.typeSuccess(
              response.data ? response.data.message : response.message,
              'Success'
            );
            this.dialogRef.close(true);
          } else {
            this.toast.typeError(
              response.data ? response.data.message : response.message,
              'Error'
            );
          }
        }
      });
  }

  onSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input && input.files?.length) {
      this.attachment = input.files[0];
    } else {
      this.attachment = '';
      return;
    }
  }
}
