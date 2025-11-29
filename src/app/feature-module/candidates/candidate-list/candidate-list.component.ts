import { Component, OnInit, ViewChild } from '@angular/core';
import { routes } from 'src/app/core/core.index';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, Subject } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { take } from 'rxjs';
import { MatTableDataSource } from '@angular/material/table';
import { CandidateService } from '../candidate.service';
import { ManageCandidateComponent } from '../manage-candidate/manage-candidate.component';
import {
  CountsDetail,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';

@Component({
  selector: 'app-candidate-list',
  templateUrl: './candidate-list.component.html',
  styleUrl: './candidate-list.component.scss',
})
export class CandidateListComponent implements OnInit {
  public userDetail: any;
  candidateData!: DataCount;
  cardData: CountsDetail[] = [
    {
      name: HeaderCountName.Total,
      count: 0,
      icon: 'fa-solid fa-user-plus',
      class: 'bg-info-transparent border border-info',
    },
    {
      name: HeaderCountName.Active,
      count: 0,
      icon: 'fa-solid fa-user-check',
      class: 'bg-success-transparent border border-success',
    },
    {
      name: HeaderCountName.InActive,
      count: 0,
      icon: 'fa-solid fa-user-clock',
      class: 'bg-danger-transparent border border-danger',
    },
  ];

  public searchFilter$: Subject<string> = new Subject<string>();


  search: string = '';
  columnsToDisplay: string[] = [
    'action',
    'status',
    'name',
    'email',
    'phone',
    'skills',
    'notice',
    'location',
  ];
  displayColumns: string[] = ['footer'];
  public routes = routes;
  public lastIndex = 0;
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public accountId: string = '';
  public locationId: string = '';
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public searchDataValue = '';
  listData: any = [];
  public userId: any;
  public authUser: any;
  constructor(
    private candidateService: CandidateService,
    public dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {
    this.userId = JSON.parse(localStorage.getItem('authObj') || '');
    this.userDetail = JSON.parse(localStorage.getItem('authObj') || '');
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.authUser = userData;
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }
  ngOnInit(): void {
    this.getCandidateCount();
    this.loadOutsourceList();

    this.searchFilter$.pipe(debounceTime(1000), distinctUntilChanged()).subscribe((c) => {
      this.searchDataValue = c
      this.loadOutsourceList()
    });
  }

  public searchData(value: string): void {
    this.searchFilter$.next(value);
  }

  loadOutsourceList() {
    this.listData = [];
    let param = {
      search: this.searchDataValue,
      pageNo: this.pageNo,
      pageSize: this.pageSize,
    };

    this.candidateService
      .getCandidateList(param)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response?.statusCode < 399) {
          this.listData = response.data?.candidateList || [];
          this.totalCount = response.data?.totalRecords;
        }
      });
  }

  openCandidateModal(data?: any): void {
    const dialogRef = this.dialog.open(ManageCandidateComponent, {
      width: '60vw',
      minHeight: '200px',
      maxHeight: '85vh',
      disableClose: true,
      data: data || '',
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.loadOutsourceList();
      }
    });
  }
  public deleteOutsource(id: string): void {
    this.commonService
      .deleteConformationDialog('Are you sure you want to delete?')
      .subscribe((res: Boolean) => {
        if (res) {
          this.candidateService
            .deleteCandidateRecord(id, this.userId?.employeeId)
            .pipe(
              catchError((error) => {
                alert(error);
                return EMPTY;
                ``;
              }),
              take(1)
            )
            .subscribe((res: any) => {
              if (res?.statusCode === 200 || res?.statusCode === 201) {
                this.toast.typeSuccess(
                  res.data ? res.data.message : res.message,
                  'Success'
                );
                this.loadOutsourceList();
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

  pageChange(event: any) {
    this.pageNo = event?.pageIndex + 1;
    this.pageSize = event?.pageSize;
    this.loadOutsourceList();
  }

  private getCandidateCount(): void {
    let data = {
      accountId: this.userDetail?.accountId,
      locationId: this.userDetail?.employeeLocation[0]?.locationId,
    };
    this.candidateService
      .getCandidateCount(data)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response?.statusCode < 399) {
          this.candidateData = response?.data || {};
          this.cardData.forEach((e: any) => {
            e.count =
              e.name == 'Total'
                ? this.candidateData?.total
                : e.name == 'Active'
                  ? this.candidateData?.active
                  : e.name == 'In-Active'
                    ? this.candidateData?.inActive
                    : this.candidateData?.srCount;
          });
        } else {
          this.toast.typeError(response?.message);
        }
      });
  }
}
