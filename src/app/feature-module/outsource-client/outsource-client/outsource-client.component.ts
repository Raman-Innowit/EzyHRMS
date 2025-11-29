import { Component, OnInit, ViewChild } from '@angular/core';
import { routes } from 'src/app/core/core.index';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { catchError, EMPTY } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { take } from 'rxjs';
import { OutsourceClient } from 'src/app/core/helpers/models/team.model';
import { OutsourceClientAddComponent } from '../outsource-client-add/outsource-client-add.component';
import { OutsourceService } from '../outsource.service';
import { MatTableDataSource } from '@angular/material/table';
import {
  CountsDetail,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-outsource-client',
  templateUrl: './outsource-client.component.html',
  styleUrl: './outsource-client.component.scss',
})
export class OutsourceClientComponent implements OnInit {
  outSourceData!: DataCount;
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
      name: HeaderCountName.srCount,
      count: 0,
      icon: 'fa-solid fa-paper-plane',
      class: 'bg-warning text-white',
    },
  ];
  search: string = '';
  columnsToDisplay: string[] = [
    'action',
    'name',
    'email',
    'phone',
    'country',
    'state',
    'city',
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
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public searchDataValue = '';
  listData = new MatTableDataSource<OutsourceClient>();
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  public accountId: string = '';
  public locationId: string = '';
  public userDetail: any;
  userData: any;
  authUser!: OutsourceClient;
  constructor(
    private outsourceService: OutsourceService,
    public dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {
    this.userDetail = JSON.parse(localStorage.getItem('authObj') || '');
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.authUser = userData;
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
    
  }
  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getOutSourceCount();
    this.loadOutsourceList();
  }
  ngAfterViewInit() {
    this.listData.paginator = this.paginator;
    this.listData.sort = this.sort;
  }

  public searchData(value: string): void {
    this.listData.filter = value.trim().toLowerCase();
  }
 
  loadOutsourceList() {
     
 
    let param = {
      search: this.searchDataValue,
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      totalCount: this.totalCount,
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
    };

    this.outsourceService.getOutsourceClientList(this.searchDataValue, this.currentPage, this.pageSize, this.accountId, this.locationId)
      .subscribe((data: any) => {
        this.listData.data = data?.data?.outsourceClientsList;
      this.totalCount = data?.data?.totalRecords;
      }
      )
  };
  

   
   
  //  loadOutsourceList(): void {
  //   this.outsourceService
  //     .getOutsourceClientList(
  //       this.searchDataValue,
  //       this.currentPage,
  //       this.pageSize,
  //       this.authUser.accountId,
  //       this.authUser.employeeLocation[0].locationId
  //     )
  //     .pipe(
  //       catchError((error: any) => {
  //         return EMPTY;
  //       }),
  //       take(1)
  //     )
  //     .subscribe((response: any) => {
  //       if (response && response.message) {
  //         if (response.statusCode === 200) {
  //           this.listData.data = response.data?.outsourceClientsList;
  //           this.totalCount = response.data?.totalRecords;
  //         }
  //       }
  //     });
  // }

  openOutsourceModal(data?: OutsourceClient): void {
    const dialogRef = this.dialog.open(OutsourceClientAddComponent, {
      width: '70vw',
      minHeight: '200px',
      maxHeight: '70vh',
      disableClose: true,
      data: data,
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
          this.outsourceService
            .deleteOutsourceClientRecord(id, this.userDetail?.employeeId)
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

  private getOutSourceCount(): void {
    let data = {
      accountId: this.userDetail?.accountId,
      locationId: this.userDetail?.employeeLocation[0]?.locationId,
    };
    this.outsourceService
      .getOutSourceCount(data)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response?.statusCode < 399) {
          this.outSourceData = response?.data || {};
          this.cardData.forEach((e: any) => {
            e.count =
              e.name == 'Total'
                ? this.outSourceData?.total
                : e.name == 'Active'
                ? this.outSourceData?.active
                : e.name == 'In-Active'
                ? this.outSourceData?.inActive
                : this.outSourceData?.srCount;
          });
        } else {
          this.toast.typeError(response?.message);
        }
      });
  }
}
