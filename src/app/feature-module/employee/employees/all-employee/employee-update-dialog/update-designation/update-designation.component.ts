import { Component, inject, Inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { EmployeeService } from '../../../employee.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import {
  EmployeeConstant,
  EmployeeTypeLookUps,
} from 'src/app/core/helpers/constants/common.constant';
import { EmployeeModal } from 'src/app/core/helpers/models/employee.modal';
import { LookUp } from 'src/app/core/core.index';
import { Designation } from 'src/app/core/helpers/models/designation.model';
import { Roles } from 'src/app/core/helpers/models/role.model';
import {
  Department,
  Employee,
} from 'src/app/core/helpers/models/department.model';
import {
  AccountDropDown,
  AccountLocationDropDown,
} from 'src/app/core/helpers/models/account.model';
import { ActivityService } from 'src/app/core/services/activity/activity.service';

@Component({
  selector: 'app-update-designation',
  templateUrl: './update-designation.component.html',
  styleUrl: './update-designation.component.scss',
})
export class UpdateDesignationComponent implements OnInit {
  lookupId = EmployeeTypeLookUps.employeeTypeLookUpId;
  departmentForm!: FormGroup;
  accountId!: string;
  locationId!: string;
  isSubmitted = false;
  accountList: AccountDropDown[] = [];
  locationList: AccountLocationDropDown[] = [];
  employeeList: Employee[] = [];
  department: Department[] = [];
  role: Roles[] = [];
  selectedRole: Roles[] = [];
  roleIDs: string[] = [];
  designation: Designation[] = [];
  employeeTypeList: LookUp[] = [];
  employeeDetails!: EmployeeModal;
  authUser: any;
  private empService = inject(EmployeeService);
  private activityService = inject(ActivityService);
  private toasterService = inject(ToasterService);

  constructor(
    public dialogRef: MatDialogRef<UpdateDesignationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
  }
  ngOnInit(): void {
    this.employeeDetails = this.data.data;
    this.accountId = this.employeeDetails.accountId;
    this.locationId = this.employeeDetails.locationId;
    this.departmentFormInit();
    this.getAccountList();
    this.loadEmployeeTypeList();
    this.getLocationList(this.accountId);
    this.loadDesignationList(this.accountId, this.locationId);
    this.loadDepartmentList(this.accountId, this.locationId);
    this.getEmployeeMangerList(this.locationId);
    this.loadRoleList(this.locationId, this.accountId);
    if (this.employeeDetails) {
      this.fetchFormValue(this.employeeDetails);
    }
  }

  fetchFormValue(data: EmployeeModal): void {
    this.roleIDs = [];
    data.employeeRoles.map((item) => {
      this.roleIDs.push(item.roleId);
    });

    this.departmentForm.patchValue({
      employeeType: data.employeeTypeId,
      companyId: data.accountId,
      locationId: data.locationId,
      departmentId: data.departmentId,
      designationId: data.designationId,
      reportManager: data.reportManagerId,
      roleId: this.roleIDs,
      workType:data?.workType
    });

    this.departmentForm.value.roleId.forEach((role: string) => {
      this.getSelectedRole(role);
    });
  }

  getSelectedRole(id: string): Roles[] {
    const role = this.role.filter((x) => x.roleId === id);

    const roles = role.map((item) => ({
      roleName: item.roleName,
      roleId: item.roleId,
    }));

    this.selectedRole = [...this.selectedRole, ...roles];

    return roles;
  }

  private departmentFormInit(): void {
    this.departmentForm = new FormGroup({
      employeeType: new FormControl('', Validators.required),
      companyId: new FormControl('', Validators.required),
      locationId: new FormControl('', Validators.required),
      departmentId: new FormControl('', Validators.required),
      designationId: new FormControl('', Validators.required),
      reportManager: new FormControl('', Validators.required),
      roleId: new FormControl('', Validators.required),
      workType: new FormControl('', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.departmentForm.controls;
  }

  close(): void {
    this.dialogRef.close();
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

  loadRoleList(locationId: string, accountId: string): void {
    this.empService
      .getRolesList(locationId, accountId)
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
    this.empService
      .getEmployeeTypeList(this.lookupId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.employeeTypeList = response.data.subLookUpList;
          }
        }
      });
  }

  onAccountChange(id: string): void {
    this.accountId = id;
    this.departmentForm.get('locationId')?.setValue('');
    this.departmentForm.get('designationId')?.setValue('');
    this.departmentForm.get('departmentId')?.setValue('');
    this.departmentForm.get('reportManager')?.setValue('');
    this.departmentForm.get('roleId')?.setValue('');
    this.getLocationList(this.accountId);
  }

  onLocationChange(id: string) {
    this.locationId = id;
    this.departmentForm.get('designationId')?.setValue('');
    this.departmentForm.get('departmentId')?.setValue('');
    this.departmentForm.get('reportManager')?.setValue('');
    this.departmentForm.get('roleId')?.setValue('');

    this.loadDesignationList(this.accountId, this.locationId);
    this.loadDepartmentList(this.accountId, this.locationId);
    this.getEmployeeMangerList(this.locationId);
    this.loadRoleList(this.locationId, this.accountId);
  }

  submit(): void {
    if (this.departmentForm.invalid) {
      this.departmentForm.markAllAsTouched();
      return;
    }

    if (this.selectedRole.length === 0) {
      this.departmentForm.value.roleId.forEach((role: string) => {
        this.getSelectedRole(role);
      });
    }

    const empData = this.departmentForm.value;
    const payload = {
      employeeId: this.employeeDetails?.employeeId,
      accountId: this.employeeDetails?.accountId,
      accountName: this.employeeDetails?.accountName,
      locationId: empData?.locationId,
      locationName:
        this.locationList?.find((e) => e.locationId === empData?.locationId)
          ?.locationName || '',
      designationId: empData?.designationId,
      designationName:
        this.designation?.find(
          (e) => e.designationId === empData?.designationId
        )?.designationName || '',
      departmentId: empData?.departmentId,
      departmentName:
        this.department?.find((e) => e.departmentId === empData?.departmentId)
          ?.departmentName || '',
      reportManagerId: empData?.reportManager,
      reportManagerName:
        this.employeeList?.find((e) => e.employeeId === empData?.reportManager)
          ?.employeeName || '',
      employeeTypeId: empData?.employeeType,
      employeeTypeName:
        this.employeeTypeList?.find(
          (e) => e.subLookUpId === empData?.employeeType
        )?.lookUpName || '',
      employeeRoles: this.selectedRole,
      workType:empData?.workType
    };

    this.empService
      .updateDepartmentInfo(payload)
      .pipe(
        catchError((error: any) => {
          this.toasterService.typeError(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 399) {
          this.toasterService.typeSuccess(
            'Employee detail updated successfully'
          );
          this.dialogRef.close(res);
        } else {
          this.toasterService.typeError(res?.message || 'An error occurred');
        }
      });
  }
}
