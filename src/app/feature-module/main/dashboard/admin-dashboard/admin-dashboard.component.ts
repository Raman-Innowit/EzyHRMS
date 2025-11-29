import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormBuilder, UntypedFormGroup } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { bootstrapApplication } from '@angular/platform-browser';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

import {
  ChartComponent,
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexDataLabels,
  ApexTitleSubtitle,
  ApexStroke,
  ApexGrid,
  ApexPlotOptions,
  ApexYAxis,
  ApexLegend,
  ApexTooltip,
  ApexFill,
  ApexResponsive,
  ApexOptions,
} from 'ng-apexcharts';
import { catchError, EMPTY, first, take } from 'rxjs';
import { AttendanceCount, DataCount } from 'src/app/core/helpers/models/attendance.model';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ClientData } from 'src/app/core/helpers/models/client.model';
import { EmployeeCountData } from 'src/app/core/helpers/models/employee.modal';
import { routes } from 'src/app/core/helpers/routes/routes';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import { AttendanceService } from 'src/app/feature-module/employee/attendance/attendance.service';
import { ClientService } from 'src/app/feature-module/employee/clients/client.service';
import { EmployeeService } from 'src/app/feature-module/employee/employees/employee.service';
import { ProjectService } from 'src/app/feature-module/employee/projects/project.service';
Chart.register(...registerables);
/* eslint-disable @typescript-eslint/no-explicit-any */
export type ChartOptions = {
 
  series: ApexAxisChartSeries | any;
  chart: ApexChart;
  xaxis: ApexXAxis;
  dataLabels: ApexDataLabels;
  grid: ApexGrid;
  stroke: ApexStroke;
  title: ApexTitleSubtitle;
  plotOptions: ApexPlotOptions;
  yaxis: ApexYAxis | ApexYAxis[];
  legend: ApexLegend;
  tooltip: ApexTooltip;
  responsive: ApexResponsive[];
  fill: ApexFill;
  labels: string[];
};

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss'],
})
export class AdminDashboardComponent implements AfterViewInit,  OnInit{
  attendanceData: AttendanceCount | null = null;
  fetchedEmpCountDetailsData: boolean = false;
  empCountData: EmployeeCountData | null = null;
  searchLeaveAttendanceDetail!: UntypedFormGroup;
  fetchedLeaveAttendanceDetailsData: boolean = false;
  employeeData: any[] = []
  projects: any[] = []
  chartOptions: any;
  userData: any;
  public searchDataValue = '';
  public pageSize = 10;
  public totalData = 0;
  public currentPage = 1;
  public employeeId: string = '';
  public accountId: string = '';
  public locationId: string = '';
  public userId: string = '';
  @ViewChild('chart') chart: ChartComponent | any;
  public chartOptions2: Partial<ChartOptions> | any;
  public chartOptions1: Partial<ChartOptions> | any;
  public layoutWidth = '1';
  public routes = routes;
  countData!: DataCount;
  countAdmin!: DataCount;
  clientsList: any[] = [];
  searchEmpCountDetail!: UntypedFormGroup;
    private projectService = inject(ProjectService);
   private clientService = inject(ClientService);
  private attendanceService = inject(AttendanceService);
  constructor(private adminService: AdminService,
     public employeeService: EmployeeService,
       private fb: FormBuilder,
  ) {
    this.userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = this.userData?.accountId;
    this.employeeId = this.userData?.employeeId;
    this.userId = this.userData?.employeeId;
    this.locationId = this.userData?.employeeLocation[0]?.locationId;
    this.chartOptions = {
      series: [{
        data: [100, 110, 90, 20, 50, 95]  
      }],
      chart: {
        type: "bar",
        height: 350
      },
      plotOptions: {
        bar: {
          horizontal: true,
          columnWidth: "60%",
          borderRadius: 8 
        }
      },
      dataLabels: {
        enabled: false
      },
      xaxis: {
        categories: ["UI/UX", "Development", "Management", "HR", "Testing", "Marketing"]
      },
      colors: ["#FF914D"]  
    };
    this.searchEmpCountDetail = this.fb.group({
      fromDate: [''],
      toDate: [''],
    });
    this.setDefaultDateRangeEmpCountDetail();

    this.searchLeaveAttendanceDetail = this.fb.group({
      fromDate: [''],
      toDate: [''],
    });
    this.setDefaultDateRangeAttendanceDetail();
  }
  authUser!: LoginUserData;
  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.fetchEmployeeData();
    this.getClientList();
    this.getProjectList();
    this.getDashboardEmployeeCount();
    this.getDashboardEmployeeCount();
    this.getAttendanceDetailCount(this.authUser.employeeId);

  }

  
   onDropdownSelectStatusEmpCountDetail(option: string): void {
      const currentDate = new Date();
      let fromDate: Date | null = null;
    
      switch (option) {
        case 'today':
          fromDate = new Date(currentDate);  
          break;
        case 'weekly':
          fromDate = new Date(currentDate);
          fromDate.setDate(currentDate.getDate() - 6);  
          break;
        case 'monthly':
          fromDate = new Date(currentDate);
          fromDate.setMonth(currentDate.getMonth() - 1);  
          break;
        case '3-months':
          fromDate = new Date(currentDate);
          fromDate.setMonth(currentDate.getMonth() - 3);  
          break;
        case '6-months':
          fromDate = new Date(currentDate);
          fromDate.setMonth(currentDate.getMonth() - 6);  
          break;
        case '12-months':
          fromDate = new Date(currentDate);
          fromDate.setFullYear(currentDate.getFullYear() - 1); 
          break;
        default:
          console.warn('Invalid option selected.');
          return;
      }
    
      if (fromDate) {
        const formattedFromDate = fromDate.toISOString().split('T')[0];
        const formattedToDate = currentDate.toISOString().split('T')[0];
    
        this.searchEmpCountDetail.patchValue({
          fromDate: formattedFromDate,
          toDate: formattedToDate,
        });
    
        this.getDashboardEmployeeCount();
      }
    }
    
    setDefaultDateRangeEmpCountDetail(): void {
      const currentDate = new Date();
      const formattedDate = currentDate.toISOString().split('T')[0];
    
      this.searchEmpCountDetail.patchValue({
        fromDate: formattedDate,
        toDate: formattedDate,
      });
    }
    
    getDashboardEmployeeCount(): void {
      const fromDate = this.searchEmpCountDetail.get('fromDate')?.value;
      const toDate = this.searchEmpCountDetail.get('toDate')?.value;
  
      if (fromDate && toDate) {
        this.employeeService
          .getDashboardEmployeeCount(fromDate, toDate)
          .pipe(
            take(1),
            catchError((error: any) => {
              console.error('Error fetching leave data:', error);
              this.empCountData = null;
              this.fetchedEmpCountDetailsData = false; 
              return EMPTY;
            })
          )
          .subscribe((response: any) => {
            if (response?.data) {
              this.empCountData = response.data as EmployeeCountData;
              this.fetchedEmpCountDetailsData = true;  
            } else {
              this.empCountData = null;
              this.fetchedEmpCountDetailsData = false;  
            }
          });
      } else {
        alert('Please select both From Date and To Date.');
        this.fetchedEmpCountDetailsData = false;
      }
    }
  
  @ViewChild('mychart') chartRef!: ElementRef;
  charts!: Chart;

  chartData = [
    { value: 45, color: '#51A351', name: 'A' },
    { value: 5, color: '#D82C0C', name: 'B' },
    { value: 5, color: '#CACFD3', name: 'C' },
  ];

  data = {
    labels: this.chartData.map((el) => el.name),
    datasets: [
      {
        data: this.chartData.map((el) => el.value),
        backgroundColor: this.chartData.map((el) => el.color),
        cutout: '70%',
        circumference: 180,
        rotation: 270,
      },
    ],
  };

  options: ChartConfiguration['options'] = {
    animation: {
      duration: 0,
    },
    elements: {
      arc: {
        borderWidth: 0,
        offset: 15,
        borderRadius: 5,
      },
    },
    plugins: {
      tooltip: {
        enabled: true,
        position: 'nearest',
      },
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },
  };

  ngAfterViewInit() {
    if (this.chartRef) {
      this.charts = new Chart(this.chartRef.nativeElement, {
        type: 'doughnut',
        data: this.data,
        options: this.options,
      });
    }
  }
  fetchEmployeeData(): void {
    // this.employeeService.getEmployeeAttendanceCount(this.accountId, this.locationId)  .pipe(
    //   catchError((error: any) => {
    //     return EMPTY;
    //   }),
    //   take(1)
    // ).subscribe(
    //   (data) => {
    //     const totalEmployees = data.total;  
    //     this.employeeData.present = ((data.present / totalEmployees) * 100).toFixed(0);
    //     this.employeeData.late = ((data.late / totalEmployees) * 100).toFixed(0);
    //     this.employeeData.permission = ((data.permission / totalEmployees) * 100).toFixed(0);
    //     this.employeeData.absent = ((data.absent / totalEmployees) * 100).toFixed(0);
    //   },
    // );
  }

  // fetchEmployeeData1(): void {
  //   this.employeeService.getEmployeeAttendanceCount().subscribe(
  //     (response) => {
  //       if (response.statusCode === 200 && response.data) {
  //         const total = response.data.employeeLeaveCount.totalCount;
  //         const worked = response.data.employeeDayChartCount.workedDayCount;
  //         const absent = response.data.employeeDayChartCount.absentCount;

  //         // Ensure no division by zero
  //         this.employeeData.totalCount = total;
  //         this.employeeData.workedDayCount = worked;
  //         this.employeeData.absentCount = absent;

  //         this.employeeData.workedPercentage = total ? ((worked / total) * 100).toFixed(2) : 0;
  //         this.employeeData.absentPercentage = total ? ((absent / total) * 100).toFixed(2) : 0;
  //       }
  //     },
     
  //   );
  // }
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
            this.clientsList = response.data.clientList;
            this.totalData = response.data.totalRecords;
          }
        }
      });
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
            this.projects = response.data.projectList;
            this.totalData = response.data.totalRecords;
          }
        }
      });
  }
  getBadgeClass(status: string): string {
    switch (status) {
      case 'New':
        return 'badge-secondary';
      case 'Closed':
        return 'badge-warning';
      case 'Open':
        return 'badge-success';
      case 'Inprogress':
        return 'badge-danger';
      case 'Not Contacted':
        return 'badge-purple';
      default:
        return 'badge-light';
    }
  }
  getBadgeClassPriority(priority: string): string {
    switch (priority) {
      case 'critical':
        return 'badge-secondary';
      case 'low':
        return 'badge-success';
      case 'medium':
        return 'badge-danger';
      case 'high':
        return 'badge-purple';
      default:
        return 'badge-light';
    }
  }
  getAttendanceDetailCount(id: string | null): void {
      const fromDate = this.searchLeaveAttendanceDetail.get('fromDate')?.value;
      const toDate = this.searchLeaveAttendanceDetail.get('toDate')?.value;
      const { roleName, employeeId } = this.authUser; // Extract role and employeeId
    
      if (!fromDate || !toDate) {
        alert('Please select both From Date and To Date.');
        this.fetchedLeaveAttendanceDetailsData = false;
        return;
      }
    
      const targetEmployeeId = 
        (roleName === 'Admin' || roleName === 'Super Admin') && !id ? '' : id ?? employeeId;
    
      this.attendanceService 
        .getLeaveCountAttendanceDetailByEmployeeId(targetEmployeeId, fromDate, toDate)
        .pipe(
          take(1),
          catchError((error: any) => {
            console.error('Error fetching leave data:', error);
            this.attendanceData = null;
            this.fetchedLeaveAttendanceDetailsData = false;
            return EMPTY;
          })
        )
        .subscribe((response: any) => {
          if (response?.data) {
            this.attendanceData = response.data as AttendanceCount;
            this.fetchedLeaveAttendanceDetailsData = true;
          } else {
            this.attendanceData = null;
            this.fetchedLeaveAttendanceDetailsData = false;
          }
        });
    }
    
  
    onDropdownSelectStatusAttendanceOverView(option: string): void {
      const currentDate = new Date();
      let fromDate: Date | null = null;
    
      switch (option) {
        case 'today':
          fromDate = new Date(currentDate);  
          break;
        case 'weekly':
          fromDate = new Date(currentDate);
          fromDate.setDate(currentDate.getDate() - 6);  
          break;
        case 'monthly':
          fromDate = new Date(currentDate);
          fromDate.setMonth(currentDate.getMonth() - 1);
          break;
        case '3-months':
          fromDate = new Date(currentDate);
          fromDate.setMonth(currentDate.getMonth() - 3);
          break;
        case '6-months':
          fromDate = new Date(currentDate);
          fromDate.setMonth(currentDate.getMonth() - 6);
          break;
        case '12-months':
          fromDate = new Date(currentDate);
          fromDate.setFullYear(currentDate.getFullYear() - 1);
          break;
        default:
          console.warn('Invalid option selected.');
          return;
      }
    
      if (fromDate) {
        const formattedFromDate = fromDate.toISOString().split('T')[0];
        const formattedToDate = currentDate.toISOString().split('T')[0];
    
        this.searchLeaveAttendanceDetail.patchValue({
          fromDate: formattedFromDate,
          toDate: formattedToDate,
        });
    
        this.getAttendanceDetailCount(this.authUser.employeeId);
      }
    }
    
    setDefaultDateRangeAttendanceDetail(): void {
      const currentDate = new Date();
      
      // Set fromDate and toDate to today's date (default behavior)
      const formattedDate = currentDate.toISOString().split('T')[0];
    
      this.searchLeaveAttendanceDetail.patchValue({
        fromDate: formattedDate,
        toDate: formattedDate,
      });
    }
}
