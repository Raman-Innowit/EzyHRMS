import { Component, inject, Input, OnInit, ViewChild } from '@angular/core';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { routes } from 'src/app/core/core.index';
import { ProjectService } from '../project.service';
import { catchError, EMPTY, take } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { TaskRecordData } from 'src/app/core/helpers/models/project.model';
import { MatPaginator } from '@angular/material/paginator';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
@Component({
  selector: 'app-work-items',
  templateUrl: './work-items.component.html',
  styleUrl: './work-items.component.scss',
})
export class WorkItemsComponent {
  taskType = false;
  public searchDataValue = '';
  authUser!: LoginUserData;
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
  bugCount!: number;
  epicCount!: number;
  featureCount!: number;
  issueCount!: number;
  taskCount!: number;
  testCaseCount!: number;
  userStoryCount!: number;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = [
    'action',
    'transactionNumber',
    'status',
    'workItemType',
    'priority',
    'taskName',
    'projectName',
    'ownerName',
    'assignedTo',
    'description',
  ];
  tasks = new MatTableDataSource<TaskRecordData>();
  displayColumns: string[] = ['footer'];
  //** / pagination variables

  private projectService = inject(ProjectService);
  readonly dialog = inject(MatDialog);
  private toaster = inject(ToasterService);

  constructor() {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getProjectTaskList();
  }

  ngAfterViewInit() {
    this.tasks.paginator = this.paginator;
    this.tasks.sort = this.sort;
  }

  getProjectTaskList(): void {
    this.projectService
      .getProjectTaskList(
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
            this.tasks.data = response.data.taskList;
            this.totalData = response.data.totalRecords;

            const bugCount = this.tasks.data.filter(
              (x) => x.workItemType === 'bug'
            );
            this.bugCount = bugCount.length;

            const epicCount = this.tasks.data.filter(
              (x) => x.workItemType === 'epic'
            );
            this.epicCount = epicCount.length;

            const featureCount = this.tasks.data.filter(
              (x) => x.workItemType === 'feature'
            );
            this.featureCount = featureCount.length;

            const issueCount = this.tasks.data.filter(
              (x) => x.workItemType === 'issue'
            );
            this.issueCount = issueCount.length;

            const taskCount = this.tasks.data.filter(
              (x) => x.workItemType === 'task'
            );
            this.taskCount = taskCount.length;

            const testCaseCount = this.tasks.data.filter(
              (x) => x.workItemType === 'testCase'
            );
            this.testCaseCount = testCaseCount.length;

            const userStoryCount = this.tasks.data.filter(
              (x) => x.workItemType === 'user-story'
            );
            this.userStoryCount = userStoryCount.length;
          }
        }
      });
  }

  filterList(flag: string): void {
    this.tasks.filter = flag.trim().toLowerCase();
  }

  public searchData(value: string): void {
    this.tasks.filter = value.trim().toLowerCase();
  }

  openDeleteDialog(id: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      data: {
        title: 'Delete Task',
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.deleteTask(id);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  deleteTask(id: string): void {
    this.projectService
      .deleteProjectTask(id, this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.getProjectTaskList();
            this.toaster.typeSuccess(
              response ? response.data.message : response.message,
              'Success'
            );
          } else {
            this.toaster.typeError(
              response ? response.data.message : response.message,
              'Error'
            );
            return;
          }
        }
      });
  }
}
