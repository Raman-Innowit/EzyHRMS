import { Component, OnInit, ViewChild } from '@angular/core';
import {  department, routes } from 'src/app/core/core.index';
import { MasterService } from '../master.service';
import { catchError, EMPTY } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { AddDepartmentComponent } from './add-department/add-department.component';
import {  take } from 'rxjs';
import { MasterDepartment } from 'src/app/core/helpers/models/department.model';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
@Component({
  selector: 'app-department',
  templateUrl: './department.component.html',
  styleUrl: './department.component.scss',
})
export class DepartmentComponent implements OnInit {
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;
  columnsToDisplay: string[] = ['action', 'name', 'active'];
  displayColumns: string[] = ['footer'];
  public routes = routes;
  listData: department[] = [];
  public totalData = 0;
  public totalRecords = 0;
  authUser!: LoginUserData;
  constructor(
    private departmentService: MasterService,
    public dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {}
  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.loadDepartmentList();
  }

  loadDepartmentList() {
    let params = {
      search:'',
      pageNo:this.pageNo,
      pageSize:this.pageSize,
      totalCount: this.totalCount
    }
    this.listData = [];
    this.departmentService.getDepartmentList(params).subscribe((response: any) => {
      if (response) {
        this.listData = response.data?.departmentList;
        this.totalRecords = response.data?.totalRecords;
      }
    });
  }

  openDepartmentModal(data?: MasterDepartment): void {
    const dialogRef = this.dialog.open(AddDepartmentComponent, {
      width: '400px',
      data: data,
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadDepartmentList();
      }
    });
  }

  deleteDepartment(id: string): void {
    this.commonService
      .deleteConformationDialog(
        'Are you sure you want to delete this department?'
      )
      .subscribe((res: Boolean) => {
        if (res) {
          this.departmentService
            .deleteDepartmentRecord(id,this.authUser.employeeId)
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
                this.loadDepartmentList();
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
