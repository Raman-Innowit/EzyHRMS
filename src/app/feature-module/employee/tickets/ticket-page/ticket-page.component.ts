import { Component, OnInit, ViewChild } from '@angular/core';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import {
  DataService,
  Ticket,
  apiResultFormat,
  getTickets,
  routes,
} from 'src/app/core/core.index';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import {
  CountsDetail,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { MatPaginator } from '@angular/material/paginator';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MatDialog } from '@angular/material/dialog';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { TicketService } from '../ticket.service';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, Subject, take } from 'rxjs';
import { AddEditTicketComponent } from '../add-edit-ticket/add-edit-ticket.component';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';

@Component({
  selector: 'app-ticket-page',
  templateUrl: './ticket-page.component.html',
  styleUrls: ['./ticket-page.component.scss'],
})
export class TicketPageComponent implements OnInit {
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
      class: 'bg-success text-white',
    },
    {
      name: HeaderCountName.InProgress,
      count: 0,
      icon: 'fa-solid  fa-hourglass-half',
      class: 'bg-warning text-white',
    },
    {
      name: HeaderCountName.Close,
      count: 0,
      icon: 'fa-solid fa-xmark',
      class: 'bg-danger text-white',
    },
  ];
  public accountId: string = '';
  public employeeId: string = '';
  public locationId: string = '';
  ticketData!: DataCount;
  selected1 = 'option1';
  selected2 = 'option2';
  public statusValue!: string;
  public allTickets: Array<getTickets> = [];
  public addTicketForm!: FormGroup;
  public editTicketForm!: FormGroup;
  public searchDataValue = '';
  // dataSource!: MatTableDataSource<getTickets>;
  public routes = routes;
  // pagination variables
  public lastIndex = 0;
  public pageSize = 10;
  public totalData = 0;
  pageNo: number = 1;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;
  //** / pagination variables
  ticketList = new MatTableDataSource<Ticket>();
  columnsToDisplay: string[] = [
    'action',
    'relatedToName',
    'assignToName',
    'categoryName',
    'subCategoryName',
    'priority',
    'subject',
    'description',
  ];
  displayColumns: string[] = ['footer'];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  public filter = false;
  public searchFilter$: Subject<string> = new Subject<string>();

  constructor(
    private data: DataService,
    private ticketService: TicketService,
    private dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.employeeId = userData?.employeeId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
    this.getTicketsList(this.employeeId);
    this.fetchTicketCount();
    this.searchFilter$.pipe(debounceTime(1000), distinctUntilChanged()).subscribe((c) => {
      this.searchDataValue = c
      this.getTicketsList(this.employeeId);
    });

  }
  ngAfterViewInit() {
    this.ticketList.paginator = this.paginator;
    this.ticketList.sort = this.sort;
  }

  public searchData(value: string): void {
    this.searchFilter$.next(value);
  }

  getTicketsList(id: string) {
    let param = {
      search: this.searchDataValue,
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      totalData: this.totalData,
    };
    this.ticketService
      .getTicketList(param, id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.ticketList.data = response.data?.ticketList;
            this.totalData = response.data.totalRecords;
          }
        }
      });
  }

  openTicketsModal(ticketList?: any): void {
    const dialogRef = this.dialog.open(AddEditTicketComponent, {
      height: '80vh',
      width: '60vw',
      disableClose: true,
      data: ticketList || null,
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.getTicketsList(this.employeeId);
      }
    });
  }

  public deleteTickets(data: any): void {
    this.commonService
      .deleteConformationDialog('Are you sure you want to delete this ticket?')
      .subscribe((res: Boolean) => {
        if (res) {
          this.ticketService
            .deleteTicketRecord(data?.id)
            .pipe(
              catchError((error) => {
                alert(error);
                return EMPTY;
              }),
              take(1)
            )
            .subscribe((res: any) => {
              if (res?.statusCode < 400) {
                this.toast.typeSuccess('ticket deleted successfully');
                this.getTicketsList(this.employeeId);
              } else {
                this.toast.typeError(res?.message);
              }
            });
        }
      });
  }
  public fetchTicketCount() {
    this.data
      .getTicketsListCount(this.accountId, this.locationId)
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.ticketData = response?.data;
            this.cardData.forEach((e: any) => {
              e.count =
                e.name == 'Total'
                  ? this.ticketData?.total
                  : e.name == 'Open'
                    ? this.ticketData?.open
                    : e.name == 'In-Progress'
                      ? this.ticketData?.inProgress
                      : this.ticketData?.close;
            });
          } else {
            this.toast.typeError(response?.message);
          }
        }
      });
  }
}
