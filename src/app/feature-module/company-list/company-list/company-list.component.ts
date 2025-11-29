import { Component, OnInit, ViewChild } from '@angular/core';
import { AddCompanyComponent } from '../add-company/add-company.component';
import { MatDialog } from '@angular/material/dialog';
import { BulkUploadCompanyComponent } from '../bulk-upload-company/bulk-upload-company.component';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, Subject, take } from 'rxjs';
import { CompanyListService } from '../company-list.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { AuthService, CompanyList } from 'src/app/core/core.index';
import { ROUTES } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import {
  CountsDetail,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';

@Component({
  selector: 'app-company-list',
  templateUrl: './company-list.component.html',
  styleUrl: './company-list.component.scss',
})
export class CompanyListComponent implements OnInit {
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
  ];
  public searchFilter$: Subject<string> = new Subject<string>();
  companyData!: DataCount;
  selectedIds: string[] = [];
  public lastIndex = 0;
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;

  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;
  public searchDataValue = '';
  companyLists = new MatTableDataSource<CompanyList>();
  public routes = ROUTES;
  columnsToDisplay: string[] = [
    'select',
    'action',
    'companyName',
    'companyDomain',
    'categoryName',
    'companyAddress',
    'phone',
    'country',
    'city',
    'email',
    'website',
    'rating',
    'socialLinks',
  ];
  displayColumns: string[] = ['footer'];
  // 'linkedin','instagram','facebook','youtube','twitter','whatsapp','pinterest']
  public IsCompanyList: Array<CompanyList> = [];
  companyList: CompanyList[] = [];
  userData: any;

  constructor(
    private dialog: MatDialog,
    private companyListService: CompanyListService,
    private commonService: CommonDialogService,
    private toast: ToasterService,
    private authService: AuthService
  ) {
    this.userData = this.authService.getUserDetail();
  }

  ngOnInit(): void {
    this.fetchCompanyCount();
    this.getCompanyList();
  }
  ngAfterViewInit() {
    this.searchFilter$.pipe(debounceTime(1000), distinctUntilChanged()).subscribe((c) => {
      this.searchDataValue = c
      this.getCompanyList();
    });
  }
  public searchData(value: string): void {
    this.searchFilter$.next(value);
  }

  getCompanyList() {
    let params = {
      search: this.searchDataValue,
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      accountId: this.userData?.accountId,
      locationId: this.userData?.employeeLocation[0]?.locationId,
    };
    this.companyListService.getCompanyList(params).subscribe((res: any) => {
      this.companyList = res?.data?.companyList;
      this.totalCount = res?.data?.totalRecords;
    });
  }

  addCompany(data?: any) {
    this.dialog
      .open(AddCompanyComponent, {
        minWidth: '70vw',
        maxWidth: '70vw',
        minHeight: '200px',
        maxHeight: '70vh',
        disableClose: true,
        data: data || '',
      })
      .afterClosed()
      .subscribe((res: any) => {
        if (res) {
          this.getCompanyList();
        }
      });
  }

  openBulkUpload() {
    this.dialog
      .open(BulkUploadCompanyComponent, {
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
  onCheckboxChange(id: string) {
    let index = this.selectedIds.indexOf(id);
    if (index === -1) {
      this.selectedIds.push(id);
    } else {
      this.selectedIds.splice(index, 1);
    }
  }
  selectAllCheck(e: any) {
    if (e.checked) {
      this.selectedIds = [];
      this.companyList.forEach((e: any) => {
        this.selectedIds.push(e?.id);
      });
    } else {
      this.selectedIds = [];
    }
  }
  public deleteCompanyList(id: string): void {
    this.commonService
      .deleteConformationDialog('Are you sure you want to delete this company?')
      .subscribe((res: Boolean) => {
        if (res) {
          this.companyListService
            .deleteCompanyRecord(id, this.userData?.employeeId)
            .pipe(
              catchError((error) => {
                alert(error);
                return EMPTY;
              }),
              take(1)
            )
            .subscribe((res: any) => {
              if (res?.statusCode === 200 || res?.statusCode === 201) {
                this.toast.typeSuccess(
                  res.data ? res.data.message : res.message,
                  'Success'
                );
                this.getCompanyList();
              } else {
                this.toast.typeError(
                  res.data ? res.data.message : res.message,
                  'Error'
                );
              }
            });
        }
      });
  }

  fetchCompanyCount() {
    this.companyListService
      .getCompanyCount()
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        this.companyData = response?.data;
        if (response?.statusCode < 399) {
          this.cardData.forEach((e: any) => {
            e.count =
              e.name == 'Total'
                ? this.companyData?.total
                : e.name == 'Active'
                ? this.companyData?.active
                : this.companyData?.inActive;
          });
        } else {
          this.toast.typeError(response?.message);
        }
      });
  }
}
