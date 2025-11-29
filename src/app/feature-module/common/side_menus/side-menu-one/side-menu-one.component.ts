import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Observable } from 'rxjs';

import {
  DataService,
  SideBar,
  SideBarMenu,
  routes,
} from 'src/app/core/core.index';
import { LocalConstant } from 'src/app/core/helpers/constants/local.constant';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { LocalService } from 'src/app/core/services/local/local.service';
import { SideBarService } from 'src/app/core/services/side-bar/side-bar.service';
import { CommonService } from 'src/app/shared/common/common.service';

@Component({
  selector: 'app-side-menu-one',
  templateUrl: './side-menu-one.component.html',
  styleUrls: ['./side-menu-one.component.scss'],
})
export class SideMenuOneComponent implements OnDestroy, OnInit {
  routes = routes;
  multilevel: Array<boolean> = [false, false, false];
  base = 'dashboard';
  page = '';
  last = '';
  role!: string;
  userData!: LoginUserData;
  openMenuItem: any = null;
  openSubmenuOneItem: any = null;
  side_bar_data: Array<SideBar> = [];

  constructor(
    private localService: LocalService,
    public router: Router,
    private data: DataService,
    private sideBar: SideBarService,
    private common: CommonService
  ) {
    this.localService.getLocalData(LocalConstant.ROLE).subscribe(
      (role) => {
        this.role = role;
      },
      (error) => {}
    );
    this.router.events.subscribe((event: object) => {
      if (event instanceof NavigationEnd) {
        const splitVal = event.url.split('/');
        this.base = splitVal[1];
        this.page = splitVal[2];
        this.last = splitVal[3];
      }
    });
    // get sidebar data as observable because data is controlled for design to expand submenus

    if (this.role === 'SUPER_ADMIN') {
      this.data.getSideBarData.subscribe((res: Array<SideBar>) => {
        this.side_bar_data = res;
      });
    } else {
      this.data.getSideBarData.subscribe((res: Array<SideBar>) => {
        this.side_bar_data = res;
      });
    }
    this.common.base.subscribe((res: string) => {
      this.base = res;
    });
    this.common.page.subscribe((res: string) => {
      this.page = res;
    });
    this.common.page.subscribe((res: string) => {
      this.last = res;
    });
  }

  ngOnInit(): void {
    this.userData = JSON.parse(localStorage.getItem('authObj') || '');
  }

  public miniSideBarMouseHover(position: string): void {
    if (position === 'over') {
      this.sideBar.expandSideBar.next(true);
    } else {
      this.sideBar.expandSideBar.next(false);
    }
  }
  public expandSubMenus(menu: SideBarMenu): void {
    sessionStorage.setItem('menuValue', menu.menuValue);
    this.side_bar_data.map((mainMenus: SideBar) => {
      mainMenus.menu.map((resMenu: SideBarMenu) => {
        // collapse other submenus which are open
        if (resMenu.menuValue === menu.menuValue) {
          menu.showSubRoute = !menu.showSubRoute;
          if (menu.showSubRoute === false) {
            sessionStorage.removeItem('menuValue');
          }
        } else {
          resMenu.showSubRoute = false;
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.data.resetData();
  }
  miniSideBarBlur(position: string) {
    if (position === 'over') {
      this.sideBar.expandSideBar.next(true);
    } else {
      this.sideBar.expandSideBar.next(false);
    }
  }

  miniSideBarFocus(position: string) {
    if (position === 'over') {
      this.sideBar.expandSideBar.next(true);
    } else {
      this.sideBar.expandSideBar.next(false);
    }
  }
  openMenu(menu: any): void {
    if (this.openMenuItem === menu) {
      this.openMenuItem = null;
    } else {
      this.openMenuItem = menu;
    }
  }
  openSubmenuOne(subMenus: any): void {
    if (this.openSubmenuOneItem === subMenus) {
      this.openSubmenuOneItem = null;
    } else {
      this.openSubmenuOneItem = subMenus;
    }
  }
}
