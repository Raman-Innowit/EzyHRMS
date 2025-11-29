import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, UntypedFormGroup } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { CalendarOptions, DateSelectArg, EventApi, EventClickArg, EventInput } from '@fullcalendar/core';
import {
  ApexAxisChartSeries, ApexChart, ChartComponent, ApexDataLabels, ApexXAxis,
  ApexPlotOptions, ApexResponsive, ApexTheme, ApexTitleSubtitle, ApexLegend, ApexYAxis, ApexFill
} from "ng-apexcharts";
import { catchError, EMPTY, take } from 'rxjs';
import { AuthService, leads, routes } from 'src/app/core/core.index';
import { leadCount } from 'src/app/core/helpers/models/attendance.model';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { Lead, LeadTeamList } from 'src/app/feature-module/crm/leads/lead.model';
import { LeadService } from 'src/app/feature-module/crm/leads/lead.service';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import {
  createEventId,
  INITIAL_EVENTS,
} from 'src/app/feature-module/main/apps/calendar/event-utils';
import { CalendarEvent, CalendarView } from 'angular-calendar';
import { startOfDay, endOfDay, subDays, addDays, endOfMonth, isSameDay, isSameMonth, addHours, parseISO } from 'date-fns';
export type ChartOptions = {
  series: ApexAxisChartSeries | any;
  chart: ApexChart | any;
  dataLabels: ApexDataLabels | any;
  plotOptions: ApexPlotOptions | any;
  xaxis: ApexXAxis | any;
  responsive: ApexResponsive[] | any;
  labels: any;
  theme: ApexTheme;
  legend: ApexLegend;
  title: ApexTitleSubtitle;
};
export type ChartOptions3 = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  yaxis: ApexYAxis;
  xaxis: ApexXAxis;
  fill: ApexFill;
  title: ApexTitleSubtitle;
};



@Component({
  selector: 'app-leads-dashboard',
  templateUrl: './leads-dashboard.component.html',
  styleUrl: './leads-dashboard.component.scss'
})
export class LeadsDashboardComponent implements OnInit {
  @ViewChild("chart") chart!: ChartComponent;
  events: CalendarEvent[] = [];
  view: CalendarView = CalendarView.Month;
  viewDate: Date = new Date();
  activeDayIsOpen: boolean = false;
  CalendarView = CalendarView;
  columnsToDisplay: string[] = [
    'leadCode',
    'leadContactName',
    'leadCustomerName',
    'leadSourceValue',
    'leadStatusName',
    'priorityName',
    'createdDate',
  ];
  // leads = new MatTableDataSource<Lead>();
  leads: any[] = [];
  columnsToDisplayed: string[] = [
    // 'accountName',
    // 'locationName',
    'teamName',
    'total',
    'new',
    'open',
    'inprogress',
    'close',
  ];

  columnsToDisplayedYearWise: string[] = [
    'leadMonth',
    'openC',
    'inProgressC',
    'deferredC',
    'closeC',
    'newC',
  ];
  columnsToDisplayedStatusReason: string[] = [
    'name',
    'leadcount',

  ];
  leadsList: any[] = [];
  displayColumns: string[] = ['footer'];
  leadCount!: leadCount;
  public routes = routes
  bsValue = new Date();
  maxDate = new Date();
  public chartOptions: Partial<ChartOptions> | any;
  public chartOptions3: Partial<ChartOptions3> | any;
  pageSize: number = 5;
  totalCount: number = 0;
  pageNo: number = 1;
  totalData: number = 5;
  // public leads: any[] = [];
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  dataSource!: MatTableDataSource<Lead>;
  authUser!: Lead;
  public totalPages = 0;
  public searchDataValue = '';
  // Calender 
  options = [
    { label: 'Board', icon: 'fas fa-columns', link: '#board' },
    { label: 'List', icon: 'fas fa-list-ul', link: '#list' },
    { label: 'Calendar', icon: 'far fa-calendar', link: '#calendar' },
    // { label: 'Table', icon: 'fas fa-table', link: '#table' },
    // { label: 'Filter', icon: 'fas fa-filter', link: '#filter' },
  ];
  currentEvents: EventApi[] = [];
  selectedOption = this.options[0]; // Default selection
  calendarVisible = true;
  calendarOptions: CalendarOptions = {

    plugins: [interactionPlugin, dayGridPlugin, timeGridPlugin, listPlugin],
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',

    },
    eventTimeFormat: {
      hour: 'numeric',
      minute: '2-digit',
      meridiem: 'short' // Ensures AM/PM is displayed
    },
    events: [], // Use the imported events
    initialView: 'dayGridMonth',
    eventContent: this.renderEventContent, // Custom rendering
    eventClick: this.eventClick.bind(this),
    initialEvents: INITIAL_EVENTS, // alternatively, use the `events` setting to fetch from a feed
    weekends: true,
    editable: true,
    selectable: true,
    selectMirror: true,
    dayMaxEvents: true,
    select: this.handleDateSelect.bind(this),
    // eventClick: this.handleEventClick.bind(this),
    eventsSet: this.handleEvents.bind(this),
  };
  leadAssign: any;
  //** / pagination variables
  public accountId: string = '';
  public locationId: string = '';
  public userId: string = '';
  // Dropdown options
  pipelines: string[] = [];
  timeRanges: string[] = [];
  public statusYearWiseData: any[] = [];
  public leadStatusReason: any[] = [];
  public statusOwnerWiseData: any[] = [];
  selectedPipeline: string = 'Marketing Pipeline';
  selectedTimeRange: string = 'Last 3 months';
  searchForm: FormGroup;
  searchFormYearWise!: UntypedFormGroup;
  searchFormLeadReason!: UntypedFormGroup;
  searchFormOwnerWise!: UntypedFormGroup;
  statusData: any[] = [];
  fetched: boolean = false;
  fetchStatusAssign: boolean = false;
  fetchedStatusReason: boolean = false;
  fetchedOwnerWiseData: boolean = false;
  isHovered: { [key: number]: number | null } = {};
  isAdmin: boolean = false;
  userData: any;
  constructor(private fb: FormBuilder, private leadService: LeadService, private changeDetector: ChangeDetectorRef, private authService: AuthService
  ) {
    this.userData = this.authService.getUserDetail();
    this.searchForm = this.fb.group({
      fromDate: [''],
      toDate: [''],
    });
    this.searchFormYearWise = this.fb.group({
      fromDate: [''],
      toDate: [''],
    });
    this.searchFormOwnerWise = this.fb.group({
      fromDate: [''],
      toDate: [''],
    });
    this.searchFormLeadReason = this.fb.group({
      fromDate: [''],
      toDate: [''],
    });
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.userId = userData?.employeeId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
    this.chartOptions = {
      series: [1, 2, 3, 4, 5],
      chart: {
        width: 380,
        type: "pie"
      },
      labels: ['ledClosed', 'ledDeferred', 'ledInProgress', 'ledNew', 'ledOpen', 'total'],
      colors: ["#FF5733", "#33FF57", "#3357FF", "#FF33A1", "#FFD700"],
      legend: {
        show: true,
        position: 'top',
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: "bottom"
            }
          }
        }
      ]
    };
    this.chartOptions3 = {
      series: [
        {
          name: "Inflation",
          data: [2.3, 3.1, 4.0, 10.1, 4.0, 3.6, 3.2, 2.3, 1.4, 0.8, 0.5, 0.2]
        }
      ],
      chart: {
        height: 350,
        type: "bar"
      },
      plotOptions: {
        bar: {
          dataLabels: {
            position: "top" // top, center, bottom
          }
        }
      },
      dataLabels: {
        enabled: true,
        formatter: function (val: string) {
          return val + "%";
        },
        offsetY: -20,
        style: {
          fontSize: "12px",
          colors: ["#304758"]
        }
      },

      xaxis: {
        categories: [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec"
        ],
        position: "top",
        labels: {
          offsetY: -18
        },
        axisBorder: {
          show: false
        },
        axisTicks: {
          show: false
        },
        crosshairs: {
          fill: {
            type: "gradient",
            gradient: {
              colorFrom: "#D8E3F0",
              colorTo: "#BED1E6",
              stops: [0, 100],
              opacityFrom: 0.4,
              opacityTo: 0.5
            }
          }
        },
        tooltip: {
          enabled: true,
          offsetY: -35
        }
      },
      fill: {
        type: "gradient",
        gradient: {
          shade: "light",
          type: "horizontal",
          shadeIntensity: 0.25,
          gradientToColors: undefined,
          inverseColors: true,
          opacityFrom: 1,
          opacityTo: 1,
          stops: [50, 0, 100, 100]
        }
      },
      yaxis: {
        axisBorder: {
          show: false
        },
        axisTicks: {
          show: false
        },
        labels: {
          show: false,
          formatter: function (val: string) {
            return val + "%";
          }
        }
      },
      title: {
        text: "Monthly Inflation in Argentina, 2002",
        floating: 0,
        offsetY: 320,
        align: "center",
        style: {
          color: "#444"
        }
      }
    };

  }
  selectOption(option: any) {
    this.selectedOption = option;
  }

  handleCalendarToggle() {
    this.calendarVisible = !this.calendarVisible;
  }

  handleWeekendsToggle() {
    const { calendarOptions } = this;
    calendarOptions.weekends = !calendarOptions.weekends;
  }

  handleDateSelect(selectInfo: DateSelectArg) {
    const title = prompt('Please enter a new title for your event');
    const calendarApi = selectInfo.view.calendar;

    calendarApi.unselect(); // clear date selection

    if (title) {
      calendarApi.addEvent({
        id: createEventId(),
        title,
        start: selectInfo.startStr,
        end: selectInfo.endStr,
        allDay: selectInfo.allDay,
      });
    }
  }

  handleEventClick(clickInfo: EventClickArg) {
    if (
      confirm(
        `Are you sure you want to delete the event '${clickInfo.event.title}'`
      )
    ) {
      clickInfo.event.remove();
    }
  }

  handleEvents(events: EventApi[]) {
    this.currentEvents = events;
    this.changeDetector.detectChanges();
  }

  elem = document.documentElement;
  fullscreen() {
    if (!document.fullscreenElement) {
      this.elem.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
  ngOnInit(): void {
    this.isHovered = {};
    this.fetchLeadCount();
    this.getTeamLeadList();
    this.fetchLeadApxChartData();
    this.fetchLeadApxChartStatusYearData();
    this.getLeadList();
    this.getLeadStatusAssignToId(this.userId);
    this.onSearchLeadStatusReasonByAssignTo();
    this.setUserContext();
    this.setDefaultDateRange();
    this.onSearchLeadStatusYearWise();
    this.setDefaultDateRangeStatusReason();
    this.onSearchLeadStatusReason();
    this.setDefaultDateRangeStatusOwnerWise();
    this.onSearchLeadStatusOwnerWise();
    this.loadEvents();
    console.log('chart', this.chartOptions)
  }
  getLeadList() {
    let param = {
      search: '',
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      totalCount: this.totalCount,
      accountId: this.userData?.accountId,
      locationId: this.userData?.employeeLocation[0]?.locationId
    };
    this.leadService.getLeadList(param).subscribe((res: any) => {
      this.leads = res.data?.leadList;
      this.totalCount = res?.data?.totalRecords;

    });
  }
  getLeadStatusAssignToId(id: string): void {
    this.leadService.getLeadStatusAssignToId(id).pipe(
      catchError((error: any) => {
        return EMPTY;
      }),
      take(1)
    ).subscribe((res: any) => {
      this.leadAssign = res.data;
    })
  }

  setUserContext() {
    const userData = JSON.parse(localStorage.getItem('authObj') || '{}');
    this.userId = userData?.employeeId || '';
    this.isAdmin = userData?.userType === 'SUPER_ADMIN'; 
  }
  onSearchLeadStatusReasonByAssignTo() {
    const fromDate = this.searchForm.get('fromDate')?.value;
    const toDate = this.searchForm.get('toDate')?.value;

    
    const userId = this.isAdmin ? '' : this.userId;

    if (fromDate && toDate) {
      this.leadService.getLeadStatusReasonByAssignTo(fromDate, toDate, userId).subscribe(
        (response: any) => {
          this.statusData = response;
          this.fetchStatusAssign = true;
          console.log('User ID:', this.userId);
          console.log('Is Admin:', this.isAdmin);
        },

      );
    }

  }
  setDefaultDateRangeStatusReason(): void {
    const currentDate = new Date();
    const fromDate = new Date(currentDate);
    fromDate.setDate(currentDate.getDate() - 7); 

    const formattedFromDate = fromDate.toISOString().split('T')[0];
    const formattedToDate = currentDate.toISOString().split('T')[0];

    this.searchFormLeadReason.patchValue({
      fromDate: formattedFromDate,
      toDate: formattedToDate
    });
  }
  onSearchLeadStatusReason() {
    const fromDate = this.searchFormLeadReason.get('fromDate')?.value;
    const toDate = this.searchFormLeadReason.get('toDate')?.value;

    if (fromDate && toDate) {
      this.leadService
        .getLeadStatusReason(fromDate, toDate)
        .pipe(
          take(1),
          catchError((error: any) => {
            console.error('Error fetching lead status data:', error);
            this.leadStatusReason = [];
            this.fetchedStatusReason = false;
            return EMPTY;
          })
        )
        .subscribe((response: any) => {
          if (response?.data?.length) {
            this.leadStatusReason = response.data;
            this.fetchedStatusReason = true;
          } else {
            this.leadStatusReason = [];
            this.fetchedStatusReason = true;
          }
        });
    } else {
      alert('Please select both From Date and To Date.');
      this.fetchedStatusReason = false;
    }

  }
  onDropdownSelectStatusReason(option: string): void {
    const currentDate = new Date();
    let fromDate: Date | null = null;

    switch (option) {
      case 'today':
        fromDate = new Date(currentDate); 
        break;
      case 'weekly':
        fromDate = new Date(currentDate);
        fromDate.setDate(currentDate.getDate() - 7);  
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

      this.searchFormLeadReason.patchValue({
        fromDate: formattedFromDate,
        toDate: formattedToDate
      });

      this.onSearchLeadStatusReason();
    }
  }

  setDefaultDateRange(): void {
    const currentDate = new Date();
    const fromDate = new Date(currentDate);
    fromDate.setDate(currentDate.getDate() - 7); 

    const formattedFromDate = fromDate.toISOString().split('T')[0];
    const formattedToDate = currentDate.toISOString().split('T')[0];

    this.searchFormYearWise.patchValue({
      fromDate: formattedFromDate,
      toDate: formattedToDate
    });
  }



  onDropdownSelect(option: string): void {
    const currentDate = new Date();
    let fromDate: Date | null = null;

    switch (option) {
      case 'today':
        fromDate = new Date(currentDate);  
        break;
      case 'weekly':
        fromDate = new Date(currentDate);
        fromDate.setDate(currentDate.getDate() - 7);  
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

      this.searchFormYearWise.patchValue({
        fromDate: formattedFromDate,
        toDate: formattedToDate
      });

      this.onSearchLeadStatusYearWise();
    }
  }

  onSearchLeadStatusYearWise(): void {
    const fromDate = this.searchFormYearWise.get('fromDate')?.value;
    const toDate = this.searchFormYearWise.get('toDate')?.value;

    if (fromDate && toDate) {
      this.leadService
        .getLeadStatusYearWise(fromDate, toDate)
        .pipe(
          take(1),
          catchError((error: any) => {
            console.error('Error fetching lead status data:', error);
            this.statusYearWiseData = [];
            this.fetched = false;
            return EMPTY;
          })
        )
        .subscribe((response: any) => {
          if (response?.data?.length) {
            this.statusYearWiseData = response.data;
            this.fetched = true;
          } else {
            this.statusYearWiseData = [];
            this.fetched = true;
          }
        });
    } else {
      alert('Please select both From Date and To Date.');
      this.fetched = false;
    }
  }

  onSearchLeadStatusOwnerWise() {
    const fromDate = this.searchFormOwnerWise.get('fromDate')?.value;
    const toDate = this.searchFormOwnerWise.get('toDate')?.value;

    if (fromDate && toDate) {
      this.leadService
        .getLeadStatusOwnerWise(fromDate, toDate)
        .pipe(
          take(1),
          catchError((error: any) => {
            console.error('Error fetching lead status data:', error);
            this.statusYearWiseData = [];
            this.fetchedOwnerWiseData = false;
            return EMPTY;
          })
        )
        .subscribe((response: any) => {
          if (response?.data?.length) {
            this.statusOwnerWiseData = response.data;
            this.fetchedOwnerWiseData = true;
          } else {
            this.statusOwnerWiseData = [];
            this.fetchedOwnerWiseData = true;
          }
        });
    } else {
      alert('Please select both From Date and To Date.');
      this.fetchedOwnerWiseData = false;
    }

  }
  onDropdownSelectStatusOwnerWise(option: string): void {
    const currentDate = new Date();
    let fromDate: Date | null = null;

    switch (option) {
      case 'today':
        fromDate = new Date(currentDate); 
        break;
      case 'weekly':
        fromDate = new Date(currentDate);
        fromDate.setDate(currentDate.getDate() - 7); 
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

      this.searchFormOwnerWise.patchValue({
        fromDate: formattedFromDate,
        toDate: formattedToDate
      });

      this.onSearchLeadStatusOwnerWise();
    }
  }
  setDefaultDateRangeStatusOwnerWise(): void {
    const currentDate = new Date();
    const fromDate = new Date(currentDate);
    fromDate.setDate(currentDate.getDate() - 7);  

    const formattedFromDate = fromDate.toISOString().split('T')[0];
    const formattedToDate = currentDate.toISOString().split('T')[0];

    this.searchFormOwnerWise.patchValue({
      fromDate: formattedFromDate,
      toDate: formattedToDate
    });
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
  getTeamLeadList() {

    this.leadService.getTeamLeadList().subscribe((res: any) => {
      this.leadsList = res?.data;
    });
  }

  isLoadingDropdown = true;

  fetchLeadApxChartData() {
    this.leadService.getLeadDashboardCount().subscribe(
      (res: any) => {
        //  this.pipelines = res?.pipelines?.length ? res.pipelines : ['Marketing Pipeline', 'Sales Pipeline'];
        //  this.timeRanges = res?.timeRanges?.length ? res.timeRanges : ['Last 3 months', 'Last 6 months'];
        // this.chartOptions.series[0]=res?.data?.ledClosed || 8
        // this.chartOptions.series[1]=res?.data?.ledDeferred ||5
        // this.chartOptions.series[2]=res?.data?.ledInProgress || 5
        // this.chartOptions.series[3]=res?.data?.ledNew || 5 
        // this.chartOptions.series[4]=res?.data?.ledOpen || 3
        // this.chartOptions.series[5]=res?.data?.total
      },
      (error) => {
        console.error("Dropdown API Error:", error);
        this.pipelines = ['Marketing Pipeline', 'Sales Pipeline'];
        this.timeRanges = ['Last 3 months', 'Last 6 months'];
      },
      () => {
        this.isLoadingDropdown = false; // Set to false after API response
      }
    );
  }
  fetchLeadApxChartStatusYearData() {
    this.leadService.getChartStatusYearData().subscribe(
      (res: any) => {
        //  this.pipelines = res?.pipelines?.length ? res.pipelines : ['Marketing Pipeline', 'Sales Pipeline'];
        //  this.timeRanges = res?.timeRanges?.length ? res.timeRanges : ['Last 3 months', 'Last 6 months'];
        // this.chartOptions.series[0]=res?.data?.ledClosed || 8
        // this.chartOptions.series[1]=res?.data?.ledDeferred ||5
        // this.chartOptions.series[2]=res?.data?.ledInProgress || 5
        // this.chartOptions.series[3]=res?.data?.ledNew || 5 
        // this.chartOptions.series[4]=res?.data?.ledOpen || 3
        // this.chartOptions.series[5]=res?.data?.total
      },
      (error) => {
        console.error("Dropdown API Error:", error);
        this.pipelines = ['Marketing Pipeline', 'Sales Pipeline'];
        this.timeRanges = ['Last 3 months', 'Last 6 months'];
      },
      () => {
        this.isLoadingDropdown = false; // Set to false after API response
      }
    );
  }

  public fetchLeadCount() {
    this.leadService
      .getLeadDashboardCount()
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.leadCount = response?.data;
          } else {
            console.error('this count is not found');
          }
        }
      });
  }


  loadEvents(): void {
    this.leadService
      .getLeadFollowUpList(this.accountId, this.locationId)
      .subscribe(
        (response) => {
          if (response.statusCode === 200) {
            // const apiEvents: EventInput[] = response.data.map((lead: any) => ({
            //   id: lead.transactionNumber,
            //   title: lead.leadCustomerName,
            //   start: new Date().toISOString().split('T')[0],
            //   allDay: true,
            //   extendedProps: {
            //     assignTo: lead.assignToName,
            //     leadSource: lead.leadSourceName,
            //     contactName: lead.leadContactName,
            //     email: lead.leadContactEmail,
            //     leadStatus: lead.leadStatusName,
            //   },
            // }));
            // this.calendarOptions = { ...this.calendarOptions, events: apiEvents };
            if (response?.data && response?.data?.length) {
              this.events = response.map((e: any) => {
                return {
                  id: e?.id,
                  start: new Date(e?.taskDate),
                  end: new Date(e?.taskDate),
                  title: e?.taskDescription,
                  allDay: e?.allDay,
                  assignToName: e?.assignToName,
                  leadSourceName: e?.leadSourceName,
                  leadContactName: e?.leadContactName,
                  leadContactEmail: e?.leadContactEmail,
                  leadStatusName: e?.leadStatusName
                }
              })
            }
          }
        },
      );
  }

  dayClicked({ date, events }: { date: Date; events: CalendarEvent[] }): void {
    if (isSameMonth(date, this.viewDate)) {
      if (
        (isSameDay(this.viewDate, date) && this.activeDayIsOpen === true) ||
        events.length === 0
      ) {
        this.activeDayIsOpen = false;
      } else {
        this.activeDayIsOpen = true;
      }
      this.viewDate = date;
    }
  }

  handleEvent(action: string, event: CalendarEvent): void {
  }


  renderEventContent(eventInfo: any) {
    return {
      html: `<div style="background: #ff8c00; padding: 5px; border-radius: 5px; color: white;">
                <b>${eventInfo.event.title} - ${eventInfo.event.extendedProps.leadStatus}</b><br>
                <small>Assigned: ${eventInfo.event.extendedProps.assignTo}</small><br>
                <small>Source: ${eventInfo.event.extendedProps.leadSource}</small>
             </div>`,
    };
  }

  eventClick(info: any): void {
    alert(
      `Lead: ${info.event.title} \nStatus: ${info.event.extendedProps.leadStatus} \nAssigned To: ${info.event.extendedProps.assignTo} \nEmail: ${info.event.extendedProps.email}`
    );
  }
}


