import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Employees, routes } from 'src/app/core/core.index';
import * as XLSX from 'xlsx';
import { EmployeeService } from '../../employee.service';
import { UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, merge, Subject, take, tap } from 'rxjs';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { MatPaginator } from '@angular/material/paginator';
import { ChangePasswordModalComponent } from '../change-password-modal/change-password-modal.component';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import {
  CountsDetail,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss'],
})
export class EmployeeListComponent implements OnInit {
  cardData: CountsDetail[] = [
    {
      name: HeaderCountName.Total,
      count: 0,
      icon: 'fa-solid fa-user-plus',
      class: 'bg-info text-white',
    },
    {
      name: HeaderCountName.Active,
      count: 0,
      icon: 'fa-solid fa-user-check',
      class: 'bg-success text-white',
    },
    {
      name: HeaderCountName.InActive,
      count: 0,
      icon: 'fa-solid fa-user-clock',
      class: 'bg-danger text-white',
    },
    {
      name: HeaderCountName.Probation,
      count: 0,
      icon: 'fa-solid fa-clipboard-check',
      class: 'bg-warning text-white',
    },
    {
      name: HeaderCountName.Consultant,
      count: 0,
      icon: 'fa-solid fa-briefcase',
      class: 'bg-primary text-white',
    },
    {
      name: HeaderCountName.Contract,
      count: 0,
      icon: 'fa-solid fa-file-signature',
      class: 'bg-secondary text-white',
    },
    {
      name: HeaderCountName.Permanent,
      count: 0,
      icon: 'fa-solid fa-shield-alt',
      class: 'bg-purple text-white',
    },
  ];
  public accountId: string = '';
  public locationId: string = '';
  public isLoading: boolean = false;
  employeeData!: DataCount;
  pageSize: number = 10;
  pageNo: number = 1;
  totalCount: number = 0;
  columnsToDisplay: string[] = [
    'action',
    'status',
    'employeeCode',
    // 'uniqueCode',
    'firstName',
    'personalEmail',
    'officeEmail',
    'phone',
    'personalPhone',
    'departmentName',
    'designationName',
    'locationName',
    'dateOfJoining',
  ];
  displayColumns: string[] = ['footer'];
  someText = 'Select Designation';
  @ViewChild('fileInput') fileInput!: ElementRef;
  selected = 'option1';
  public lstEmployee = new MatTableDataSource<Employees>();
  public searchDataValue = '';
  dataSource!: MatTableDataSource<Employees>;
  public routes = routes;
  // pagination variables
  public lastIndex = 0;
  public totalData: any = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;
  //** / pagination variables
  public addEmployeeForm!: UntypedFormGroup;
  public employeeId: string | null = null;
  totalRecord = 0;
  public designation: any[] = [];
  authUser!: LoginUserData;
  public searchFilter$: Subject<string> = new Subject<string>();
  constructor(
    private dialog: MatDialog,
    public empService: EmployeeService,
    public router: Router,
    private toaster: ToasterService,
    private commonService: CommonDialogService
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.authUser = userData;
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
    this.fetchEmployeeCount();
    this.loadEmployeeList();
    this.searchFilter$.pipe(debounceTime(1000), distinctUntilChanged()).subscribe((c) => {
      this.searchDataValue = c
      this.loadEmployeeList()
    });

  }

  loadMore(event: any) {
    this.currentPage = event?.pageIndex + 1;
    this.pageSize = event?.pageSize;
    this.loadEmployeeList();
  }
  public searchData(value: string): void {
    this.searchFilter$.next(value);
  }

  public changePageSize(): void {
    this.pageSelection = [];
    this.limit = this.pageSize;
    this.skip = 0;
    this.currentPage = 1;
    this.loadEmployeeList();
  }

  employeePermission(locationId: string) {
    this.router.navigate(['/employees/permission', locationId]);
  }

  loadDesignationList(): void {
    this.empService.getDesignations().subscribe((data: any) => {
      this.designation = data?.data;
    });
  }

  loadEmployeeList() {
    this.isLoading = true
    this.empService
      .getEmployeeList(
        this.searchDataValue,
        this.currentPage,
        this.pageSize,
        this.authUser.employeeLocation[0].locationId,
        this.authUser.accountId,
        this.authUser.employeeId
      )
      .subscribe((data: any) => {
        this.isLoading = false;
        this.lstEmployee.data = data?.data?.employeeList;
        this.totalRecord = data?.data?.totalRecords;
      }, error => {
        this.isLoading = false;
      }
      );
  }
  public deleteEmployee(data: any): void {
    this.commonService
      .deleteConformationDialog(
        'Are you sure you want to delete this employee?'
      )
      .subscribe((res: Boolean) => {
        if (res) {
          this.empService
            .deleteEmployeeRecord(data?.employeeId, this.authUser.employeeId)
            .pipe(
              catchError((error) => {
                alert(error);
                return EMPTY;
              }),
              take(1)
            )
            .subscribe((res: any) => {
              if (res?.statusCode == 200 || res?.statusCode == 201) {
                this.toaster.typeSuccess('Employee deleted successfully');
                this.loadEmployeeList();
              } else {
                this.toaster.typeError('Employee is not deleted');
              }
            });
        }
      });
  }
  userPermission(locationId: string) {
    this.router.navigate(['/users/permission', locationId]);
  }

  OpenChangePasswordModal(data: any): void {
    const dialogRef = this.dialog.open(ChangePasswordModalComponent, {
      width: '400px',
      data: data || '',
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
      }
    });
  }

  public forceLogout(data: any): void {
    this.commonService
      .deleteConformationDialog(
        'Are you sure you want to logout this Employee?'
      )
      .subscribe((res: Boolean) => {
        if (res) {
        }
      });
  }
  public fetchEmployeeCount() {
    this.empService
      .getEmployeeCount(this.accountId, this.locationId)
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.employeeData = response?.data;
            this.cardData.forEach((e: any) => {
              e.count =
                e.name == 'Total'
                  ? this.employeeData?.total
                  : e.name == 'Active'
                    ? this.employeeData?.active
                    : e.name == 'In-Active'
                      ? this.employeeData?.inActive
                      : e.name == 'Probation'
                        ? this.employeeData?.probation
                        : e.name == 'Consultant'
                          ? this.employeeData?.consultant
                          : e.name == 'Contract'
                            ? this.employeeData?.contract
                            : this.employeeData?.permanent;
            });
          } else {
            this.toaster.typeError(response?.message);
          }
        }
      });
  }

  openConfirmationDialog(
    status: boolean,
    employeeId: string,
    flag: string
  ): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      data: {
        title: `${flag} Employee`,
        submitBtn: `${flag}`,
        closeBtn: 'Close',
        isDeleted: false,
        flag: 'employee',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.updateStatus(status, employeeId);
        this.fetchEmployeeCount();
      } else {
        // console.log('Dialog was closed without deleting the department.');
      }
    });
  }

  updateStatus(status: boolean, employeeId: string): void {
    this.empService
      .updateEmployeeActiveAndInActiveStatus(employeeId, this.accountId, status)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res && res.message) {
          if (res?.statusCode == 200 || res?.statusCode == 201) {
            this.loadEmployeeList();
            this.toaster.typeSuccess(res.message, 'Success');
          } else {
            this.toaster.typeError(res.message, 'Error');
            return;
          }
        }
      });
  }
}
