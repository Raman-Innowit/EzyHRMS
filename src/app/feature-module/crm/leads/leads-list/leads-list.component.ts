import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { Component, ViewChild } from '@angular/core';
import {AuthService,DataService,routes} from 'src/app/core/core.index';
import { datasModel } from '../../company/companies-grid/companies-grid.component';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort, Sort } from '@angular/material/sort';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { BulkUploadLeadsComponent } from '../bulk-upload-leads/bulk-upload-leads.component';
import { LeadService } from '../lead.service';
import { AddEditLeadComponent } from '../add-edit-lead/add-edit-lead.component';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { catchError, debounceTime, distinctUntilChanged, EMPTY, merge, Subject, take, tap } from 'rxjs';
import { Lead } from '../lead.model';
import { MatPaginator } from '@angular/material/paginator';
import { CountsDetail, DataCount } from 'src/app/core/helpers/models/attendance.model';
import { HeaderCountName } from 'src/app/core/helpers/constants/common.constant';
interface hoursData {
  data: string;
}
interface mailData {
  data: string;
}

@Component({
  selector: 'app-leads-list',
  templateUrl: './leads-list.component.html',
  styleUrl: './leads-list.component.scss',
})
export class LeadsListComponent {
   cardData: CountsDetail[] = [{
            name: HeaderCountName.Total,
            count: 0,
            icon: 'fa-solid fa-user-plus',
            class: 'bg-info text-white'
          }, {
            name: HeaderCountName.Open,
            count: 0,
            icon: 'fa-solid fa-hourglass-half',
            class: 'bg-success text-white'
          }, {
            name: HeaderCountName.Close,
            count: 0,
            icon: 'fa-solid fa-thumbs-down',
            class: 'bg-danger text-white'
          }, {
            name: HeaderCountName.Deferred,
            count: 0,
            icon: 'fa-solid fa-sync-alt',
            class: 'bg-warning text-white'
          },
          {
            name: HeaderCountName.InProgress,
            count: 0,
            icon: 'fa-solid fa-hourglass-half',
            class: 'bg-primary text-white' 
          },
          {
            name: HeaderCountName.New,
            count: 0,
            icon: 'fa-solid fa-hourglass-half',
            class: 'bg-secondary text-white' 
}];
  public accountId: string = '';
  public locationId: string = '';
  public routes = routes;
  selected1 = '1';
  selected2 = '1';
  // listData: any[] = [];
  leadCount!: DataCount;
  bsValue = new Date();
  bsRangeValue: Date[];
  maxDate = new Date();
  activeTab = 'activities';
  elem = document.documentElement;
  activeStep = 0;
  public filter = false;
  isFilterDropdownOpen: boolean = false;
  public selectedFieldSet = [0];

  // pagination variables
  // leadList:Lead[]=[];
  public lastIndex = 0;
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;

  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;
  public searchDataValue = '';
  //** / pagination variables
  leadList = new MatTableDataSource<Lead>();
  
  columnsToDisplay: string[] = [
    'action',
    'leadCode',
    'contactName',
    'assignToName',
    'leadStatusName',
    'createdDate',
    'accountName',
    // 'ownerName',
    'priorityId',
    'sourceValue',
    // 'statusName',
    'contactEmail',
    'contactMobile',
    'tag',
    'leadSubject',
    'description',
    
  ];
  public searchFilter$: Subject<string> = new Subject<string>();


  displayColumns: string[] = ['footer'];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  userData:any
  constructor(
    private data: DataService,
    private leadService: LeadService,
    private dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService,
     private authService: AuthService,
  ) {
    this.userData = this.authService.getUserDetail();
    this.maxDate.setDate(this.maxDate.getDate() + 7);
    this.bsRangeValue = [this.bsValue, this.maxDate];
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
  }

  ngOnInit(): void {
    // this.getTableData();
    this.fetchLeadCount();
    this.getLeadList();
  }
  ngAfterViewInit() {
    this.searchFilter$.pipe(debounceTime(1000), distinctUntilChanged()).subscribe((c) => {
      this.searchDataValue = c
      this.getLeadList();
    });
 
  }
  activateTab(tabName: string) {
    this.activeTab = tabName;
  }
  setActiveStep(step: number) {
    this.activeStep = step;
  }
  currentStep = 0;
  nextStep() {
    this.currentStep++;
  }
  getBadgeClass(status: string): string {
    switch (status) {
      case 'New':
        return 'badge-secondary';  
      case 'Closed':
        return 'badge-success';  
      case 'Lost':
        return 'badge-danger';  
      case 'Not Contacted':
        return 'badge-purple'; 
      default:
        return 'badge-light'; 
    }
  }
   
  public searchData(value: string): void {
    this.searchFilter$.next(value);
   
  }
  
  public getMoreData(event: string): void {
    if (event === 'next') {
      this.currentPage++;
      this.pageIndex = this.currentPage - 1;
      this.limit += this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      // this.getTableData();
    } else if (event === 'previous') {
      this.currentPage--;
      this.pageIndex = this.currentPage - 1;
      this.limit -= this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      // this.getTableData();
    }
  }

  public moveToPage(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.skip = this.pageSelection[pageNumber - 1].skip;
    this.limit = this.pageSelection[pageNumber - 1].limit;
    if (pageNumber > this.currentPage) {
      this.pageIndex = pageNumber - 1;
    } else if (pageNumber < this.currentPage) {
      this.pageIndex = pageNumber + 1;
    }
  }
  
  public changePageSize(): void {
    this.pageSelection = [];
    this.limit = this.pageSize;
    this.skip = 0;
    this.currentPage = 1;
    // this.getTableData();
  }
  addOnBlur = true;
  readonly separatorKeysCodes = [ENTER, COMMA] as const;
  data1: datasModel[] = [{ name: 'Promotion' }, { name: 'Rated' }];
  data2: datasModel[] = [{ name: 'Promotion' }, { name: 'Rated' }];
  data5: datasModel[] = [{ name: 'James' }];

  trackByFn(index: number, item: datasModel) {
    return item.name;
  }

  add(event: MatChipInputEvent, val: datasModel[]): void {
    const value = (event.value || '').trim();
    if (value) {
      val.push({ name: value });
    }
    event.chipInput?.clear();
  }

  remove(values: datasModel[], val: number): void {
    if (val >= 0) {
      values.splice(val, 1);
    }
  }

  edit(val: datasModel[], index: number, event: MatChipEditedEvent) {
    const value = event.value.trim();
    if (!value) {
      this.remove(val, index);
      return;
    }
    if (index >= 0) {
      val[index].name = value;
    }
  }
  openFilter() {
    this.filter = !this.filter;
  }
  toggleFilterDropdown() {
    this.isFilterDropdownOpen = !this.isFilterDropdownOpen;
  }
  fullscreen() {
    if (!document.fullscreenElement) {
      this.elem.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
  pipelines: { selectedPipeline: string }[] = [{ selectedPipeline: 'select' }];
  company: { selectedCompany: string }[] = [{ selectedCompany: 'select' }];

  addPipeline(index: number) {
    this.pipelines.splice(index + 1, 0, { selectedPipeline: 'select' });
  }
  addCompany(index: number) {
    this.company.splice(index + 1, 0, { selectedCompany: 'select' });
  }

  public chargesArray: hoursData[] = [];
  public editchargesArray: hoursData[] = [];
  public emailArray: mailData[] = [];
  public editemailArray: mailData[] = [];
  addCharges() {
    const newData: hoursData = {
      data: '',
    };

    this.chargesArray.push(newData);
  }
  removeCharges(index: number) {
    this.chargesArray.splice(index, 1);
  }
  addEmail() {
    const newData: mailData = {
      data: '',
    };

    this.emailArray.push(newData);
  }
  removeEmail(index: number) {
    this.emailArray.splice(index, 1);
  }
  editaddCharges() {
    const newData: hoursData = {
      data: '',
    };

    this.editchargesArray.push(newData);
  }
  removeeditCharges(index: number) {
    this.editchargesArray.splice(index, 1);
  }
  editEmail() {
    const newData: mailData = {
      data: '',
    };

    this.editemailArray.push(newData);
  }
  deleteEmail(index: number) {
    this.editemailArray.splice(index, 1);
  }

  openBulkUpload() {
    this.dialog
      .open(BulkUploadLeadsComponent, {
        minWidth: '80vw',
        maxWidth: '90vw',
        minHeight: '200px',
        maxHeight: '70vh',
        disableClose: true,
      })
      .afterClosed()
      .subscribe((res: any) => {
        if (res) {
        }
      });
  }
  getLeadList() {
    let param = {
      search: this.searchDataValue,
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      totalCount: this.totalCount,
      accountId:this.userData?.accountId,
      locationId:this.userData?.employeeLocation[0]?.locationId
    };
    this.leadService.getLeadList(param) .pipe(
      catchError((error: any) => {
        return EMPTY;
      }),
      take(1)
    )
    .subscribe((response: any) => {
      if (response && response.message) {
        if (response.statusCode === 200) {
          this.leadList.data = response.data?.leadList;
          this.totalCount = response.data.totalRecords;
        }
      }
    });
    
    
  }
 
  openLeadModal(leadList?: any): void {
    const dialogRef = this.dialog.open(AddEditLeadComponent, {
      height: '80vh',
      width: '80vw',
      disableClose: true,
      data: leadList || null,
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
         this.getLeadList();
      }
    });
  }


  public deleteLead(data: any): void {
    this.commonService
      .deleteConformationDialog('Are you sure you want to delete this lead?')
      .subscribe((res: Boolean) => {
        if (res) {
          this.leadService
            .deleteLeadRecord(data?.leadId)
            .pipe(
              catchError((error) => {
                alert(error);
                return EMPTY;
              }),
              take(1)
            )
            .subscribe((res: any) => {
              if (res?.statusCode < 400) {
                this.toast.typeSuccess('Lead deleted successfully');
                this.getLeadList();
              } else {
                this.toast.typeError(res?.message);
              }
            });
        }
      });
  }
  fetchLeadCount() {
    this.leadService.getLeadListCount(this.accountId, this.locationId)
    .pipe(
      catchError((error: any) => {
        return EMPTY;
      }),
      take(1)
    )
    .subscribe((response: any) => {
      if (response && response.message) {
        if (response.statusCode === 200) {
          this.leadCount = response?.data;
          this.cardData.forEach((e: any) => {
            e.count =
              e.name == 'Total'
                ? this.leadCount?.total
                : e.name == 'Open'
                ? this.leadCount?.open
                : e.name == 'In-Progress'
                ? this.leadCount?.inProgress
                : e.name == 'Deferred'
                ? this.leadCount?.deferred
                : e.name == 'New'
                ? this.leadCount?.new
                : this.leadCount?.close;
          });
        } else {
          this.toast.typeError(response?.message);
        }
      }
    });
}
}
