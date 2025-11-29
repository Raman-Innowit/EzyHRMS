import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, Subject, take } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { ClientDialogComponent } from '../client-dialog/client-dialog.component';
import { ClientData } from 'src/app/core/helpers/models/client.model';
import { ClientService } from '../client.service';
import { MatPaginator } from '@angular/material/paginator';
import {
  CountsDetail,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-clients-list',
  templateUrl: './clients-list.component.html',
  styleUrls: ['./clients-list.component.scss'],
})
export class ClientsListComponent implements OnInit {
  cardData: CountsDetail[] = [
    {
      name: HeaderCountName.Total,
      count: 0,
      icon: 'fa-solid fa-calendar-days',
      class: 'bg-info text-white', 
      router: '/admin/employees/employee-list',
    },
    {
      name: HeaderCountName.Active,
      count: 0,
      icon: 'fa-solid fa-user-check',
      class: 'bg-success text-white',  
      router: '',
    },
    {
      name: HeaderCountName.InActive,
      count: 0,
      icon: 'fa-solid fa-user-clock',
      class: 'bg-danger text-white',  
      router: '',
    },
    {
      name: HeaderCountName.Project,
      count: 0,
      icon: 'fa-solid fa-project-diagram',
      class: 'bg-warning text-white',  
      router: '',
    },
  ];
  clientData!: DataCount;
  public searchFilter$: Subject<string> = new Subject<string>();
  public accountId: string = '';
  public locationId: string = '';
  public searchDataValue = '';
  public pageSize = 10;
  public totalData = 0;
  public currentPage = 1;
  authUser!: LoginUserData;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = [
    'action',
    'clientCode',
    'companyName',
    'clientName',
    'email',
    'phone',
    'companyAddress',
  ];
  clients = new MatTableDataSource<ClientData>();
  displayColumns: string[] = ['footer'];
  //** / pagination variables

  private clientService = inject(ClientService);
  readonly dialog = inject(MatDialog);
  private toaster = inject(ToasterService);

  constructor(private toast: ToasterService) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.fetchClientCount();
    this.getClientList();
  }

  ngAfterViewInit() {
    this.clients.paginator = this.paginator;
    this.clients.sort = this.sort;
    this.searchFilter$.pipe(debounceTime(1000), distinctUntilChanged()).subscribe((c) => {
      this.searchDataValue = c
      this.getClientList();
    });
  }

  private getClientList(): void {
    this.clientService
      .getClientList(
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
            this.clients.data = response.data.clientList;
            this.totalData = response.data.totalRecords;
          }
        }
      });
  }

  public searchData(value: string): void {
    this.searchFilter$.next(value);
  }

  //dialog
  createClient(): void {
    const dialogRef = this.dialog.open(ClientDialogComponent, {
      width: '800px',
      data: {
        title: 'Add Client',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getClientList();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  editClient(id: string): void {
    const dialogRef = this.dialog.open(ClientDialogComponent, {
      width: '800px',
      data: {
        title: 'Edit Client',
        submitBtn: 'Update',
        closeBtn: 'Close',
        id: id,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getClientList();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  openDeleteDialog(id: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      data: {
        title: 'Delete Client',
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.deleteClient(id);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  deleteClient(id: string): void {
    this.clientService
      .deleteClient(id, this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.getClientList();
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
  fetchClientCount() {
    this.clientService
      .getClientCount(this.accountId, this.locationId)
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.clientData = response?.data;
            this.cardData.forEach((e: any) => {
              e.count =
                e.name == 'Total'
                  ? this.clientData?.total
                  : e.name == 'Active'
                  ? this.clientData?.active
                  : e.name == 'In-Active'
                  ? this.clientData?.inActive
                  : this.clientData?.project;
            });
          } else {
            this.toast.typeError(response?.message);
          }
        }
      });
  }
}
