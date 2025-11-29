import { Component, OnInit, ViewChild } from '@angular/core';
import { DataService, Role, routes } from 'src/app/core/core.index';
import { MasterService } from '../master.service';
import { catchError, EMPTY } from 'rxjs';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { RoleModalComponent } from './role-modal/role-modal.component';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { take } from 'rxjs';
import { MasterRole } from 'src/app/core/helpers/models/role.model';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
@Component({
  selector: 'app-role',
  templateUrl: './role.component.html',
  styleUrl: './role.component.scss',
})
export class RoleComponent implements OnInit {
  pageSize: number = 10;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = ['action', 'name', 'active'];
  displayColumns: string[] = ['footer'];
  dataSource!: MatTableDataSource<Role>;
  public IsRole: Array<Role> = [];
  public routes = routes;
  listData: Role[] = [];
   authUser!: LoginUserData;
  // pagination variables
  public lastIndex = 0;

  totalData = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;

  constructor(
    private roleService: MasterService,
    public dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {}
  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.loadRoleList();
  }

  loadRoleList() {
    this.listData = [];
    this.roleService.addRoleList().subscribe((response: any) => {
      if (response) {
        this.totalData = response.data?.length;
        this.listData = response.data;
      }
    });
  }

  openRoleModal(data?: MasterRole): void {
    const dialogRef = this.dialog.open(RoleModalComponent, {
      width: '400px',
      data: data,
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadRoleList();
      }
    });
  }

  public deleteRole(id: string): void {
    this.commonService
      .deleteConformationDialog('Are you sure you want to delete this Role?')
      .subscribe((res: Boolean) => {
        if (res) {
          this.roleService
            .deleteRoleRecord(id,this.authUser.employeeId)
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
                this.loadRoleList();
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
