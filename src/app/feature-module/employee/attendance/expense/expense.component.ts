import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, Subject, take } from 'rxjs';
import { MatPaginator } from '@angular/material/paginator';
import { AttendanceService } from '../../attendance/attendance.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ExpenseDialogComponent } from './expense-dialog/expense-dialog.component';
import { Count, CountsDetail, DataCount } from 'src/app/core/helpers/models/attendance.model';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';

@Component({
  selector: 'app-expense',
  templateUrl: './expense.component.html',
  styleUrl: './expense.component.scss',
})
export class ExpenseComponent {
  cardData: CountsDetail[] = [{
    name: HeaderCountName.Total,
    count: 0,
    icon: 'fa-solid fa-user-plus',
    class: 'bg-info text-white',
  }, {
    name: HeaderCountName.Pending,
    count: 0,
    icon: 'fa-solid fa-hourglass-half',
    class: 'bg-warning text-white',
  }, {
    name: HeaderCountName.Reject,
    count: 0,
    icon: 'fa-solid fa-thumbs-down',
    class: 'bg-danger text-white',
  }, {
    name: HeaderCountName.Approved,
    count: 0,
    icon: 'fa-solid fa-thumbs-up',
    class: 'bg-success text-white',
  },];
  expenseData: any;
  public searchDataValue = '';
  public pageSize = 10;
  public totalData = 0;
  public currentPage = 1;
  searchValue = '';
  authUser!: LoginUserData;
  countData!: DataCount;
  public searchFilter$: Subject<string> = new Subject<string>();


  columnsToDisplay: string[] = [
    'action',
    'status',
    'employeeName',
    'expenseType',
    'hotelName',
    'fromDate',
    'toDate',
    'expenseDate',
    'amountClaimed',
    'travelMode',
    'distance',
    'billNo',
    'remark',
  ];
  expenses = new MatTableDataSource<any>();
  displayColumns: string[] = ['footer'];

  private attendanceService = inject(AttendanceService);
  private toaster = inject(ToasterService);
  readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getExpenseList();
    this.getExpenseCount(this.authUser.employeeId);
  }

  ngAfterViewInit() {

    this.searchFilter$.pipe(debounceTime(1000), distinctUntilChanged()).subscribe((c) => {
      this.searchDataValue = c
      this.getExpenseList();
    });
  }

  private getExpenseCount(id: string): void {
    this.attendanceService
      .getEmpExpenseCountByEmployeeId(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.countData = response?.data;
            this.cardData.forEach((e: any) => {
              e.count =
                e.name == 'Total'
                  ? this.countData?.total
                  : e.name == 'Pending'
                    ? this.countData?.pendingCount
                    : e.name == 'Rejected'
                      ? this.countData?.rejectedCount
                      : this.countData?.approvedCount;
            });
          } else {
            this.toaster.typeError(response?.message);
          }
        }
      });
  }

  private getExpenseList(): void {
    this.expenses.data = [];
    this.attendanceService
      .getExpenseByEmployeeId(
        this.searchDataValue,
        this.authUser.employeeId,
        this.currentPage,
        this.pageSize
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
            this.expenses.data = response.data.expenseList;
            this.totalData = response.data.totalRecords;
          }
        }
      });
  }

  public searchData(value: string): void {
    this.searchFilter$.next(value);
  }

  //dialog
  createExpense(): void {
    const dialogRef = this.dialog.open(ExpenseDialogComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Add Expense',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getExpenseList();
        this.getExpenseCount(this.authUser.employeeId);
      } else {
        console.log('Dialog was closed without adding a department.');
      }
    });
  }

  editExpense(data: any): void {
    const dialogRef = this.dialog.open(ExpenseDialogComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Edit Expense',
        submitBtn: 'Update',
        closeBtn: 'Close',
        expenseData: data,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getExpenseList();
        this.getExpenseCount(this.authUser.employeeId);
      } else {
        console.log('Dialog was closed without adding a department.');
      }
    });
  }

  openDeleteDialog(id: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: 'Delete Expense',
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.deleteExpense(id);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  deleteExpense(id: string): void {
    this.attendanceService
      .deleteExpenseByEmpId(id, this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.getExpenseList();
            this.getExpenseCount(this.authUser.employeeId);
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
}
