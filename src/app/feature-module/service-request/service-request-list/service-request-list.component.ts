import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { Component, ViewChild } from '@angular/core';
import {
  DataService,
  apiResultFormat,
  leads,
  routes,
} from 'src/app/core/core.index';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort, Sort } from '@angular/material/sort';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, Subject, take } from 'rxjs';
import { MatPaginator } from '@angular/material/paginator';
import { ServiceRequestService } from '../service-request.service';
import { CommonManageServiceRequestComponent } from '../../standalone/common-manage-service-request/common-manage-service-request.component';
import { CountsDetail, DataCount } from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';


@Component({
  selector: 'app-service-request-list',
  templateUrl: './service-request-list.component.html',
  styleUrl: './service-request-list.component.scss'
})
export class ServiceRequestListComponent {
  cardData: CountsDetail[] = [
    {
      name: HeaderCountName.Total,
      count: 0,
      icon: 'fa-solid fa-user-plus',
      class: 'bg-info-transparent border border-info',
    },
    {
      name: HeaderCountName.Active,
      count: 0,
      icon: 'fa-solid fa-user-check',
      class: 'bg-success-transparent border border-success',
    },
    {
      name: HeaderCountName.InActive,
      count: 0,
      icon: 'fa-solid fa-user-clock',
      class: 'bg-danger-transparent border border-danger',
    },
    {
      name: HeaderCountName.ServiceRequest,
      count: 0,
      icon: 'fa-solid fa-paper-plane',
      class: 'bg-info-transparent border border-info',
    },
  ];
  public accountId: string = '';
  public locationId: string = '';
  public searchDataValue: string = '';
  leadCount!: DataCount;
  listData: any[] = [];

  public searchFilter$: Subject<string> = new Subject<string>();

  // pagination variables
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;
  search: string = ''
  constructor(
    private serviceRequestService: ServiceRequestService,
    private dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
    this.fetchLeadCount();
    this.getServiceList();
      
   this.searchFilter$.pipe(debounceTime(1000), distinctUntilChanged()).subscribe((c) => {
    this.searchDataValue = c
    this.getServiceList()
  });
  }
  public searchData(value: string): void {
    this.searchFilter$.next(value);
    }
  
  

  getServiceList() {
    let param = {
      search: this.searchDataValue,
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      accountId:this.accountId,
      locationId:this.locationId
    };
    this.serviceRequestService.getServiceList(param).subscribe((res: any) => {
      this.listData = res?.data?.clientServiceRequestList;
      this.totalCount = res?.data?.totalRecords;
    });
  }


  public fetchLeadCount() {
    this.serviceRequestService
      .getServiceCount(this.accountId,this.locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response?.statusCode < 399) {
          this.leadCount = response?.data || {};
          this.cardData.forEach((e: any) => {
            e.count =
              e.name == 'Total'
                ? this.leadCount?.total
                : e.name == 'Active'
                ? this.leadCount?.active
                : e.name == 'In-Active'
                ? this.leadCount?.inActive
                : this.leadCount?.serviceRequest;
          });
        } else {
          this.toast.typeError(response?.message);
        }
      });
  }

  openServiceModal(type: string, data?: any,) {
    this.dialog.open(CommonManageServiceRequestComponent, {
      width: '700px',
      maxHeight: '70vh',
      disableClose: false,
      data: { clientData: data ? data : '', type: type }
    }).afterClosed().subscribe((res: Boolean) => {
      if (res) {
        this.getServiceList();
      }
    })
  }

  pageChange(data: any) {

  }
  loadData(event: any) {
    this.getServiceList();
  }
}




