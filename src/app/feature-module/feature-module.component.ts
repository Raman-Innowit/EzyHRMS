import { Component, Renderer2, OnInit, inject } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import {
  AuthService,
  DataService,
  routerlink,
  routes,
} from '../core/core.index';
import { SideBarService } from '../core/services/side-bar/side-bar.service';
import { CommonService } from '../shared/common/common.service';
import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';
import { SettingsService } from '../core/services/settings/settings.service';
import { DepartmentContent } from '../core/helpers/constants/modals.constants';
import { BreakDialogComponent } from '../shared/dialogs/break-dialog/break-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { LocalConstant } from '../core/helpers/constants/local.constant';
import { LocalService } from '../core/services/local/local.service';
import { LoginUserData } from '../core/helpers/models/auth.model';
import { MonthlyChartService } from './monthly-chart/monthly-chart/service/monthly-chart.service';
import { UntypedFormGroup } from '@angular/forms';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
@Component({
  selector: 'app-feature-module',
  templateUrl: './feature-module.component.html',
  styleUrls: ['./feature-module.component.scss'],
})
export class FeatureModuleComponent implements OnInit {
  public accountId: string = '';
  public locationId: string = '';
  public employeeId: string = '';
  public routes = routes;
  public authenticated = false;
  public miniSidebar = false;
  public expandMenu = false;
  public mobileSidebar = false;
  public showMiniSidebar = false;
  public sidebarshow = false;
  public isAuthenticated = false;
  public secondSideBar = false;
  private _loading = new BehaviorSubject<boolean>(false);
  public readonly loading$ = this._loading.asObservable();

  public layoutMode: string = '';
  public colorScheme: string = '';
  public layoutWidth: string = '';
  public layoutPosition: string = '';
  public topbarColor: string = '';
  public sidebarSize: string = '';
  public sidebarView: string = '';
  public sidebarColor: string = '';
  authUser!: LoginUserData;

  readonly dialog = inject(MatDialog);
  private localService = inject(LocalService);
  private authService = inject(AuthService);
  public employeeList: any[] = []; // Store employee data

  selectedEmployeeID: string = '';
  searchForm!: UntypedFormGroup; // Form for employee search
  base = '';
  page = '';
  last = '';
  role!: string;
  userId!: string;
  constructor(
    private monthlyChartService: MonthlyChartService,
    private sideBar: SideBarService,
    public router: Router,
    private data: DataService,
    private common: CommonService,
    private settings: SettingsService,
    private renderer: Renderer2
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
    this.employeeId = userData.employeeId;

    this.getRoutes(this.router);
    router.events.subscribe((event: object) => {
      if (event instanceof NavigationEnd) {
        this.getRoutes(event);
        this.hideLoader();
        localStorage.removeItem('isMobileSidebar');
        this.mobileSidebar = false;
      }
      if (event instanceof NavigationStart) {
        this.getRoutes(event);
        this.showLoader();
      }
    });

    this.sideBar.toggleSideBar.subscribe((res: string) => {
      if (res === 'true') {
        this.miniSidebar = true;
      } else {
        this.miniSidebar = false;
      }
    });

    this.sideBar.toggleMobileSideBar.subscribe((res: string) => {
      if (res == 'true' || res == 'true') {
        this.mobileSidebar = true;
      } else {
        this.mobileSidebar = false;
      }
    });

    this.sideBar.expandSideBar.subscribe((res) => {
      this.expandMenu = res;
      if (res == false && this.miniSidebar == true) {
        this.data.sideBar.map((mainMenus) => {
          mainMenus.menu.map((resMenu) => {
            resMenu.showSubRoute = false;
          });
        });
      }
      if (res == true && this.miniSidebar == true) {
        this.data.sideBar.map((mainMenus) => {
          mainMenus.menu.map((resMenu) => {
            const menuValue = sessionStorage.getItem('menuValue');
            if (menuValue && menuValue == resMenu.menuValue) {
              resMenu.showSubRoute = true;
            } else {
              resMenu.showSubRoute = false;
            }
          });
        });
      }
    });
    this.common.base.subscribe((res: string) => {
      this.base = res;
    });
    this.common.page.subscribe((res: string) => {
      this.page = res;
    });
    this.common.last.subscribe((res: string) => {
      this.last = res;
    });
    this.settings.layoutMode.subscribe((layout) => {
      this.layoutMode = layout;
    });
    this.settings.colorScheme.subscribe((color) => {
      this.colorScheme = color;
    });
    this.settings.layoutWidth.subscribe((width) => {
      this.layoutWidth = width;
    });
    this.settings.layoutPosition.subscribe((position) => {
      this.layoutPosition = position;
    });
    this.settings.topbarColor.subscribe((topbar) => {
      this.topbarColor = topbar;
    });
    this.settings.sidebarSize.subscribe((sidebar) => {
      this.sidebarSize = sidebar;
    });
    this.settings.sidebarView.subscribe((sidebarView) => {
      this.sidebarView = sidebarView;
    });
    this.settings.sidebarColor.subscribe((sidebarColor) => {
      this.sidebarColor = sidebarColor;
    });
    this.settings.colorScheme.subscribe((res: string) => {
      if (res == 'dark_color_scheme') {
        this.renderer.addClass(document.body, 'dark-select');
      } else {
        this.renderer.removeClass(document.body, 'dark-select');
      }
    });
    this.getRoutes(this.router);
  }
  ngOnInit(): void {
    // Get the current date
    const currentDate = new Date();

    // Calculate the last day of the previous month
    const lastDayOfPreviousMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      0
    );

    // Format dates as YYYY-MM-DD
    const formattedCurrentDate = currentDate.toISOString().split('T')[0];
    const formattedLastDayOfPreviousMonth = lastDayOfPreviousMonth
      .toISOString()
      .split('T')[0];

    // Initialize the form controls for search
    this.searchForm = new UntypedFormGroup({
      accountID: new FormControl(this.accountId, Validators.required),
      locationID: new FormControl(this.locationId, Validators.required),
      employeeID: new FormControl(this.employeeId, Validators.required),
      startDate: new FormControl(formattedCurrentDate, Validators.required), // Current date
      endDate: new FormControl(
        formattedLastDayOfPreviousMonth,
        Validators.required
      ), // Last day of previous month
      userId: new FormControl(this.userId, Validators.required),
    });

    // Call the method to fetch employee details
    // this.getEmployeeDetails();
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.localService.getLocalData(LocalConstant.ROLE).subscribe((role) => {
      this.role = role;
    });
  }

  showLoader() {
    this._loading.next(true);
  }

  hideLoader() {
    setTimeout(() => {
      this._loading.next(false);
    }, 1200);
  }
  getRoutes(event: routerlink): void {
    const splitVal = event.url.split('/');
    this.common.base.next(splitVal[1]);
    this.common.page.next(splitVal[2]);
    this.common.last.next(splitVal[3]);
  }
}
