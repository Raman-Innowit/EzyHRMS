import { Component, OnInit, ViewChild } from '@angular/core';
import { routes } from 'src/app/core/core.index';
import { MasterService } from '../master.service';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { catchError, EMPTY } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { AddTeamComponent } from './add-team/add-team.component';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { take } from 'rxjs';
import { MasterTeam } from 'src/app/core/helpers/models/team.model';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
@Component({
  selector: 'app-team',
  templateUrl: './team.component.html',
  styleUrl: './team.component.scss',
})
export class TeamComponent implements OnInit {
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = ['action', 'name', 'active'];
  displayColumns: string[] = ['footer'];
  public routes = routes;
  authUser!: LoginUserData;
  listData: any[] = [];
  // pagination variables
  public lastIndex = 0;

  public totalData = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalRecords = 0;

  constructor(
    private masterService: MasterService,
    public dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {}
  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.loadTeamList();
  }

  loadTeamList() {
    let params = {
      search: '',
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      totalCount: this.totalCount,
    };
    this.listData = [];
    this.masterService.getTeamList(params).subscribe((response: any) => {
      if (response.data) {
        this.listData = response.data?.teamList;
        this.totalRecords = response.data?.totalRecords;
      }
    });
  }

  openTeamModal(data?: MasterTeam): void {
    const dialogRef = this.dialog.open(AddTeamComponent, {
      width: '400px',
      disableClose: true,
      data: data,
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.loadTeamList();
      }
    });
  }
  public deleteTeam(id: string): void {
    this.commonService
      .deleteConformationDialog('Are you sure you want to delete this team?')
      .subscribe((res: Boolean) => {
        if (res) {
          this.masterService
            .deleteTeamRecord(id, this.authUser.employeeId)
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
                this.loadTeamList();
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
