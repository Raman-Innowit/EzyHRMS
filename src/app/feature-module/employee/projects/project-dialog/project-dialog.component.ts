import { Component, inject, Inject } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ProjectService } from '../project.service';
import { ClientData } from 'src/app/core/helpers/models/client.model';
import { ClientService } from '../../clients/client.service';
import { ProjectData } from 'src/app/core/helpers/models/project.model';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import {
  AccountDropDown,
  AccountEmployeeDropDown,
  AccountLocationDropDown,
  AccountTeamDropDown,
  AccountTeamMemberDropDown,
} from 'src/app/core/helpers/models/account.model';
import { StatusService } from 'src/app/core/services/status/status.service';
import { StatusData } from 'src/app/core/helpers/models/common.model';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import {
  ProjectModelLookUps,
  LeadLookups,
} from 'src/app/core/helpers/constants/common.constant';
@Component({
  selector: 'app-project-dialog',
  templateUrl: './project-dialog.component.html',
  styleUrl: './project-dialog.component.scss',
})
export class ProjectDialogComponent {
  public projectPriority: any[] = [];
  isSubmitted = false;
  projectForm!: FormGroup;
  projectId!: string;
  projectCode!: string;
  accountId!: string;
  accountName!: string;
  locationId!: string;
  locationName!: string;
  teamId!: string;
  teamName!: string;
  clientName!: string;
  managerName!: string;
  masterName!: string;
  statusName!: string;
  subStatusName!: string;
  projectData!: ProjectData;
  isEdit = false;
  searchDataValue = '';
  currentPage = 1;
  pageSize = 10;
  employees: AccountEmployeeDropDown[] = [];
  locations: AccountLocationDropDown[] = [];
  accounts: AccountDropDown[] = [];
  teams: AccountTeamDropDown[] = [];
  teamMembers: AccountTeamMemberDropDown[] = [];
  clients: ClientData[] = [];
  status: StatusData[] = [];
  subStatus: StatusData[] = [];
  authUser!: LoginUserData;

  private projectService = inject(ProjectService);
  private toaster = inject(ToasterService);
  private clientService = inject(ClientService);
  private dropdownService = inject(DropdownService);
  private statusService = inject(StatusService);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<ProjectDialogComponent>
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.projectFormInit();
    this.getClientList();
    this.getAccountList();
    this.getLookupPriority();
    this.getStatusList();
    if (this.data.id) {
      this.isEdit = true;
      this.getProjectById(this.data.id);
    }
  }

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
            this.projectData = response.data;
            this.projectCode = this.projectData.projectCode;
            this.accountName = this.projectData.accountName;
            this.locationName = this.projectData.locationName;
            this.clientName = this.projectData.clientName;
            this.teamName = this.projectData.accountTeamName;
            this.managerName = this.projectData.projectManagerName;
            this.masterName = this.projectData.scrumMaster;
            this.projectId = this.projectData.projectId;
            this.accountId = this.projectData.accountId;

            this.getLocationList(this.projectData.productOwnerId);
            this.getEmployeeList(
              this.projectData.accountId,
              this.projectData.locationId
            );

            this.getTeamList(
              this.projectData.accountId,
              this.projectData.locationId
            );
            this.getTeamMemberList(this.projectData.accountTeamId);
            this.getSubStatus(this.projectData.statusId);

            const memberIds = [];
            memberIds.push(this.projectData.accountTeamMemberIds);

            this.projectForm.patchValue({
              projectName: this.projectData.projectName,
              client: this.projectData.clientId,
              startDate: new Date(this.projectData.startProjectDate),
              endDate: new Date(this.projectData.endProjectDate),
              rate: this.projectData.rate,
              priority: this.projectData.priorityId ,
              productOwner: this.projectData.productOwnerId,
              location: this.projectData.locationId,
              projectManager: this.projectData.projectManagerId,
              scrumMaster: this.projectData.projectScrumMasterId,
              team: this.projectData.accountTeamId,
              teamMember: memberIds,
              description: this.projectData.description,
              status: this.projectData.statusId,
              subStatus: this.projectData.subStatusId,
            });
          }
        }
      });
  }

  private getClientList(): void {
    this.clients = [];

    let data = {
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
    };

    this.dropdownService
      .getClientDropDownListForProject(data)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.clients = response?.data;
        }
      });
  }

  private getAccountList(): void {
    this.accounts = [];

    this.dropdownService
      .getAccountList()
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.accounts = response.data;
        }
      });
  }

  getAccount(id: string): void {
    this.accountId = id;
    this.getLocationList(id);
    this.getAccountName(id);
  }

  private getLocationList(id: string): void {
    this.locations = [];

    this.dropdownService
      .getLocationList(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.locations = response.data;
        }
      });
  }

  getLocation(id: string): void {
    this.locationId = id;
    this.getEmployeeList(this.accountId, this.locationId);

    this.getTeamList(this.accountId, this.locationId);
    this.getLocationName(this.locationId);
  }

  private getEmployeeList(accountId: string, locationId: string): void {
    this.employees = [];

    this.dropdownService
      .getEmployeeList(accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.employees = response.data;
        }
      });
  }

  private getTeamList(accountId: string, locationId: string): void {
    this.teams = [];

    this.dropdownService
      .getDropdownForAccountTeamList(accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.teams = response.data;
        }
      });
  }

  getTeamMemberList(accountTeamId: string): void {
    this.teamMembers = [];

    this.dropdownService
      .getDropdownListForAccountTeamMember(accountTeamId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.teamMembers = response.data;
        }
      });
  }

  private getStatusList(): void {
    let SubLookUpId = ProjectModelLookUps.projectModelLookUpId;
    this.status = [];
    this.statusService
      .getDropdownForStatusMasterListBySubLookUpId(SubLookUpId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.status = response?.data;
        }
      });
  }

  getSubStatus(id: number): void {
    this.subStatus = [];
    this.statusService
      .getDropdownForStatusMasterListByParentId(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.subStatus = response?.data;
        }
      });

    this.getStatusName(id);
  }

  private projectFormInit(): void {
    this.projectForm = new FormGroup({
      projectName: new FormControl('', Validators.required),
      client: new FormControl(this.data?.clientId, Validators.required),
      startDate: new FormControl('', Validators.required),
      endDate: new FormControl('', Validators.required),
      rate: new FormControl('', Validators.required),
      priority: new FormControl('', Validators.required),
      productOwner: new FormControl('', Validators.required),
      location: new FormControl('', Validators.required),
      projectManager: new FormControl('', Validators.required),
      scrumMaster: new FormControl('', Validators.required),
      team: new FormControl('', Validators.required),
      teamMember: new FormControl('', Validators.required),
      description: new FormControl('', Validators.required),
      status: new FormControl('', Validators.required),
      subStatus: new FormControl('', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.projectForm.controls;
  }

  getTeamName(id: string): void {
    const team = this.teams.find((x) => x.accountTeamId === id);
    this.teamName = team ? team.accountTeamName : '';

    this.getTeamMemberList(id);
  }

  getLocationName(id: string): void {
    const location = this.locations.find((x) => x.locationId === id);
    this.locationName = location ? location.locationName : '';
  }

  getAccountName(id: string): void {
    const account = this.accounts.find((x) => x.accountId === id);
    this.accountName = account ? account.accountName : '';
  }

  getManagerName(id: string): void {
    const manager = this.employees.find((x) => x.employeeId === id);
    this.managerName = manager ? manager.employeeName : '';
  }

  getMasterName(id: string): void {
    const manager = this.employees.find((x) => x.employeeId === id);
    this.masterName = manager ? manager.employeeName : '';
  }

  getStatusName(id: number): void {
    const status = this.status.find((x) => x.id === id);
    this.statusName = status ? status.name : '';
    console.log(this.statusName);
  }

  getSubStatusName(id: number): void {
    const subStatus = this.subStatus.find((x) => x.id === id);
    this.subStatusName = subStatus ? subStatus.name : '';
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    this.isSubmitted = true;

    if (this.projectForm.invalid) {
      return;
    }

    const startDate: Date = new Date(this.projectForm.value.startDate);
    const endDate: Date = new Date(this.projectForm.value.endDate);

    this.getSubStatusName(this.projectForm.value.subStatus);

    const payload = {
      rate: this.projectForm.value.rate,
      projectName: this.projectForm.value.projectName,
      productOwner: this.accountName,
      startProjectDate: startDate.toISOString(),
      clientId: this.projectForm.value.client,
      accountId: this.accountId,
      accountTeamName: this.teamName,
      endProjectDate: endDate.toISOString(),
      projectScrunMasterName: this.masterName,
      priorityId: this.projectForm.value.priority,
      projectManagerId: this.projectForm.value.projectManager,
      locationId: this.projectForm.value.location,
      locationName: this.locationName,
      projectId: this.projectId ? this.projectId : '',
      clientName: this.data?.clientName
        ? this.data?.clientName
        : this.clients.find((e) => e?.clientId == this.projectForm.value.client)
            ?.clientName,
      accountTeamId: this.projectForm.value.team,
      accountTeamMemberIds: this.projectForm.value.teamMember.join(','),
      accountName: this.accountName,
      description: this.projectForm.value.description,
      projectManagerName: this.managerName,
      productOwnerId: this.projectForm.value.productOwner,
      projectScrunMasterId: this.projectForm.value.scrumMaster,
      statusName: this.statusName,
      statusId: this.projectForm.value.status,
      subStatusName: this.subStatusName,
      subStatusId: this.projectForm.value.subStatus,
      userId: this.authUser.employeeId,
      priorityName: this.projectPriority.find(
        (e: any) => e?.subLookUpId === this.projectForm.value?.priority
      )?.subLookUpName,
    };

    this.projectService
      .saveAndUpdateProject(payload)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.dialogRef.close(response);
            this.toaster.typeSuccess(
              response.data ? response.data.message : response.message,
              'Success'
            );
          } else {
            this.toaster.typeError(
              response.data ? response.data.message : response.message,
              'Error'
            );
            return;
          }
        }
      });
  }
  getLookupPriority(): void {
    let lookUpId = LeadLookups.LeadPriorityLookUPId;
    this.dropdownService
      .getSUbLookUpDropDownList(lookUpId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.projectPriority = response?.data;
          }
        }
      });
  }
}
