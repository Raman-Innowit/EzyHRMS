import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import * as moment from 'moment';
import { EmpChartInsert, routes } from 'src/app/core/core.index';
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexYAxis,
  ApexXAxis,
  ApexResponsive,
  ApexLegend,
  ApexFill,
} from 'ng-apexcharts';
import { MonthlyChartService } from 'src/app/feature-module/monthly-chart/monthly-chart/service/monthly-chart.service';
import { FormBuilder, FormGroup, UntypedFormGroup } from '@angular/forms';
import { CommonService } from 'src/app/core/services/common/common.service';
import { MatTableDataSource } from '@angular/material/table';
import {
  AttendanceCount,
  ChartDetails,
  DataCount,
} from 'src/app/core/helpers/models/attendance.model';
import { EditDayChartComponent } from 'src/app/feature-module/employee/attendance/employee-daychart/edit-day-chart/edit-day-chart.component';
import { MatDialog } from '@angular/material/dialog';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { EmployeeService } from 'src/app/feature-module/employee/employees/employee.service';
import { catchError, EMPTY, take } from 'rxjs';
import { AttendanceService } from 'src/app/feature-module/employee/attendance/attendance.service';
import { ProjectService } from 'src/app/feature-module/employee/projects/project.service';
import { LeaveDialogComponent } from 'src/app/shared/dialogs/leave-dialog/leave-dialog.component';
import { ActivityService } from 'src/app/core/services/activity/activity.service';
import { Birthday } from 'src/app/core/helpers/models/employee.modal';

export type ChartOptions = {
  series: ApexAxisChartSeries | any;
  chart: ApexChart | any;
  responsive: ApexResponsive | any;
  colors: any;
  labels: any;
  dataLabels: ApexDataLabels | any;
  plotOptions: ApexPlotOptions | any;
  yaxis: ApexYAxis | any;
  xaxis: ApexXAxis | any;
  legend: ApexLegend | any;
  fill: ApexFill | any;
  stroke: ApexFill | any;
};

@Component({
  selector: 'app-employee-dashboard',
  templateUrl: './employee-dashboard.component.html',
  styleUrls: ['./employee-dashboard.component.scss'],
})
export class EmployeeDashboardComponent implements OnInit {
  base64Image!: string | ArrayBuffer | null;
  fetchedLeaveDetailsData: boolean = false;
  fetchedLeaveDetailsDataForLeave: boolean = false;
  fetchedEmpCountDetailsData: boolean = false;
  fetchedLeaveAttendanceDetailsData: boolean = false;
  projectDetails: any[] = [];
  notifications: any[] = [];
  employeeLeaveListData: any[] = [];
  employeeLeaveListHrData: any[] = [];
  birthdays: Birthday[] = [];
  public employees: any[] = [];
  public employeeDetails: any[] = [];
  public accountId: string = '';
  public locationId: string = '';
  public userId: string = '';
  leaveLabel: string = 'Today';
  attendanceLabel: string = 'Today';
  employeeID: string = '';
  employeeList = new MatTableDataSource<ChartDetails>();
  hours: number = 0;
  totalData = 0;
  userData: any;
  // pagination variables
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;
  public employeeId: string = '';
  EmpChartInsertList!: EmpChartInsert;
  seconds: number = 0;
  breakHours: number = 0;
  breakMinutes: number = 0;
  overtimeHours: number = 0;
  overtimeMinutes: number = 0;
  remainingHours: number = 9;
  remainingMinutes: number = 0;
  timer: any;
  breakTimer: any;
  totalWorkSeconds: number = 0;
  currentDate = new Date();
  isClockedIn: boolean = false;
  startTime: number = 0;
  breakStartTime: number = 0;
  breakSeconds: number = 0;
  overtimeSeconds: number = 0;
  public routes = routes;
  public projectSliderOptions: OwlOptions = {
    loop: true,
    margin: 20,
    nav: true,
    dots: false,
    smartSpeed: 2000,
    autoplay: false,
    navText: [
      '<i class="fa-solid fa-chevron-left"></i>',
      '<i class="fa-solid fa-chevron-right"></i>',
    ],

    responsive: {
      0: {
        items: 1,
      },
      600: {
        items: 1,
      },
      992: {
        items: 1,
      },
      1200: {
        items: 1,
      },
      1400: {
        items: 1,
      },
    },
  };
  public companySliderOptions: OwlOptions = {
    loop: true,
    margin: 20,
    nav: true,
    dots: false,
    smartSpeed: 2000,
    autoplay: false,
    navText: [
      '<i class="fa-solid fa-chevron-left"></i>',
      '<i class="fa-solid fa-chevron-right"></i>',
    ],
    responsive: {
      0: {
        items: 1,
      },
      600: {
        items: 1,
      },
      992: {
        items: 1,
      },
      1200: {
        items: 2,
      },
      1400: {
        items: 3,
      },
    },
  };
  @ViewChild('chart') chart!: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  public chartOptions01: Partial<ChartOptions>;
  role!: string;
  data!: { first: any; last: any };
  authUser!: LoginUserData;
  searchLeaveDetail!: UntypedFormGroup;
  searchLeaveAttendanceDetail!: UntypedFormGroup;
  searchLeaveAttendanceDetailForLeave!: UntypedFormGroup;
  searchEmpCountDetail!: UntypedFormGroup;
  private projectService = inject(ProjectService);
  private activityService = inject(ActivityService);
  constructor(
    private fb: FormBuilder,
    private empMonthService: MonthlyChartService,
    public employeeService: EmployeeService
  ) {
    this.searchLeaveAttendanceDetail = this.fb.group({
      fromDate: [''],
      toDate: [''],
    });
    this.searchLeaveDetail = this.fb.group({
      fromDate: [''],
      toDate: [''],
    });
    this.searchEmpCountDetail = this.fb.group({
      fromDate: [''],
      toDate: [''],
    });
    this.searchLeaveAttendanceDetailForLeave = this.fb.group({
      fromDate: [''],
      toDate: [''],
    });

    this.userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = this.userData?.accountId;
    this.employeeID = this.userData?.employeeID;
    this.userId = this.userData?.employeeId;
    this.locationId = this.userData?.employeeLocation[0]?.locationId;

    this.employeeId = this.userData.employeeId;
    this.chartOptions01 = {
      series: [76, 67, 61, 90],
      chart: {
        height: 190,
        type: 'radialBar',
      },
      plotOptions: {
        radialBar: {
          offsetY: 0,
          startAngle: 0,
          endAngle: 270,
          hollow: {
            margin: 5,
            size: '20%',
            background: 'transparent',
            image: undefined,
          },
          dataLabels: {
            name: {
              show: false,
            },
            value: {
              show: false,
            },
          },
        },
      },
      colors: ['#1ab7ea', '#0084ff', '#39539E', '#0077B5'],
      labels: ['Vimeo', 'Messenger', 'Facebook', 'LinkedIn'],
      legend: {
        show: true,
        floating: true,
        fontSize: '16px',
        position: 'left',
        offsetX: 50,
        offsetY: 10,
        labels: {
          useSeriesColors: true,
        },
        formatter: function (
          seriesName: string,
          opts: {
            w: { globals: { series: { [x: string]: string } } };
            seriesIndex: string | number;
          }
        ) {
          return seriesName + ':  ' + opts.w.globals.series[opts.seriesIndex];
        },
        itemMargin: {
          horizontal: 3,
        },
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              show: false,
            },
          },
        },
      ],
    };

    this.chartOptions = {
      series: [
        {
          name: 'Break',
          data: [-50, -120, -80, -180, -80, -70, -100],
        },
        {
          name: 'Hours',
          data: [200, 250, 200, 290, 220, 300, 250],
        },
      ],
      colors: ['#FC133D', '#55CE63'],

      chart: {
        type: 'bar',
        height: 210,
        stacked: true,

        zoom: {
          enabled: true,
        },
      },
      responsive: [
        {
          breakpoint: 280,
          options: {
            legend: {
              position: 'bottom',
              offsetY: 0,
            },
          },
        },
      ],
      plotOptions: {
        bar: {
          horizontal: false,
          borderRadius: 4,
          borderRadiusApplication: 'end', // "around" / "end"
          borderRadiusWhenStacked: 'all', // "all"/"last"
          columnWidth: '20%',
        },
      },
      dataLabels: {
        enabled: false,
      },
      // stroke: {
      //     width: 5,
      //     colors: ['#fff']
      //   },
      yaxis: {
        min: -200,
        max: 300,
        tickAmount: 5,
      },
      xaxis: {
        categories: [
          ' Jan ',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
        ],
      },
      legend: { show: false },
      fill: {
        opacity: 1,
      },
    };
    this.setDefaultDateRangeLeaveDetail();
    this.setDefaultDateRangeEmpCountDetail();
    this.setDefaultDateRangeAttendanceDetail();
    this.setDefaultDateRangeAttendanceDetailForLeave();
  }
  empData: any;
  projectData: any[] = [];
  taskData: any[] = [];
  countData: DataCount | null = null;
  attendanceDataForLeave: AttendanceCount | null = null;
  attendanceData: AttendanceCount | null = null;
  public countLeaveDetail: any[] = [];
  searchForm!: FormGroup;
  selectedEmployeeID: string = ''; // Assign dynamically if needed
  months: { value: string; label: string }[] = [];
  public commonService = inject(CommonService);
  readonly dialog = inject(MatDialog);
  private attendanceService = inject(AttendanceService);

  projectId!: string;
  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    const month = new Date().getMonth();
    const year = new Date().getFullYear();
    let firstDate: any = new Date(year, month);
    let lastDate: any = new Date(year, month + 1, 0);
    this.data = {
      first: firstDate,
      last: lastDate,
    };
    this.getEmployeeChartDetails(this.data);
    this.getEmployeeListData();
    // this.onDropdownSelectStatusLeaveDetail();
    this.getEmployeeDashboardProjectList(this.authUser.employeeId);
    this.getEmployeeDashboardTaskList(this.authUser.employeeId);
    this.getLeaveDetailCount(this.authUser.employeeId);
    this.getAttendanceDetailCount(this.authUser.employeeId);
    this.loadEmployeeLeaveListByAdmin(this.accountId, this.locationId);
    this.loadEmployeeLeaveListByHr(this.accountId, this.locationId);
    this.loadBirthdayList(this.accountId, this.locationId);
    this.getDashboardActivityHistoryList();
    this.getDashboardEmployeeCountForLeave(this.authUser.employeeId);
  }

  getEmployeeListData() {
    this.employeeService
      .getEmployeeById(this.employeeId)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (res?.statusCode == 200) {
          this.empData = res?.data;
          if (this.empData?.fileData) {
            this.base64Image = `data:image/jpeg;base64,${this.empData?.fileData}`;
          } else {
            this.base64Image = 'assets/img/profiles/avatar-2.jpg';
          }
        }
      });
  }

  getDashboardActivityHistoryList() {
    this.activityService
      .getDashboardActivityHistoryList(this.employeeId)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (res?.statusCode == 200) {
          this.notifications = res.data;
        }
      });
  }

  getLeaveDetailCount(id: string): void {
    const fromDate = this.searchLeaveDetail.get('fromDate')?.value;
    const toDate = this.searchLeaveDetail.get('toDate')?.value;

    if (fromDate && toDate) {
      this.attendanceService
        .getDashboardLeaveCountByEmpId(id, fromDate, toDate)
        .pipe(
          take(1),
          catchError((error: any) => {
            console.error('Error fetching leave data:', error);
            this.countData = null;
            this.fetchedLeaveDetailsData = false;
            return EMPTY;
          })
        )
        .subscribe((response: any) => {
          if (response?.data) {
            this.countData = response.data as DataCount;
            this.fetchedLeaveDetailsData = true;
          } else {
            this.countData = null;
            this.fetchedLeaveDetailsData = false;
          }
        });
    } else {
      alert('Please select both From Date and To Date.');
      this.fetchedLeaveDetailsData = false;
    }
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

      this.searchLeaveDetail.patchValue({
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
            this.attendanceData = null;
            this.fetchedEmpCountDetailsData = false;
            return EMPTY;
          })
        )
        .subscribe((response: any) => {
          if (response?.data) {
            this.attendanceData = response.data as AttendanceCount;
            this.fetchedEmpCountDetailsData = true;
          } else {
            this.attendanceData = null;
            this.fetchedEmpCountDetailsData = false;
          }
        });
    } else {
      alert('Please select both From Date and To Date.');
      this.fetchedEmpCountDetailsData = false;
    }
  }

  onDropdownSelectStatusLeaveDetail(option: string): void {
    const currentDate = new Date();
    let fromDate: Date | null = null;

    switch (option) {
      case 'today':
        this.leaveLabel = 'Today';
        fromDate = new Date(currentDate);
        break;
      case 'weekly':
        this.leaveLabel = 'Weekly';
        fromDate = new Date(currentDate);
        fromDate.setDate(currentDate.getDate() - 6);
        break;
      case 'monthly':
        this.leaveLabel = 'Monthly';
        fromDate = new Date(currentDate);
        fromDate.setMonth(currentDate.getMonth() - 1);
        break;
      case '3-months':
        this.leaveLabel = 'Last 3 Months';
        fromDate = new Date(currentDate);
        fromDate.setMonth(currentDate.getMonth() - 3);
        break;
      case '6-months':
        this.leaveLabel = 'Last 6 Months';
        fromDate = new Date(currentDate);
        fromDate.setMonth(currentDate.getMonth() - 6);
        break;
      case '12-months':
        this.leaveLabel = 'Last 12 Months';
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

      this.searchLeaveDetail.patchValue({
        fromDate: formattedFromDate,
        toDate: formattedToDate,
      });

      this.getLeaveDetailCount(this.authUser.employeeId);
    }
  }

  setDefaultDateRangeLeaveDetail(): void {
    const currentDate = new Date();
    const formattedDate = currentDate.toISOString().split('T')[0];

    this.searchLeaveDetail.patchValue({
      fromDate: formattedDate,
      toDate: formattedDate,
    });
  }

  //Project API

  private getProjectById(id: string): void {
    this.projectService
      .getProjectById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.projectDetails = response.data;
          }
        }
      });
  }

  // Fetch employee details from the API
  getEmployeeChartDetails(data: any): void {
    const payload = {
      employeeID: this.selectedEmployeeID || this.userData.employeeId,
      startDate: data?.first ? moment(data.first).format('YYYY-MM-DD') : null,
      endDate: data?.last ? moment(data.last).format('YYYY-MM-DD') : null,
    };

    this.empMonthService
      .getEmployeeChartDetails(payload)
      .subscribe((res: any) => {
        if (res?.data) {
          this.employeeList.data = res.data;
          this.totalData = res.data.length;
        } else {
          this.employeeList.data = [];
        }
      });
  }

  editDayChart(data: ChartDetails): void {
    const dialogRef = this.dialog.open(EditDayChartComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: 'Edit Day Chart',
        submitBtn: 'Update',
        closeBtn: 'Close',
        chartData: data,
        employeeId: this.authUser.employeeId,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getEmployeeChartDetails(this.data);
      } else {
        console.log('Dialog was closed without adding a department.');
      }
    });
  }

  selectedDate: Date | null = new Date();
  getData(event: any, dp: any) {
    dp.close();

    const month = event?.getMonth();
    const year = event.getFullYear();
    this.selectedDate = event;
    let firstDate: any = new Date(year, month);
    let lastDate: any = new Date(year, month + 1, 0);
    let data = {
      first: firstDate,
      last: lastDate,
    };
    this.getEmployeeChartDetails(data);
  }

  getEmployeeDashboardProjectList(id: string) {
    this.attendanceService
      .getEmployeeDashBoardDataList(id)
      .pipe(
        catchError((error: any) => {
          console.error('API Error:', error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.projectData = response.data?.projectData; // Assign response to projectData
            console.log('Fetched Data:', this.projectData);
          }
        }
      });
  }
  getEmployeeDashboardTaskList(id: string) {
    this.attendanceService
      .getEmployeeDashBoardDataList(id)
      .pipe(
        catchError((error: any) => {
          console.error('API Error:', error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.taskData = response.data?.taskData;
          }
        }
      });
  }
  getBadgeClass(status: string): string {
    switch (status) {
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
      (roleName === 'Admin' || roleName === 'Super Admin') && !id
        ? ''
        : id ?? employeeId;

    this.attendanceService
      .getLeaveCountAttendanceDetailByEmployeeId(
        targetEmployeeId,
        fromDate,
        toDate
      )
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

  onDropdownSelectStatusAttendanceDetail(option: string): void {
    const currentDate = new Date();
    let fromDate: Date | null = null;

    switch (option) {
      case 'today':
        this.attendanceLabel = 'Today';
        fromDate = new Date(currentDate);
        break;
      case 'weekly':
        this.attendanceLabel = 'Weekly';
        fromDate = new Date(currentDate);
        fromDate.setDate(currentDate.getDate() - 6);
        break;
      case 'monthly':
        this.attendanceLabel = 'Monthly';
        fromDate = new Date(currentDate);
        fromDate.setMonth(currentDate.getMonth() - 1);
        break;
      case '3-months':
        this.attendanceLabel = 'Last 3 Months';
        fromDate = new Date(currentDate);
        fromDate.setMonth(currentDate.getMonth() - 3);
        break;
      case '6-months':
        this.attendanceLabel = 'Last 6 Months';
        fromDate = new Date(currentDate);
        fromDate.setMonth(currentDate.getMonth() - 6);
        break;
      case '12-months':
        this.attendanceLabel = 'Last 12 Months';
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
  onDropdownSelectStatusAttendanceDetailForLeave(option: string): void {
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

      this.searchLeaveAttendanceDetailForLeave.patchValue({
        fromDate: formattedFromDate,
        toDate: formattedToDate,
      });

      this.getDashboardEmployeeCountForLeave(this.authUser.employeeId);
    }
  }

  setDefaultDateRangeAttendanceDetailForLeave(): void {
    const currentDate = new Date();

    // Set fromDate and toDate to today's date (default behavior)
    const formattedDate = currentDate.toISOString().split('T')[0];

    this.searchLeaveAttendanceDetailForLeave.patchValue({
      fromDate: formattedDate,
      toDate: formattedDate,
    });
  }

  getDashboardEmployeeCountForLeave(id: string | null): void {
    const fromDate =
      this.searchLeaveAttendanceDetailForLeave.get('fromDate')?.value;
    const toDate =
      this.searchLeaveAttendanceDetailForLeave.get('toDate')?.value;
    const { roleName, employeeId } = this.authUser; // Extract role and employeeId

    if (!fromDate || !toDate) {
      alert('Please select both From Date and To Date.');
      this.fetchedLeaveAttendanceDetailsData = false;
      return;
    }

    const targetEmployeeId =
      (roleName === 'Admin' || roleName === 'Super Admin') && !id
        ? ''
        : id ?? employeeId;

    this.attendanceService
      .getLeaveCountAttendanceDetailByEmployeeId(
        targetEmployeeId,
        fromDate,
        toDate
      )
      .pipe(
        take(1),
        catchError((error: any) => {
          console.error('Error fetching leave data:', error);
          this.attendanceDataForLeave = null;
          this.fetchedLeaveDetailsDataForLeave = false;
          return EMPTY;
        })
      )
      .subscribe((response: any) => {
        if (response?.data) {
          this.attendanceDataForLeave = response.data as AttendanceCount;
          this.fetchedLeaveDetailsDataForLeave = true;
        } else {
          this.attendanceDataForLeave = null;
          this.fetchedLeaveDetailsDataForLeave = false;
        }
      });
  }

  //Dialog Leave Dialog
  addLeave(): void {
    const dialogRef = this.dialog.open(LeaveDialogComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Apply Leave',
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  loadEmployeeLeaveListByAdmin(accountId: string, locationId: string): void {
    this.employeeService
      .getEmployeeLeaveListByAdmin(
        this.authUser.employeeId,
        accountId,
        locationId
      )
      .pipe()
      .subscribe((response: any) => {
        this.employeeLeaveListData = response?.data;
      });
  }

  loadEmployeeLeaveListByHr(accountId: string, locationId: string): void {
    if (
      this.authUser.designationName === 'Manager' ||
      this.authUser.roleName === 'Admin' ||
      this.authUser.roleName === 'Super Admin'
    ) {
      this.employeeService
        .getEmployeeLeaveListByHr(accountId, locationId)
        .pipe()
        .subscribe((response: any) => {
          this.employeeLeaveListHrData = response?.data;
        });
    }
  }

  loadBirthdayList(accountId: string, locationId: string): void {
    this.employeeService
      .getEmployeeBirthdayList(accountId, locationId)
      .pipe()
      .subscribe((response: any) => {
        this.birthdays = response.data.map((data: any) => ({
          ...data,
          backgroundColor: this.generateRandomColor(), // Add a random background color
        }));
      });
  }

  getFirstLetters(value: string): string {
    const firstName = value.split(' ')[0];
    const lastName = value.split(' ')[1];
    return firstName.charAt(0) + lastName.charAt(0);
  }

  generateRandomColor(): string {
    const r = Math.floor(Math.random() * 156) + 100;
    const g = Math.floor(Math.random() * 156) + 100;
    const b = Math.floor(Math.random() * 156) + 100;
    return `rgba(${r}, ${g}, ${b}, 0.3)`;
  }
}
