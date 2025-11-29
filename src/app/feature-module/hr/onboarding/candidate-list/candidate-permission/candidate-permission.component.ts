import { Component, inject, OnInit } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Location } from '@angular/common';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { EmployeeService } from 'src/app/feature-module/employee/employees/employee.service';

@Component({
  selector: 'app-candidate-permission',
  templateUrl: './candidate-permission.component.html',
  styleUrl: './candidate-permission.component.scss',
})
export class CandidatePermissionComponent {
  id: number | null = null;
  permissions: string[] | null = null;
  pages: any[] = [];
  role: any = {
    id: '',
    locationId: '',
    name: '',
    employeeId: '',
    userClaims: [],
    roleClaims: [],
  };

  private location = inject(Location);
  private empService = inject(EmployeeService);

  constructor(
    private activateRoute: ActivatedRoute,
    private router: Router,
    private toasterService: ToasterService
  ) {
    this.activateRoute.params.subscribe((data: any) => {
      this.id = data['id'];
      this.fetchPermissions();
    });
  }

  ngOnInit(): void {
    this.getPageList();
  }

  goBack(): void {
    this.location.back();
  }

  getPageList() {
    const getAction = this.empService.getActionList();
    const getPage = this.empService.getPageList();
    forkJoin({ getAction, getPage }).subscribe((response: any) => {
      this.pages = response.getPage.data;
      this.pages = this.pages.map((p: any) => {
        const pageActions = response.getAction.data.filter(
          (c: any) => c.pageId == p.id
        );
        const result = Object.assign({}, p, { pageActions: pageActions });
        return result;
      });
    });
  }

  onPageSelect(event: MatCheckboxChange, page: any) {
    if (event.checked) {
      page.pageActions.forEach((action: any) => {
        if (!this.checkPermission(action.id)) {
          this.role.userClaims.push({
            claimType: action.code,
            claimValue: '',
            actionId: action.id,
          });
        }
      });
    } else {
      var actions = page.pageActions?.map((c: any) => c.id);
      this.role.userClaims = this.role?.userClaims?.filter(
        (c: any) => actions.indexOf(c.actionId) < 0
      );
    }
  }

  checkPermission(actionId: string): boolean {
    const pageAction = this.role?.userClaims?.find(
      (c: any) => c.actionId === actionId
    );
    if (pageAction) {
      return true;
    } else {
      return false;
    }
  }

  selectAll(event: MatCheckboxChange) {
    if (event.checked) {
      this.pages.forEach((page) => {
        page.pageActions.forEach((action: any) => {
          if (!this.checkPermission(action.id)) {
            this.role?.userClaims?.push({
              roleId: this.role.id,
              claimType: action.code,
              claimValue: '',
              actionId: action.id,
            });
          }
        });
      });
    } else {
      this.role.userClaims = [];
    }
  }

  onPermissionChange(flag: any, page: any, action: any) {
    if (flag.checked) {
      this.role.userClaims.push({
        id: 0,
        claimType: action.code,
        claimValue: '',
        actionId: action.id,
      });
    } else {
      const roleClaimToRemove = this.role?.userClaims?.find(
        (c: any) => c.actionId === action.id
      );
      const index = this.role.userClaims.indexOf(roleClaimToRemove, 0);
      if (index > -1) {
        this.role?.userClaims?.splice(index, 1);
      }
    }
  }

  saveRole() {
    if (this.role?.userClaims.length) {
      let data = {
        locationId: this.role?.locationId,
        employeeId: this.role?.employeeId,
        userClaims: this.role?.userClaims,
      };
      this.empService
        .updateUserPermissions(data)
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((res: any) => {
          if (res?.statusCode < 399) {
            this.toasterService.typeSuccess('Permissions Added Successfully');
            this.goBack();
          }
        });
    } else {
      alert('Please add at least one permission');
    }
  }

  fetchPermissions(): void {
    if (this.id !== null) {
      this.empService.getPermissionsById(this.id).subscribe((res) => {
        this.role.userClaims = res?.data?.userClaims;
        this.role.locationId = res?.data?.locationId;
        this.role.employeeId = res?.data?.employeeId;
        this.role.name = res?.data?.employeeName;
      });
    }
  }
}
