import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Employees, routes } from 'src/app/core/core.index';
import * as XLSX from 'xlsx';
import { UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  merge,
  Subject,
  take,
  tap,
} from 'rxjs';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import {
  CountsDetail,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { EmployeeService } from 'src/app/feature-module/employee/employees/employee.service';
import { ChangePasswordModalComponent } from 'src/app/feature-module/employee/employees/all-employee/change-password-modal/change-password-modal.component';
import { CandidateAppInfoService } from 'src/app/core/services/candidate-app-info/candidate-app-info.service';

@Component({
  selector: 'app-candidate-list',
  templateUrl: './candidate-list.component.html',
  styleUrl: './candidate-list.component.scss',
})
export class CandidateListComponent {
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
  candidateData!: DataCount;
  pageSize: number = 10;
  pageNo: number = 1;
  totalCount: number = 0;
  columnsToDisplay: string[] = [
    'action',
    'name',
    'email',
    'phone',
    'candidateStatus',
  ];
  displayColumns: string[] = ['footer'];
  someText = 'Select Designation';
  @ViewChild('fileInput') fileInput!: ElementRef;
  selected = 'option1';
  public lstCandidate = new MatTableDataSource<Employees>();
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
  public addCandidateForm!: UntypedFormGroup;
  public candidateId: string | null = null;
  totalRecord = 0;
  public designation: any[] = [];
  authUser!: LoginUserData;
  public searchFilter$: Subject<string> = new Subject<string>();
  constructor(
    private dialog: MatDialog,
    public empService: EmployeeService,
    public router: Router,
    private toaster: ToasterService,
    private commonService: CommonDialogService,
    private candidateAppInfoService: CandidateAppInfoService
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.authUser = userData;
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
    this.loadCandidateList();
    this.searchFilter$
      .pipe(debounceTime(1000), distinctUntilChanged())
      .subscribe((c) => {
        this.searchDataValue = c;
        this.loadCandidateList();
      });
  }

  loadMore(event: any) {
    this.currentPage = event?.pageIndex + 1;
    this.pageSize = event?.pageSize;
    this.loadCandidateList();
  }
  public searchData(value: string): void {
    this.searchFilter$.next(value);
  }

  public changePageSize(): void {
    this.pageSelection = [];
    this.limit = this.pageSize;
    this.skip = 0;
    this.currentPage = 1;
    this.loadCandidateList();
  }

  loadDesignationList(): void {
    this.empService.getDesignations().subscribe((data: any) => {
      this.designation = data?.data;
    });
  }

  loadCandidateList() {
    this.isLoading = true;
    this.candidateAppInfoService
      .getCandidateFilterList(
        this.searchDataValue,
        this.currentPage,
        this.pageSize,
        this.locationId,
        this.accountId,
        this.authUser.employeeId
      )
      .subscribe(
        (res: any) => {
          this.isLoading = false;
          this.lstCandidate.data = res?.data?.candidateList;
          this.totalRecord = res?.data?.totalRecords;
        },
        (error) => {
          this.isLoading = false;
        }
      );
  }

  public deleteCandidate(data: any): void {
    this.commonService
      .deleteConformationDialog(
        'Are you sure you want to delete this Candidate?'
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
                this.toaster.typeSuccess('Candidate deleted successfully');
                this.loadCandidateList();
              } else {
                this.toaster.typeError('Candidate is not deleted');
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
        'Are you sure you want to logout this Candidate?'
      )
      .subscribe((res: Boolean) => {
        if (res) {
        }
      });
  }
  public fetchCandidateCount() {
    this.empService
      .getEmployeeCount(this.accountId, this.locationId)
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.candidateData = response?.data;
            this.cardData.forEach((e: any) => {
              e.count =
                e.name == 'Total'
                  ? this.candidateData?.total
                  : e.name == 'Active'
                  ? this.candidateData?.active
                  : e.name == 'In-Active'
                  ? this.candidateData?.inActive
                  : e.name == 'Probation'
                  ? this.candidateData?.probation
                  : e.name == 'Consultant'
                  ? this.candidateData?.consultant
                  : e.name == 'Contract'
                  ? this.candidateData?.contract
                  : this.candidateData?.permanent;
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
        title: `${flag} Candidate`,
        submitBtn: `${flag}`,
        closeBtn: 'Close',
        isDeleted: false,
        flag: 'candidate',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.updateStatus(status, employeeId);
        this.fetchCandidateCount();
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
            this.loadCandidateList();
            this.toaster.typeSuccess(res.message, 'Success');
          } else {
            this.toaster.typeError(res.message, 'Error');
            return;
          }
        }
      });
  }
}
