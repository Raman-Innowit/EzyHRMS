import { Component, OnInit, inject } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ProjectService } from '../project.service';
import { catchError, EMPTY, take } from 'rxjs';
import {
  ProjectData,
  TaskRecordData,
} from 'src/app/core/helpers/models/project.model';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { Employee } from 'src/app/core/helpers/models/department.model';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { StatusData } from 'src/app/core/helpers/models/common.model';
import { StatusService } from 'src/app/core/services/status/status.service';
import { ProjectConstant } from 'src/app/core/helpers/constants/common.constant';

@Component({
  selector: 'app-create-work-item',
  templateUrl: './create-work-item.component.html',
  styleUrl: './create-work-item.component.scss',
})
export class CreateWorkItemComponent implements OnInit {
  isSubmitted = false;
  minDate = new Date();
  workItemType!: string;
  workItemId!: string;
  employeeName!: string;
  statusName!: string;
  subStatusName!: string;
  workItemForm!: FormGroup;
  projectDetails: ProjectData[] = [];
  selectedProject!: ProjectData;
  authUser!: LoginUserData;
  taskRecordData!: TaskRecordData;
  employeeList: Employee[] = [];
  status: StatusData[] = [];
  subStatus: StatusData[] = [];

  private location = inject(Location);
  private router = inject(Router);
  private activateRoute = inject(ActivatedRoute);
  private projectService = inject(ProjectService);
  private dropdownService = inject(DropdownService);
  private toaster = inject(ToasterService);
  private statusService = inject(StatusService);

  ngOnInit(): void {
    this.workItemFormInit();
    this.getStatusList();
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    this.getProjectDetails();

    this.activateRoute.params.subscribe((params) => {
      const taskId = params['taskId'];
      if (taskId) {
        this.workItemId = taskId;
        this.getTaskDetails(taskId);
      }
    });
    this.activateRoute.queryParams.subscribe((params) => {
      const itemType = params['type'];
      if (itemType) {
        this.workItemType = itemType;
      }
    });
  }

  private getStatusList(): void {
    this.status = [];

    const payload = {
      pageNumber: 1,
      pageSize: 100,
      statusType: 'Parent',
    };

    this.statusService
      .getStatusMasterList(payload)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.status = response.data.statusMatserList;
        }
      });
  }

  getSubStatus(id: number): void {
    this.subStatus = [];
    const payload = {
      id: id,
      pageNumber: 1,
      pageSize: 100,
      statusType: 'Child',
    };

    this.statusService
      .getStatusMasterList(payload)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.subStatus = response.data.statusMatserList;
        }
      });

    this.getStatusName(id);
  }

  private getTaskDetails(id: string): void {
    this.projectService
      .getTaskById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.taskRecordData = response.data;
            this.getSubStatus(this.taskRecordData.taskStatusId);
            this.getProjectId(this.taskRecordData.relatedToId);
            this.workItemType = this.taskRecordData.workItemType;

            this.workItemForm.patchValue({
              titleName: this.taskRecordData.taskSubject,
              project: this.taskRecordData
                ? this.taskRecordData.relatedToId
                : '',
              assignee: this.taskRecordData
                ? this.taskRecordData.assignToId
                : '',
              targetEndDate: new Date(this.taskRecordData.targetEndTime),
              description: this.taskRecordData.taskDescription,
              status: this.taskRecordData.taskStatusId,
              subStatus: this.taskRecordData.taskStatusReasonId,
              priority: this.taskRecordData.priorityName,
            });
          }
        }
      });
  }

  private getProjectDetails(): void {
    this.projectService
      .getProjectList(
        '',
        1,
        100,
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
            this.projectDetails = response.data.projectList;
          }
        }
      });
  }

  getProjectId(projectId: string): void {
    const project = this.projectDetails.find((x) => x.projectId === projectId);
    if (project) {
      this.selectedProject = project;
      this.getEmployeeList(project.accountId, project.locationId);
    }
  }

  private getEmployeeList(accountId: string, locationId: string): void {
    this.dropdownService
      .getEmployeeList(accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.employeeList = response.data;
          }
        }
      });
  }

  private workItemFormInit(): void {
    this.workItemForm = new FormGroup({
      titleName: new FormControl('', Validators.required),
      assignee: new FormControl('', Validators.required),
      project: new FormControl('', Validators.required),
      targetEndDate: new FormControl('', Validators.required),
      description: new FormControl('', Validators.required),
      status: new FormControl('', Validators.required),
      subStatus: new FormControl('', Validators.required),
      priority: new FormControl('', Validators.required),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.workItemForm.controls;
  }

  goBack(): void {
    this.location.back();
  }

  getAssigneeName(id: string): void {
    const employee = this.employeeList.find((x) => x.employeeId === id);
    this.employeeName = employee ? employee.employeeName.split('|')[0] : '';
  }

  getStatusName(id: number): void {
    const status = this.status.find((x) => x.id === id);
    this.statusName = status ? status.name : '';
  }

  getSubStatusName(id: number): void {
    const subStatus = this.subStatus.find((x) => x.id === id);
    this.subStatusName = subStatus ? subStatus.name : '';
  }

  submit(): void {
    this.isSubmitted = true;

    if (this.workItemForm.invalid) {
      return;
    }

    this.getAssigneeName(this.workItemForm.value.assignee);
    this.getSubStatusName(this.workItemForm.value.subStatus);

    const payload = {
      id: this.workItemId ? this.workItemId : '',
      relatedTo: ProjectConstant.relatedTo,
      relatedToId: this.selectedProject ? this.selectedProject.projectId : '',
      relatedToName: this.selectedProject
        ? this.selectedProject.projectCode
        : '',
      transactionNumber: '',
      taskEventId: 0,
      serialNumber: 0,
      taskEventName: '',
      taskSubject: this.workItemForm.value.titleName,
      ownerId: this.authUser ? this.authUser.employeeId : ' ',
      ownerName: this.authUser ? this.authUser.employeeName : '',
      taskPercentage: 0,
      openTime: '',
      endTime: '',
      targetEndTime: this.workItemForm.value.targetEndDate,
      taskDescription: this.workItemForm.value.description,
      endRemarks: '',
      taskStatusId: this.workItemForm.value.status,
      taskStatusDesc: this.statusName,
      taskStatusReasonId: this.workItemForm.value.subStatus,
      taskStatusReasonDesc: this.subStatusName,
      taskNetHrs: 0,
      taskCloseTime: '',
      taskCount: 0,
      emailCount: 0,
      documentCount: 0,
      specialNoteCount: 0,
      internalNoteCount: 0,
      accountId: this.selectedProject.accountId,
      locationId: this.selectedProject.locationId,
      accountName: this.selectedProject.accountName,
      locationName: this.selectedProject.locationName,
      workItemType: this.workItemType,
      assignedToId: this.workItemForm.value.assignee,
      assignedToName: this.employeeName,
      priorityName: this.workItemForm.value.priority,
    };

    this.projectService
      .saveAndUpdateTaskRecord(payload)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.toaster.typeSuccess(
              response.data ? response.data.message : response.message,
              'Success'
            );
            this.router.navigate([`/admin/projects/work-items`]);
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
}
