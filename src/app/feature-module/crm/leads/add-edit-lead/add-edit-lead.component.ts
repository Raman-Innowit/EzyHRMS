import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { Component, inject, Inject, signal } from '@angular/core';
import { AuthService, routes } from 'src/app/core/core.index';
import { datasModel } from '../../company/companies-grid/companies-grid.component';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import {
  CityModel,
  CountryModel,
  StateModel,
} from 'src/app/core/helpers/models/common.model';
import { BulkUploadLeadsComponent } from '../bulk-upload-leads/bulk-upload-leads.component';
import { LeadService } from '../lead.service';
import { FormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { AddCompanyComponent } from './add-company/add-company.component';
import { StatusData } from 'src/app/core/helpers/models/common.model';
import { StatusService } from 'src/app/core/services/status/status.service';
import { LeadLookups } from 'src/app/core/helpers/constants/common.constant';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { DatasModel } from 'src/app/feature-module/account/account-content-page/create-account/create-account.component';
import { EmployeeService } from 'src/app/feature-module/employee/employees/employee.service';
import { Employee } from 'src/app/core/helpers/models/department.model';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { AddEmployeelistComponent } from './add-employeelist/add-employeelist.component';
interface hoursData {
  data: string;
}
interface mailData {
  data: string;
}
@Component({
  selector: 'app-add-edit-lead',
  templateUrl: './add-edit-lead.component.html',
  styleUrl: './add-edit-lead.component.scss',
})
export class AddEditLeadComponent {
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;
  isEditMode: boolean = false;
  selectedStatus!: string;
  readonly announcer = inject(LiveAnnouncer);
  private empService = inject(EmployeeService);
  employeeList: Employee[] = [];
  readonly keywords = signal<string[]>([]);
  leadDetail: any;
  leadId: string = '';
  selectedPriority: string = 'Organization';
  public addLeadForm!: UntypedFormGroup;
  public routes = routes;
  filterValue: string = '';
  selected1 = '1';
  selected2 = '1';
  public assignToId: string = '';
  public userId: string = '';
  statusName!: string;
  status: StatusData[] = [];
  bsValue = new Date();
  bsRangeValue: Date[];
  maxDate = new Date();
  public selectedPeople: any = [];

  countries: CountryModel[] = [];
  states: StateModel[] = [];
  cities: CityModel[] = [];
  activeTab = 'activities';
  elem = document.documentElement;
  activeStep = 0;
  public filter = false;
  isFilterDropdownOpen: boolean = false;
  public selectedFieldSet = [0];
  public companyList: any[] = [];
  public companyListDropDown: any[] = [];
  public employees: any[] = [];
  public leadSource: any[] = [];
  public leadType: any[] = [];
  public leadPriority: any[] = [];
  public companyId: string = '';
  public accountId: string = '';
  userData: any;
  public locationId: string = '';
  public employeeId: string = '';
  countryList: any[] = []; // To store the list of countries
  private dropdownService = inject(DropdownService);

  constructor(
    public dialogRef: MatDialogRef<AddEditLeadComponent>,
    private dialog: MatDialog,
    private fb: FormBuilder,
    private leadService: LeadService,
    private toast: ToasterService,
    private statusService: StatusService,
   
    private authService: AuthService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.userData = this.authService.getUserDetail();
    this.maxDate.setDate(this.maxDate.getDate() + 7);
    this.bsRangeValue = [this.bsValue, this.maxDate];
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
    this.userId = userData.employeeId;
    this.assignToId = userData?.employeeId;
  }

  ngOnInit(): void {
    this.createForm();
    this.getCompany();
    this.getLeadSource();
    this.getLeadType();
    this.getLookupPriority();
    // this.getStatusList();
    this.getEmployeeMangerList(this.locationId);
    // this.getEmployeeList(this.accountId, this.locationId);
    // this.getEmployeeList(this.accountId, this.locationId);
    // this.getLeadDetailById(this.data.id)
    // this.getTableData();
    // this.getLeadList();

    if (this.data?.leadId) {
      this.patchFormValues();
    }
    this.selectedPeople = this.data?.employeeIds || [];
  }
  isStatusFieldVisible = true;
  patchFormValues(): void {
    console.log(this.data?.tag);

    this.keywords.update((keywords) => {
      const newTags = this.data.tag || '';
      const tagsArray = newTags
        .split(',')
        .map((tag: string) => tag.trim())
        .filter((tag: string) => tag);

      return [...keywords, ...tagsArray];
    });

    this.addLeadForm.patchValue({
      assignToName: this.data?.assignToId,
      leadCustomerName: this.data?.leadCustomerName,
      leadCustomerId: this.data?.leadCustomerId,
      leadTypeId: this.data?.leadTypeId,
      leadTypeName: this.data?.leadTypeName,
      leadStatusId: this.data?.leadStatusId,
      leadStatusName: this.data?.leadStatusId,
      leadSource: this.data?.leadSource,
      leadContactName: this.data?.leadContactName,
      leadContactMobile: this.data?.leadContactMobile,
      leadContactEmail: this.data?.leadContactEmail,
      locationName: this.data?.locationName,
      leadSubject: this.data?.leadSubject,
      leadDescription: this.data?.leadDescription,
      priorityName: this.data?.priorityId,
      visibility: this.data?.visibility,
      tag: this.data?.tag,
      // leadSubject: this.data?.subject,
      // tag: response.data.data[0]?.tag,
    });
    // // Disable the status field
    // this.isStatusFieldVisible = false;
    // // this.addLeadForm.get('leadStatusName')?.disable();
  }
  activateTab(tabName: string) {
    this.activeTab = tabName;
  }
  setActiveStep(step: number) {
    this.activeStep = step;
  }
  currentStep = 0;
  nextStep() {
    this.currentStep++;
  }

  addOnBlur = true;
  readonly separatorKeysCodes = [ENTER, COMMA] as const;
  data1: datasModel[] = [{ name: 'Promotion' }, { name: 'Rated' }];
  data5: datasModel[] = [{ name: 'James' }];
  data2: datasModel[] = [{ name: 'Promotion' }, { name: 'Rated' }];

  // Methods for managing chips (tag)
  trackByFn(index: number, item: DatasModel) {
    return item.name;
  }

  add(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();

    // Add our keyword
    if (value) {
      this.keywords.update((keywords) => [...keywords, value]);
    }

    // Clear the input value
    event.chipInput!.clear();
  }

  // edit(val: datasModel[], index: number, event: MatChipEditedEvent) {
  //   const value = event.value.trim();
  //   if (!value) {
  //     this.remove(val, index);
  //     return;
  //   }
  //   if (index >= 0) {
  //     val[index].name = value;
  //   }
  // }
  openFilter() {
    this.filter = !this.filter;
  }
  toggleFilterDropdown() {
    this.isFilterDropdownOpen = !this.isFilterDropdownOpen;
  }
  fullscreen() {
    if (!document.fullscreenElement) {
      this.elem.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
  pipelines: { selectedPipeline: string }[] = [{ selectedPipeline: 'select' }];
  company: { selectedCompany: string }[] = [{ selectedCompany: 'select' }];

  addPipeline(index: number) {
    this.pipelines.splice(index + 1, 0, { selectedPipeline: 'select' });
  }
  addCompany(index: number) {
    this.company.splice(index + 1, 0, { selectedCompany: 'select' });
  }

  public chargesArray: hoursData[] = [];
  public editchargesArray: hoursData[] = [];
  public emailArray: mailData[] = [];
  public editemailArray: mailData[] = [];
  addCharges() {
    const newData: hoursData = {
      data: '',
    };

    this.chargesArray.push(newData);
  }
  removeCharges(index: number) {
    this.chargesArray.splice(index, 1);
  }
  addEmail() {
    const newData: mailData = {
      data: '',
    };

    this.emailArray.push(newData);
  }
  removeEmail(index: number) {
    this.emailArray.splice(index, 1);
  }
  editaddCharges() {
    const newData: hoursData = {
      data: '',
    };

    this.editchargesArray.push(newData);
  }
  removeeditCharges(index: number) {
    this.editchargesArray.splice(index, 1);
  }
  editEmail() {
    const newData: mailData = {
      data: '',
    };

    this.editemailArray.push(newData);
  }
  deleteEmail(index: number) {
    this.editemailArray.splice(index, 1);
  }

  openBulkUpload() {
    this.dialog
      .open(BulkUploadLeadsComponent, {
        minWidth: '80vw',
        maxWidth: '90vw',
        minHeight: '200px',
        maxHeight: '70vh',
        disableClose: true,
      })
      .afterClosed()
      .subscribe((res: any) => {
        if (res) {
        }
      });
  }

  createForm(): void {
    this.addLeadForm = this.fb.group({
      userId: [this.data?.userId || ''],
      ownerId: [this.data?.ownerId || ''],
      leadSource: [this.data?.leadSource || ''],
      priorityId: [this.data?.priorityId || '', [Validators.required]],
      leadTypeId: [this.data?.leadTypeId || '', [Validators.required]],
      leadTypeName: [this.data?.leadTypeName || ''],
      priorityName: [this.data?.priorityName || ''],
      // status: [this.data?.status || ''],
      // leadStatusId: [this.data?.leadStatusId || '',[Validators.required]],
      assignToId: [this.data?.assignToId || ''],
      assignToName: [this.data?.assignToName || ''],
      leadCustomerId: [this.data?.leadCustomerId || '', [Validators.required]],
      leadCustomerName: [this.data?.leadCustomerName || ''],
      leadContactName: [
        this.data?.leadContactName || '',
        [Validators.required],
      ],
      leadContactMobile: [
        this.data?.leadContactMobile || '',
        [Validators.required, Validators.pattern(/^[0-9]{10}$/)],
      ],
      leadContactEmail: [this.data?.leadContactEmail || ''],
      leadSubject: [this.data?.leadSubject || '', [Validators.required]],
      leadDescription: [this.data?.leadDescription || ''],
      visibility: [this.data?.visibility || ''],
      tag: [this.data?.tag || ''],
      // leadStatusName: [this.data?.leadStatusName || ''],
      // leadContactMobile: [this.data?.leadContactMobile || ''],
      // countryId:  [this.data?.countryId || '', [Validators.required]],
      // countryName:  [this.data?.countryName || ''],
      // stateId: [this.data?.stateId || '', [Validators.required]],
      // stateName:  [this.data?.stateName || ''],
      // cityId:  [this.data?.cityId || '', [Validators.required]],
      // cityName:  [this.data?.cityName || ''],
    });
  }

  private getStatusList(): void {
    this.status = [];

    const payload = {
      pageNumber: 1,
      pageSize: 100,
      statusType: 'Parent',
    };

    this.statusService
      .getStatusMasterList(payload)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.status = response.data?.statusMatserList;
        }
      });
  }

  getEmployeeIds() {
    if (this.selectedPeople.length) {
      let data = '';
      this.selectedPeople.forEach((e: any) => {
        data += e?.employeeId + ',';
      });
      return data.slice(0, -1);
    } else {
      return '';
    }
  }

  submit() {
    if (this.addLeadForm.invalid) {
      this.addLeadForm.markAllAsTouched();
      return;
    }

    // Retrieve data from localStorage
    const localData = JSON.parse(localStorage.getItem('authObj') || '{}');
    // Prepare data for API submission
    let teamData = {
      userId: localData?.employeeId,

      leadSource: this.addLeadForm.value?.leadSource,
      leadSourceValue: this.leadSource.find(
        (e: any) => e?.subLookUpId === this.addLeadForm.value?.leadSource
      )?.subLookUpName,
      leadCustomerId: this.addLeadForm.value?.leadCustomerId,
      leadCustomerName: this.companyList.find(
        (e: any) => e?.id === this.addLeadForm.value?.leadCustomerId
      )?.companyName,
      leadAddress: this.addLeadForm.value?.leadAddress,
      leadContactId: this.addLeadForm.value?.leadContactId,
      leadContactName: this.addLeadForm.value?.leadContactName,
      leadContactMobile: this.addLeadForm.value?.leadContactMobile,
      leadContactEmail: this.addLeadForm.value?.leadContactEmail,
      leadSubject: this.addLeadForm.value?.leadSubject,
      visibility: this.addLeadForm.value?.visibility,
      employeeIds: this.getEmployeeIds(),
      leadDescription: this.addLeadForm.value?.leadDescription,
      leadStatusId: '38',
      leadStatusName: 'New',
      leadSubStatusId: this.addLeadForm.value?.leadSubStatusId,
      leadSubStatusName: this.addLeadForm.value?.leadSubStatusName,
      targetEndTime: this.addLeadForm.value?.targetEndTime,
      currentStatus: this.addLeadForm.value?.currentStatus,
      accountId: localData?.accountId,
      accountName: localData?.accountName,
      locationId: localData?.employeeLocation[0]?.locationId,
      locationName: localData?.employeeLocation[0]?.locationName,
      activityDescription: this.addLeadForm.value?.activityDescription,
      priorityId: this.addLeadForm.value?.priorityId,
      priorityName: this.leadPriority.find(
        (e: any) => e?.subLookUpId === this.addLeadForm.value?.priorityId
      )?.subLookUpName,
      leadTypeId: this.addLeadForm.value?.leadTypeId,
      leadTypeName: this.leadType.find(
        (e: any) => e?.id === this.addLeadForm.value?.leadTypeId
      )?.subLookUpName,
      ownerId: localData?.employeeId,
      leadId: this.data?.leadId,
      tag: Array.isArray(this.addLeadForm.value.tag)
        ? this.addLeadForm.value.tag.join(', ')
        : this.addLeadForm.value.tag,

      assignToId: this.addLeadForm.value?.assignToId,
      assignToName: this.employeeList.find(
        (e) => e.employeeId === this.addLeadForm.value?.assignToId
      )?.employeeName,
      //     remarks: this.addLeadForm.value?.remarks && this.addLeadForm.value?.leadStatusId === 'Close'
      //  ? this.addLeadForm.value?.remarks
      //  : null,  // Only include remarks if the status is "Close"
    };

    if (this.data?.leadId) {
      this.leadService
        .updateLeadDetails(teamData)
        .pipe(
          catchError((error) => {
            console.error('Error updating lead:', error);
            alert(error.message || 'Failed to update lead.');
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
    } else {
      this.leadService
        .addLead(teamData)
        .pipe(
          catchError((error) => {
            console.error('Error adding lead:', error);
            alert(error.message || 'Failed to add lead.');
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((res: any) => {
          if (res?.statusCode <= 399) {
            this.dialogRef.close(true);
            this.toast.typeSuccess(
              res?.data?.message || 'Lead added successfully!'
            );
          }
        });
    }
  }
  private getEmployeeList(accountId: string, locationId: string): void {
    this.employees = [];

    this.dropdownService
      .getEmployeeList(accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.employees = response.data;
        }
      });
  }
  getCompany() {
    let params = {
      search: '',
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      accountId: this.userData?.accountId,
      locationId: this.userData?.employeeLocation[0]?.locationId,
    };
    this.leadService
      .getCompanyList(params, this.companyId)
      .subscribe((res: any) => {
        this.companyList = res?.data?.companyList;
        this.companyListDropDown = this.companyList;
      });
  }
  selectCompany(event: any) {
    let contact = this.companyList.find((e: any) => e.id == event?.value);
    this.addLeadForm
      .get('leadContactName')
      ?.setValue(contact?.contactPersonName);
    this.addLeadForm.get('leadContactMobile')?.setValue(contact?.phone);
    this.addLeadForm.get('leadContactEmail')?.setValue(contact?.email);
  }
  applyFilter() {
    const filter = this.filterValue.toLowerCase();
    let value = [...this.companyListDropDown];
    if (filter) {
      this.companyList = value.filter((option: any) =>
        option?.companyName.toLowerCase().includes(filter)
      );
    } else {
      this.companyList = value;
    }
  }

  addNew() {
    this.dialog
      .open(AddCompanyComponent, {
        minWidth: '70vw',
        maxWidth: '70vw',
        minHeight: '200px',
        maxHeight: '70vh',
        disableClose: true,
      })
      .afterClosed()
      .subscribe((res: any) => {
        if (res) {
          this.getCompany();
        }
      });
  }

  openEmployeeDialog() {
    if (this.dialog.getDialogById('employee-dialog')) {
      return;
    }

    this.dialog
      .open(AddEmployeelistComponent, {
        id: 'employee-dialog',
        minWidth: '25vw',
        maxWidth: '25vw',
        minHeight: '200px',
        maxHeight: '70vh',
        disableClose: true,
        data: this.selectedPeople,
        autoFocus: false,
      })
      .afterClosed()
      .subscribe((res: any) => {
        this.selectedPeople = res ? res : [];
      });
  }

  getLeadSource() {
    let lookUpId = LeadLookups.LeadSourceLookUPId;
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
          this.leadSource = response?.data;
        }
      }
    });
  }
  getLeadType() {
    let lookUpId = LeadLookups.LeadTypeLookUPId;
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
          this.leadType = response?.data;
        }
      }
    });
  }

  getLookupPriority(): void {
    let lookUpId = LeadLookups.LeadPriorityLookUPId;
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
          this.leadPriority = response?.data;
        }
      }
    });
  }

  // getEmployeeList(accountId: string, locationId: string): void {
  //   this.employees = [];
  //   this.leadService
  //     .getEmployeeList(accountId, locationId)
  //     .pipe(
  //       catchError((error: any) => {
  //         return EMPTY;
  //       }),
  //       take(1)
  //     )
  //     .subscribe((response: any) => {
  //       if (response) {
  //         this.employees = response.data;
  //       }
  //     });
  // }

  removeKeyword(keyword: string) {
    this.keywords.update((keywords) => {
      const index = keywords.indexOf(keyword);
      if (index < 0) {
        return keywords;
      }

      keywords.splice(index, 1);
      this.announcer.announce(`removed ${keyword}`);
      return [...keywords];
    });
  }

  remove(values: datasModel[], val: number): void {
    if (val >= 0) {
      values.splice(val, 1);
    }
  }

  edit(val: datasModel[], index: number, event: MatChipEditedEvent) {
    const value = event.value.trim();
    if (!value) {
      this.remove(val, index);
      return;
    }
    if (index >= 0) {
      val[index].name = value;
    }
  }
  getEmployeeMangerList(locationId: string): void {
    this.empService
      .getEmployeeMangerList(this.accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.employeeList = response.data;
          }
        }
      });
  }
}
