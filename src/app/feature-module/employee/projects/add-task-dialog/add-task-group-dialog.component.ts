import {
  Component,
  ElementRef,
  ViewChild,
  OnInit,
  OnDestroy,
  inject,
} from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { Observable, EMPTY } from 'rxjs';
import { catchError, take } from 'rxjs/operators';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { BreakDialogComponent } from 'src/app/shared/dialogs/break-dialog/break-dialog.component';
import { ShareProjectDialogComponent } from 'src/app/shared/dialogs/share-project-dialog/share-project-dialog.component';
import { PreviewDialogComponent } from 'src/app/shared/dialogs/preview-dialog/preview-dialog.component';
import { StatusService } from 'src/app/core/services/status/status.service';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { ProjectService } from '../project.service';
import { routes } from 'src/app/core/helpers/routes/routes';
import { DepartmentContent } from 'src/app/core/helpers/constants/modals.constants';
import { Employee } from 'src/app/core/helpers/models/department.model';
import { StatusData } from 'src/app/core/helpers/models/common.model';
import { EmployeeService } from '../../employees/employee.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import {
  ProjectDocuments,
  TaskRecordData,
  TaskTimeTrackData,
} from 'src/app/core/helpers/models/project.model';
import { TaskConstant } from 'src/app/core/helpers/constants/common.constant';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { BreakListComponent } from '../break-list/break-list.component';
import { TaskService } from 'src/app/core/services/task/task.service';

@Component({
  selector: 'app-add-task-group-dialog',
  templateUrl: './add-task-group-dialog.component.html',
  styleUrls: ['./add-task-group-dialog.component.scss'],
})
export class AddTaskGroupDialogComponent implements OnInit, OnDestroy {
  // Timer-related variables
  public routes = routes;
  id!: string;
  taskId!: string;
  taskTrackId!: string;
  isSuccess = false;
  taskDocuments: ProjectDocuments[] = [];
  isRunning = false;
  private taskOpenedOnce = false;
  elapsedTime = 0;
  timer: any;
  startTime!: string;
  endTime!: string;
  formattedTime = '00:00:00';

  isBreakRunning = false; // Renamed for clarity
  breakElapsedTime = 0;
  breakTimer: any;
  formattedBreakTime = '00:00:00';
  breakTimes: { startTime: Date | null; endTime: Date | null }[] = [];

  // Data-related properties
  employeeList: Employee[] = [];
  statusList: StatusData[] = [];
  subStatusList: StatusData[] = [];
  taskRecordData!: TaskRecordData;
  multipleFiles: File[] = [];
  fileSrc: string[] = [];
  authUser!: LoginUserData;
  statusCtrl = new FormControl('');
  filteredStatus!: Observable<string[]>;

  employeeName!: string;
  breakType!: string;
  statusName!: string;
  subStatusName!: string;

  openActivities = false;
  showSubTask = false;
  isfile = false;
  isDescription = false;
  editorValue: any;

  // Injecting services
  readonly dialog = inject(MatDialog);
  readonly dropdownService = inject(DropdownService);
  readonly statusService = inject(StatusService);
  readonly activateRoute = inject(ActivatedRoute);
  readonly projectService = inject(ProjectService);
  readonly taskService = inject(TaskService);
  readonly employeeService = inject(EmployeeService);
  readonly documentService = inject(DocumentsService);
  private toaster = inject(ToasterService);
  private location = inject(Location);

  @ViewChild('statusInput') statusInput!: ElementRef<HTMLInputElement>;

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getStatusList();

    // Route parameter subscription for task details
    this.activateRoute.params.subscribe((params) => {
      this.taskId = params['id'];
      if (this.taskId) {
        this.getTaskDetails(this.taskId);
        this.getDocumentList();
      }
    });
  }

  saveAndUpdateTaskTime(data: TaskTimeTrackData): void {
    this.taskService
      .saveTaskTimeTrackingRecord(data)
      .pipe(
        catchError(() => EMPTY),
        take(1)
      )
      .subscribe((response: any) => {
        if (
          (response && response.statusCode === 200) ||
          response.statusCode === 201
        ) {
          this.taskTrackId = response.data.id;
          this.getTaskTime();
          this.toaster.typeSuccess(
            response.data?.message || response.message,
            'Success'
          );
        } else {
          this.toaster.typeError(
            response.data?.message || response.message,
            'Error'
          );
        }
      });
  }

  updateTaskTime(data: TaskTimeTrackData): void {
    this.taskService
      .updateTaskTimeTrackingRecord(data)
      .pipe(
        catchError(() => EMPTY),
        take(1)
      )
      .subscribe((response: any) => {
        if (
          (response && response.statusCode === 200) ||
          response.statusCode === 201
        ) {
          this.getTaskTime();
          this.toaster.typeSuccess(
            response.data?.message || response.message,
            'Success'
          );
        } else {
          this.toaster.typeError(
            response.data?.message || response.message,
            'Error'
          );
        }
      });
  }

  // Fetch task details
  private getTaskDetails(id: string): void {
    const taskOpenedFlag = localStorage.getItem('taskOpenedOnce-' + id);

    if (taskOpenedFlag === 'true') {
      this.taskOpenedOnce = true;
    }

    this.projectService
      .getTaskById(id)
      .pipe(
        catchError(() => EMPTY),
        take(1)
      )
      .subscribe((response: any) => {
        if (
          (response && response.statusCode === 200) ||
          response.statusCode === 201
        ) {
          this.taskRecordData = response.data;
          if (!this.taskOpenedOnce) {
            const payload = {
              id: this.taskTrackId,
              taskId: this.taskId,
              transactionNumber: this.taskRecordData.transactionNumber,
              userId: this.authUser.employeeId,
              isTrackerStart: false,
              isTrackerEnd: false,
              isTaskFirstOpenTime: true,
              firstOpenTime: new Date().toISOString(),
            };
            this.saveAndUpdateTaskTime(payload);
            this.taskOpenedOnce = true;
            // Save the flag in localStorage to persist it across page reloads
            localStorage.setItem('taskOpenedOnce-' + id, 'true');
          }

          this.getEmployeeList(
            this.taskRecordData.accountId,
            this.taskRecordData.locationId
          );
        }
      });
  }

  // Fetch status list
  private getStatusList(): void {
    const payload = {
      pageNumber: 1,
      pageSize: 100,
      statusType: 'Parent',
    };

    this.statusService
      .getStatusMasterList(payload)
      .pipe(
        catchError(() => EMPTY),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.statusList = response.data.statusMatserList;
        }
      });
  }

  // Timer methods
  startTimer(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.endBreak();
    this.timer = setInterval(() => {
      this.elapsedTime++;
      this.updateTime();
    }, 1000);
    const payload = {
      taskId: this.taskId,
      transactionNumber: this.taskRecordData.transactionNumber,
      userId: this.authUser.employeeId,
      isTrackerStart: true,
      isTrackerEnd: false,
      id: this.taskTrackId,
      isTaskFirstOpenTime: true,
    };
    this.saveAndUpdateTaskTime(payload);
  }

  pauseTimer(): void {
    this.dialog
      .open(BreakDialogComponent, {
        width: '500px',
        data: {
          title: 'Pause Task',
          subTitle: 'Pause timer while you take a break.',
          startTime: this.startTime,
          endTime: this.endTime,
          relatedTo: TaskConstant.relatedTo,
          relatedToId: this.taskRecordData.id,
          relatedToName: this.taskRecordData.taskSubject,
          submitBtn: DepartmentContent.SUBMIT,
          closeBtn: DepartmentContent.CLOSE,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          if (!this.isRunning) return;
          this.isRunning = false;
          this.startBreak();
          clearInterval(this.timer);
        }
      });
  }

  stopTimer(): void {
    const payload = {
      id: this.taskTrackId,
      isTrackerEnd: true,
      userId: this.authUser.employeeId,
    };
    this.updateTaskTime(payload);

    this.elapsedTime = 0;
    this.breakElapsedTime = 0;
    this.isRunning = false;
    this.isBreakRunning = false;
    clearInterval(this.timer);
    clearInterval(this.breakTimer);
    this.updateTime();
    this.updateBreakTime();
  }

  updateTime(): void {
    this.formattedTime = this.formatTime(this.elapsedTime);
  }

  startBreak(): void {
    if (this.isBreakRunning) return;

    // Log the start time of the break
    const breakStartTime = new Date();
    this.breakTimes.push({ startTime: breakStartTime, endTime: null });

    this.isBreakRunning = true;
    this.breakTimer = setInterval(() => {
      this.breakElapsedTime++;
      this.updateBreakTime(); // Update break time every second
    }, 1000);
  }

  endBreak(): void {
    if (this.isBreakRunning) {
      const breakEndTime = new Date();
      const lastBreak = this.breakTimes[this.breakTimes.length - 1];

      if (lastBreak && !lastBreak.endTime) {
        lastBreak.endTime = breakEndTime;
      } else {
        console.warn('No valid last break or endTime already set.');
        return;
      }

      const breakType = localStorage.getItem('employeeBreak');
      if (breakType) this.breakType = breakType;

      const payload = {
        startTime: lastBreak.startTime ? lastBreak.startTime.toISOString() : '',
        endTime: lastBreak.endTime ? lastBreak.endTime.toISOString() : '',
        relatedTo: TaskConstant.relatedTo,
        relatedToId: this.taskRecordData?.id || '',
        relatedToName: this.taskRecordData?.taskSubject || '',
        employeeId: this.authUser?.employeeId || '',
        locationId: this.authUser?.employeeLocation?.[0]?.locationId || '',
        locationName: this.authUser?.employeeLocation?.[0]?.locationName || '',
        accountId: this.authUser?.accountId || '',
        accountName: this.authUser?.accountName || '',
        breakType: this.breakType || '',
        isBreakEnd: true,
        isBreakStart: false,
        userId: this.authUser.employeeId,
      };

      this.employeeService
        .addEmployeeBreak(payload)
        .pipe(
          catchError((error) => {
            console.error('Error occurred while ending break:', error);
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((response: any) => {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.startTimer(); // Restart the main timer after the break ends
            clearInterval(this.breakTimer);
            this.isBreakRunning = false;
            localStorage.removeItem('isBreakRunning'); // Clear break state
            this.getBreakTimes();
            this.toaster.typeSuccess(
              response.data?.message || response.message,
              'Success'
            );
          } else {
            this.toaster.typeError(
              response.data?.message || response.message,
              'Error'
            );
          }
        });
    } else {
      console.warn('Break is not running or has already ended.');
    }
  }

  updateBreakTime(): void {
    this.formattedBreakTime = this.formatTime(this.breakElapsedTime);
  }

  formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  // This method can be called when the user logs out or the session ends
  getBreakTimes(): { startTime: Date | null; endTime: Date | null }[] {
    return this.breakTimes;
  }

  getBreaks(): void {
    const dialogRef = this.dialog.open(BreakListComponent, {
      width: '90vw',
      height: '80vh',

      data: {
        title: 'Breaks List',
        relatedToId: this.taskRecordData?.id,
        employeeId: this.authUser?.employeeId,
        employeeName: this.authUser?.employeeName,
        submitBtn: DepartmentContent.SUBMIT,
        closeBtn: DepartmentContent.CLOSE,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // console.log('Department added:', result);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  // Description toggle
  openDescription(): void {
    this.isDescription = !this.isDescription;
  }

  // Autocomplete selection handler
  selected(event: MatAutocompleteSelectedEvent): void {
    this.statusInput.nativeElement.value = '';
    this.statusCtrl.setValue(event.option.viewValue);
  }

  // Toggle Activities Panel
  openActivites(): void {
    this.openActivities = !this.openActivities;
  }

  // Share Task dialog
  shareAndInvite(): void {
    const dialogRef = this.dialog.open(ShareProjectDialogComponent, {
      width: '500px',
      data: {
        title: 'Share this task',
        subTitle: `Sharing task 2`,
        submitBtn: DepartmentContent.SUBMIT,
        closeBtn: DepartmentContent.CLOSE,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // console.log('Department added:', result);
      } else {
        // console.log('Dialog closed without action.');
      }
    });
  }

  // Toggle Subtask view
  toggleSubTask(): void {
    this.showSubTask = !this.showSubTask;
  }

  // Helper to extract initials from full name
  getInitials(fullName: string): string {
    const names = fullName.split(' ');
    return (
      names[0].charAt(0) + (names[1] ? names[1].charAt(0) : '')
    ).toUpperCase();
  }

  close(): void {
    this.location.back();
  }

  // Fetch employee list based on accountId and locationId
  private getEmployeeList(accountId: string, locationId: string): void {
    this.dropdownService
      .getEmployeeList(accountId, locationId)
      .pipe(
        catchError(() => EMPTY),
        take(1)
      )
      .subscribe((response: any) => {
        if (response.statusCode === 200 || response.statusCode === 201) {
          this.employeeList = response.data;
        }
      });
  }

  onMultipleSelect(event: any): void {
    this.multipleFiles = event.target.files; // Correct way to get files from event

    // Clear previous file sources before adding new ones
    this.fileSrc = [];
    let filesRead = 0;

    // Loop through the selected files and read them
    Array.from(this.multipleFiles).forEach((file, index) => {
      const reader = new FileReader();

      reader.onload = () => {
        this.fileSrc[index] = reader.result as string;
        filesRead++;

        // Once all files are read, proceed with further processing
        if (filesRead === this.multipleFiles.length) {
          this.isfile = this.fileSrc.length > 0;

          if (this.fileSrc.length > 0) {
            const formData = new FormData();

            // Append files to formData
            Array.from(this.multipleFiles).forEach((file) => {
              formData.append('Documents', file, file.name);
            });

            formData.append('Id', this.id ? this.id : '');
            formData.append('RelatedToId', this.taskRecordData.id);
            formData.append('RelatedTo', TaskConstant.relatedTo);
            formData.append('RelatedToName', TaskConstant.relatedToName);
            formData.append('AccountId', this.authUser.accountId);
            formData.append(
              'LocationId',
              this.authUser.employeeLocation[0].locationId
            );

            this.documentService
              .saveAndUpdateDocument(formData)
              .pipe(
                catchError((error: any) => {
                  console.error('Error saving documents:', error);
                  return EMPTY; // Gracefully handle error
                }),
                take(1)
              )
              .subscribe((response: any) => {
                if (response && response.message) {
                  if (
                    response.statusCode === 200 ||
                    response.statusCode === 201
                  ) {
                    this.isSuccess = response.data.success;
                    this.getDocumentList(); // Update document list
                    this.toaster.typeSuccess(
                      response.data ? response.data.message : response.message,
                      'Success'
                    );
                  } else {
                    this.toaster.typeError(
                      response.data ? response.data.message : response.message,
                      'Error'
                    );
                  }
                }
              });
          }
        }
      };

      reader.onerror = (error) => {
        console.error('Error reading file:', error);
      };

      reader.readAsDataURL(file); // Read the file as data URL
    });
  }

  private getDocumentList(): void {
    this.documentService
      .getDocumentList(
        1,
        50,
        this.taskId,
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
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.taskDocuments = response.data.documentList;
          }
        }
      });
  }

  convertIntoNumber(value: string): number {
    return Number(value);
  }

  previewDoc(data: any, flag: string): any {
    if (flag === 'download') {
      this.documentService
        .getDownloadViewDocumentById(data?.id, flag)
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((pdfBlob: any) => {
          let receivedData = new Blob([pdfBlob], {
            type: data?.documentExtension,
          });
          const url = window.URL.createObjectURL(receivedData);
          const link = document.createElement('a');

          link.href = url;
          link.download = data?.documentFileName;
          link.click();
          URL.revokeObjectURL(url);
        });
    } else {
      const dialogRef = this.dialog.open(PreviewDialogComponent, {
        width: '90vw',
        height: '90vh',

        data: {
          title: 'Preview',
          file: data,
          submitBtn: DepartmentContent.SUBMIT,
          closeBtn: DepartmentContent.CLOSE,
        },
      });

      dialogRef.afterClosed().subscribe((result) => {
        if (result) {
          // console.log('Department added:', result);
        } else {
          // console.log('Dialog was closed without adding a department.');
        }
      });
    }
  }

  // Handle file removal

  openDeleteDialog(id: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      data: {
        title: `Delete Document`,
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.onRemoveMultiple(id);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  onRemoveMultiple(id: string): void {
    this.documentService
      .deleteDocumentById(id, this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.getDocumentList();
            this.toaster.typeSuccess(
              response.data ? response.data.message : response.message,
              'Success'
            );
          } else {
            this.toaster.typeError(
              response.data ? response.data.message : response.message,
              'Error'
            );
          }
        }
      });
  }

  getTaskTime(): void {
    this.taskService
      .getTaskTimeTrackingRecordById(this.taskId)
      .pipe(
        catchError(() => EMPTY),
        take(1)
      )
      .subscribe((response: any) => {
        if (
          (response && response.statusCode === 200) ||
          response.statusCode === 201
        ) {
          // console.log(response);
        }
      });
  }

  // Cleanup on component destroy
  ngOnDestroy(): void {
    if (this.isRunning) {
      clearInterval(this.timer);
    }
    if (this.isBreakRunning) {
      clearInterval(this.breakTimer);
    }
  }
}
