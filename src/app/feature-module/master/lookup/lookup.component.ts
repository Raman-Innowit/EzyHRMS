import { Component, OnInit, ViewChild } from '@angular/core';
import {
  LookUpPageAction,
  LookUpPages,
  PageAction,
  Pages,
  routes,
} from 'src/app/core/core.index';
import { catchError, EMPTY } from 'rxjs';
import { AddLookupComponent } from './add-lookup/add-lookup.component';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { PagesService } from '../../page/pages/pages.service';
import { MasterService } from '../master.service';
import { AddActionLookupComponent } from './add-action-lookup/add-action-lookup.component';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { merge, take, tap } from 'rxjs';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
@Component({
  selector: 'app-lookup',
  templateUrl: './lookup.component.html',
  styleUrl: './lookup.component.scss',
})
export class LookupComponent implements OnInit {
  public totalData = 0;
  public totalRecords = 0;
  pageSize: number = 10;
  pageNo: number = 1;
  totalCount: number = 0;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = ['action', 'name', 'active'];
  displayColumns: string[] = ['footer'];
  toggleSections: LookUpPageAction[] = [];
  actionData: any = [];
  listData: any[] = [];
  lookUpId: any;
  section: any;
  authUser!: LoginUserData;
  constructor(
    public dialog: MatDialog,
    private PageService: MasterService,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.loadPageList();
  }
  ngAfterViewInit() {
    // this.sort?.sortChange.subscribe(() => this.paginator.pageIndex = 0);
    // merge(this.sort?.sortChange, this.paginator?.page)
    //   .pipe(take(1),
    //     tap(() => {
    //       this.paginator.pageIndex * this.paginator.pageSize;
    //       this.paginator.pageSize;
    //       this.sort.active + ' ' + this.sort.direction;
    //     //  api call here
    //     })
    //   )
    //   .subscribe();
  }
  loadToggleSections(lookUpId: any) {
    this.PageService.getSubLookUpById(lookUpId).subscribe((response: any) => {
      this.actionData = response.data?.subLookUpList;
    });
  }
  pageChange(event: any) {
    this.pageNo = event?.pageIndex + 1;
    this.pageSize = event?.pageSize;
    this.loadPageList();
  }
  loadPageList() {
    let param = {
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      totalCount: this.totalCount,
    };
    this.PageService.getLookUpList(param).subscribe((response: any) => {
      this.listData = response.data?.lookUpList;
      this.totalRecords = response.data?.totalRecords;
    });
  }

  toggleContent(lookUpId: any): void {
    this.lookUpId == lookUpId
      ? (this.lookUpId = '')
      : (this.lookUpId = lookUpId);
    this.lookUpId ? this.loadToggleSections(lookUpId) : '';
  }
  openPageModal(data?: any) {
    const dialogRef = this.dialog.open(AddLookupComponent, {
      width: '400px',
      data: data,
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadPageList();
      }
    });
  }

  openAddAction(data: any, lookUpId: any): void {
    console.log(lookUpId);

    let value = data;
    value.lookUpId = lookUpId;
    const dialogRef = this.dialog.open(AddActionLookupComponent, {
      width: '400px',
      data: value,
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadToggleSections(result?.lookUpId);
      }
    });
  }

  deletePage(data: any): void {
    this.commonService
      .deleteConformationDialog('Are you sure you want to delete?')
      .subscribe((res: boolean) => {
        if (res) {
          this.PageService.deleteSubLookUpPageRecord(
            data.subLookUpId,
            this.authUser.employeeId
          )
            .pipe(
              catchError((error) => {
                return EMPTY;
              }),
              take(1)
            )
            .subscribe((res: any) => {
              if (res?.statusCode === 200) {
                this.toast.typeSuccess('Sub LookUp deleted successfully');
                this.loadToggleSections(this.lookUpId);
              } else {
                this.toast.typeError('LookUp Page was not deleted');
              }
            });
        }
      });
  }
}
