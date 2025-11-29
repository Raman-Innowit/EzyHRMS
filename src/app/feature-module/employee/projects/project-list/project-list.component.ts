import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { routes } from 'src/app/core/core.index';
import { ProjectService } from '../project.service';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, Subject, take } from 'rxjs';
import {
  ProjectCount,
  ProjectData,
} from 'src/app/core/helpers/models/project.model';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ProjectDialogComponent } from '../project-dialog/project-dialog.component';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { MatPaginator } from '@angular/material/paginator';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import {
  CountsDetail,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-project-list',
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss'],
})
export class ProjectListComponent implements OnInit {
  cardData: CountsDetail[] = [
    {
      name: HeaderCountName.Total,
      count: 0,
      icon: 'fa-solid fa-user-plus',
      class: 'bg-info text-white',
    },
    {
      name: HeaderCountName.Open,
      count: 0,
      icon: 'fa-solid fa-door-open',
      class: 'bg-primary text-white',
    },
    {
      name: HeaderCountName.Close,
      count: 0,
      icon: 'fa-solid fa fa-times',
      class: 'bg-danger text-white',
    },
    {
      name: HeaderCountName.InProgress,
      count: 0,
      icon: 'fa-solid fa-user-clock',
      class: 'bg-warning text-white',
    },
  ];

  projectCount!: DataCount;
  public accountId: string = '';
  public locationId: string = '';
  public searchDataValue = '';
  public routes = routes;
  // pagination variables
  public lastIndex = 0;
  public pageSize = 10;
  public totalData = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;
  authUser!: LoginUserData;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = [
    'action',
    'projectId',
    'status',
    'priority',
    'projectName',
    'manager',
    'team',
    'createDate',
    'deadline',
  ];
  projects = new MatTableDataSource<ProjectData>();
  displayColumns: string[] = ['footer'];
  //** / pagination variables
  public searchFilter$: Subject<string> = new Subject<string>();

  private projectService = inject(ProjectService);
  readonly dialog = inject(MatDialog);
  private toaster = inject(ToasterService);

  constructor() {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.fetchProjectCount();
    this.getProjectList();
    this.searchFilter$.pipe(debounceTime(1000), distinctUntilChanged()).subscribe((c) => {
      this.searchDataValue = c
      this.getProjectList()
    });
  }
  public searchData(value: string): void {
    this.searchFilter$.next(value);
  }
  loadMore(event: any) {
    this.currentPage = event?.pageIndex + 1
    this.pageSize = event?.pageSize;
    this.getProjectList();
  }


  private getProjectList(): void {
    this.projectService
      .getProjectList(
        this.searchDataValue,
        this.currentPage,
        this.pageSize,
        this.authUser.accountId,
        this.authUser.employeeLocation[0].locationId
      )
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.projects.data = response.data.projectList;
            this.totalData = response.data.totalRecords;
          }
        }
      });
  }

  //dialog
  createProject(): void {
    const dialogRef = this.dialog.open(ProjectDialogComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Add Project',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getProjectList();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  editProject(id: string): void {
    const dialogRef = this.dialog.open(ProjectDialogComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Edit Project',
        submitBtn: 'Update',
        closeBtn: 'Close',

        id: id,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getProjectList();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  openDeleteDialog(id: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: 'Delete Project',
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.deleteProject(id);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  deleteProject(id: string): void {
    this.projectService
      .deleteProject(id, this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.getProjectList();
            this.toaster.typeSuccess(
              response.data ? response.data.message : response.message,
              'Success'
            );
          } else {
            this.toaster.typeError(
              response.data ? response.data.message : response.message,
              'Error'
            );
            return;
          }
        }
      });
  }

  fetchProjectCount() {
    this.projectService
      .getProjectCount(this.accountId, this.locationId)
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.projectCount = response?.data;
            this.cardData.forEach((e: any) => {
              e.count =
                e.name == 'Total'
                  ? this.projectCount?.total
                  : e.name == 'Active'
                    ? this.projectCount?.active
                    : e.name == 'In-Active'
                      ? this.projectCount?.inActive
                      : e.name == 'Open'
                        ? this.projectCount?.open
                        : this.projectCount?.close;
            });
          } else {
            this.toaster.typeError(response?.message);
          }
        }
      });
  }
}
