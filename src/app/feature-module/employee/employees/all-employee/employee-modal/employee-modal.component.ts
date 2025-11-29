import { Component, inject, OnInit } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormControl,
  ValidatorFn,
  AbstractControl,
} from '@angular/forms';
import { EmployeeService } from '../../employee.service';
import { catchError, EMPTY, map, Observable, startWith, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { Router } from '@angular/router';
import { AddRole, Roles } from 'src/app/core/helpers/models/role.model';
import { EmployeeTypeLookUps } from 'src/app/core/helpers/constants/common.constant';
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

@Component({
  selector: 'app-employee-modal',
  templateUrl: './employee-modal.component.html',
  styleUrls: ['./employee-modal.component.scss'],
})
export class EmployeeModalComponent implements OnInit {
  lookupId = EmployeeTypeLookUps.employeeTypeLookUpId;
  roleData!: AddRole;
  roleForm!: FormGroup;
  isSubmitted = false;
  isEdit = false;
  addEmployeeForm!: FormGroup;
  accountId!: string;
  locationId!: string;

  accountList: AccountDropDown[] = [];
  locationList: AccountLocationDropDown[] = [];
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
  public empService = inject(EmployeeService);
  public toast = inject(ToasterService);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    this.accountId = this.authUser.accountId;
    this.locationId = this.authUser.employeeLocation[0].locationId;
    this.initAddEmployeeForm();
    this.getAccountList();
    this.loadEmployeeTypeList();
    this.getLocationList(this.accountId);
    this.loadDesignationList(this.accountId, this.locationId);
    this.loadDepartmentList(this.accountId, this.locationId);
    this.getEmployeeMangerList(this.locationId);
    this.loadRoleList();
    this.getCountries();
    this.onCountryFocus();
    this.onStateFocus();
    this.onCityFocus();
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

  initAddEmployeeForm(): void {
    this.addEmployeeForm = new FormGroup({
      FirstName: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
      ]),
      LastName: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
      ]),
      DepartmentId: new FormControl('', [Validators.required]),
      employeeType: new FormControl('', [Validators.required]),
      roleId: new FormControl('', [Validators.required]),
      location: new FormControl('', [Validators.required]),
      workType: new FormControl('', [Validators.required]),
      Designation: new FormControl('', [Validators.required]),
      ReportManager: new FormControl('', [Validators.required]),
      officialEmail: new FormControl('', [Validators.email]),
      personalEmail: new FormControl('', [
        Validators.required,
        Validators.email,
      ]),
      officeContact: new FormControl(''),
      personalContact: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
      dateOfBirth: new FormControl('', Validators.required),
      JoinDate: new FormControl(''),
      CompanyId: new FormControl('', [
        Validators.required,
        this.noWhitespaceValidator(),
      ]),
      uniqueEmpCode: new FormControl('', []),
      gender: new FormControl('', [Validators.required]),
      address: new FormControl('', [
        Validators.required,
        Validators.minLength(25),
        this.noWhitespaceValidator(),
      ]),
      city: new FormControl('', Validators.required),
      state: new FormControl('', Validators.required),
      country: new FormControl('', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.addEmployeeForm.controls;
  }

  submit() {
    this.isSubmitted = true;
    if (this.addEmployeeForm.invalid) {
      this.addEmployeeForm.markAllAsTouched();
      return;
    }

    const payload = {
      firstName: this.addEmployeeForm.value?.FirstName,
      lastName: this.addEmployeeForm.value?.LastName,
      workType: this.addEmployeeForm.value?.workType,
      officialEmail: this.addEmployeeForm.value?.officialEmail,
      personalEmail: this.addEmployeeForm.value?.personalEmail,
      officialContact: this.addEmployeeForm.value?.officeContact,
      personalContact: this.addEmployeeForm.value?.personalContact,
      dateOfJoining: this.addEmployeeForm.value?.JoinDate,
      dateOfBirth: this.addEmployeeForm.value?.dateOfBirth,
      locationId: this.addEmployeeForm.value?.location,
      departmentId: this.addEmployeeForm.value?.DepartmentId,
      designationId: this.addEmployeeForm.value?.Designation,
      address: this.addEmployeeForm.value?.address,
      uniqueEmpCode: this.addEmployeeForm.value?.uniqueEmpCode || '',
      gender: this.addEmployeeForm.value?.gender,
      roleId: this.addEmployeeForm.value?.roleId,
      reportManagerId: this.addEmployeeForm.value?.ReportManager,
      companyId: this.addEmployeeForm.value?.CompanyId,
      employeeTypeId: this.addEmployeeForm.value?.employeeType,
      employeeTypeName: this.employeeTypeList.find(
        (e: any) => e.subLookUpId == this.addEmployeeForm.value?.employeeType
      )?.subLookUpName,
      companyName: this.accountList.find(
        (e) => e.accountId === this.addEmployeeForm.value?.CompanyId
      )?.accountName,
      locationName: this.locationList.find(
        (e) => e.locationId === this.addEmployeeForm.value?.location
      )?.locationName,
      departmentName: this.department.find(
        (e) => e.departmentId === this.addEmployeeForm.value?.DepartmentId
      )?.departmentName,
      designationName: this.designation.find(
        (e) => e.designationId === this.addEmployeeForm.value?.Designation
      )?.designationName,
      reportManagerName:
        this.employeeList.find(
          (e) => e.employeeId === this.addEmployeeForm.value?.ReportManager
        )?.employeeName || '',
      accountId: this.authUser.accountId,
      accountName: this.authUser.accountName,
      countryId: this.countryId,
      countryName: this.addEmployeeForm.value?.country,
      stateId: this.stateId,
      stateName: this.addEmployeeForm.value?.state,
      cityId: this.cityId,
      cityName: this.addEmployeeForm.value?.city,
      userId: this.authUser.employeeId,
    };
    this.empService
      .addEmployee(payload)
      .pipe(
        catchError((error) => {
          alert(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 399) {
          this.toast.typeSuccess('Employee added successfully');
          this.router.navigate(['/admin/employees/employee-list']);
        } else {
          this.toast.typeError(res?.message);
        }
      });
  }

  goBack() {
    this.router.navigate(['/admin/employees/employee-list']);
  }

  getAccountList(): void {
    this.empService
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

  getLocationList(accountId: string): void {
    this.empService
      .getLocationList(accountId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.locationList = response.data;
          }
        }
      });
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

  loadDepartmentList(accountId: string, locationId: string): void {
    this.empService
      .getDepartmentList(accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.department = response.data;
          }
        }
      });
  }

  loadRoleList(): void {
    this.empService
      .getRolesList(this.accountId, this.locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.role = response.data;
          }
        }
      });
  }

  loadDesignationList(accountId: string, locationId: string): void {
    this.empService
      .getDesignations(accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.designation = response.data;
          }
        }
      });
  }

  loadEmployeeTypeList(): void {
    let lookupId = EmployeeTypeLookUps.employeeTypeLookUpId;
    this.dropdownService
      .getSUbLookUpDropDownList(lookupId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.employeeTypeList = response.data;
          }
        }
      });
  }

  getRolesDetail(roles: Roles[]): string {
    return roles.length > 0 ? roles[0].roleId : '';
  }

  onAccountChange(id: string): void {
    this.accountId = id;
    this.addEmployeeForm.get('locationId')?.setValue('');
    this.addEmployeeForm.get('designationId')?.setValue('');
    this.addEmployeeForm.get('departmentId')?.setValue('');
    this.addEmployeeForm.get('reportManager')?.setValue('');
    this.addEmployeeForm.get('roleId')?.setValue('');
    this.getLocationList(this.accountId);
  }

  onLocationChange(id: string) {
    this.locationId = id;
    this.addEmployeeForm.get('designationId')?.setValue('');
    this.addEmployeeForm.get('departmentId')?.setValue('');
    this.addEmployeeForm.get('reportManager')?.setValue('');
    this.addEmployeeForm.get('roleId')?.setValue('');

    this.loadDesignationList(this.accountId, this.locationId);
    this.loadDepartmentList(this.accountId, this.locationId);
    this.getEmployeeMangerList(this.locationId);
    this.loadRoleList();
  }

  public noWhitespaceValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const isWhitespace = (control.value || '').trim().length === 0;
      return !isWhitespace ? null : { whitespace: true };
    };
  }
}
