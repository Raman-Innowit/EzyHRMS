import { Component, OnInit, ViewChild } from '@angular/core';
import { ConsultantAgency, routes } from 'src/app/core/core.index';
import { catchError, debounceTime, distinctUntilChanged, EMPTY,Subject,take } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { Consultant } from 'src/app/core/helpers/models/team.model';
import { ConsultancyAgencyService } from '../consultancy-agency.service';
import { ConsultantAgencyAddComponent } from '../consultant-agency-add/consultant-agency-add.component';
import { MatTableDataSource } from '@angular/material/table';
import { CountsDetail, DataCount } from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';

@Component({
  selector: 'app-consultancy-agency-list',
  templateUrl: './consultancy-agency-list.component.html',
  styleUrl: './consultancy-agency-list.component.scss'
})
export class ConsultancyAgencyListComponent implements OnInit {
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
      name: HeaderCountName.Location,
      count: 0,
      icon: 'fa-solid fa-location-dot',
      class: 'bg-info-transparent border border-info',
    },
  ];
  public searchFilter$: Subject<string> = new Subject<string>();
  consultantData!: DataCount;
  columnsToDisplay: string[] = ['action', 'status', 'personName', 'name', 'email', 'phone', 'country', 'state', 'city'];
  displayColumns: string[] = ['footer'];
  public routes = routes;
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;
  public searchDataValue = '';
  listData = new MatTableDataSource<ConsultantAgency>();
  constructor(
    private consultantService: ConsultancyAgencyService,
    public dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) { }
  ngOnInit(): void {
    this.getConsultantCount();
    this.loadConsultantList();
    this.searchFilter$.pipe(debounceTime(1000), distinctUntilChanged()).subscribe((c) => {
      this.searchDataValue = c
      this.loadConsultantList()
    });
	
  }

  public searchData(value: string): void {
    this.searchFilter$.next(value);

  }
  loadConsultantList() {
    let data = {
      search:this.searchDataValue,
      pageNo: this.pageNo,
      pageSize: this.pageSize
    }
    this.consultantService.getAgencyList(data).subscribe((response: any) => {
      if (response?.data) {
        this.listData.data = response.data?.vendorsList;
        this.totalCount = response.data?.totalRecords;
      }
    });
  }
  pageChange(event: any) {
    this.pageSize = event?.pageSize
    this.pageNo = event?.pageIndex + 1
    this.loadConsultantList();
  }
  openConsultantModal(vendorsList?: Consultant): void {
    const dialogRef = this.dialog.open(ConsultantAgencyAddComponent, {
      width: '70vw',
      minHeight: '200px',
      maxHeight: '70vh',
      disableClose: true,
      data: vendorsList || null,
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.loadConsultantList();
      }
    });
  }
  public deleteConsultant(venderId: string): void {
    this.commonService
      .deleteConformationDialog('Are you sure you want to delete this consultant?')
      .subscribe((res: Boolean) => {
        if (res) {
          this.consultantService
            .deleteAgencyRecord(venderId)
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
                this.loadConsultantList();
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
  private getConsultantCount(): void {
    this.consultantService
      .getConsultantCount()
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        this.consultantData = response?.data;
        if (response?.statusCode < 399) {
          this.cardData.forEach((e: any) => {
            e.count =
              e.name == 'Total'
                ? this.consultantData?.total
                : e.name == 'Active'
                  ? this.consultantData?.active
                  : e.name == 'In-Active'
                    ? this.consultantData?.inActive
                    : this.consultantData?.location;
          });
        } else {
          this.toast.typeError(response?.message);
        }

      });
  }

}


