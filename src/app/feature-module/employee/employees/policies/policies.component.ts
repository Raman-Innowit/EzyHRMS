import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { routes } from 'src/app/core/helpers/routes/routes';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MatPaginator } from '@angular/material/paginator';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { CalendarHoliday } from 'src/app/core/helpers/models/employee.modal';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { DataCount } from 'src/app/core/helpers/models/attendance.model';
import { CompanyPolicyService } from 'src/app/core/services/company-policy/company-policy.service';
import { PolicyDialogComponent } from './policy-dialog/policy-dialog.component';

@Component({
  selector: 'app-policies',
  templateUrl: './policies.component.html',
  styleUrl: './policies.component.scss',
})
export class PoliciesComponent implements OnInit {
  policyData!: DataCount;
  public accountId: string = '';
  public locationId: string = '';
  public routes = routes;
  public searchDataValue = '';
  public pageSize = 10;
  public totalRecord = 0;
  authUser!: LoginUserData;

  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  //** / pagination variables

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = ['action', 'date', 'type', 'remark'];
  displayColumns: string[] = ['footer'];
  policies = new MatTableDataSource<CalendarHoliday>();
  private policyService = inject(CompanyPolicyService);
  private toaster = inject(ToasterService);
  readonly dialog = inject(MatDialog);

  constructor() {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getPolicies();
  }

  ngAfterViewInit(): void {
    this.policies.paginator = this.paginator;
    this.policies.sort = this.sort;
  }

  addPolicy(): void {
    const dialogRef = this.dialog.open(PolicyDialogComponent, {
      width: '500px',
      data: {
        title: 'Add Policy',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getPolicies();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  editPolicy(data: CalendarHoliday): void {
    const dialogRef = this.dialog.open(PolicyDialogComponent, {
      width: '500px',
      data: {
        title: 'Edit Policy',
        submitBtn: 'Update',
        closeBtn: 'Close',
        policyData: data,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getPolicies();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  getPolicies(): void {
    this.policyService
      .getCompanyPolicyDocumentRecordList(
        this.currentPage,
        this.pageSize,
        this.authUser.accountId,
        this.authUser.employeeLocation[0].locationId
      )
      .subscribe(
        (data: any) => {
          this.policies.data = data?.data?.companyPolicyDocumentList;
          this.totalRecord = data?.data?.totalRecords;
        },
        (error) => {}
      );
  }

  public searchData(value: string): void {
    this.policies.filter = value.trim().toLowerCase();
  }
}
