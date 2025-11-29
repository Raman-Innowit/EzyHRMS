import { Component, OnInit } from '@angular/core';
import {
  designation,
  routes,
} from 'src/app/core/core.index';
import { MasterService } from '../master.service';
import { catchError, EMPTY } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { AddDesinationComponent } from './add-desination/add-desination.component';
import { take } from 'rxjs';
import {  MasterDesignation } from 'src/app/core/helpers/models/designation.model';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
@Component({
  selector: 'app-designation',
  templateUrl: './designation.component.html',
  styleUrl: './designation.component.scss',
})
export class DesignationComponent implements OnInit {
  masterDesignationList: MasterDesignation[] = [];
  authUser!: LoginUserData;
  pageSize: number = 10;
  pageNo: number = 1;
  totalCount: number = 0;
  totalRecords: number = 0;
  columnsToDisplay: string[] = ['action', 'name', 'active'];
  displayColumns: string[] = ['footer'];
  public routes = routes;
  listData: designation[] = [];
  public totalData = 0;
  constructor(
    private designationService: MasterService,
    public dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {}
 
  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.loadDesignationList();
  }
 
  loadDesignationList() {
    let params = {
      search:'',
      pageNo:this.pageNo,
      pageSize:this.pageSize,
      totalCount: this.totalCount
    }
    this.listData = [];
    this.designationService.getDesignationList(params).subscribe((response: any) => {
      if (response) {
        this.masterDesignationList = response.data?.designationList;
        this.totalRecords = response.data?.totalRecords;
      }
    });
  }
 
  openDesignationModal(data?: MasterDesignation): void {
    const dialogRef = this.dialog.open(AddDesinationComponent, {
      width: '400px',
      data: data,
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadDesignationList();
      }
    });
  }
  public deleteDesignation(id: string): void {
    this.commonService
      .deleteConformationDialog(
        'Are you sure you want to delete this designation?'
      )
      .subscribe((res: Boolean) => {
        if (res) {
          this.designationService
          .deleteDesignationRecord(id,this.authUser.employeeId)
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
                this.loadDesignationList();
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
}