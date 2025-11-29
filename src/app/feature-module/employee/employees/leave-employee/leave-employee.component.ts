import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import * as Chart from 'chart.js';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexLegend,
  ApexPlotOptions,
  ApexResponsive,
  ApexStroke,
  ApexTitleSubtitle,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
} from 'ng-apexcharts';
import { DataService, getLeave, routes } from 'src/app/core/core.index';
import { ExportService } from 'src/app/core/services/export/export.service';
import { LeaveDialogComponent } from 'src/app/shared/dialogs/leave-dialog/leave-dialog.component';
import { EmployeeService } from '../employee.service';
import { MatPaginator } from '@angular/material/paginator';
import { merge, take, tap } from 'rxjs';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { Count } from 'src/app/core/helpers/models/attendance.model';
// import { Chart } from 'node_modules/chart.js';

export type ChartOptions = {
  series: ApexAxisChartSeries | any;
  chart: ApexChart | any;
  xaxis: ApexXAxis | any;
  dataLabels: ApexDataLabels | any;
  grid: ApexGrid | any;
  stroke: ApexStroke | any;
  title: ApexTitleSubtitle | any;
  plotOptions: ApexPlotOptions | any;
  yaxis: ApexYAxis | any;
  legend: ApexLegend | any;
  tooltip: ApexTooltip | any;
  responsive: ApexResponsive[] | any;
  fill: ApexFill | any;
  labels: string[] | any;
};

@Component({
  selector: 'app-leave-employee',
  templateUrl: './leave-employee.component.html',
  styleUrls: ['./leave-employee.component.scss'],
})
export class LeaveEmployeeComponent implements OnInit {
  leaveData!: Count;
  employeeData: any[] = [];
  readonly dialog = inject(MatDialog);
  public lstLeave: Array<getLeave> = [];
  public searchDataValue = '';
  dataSource!: MatTableDataSource<getLeave>;
  public routes = routes;
  listData: any[] = [];
  // pagination variables
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;
  public employeeId: string = '';
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = [
    'action',
    'leavE_TYPE_REQUEST',
    'createddate',
    'leavE_REMARK',
    'leavE_TYPE_APPROVE_COUNT',
    'leavE_STATUS',
  ];
  displayColumns: string[] = ['footer'];
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;
  //** / pagination variables

  private exportService = inject(ExportService);

  totalData: number = 0;

  constructor(
    private data: DataService,
    private leaveService: EmployeeService
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.employeeId = userData.employeeId;
  }

  ngOnInit(): void {
    this.loadLeaveEmployeeList();
  }
  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.sort?.sortChange.subscribe(() => (this.paginator.pageIndex = 0));
    merge(this.sort?.sortChange, this.paginator.page)
      .pipe(
        take(1),
        tap(() => {
          this.paginator.pageIndex * this.paginator.pageSize;
          this.paginator.pageSize;
          this.sort.active + ' ' + this.sort.direction;
          //  api call here
        })
      )
      .subscribe();
  }

  addLeave(data?: any): void {
    const dialogRef = this.dialog.open(LeaveDialogComponent, {
      height: '72vh',
      width: '50vw',
      disableClose: true,
      data: data || '',
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadLeaveEmployeeList();
      } else {
        // console.log('Dialog was closed without adding a Leave.');
      }
    });
  }

  loadLeaveEmployeeList() {
    let params = {
      employeeId: this.employeeId,
      search: '',
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      totalCount: this.totalCount,
    };
    this.leaveService
      .getLeaveEmployeeList(params)
      .pipe()
      .subscribe((response: any) => {
        this.listData = response?.data?.employeeLeaveList;
        this.totalCount = response?.data?.totalRecords;
      });
  }
  public searchData(value: string): void {
    this.dataSource.filter = value.trim().toLowerCase();
  }
}
