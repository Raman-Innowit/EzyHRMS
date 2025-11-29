import { Location } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { catchError, EMPTY, take } from 'rxjs';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import {
  NoteList,
  ProjectDocuments,
  TaskRecordData,
  TaskTimeTrackData,
} from 'src/app/core/helpers/models/project.model';
import { routes } from 'src/app/core/helpers/routes/routes';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MatDialog } from '@angular/material/dialog';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import { TaskConstant } from 'src/app/core/helpers/constants/common.constant';
import { DepartmentContent } from 'src/app/core/helpers/constants/modals.constants';
import { PreviewDialogComponent } from 'src/app/shared/dialogs/preview-dialog/preview-dialog.component';
import { Activities } from 'src/app/core/helpers/models/common.model';
import { ActivityService } from 'src/app/core/services/activity/activity.service';
import { NotesDialogComponent } from '../notes-dialog/notes-dialog.component';
import { ProjectService } from '../project.service';
import { TaskService } from 'src/app/core/services/task/task.service';
import { BreakDialogComponent } from 'src/app/shared/dialogs/break-dialog/break-dialog.component';
import { EmployeeService } from '../../employees/employee.service';

@Component({
  selector: 'app-task-details',
  templateUrl: './task-details.component.html',
  styleUrl: './task-details.component.scss',
})
export class TaskDetailsComponent implements OnInit {
  public routes = routes;
  taskId!: string;
  id!: string;
  base64Image!: string | ArrayBuffer | null;
  isImageChanged = false;
  taskOpenedOnce = false;
  authUser!: LoginUserData;
  notesList: NoteList[] = [];
  taskDetails!: TaskRecordData;
  multipleFiles: File[] = [];
  isSuccess = false;
  taskDocuments: ProjectDocuments[] = [];
  taskActivities: Activities[] = [];
  fileSrc: string[] = [];
  todayDate = new Date();
  totalRecords!: number;
  isfile: boolean = false;
  public totalData = 0;
  activeTab = 'overview';
  taskTrackId!: string;

  isRunning = false;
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
  breakType!: string;

  private activateRoute = inject(ActivatedRoute);
  private toaster = inject(ToasterService);
  private location = inject(Location);
  private notesService = inject(NotesService);
  private documentService = inject(DocumentsService);
  public activityService = inject(ActivityService);
  public projectService = inject(ProjectService);
  public taskService = inject(TaskService);
  public employeeService = inject(EmployeeService);
  readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    this.activateRoute.params.subscribe((params) => {
      const taskId = params['id'];
      this.taskId = taskId;
      if (this.taskId) {
        this.getTaskDetails(this.taskId);
        this.fetchActivities();
      }
    });
  }

  fetchActivities(): void {
    this.activityService
      .getActivityList(this.taskId, TaskConstant.relatedTo, 1, 50)
      .subscribe({
        next: (response) => {
          if (response.statusCode === 200) {
            this.taskActivities = response.data.activityHistoryList;
          } else {
            console.error('Failed to fetch lead activities:', response.message);
          }
        },
        error: (error) => {
          console.error('Error fetching lead activities:', error);
        },
      });
  }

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
          this.taskDetails = response.data;
          if (!this.taskOpenedOnce) {
            const payload = {
              id: this.taskTrackId,
              taskId: this.taskId,
              transactionNumber: this.taskDetails.transactionNumber,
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

  getNotesList(): void {
    this.notesList = [];
    this.notesService
      .getAllNotes(
        this.taskId,
        this.authUser.accountId,
        this.authUser.employeeLocation[0].locationId,
        1,
        50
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
            this.notesList = response.data.notesList.map((note: any) => ({
              ...note,
              backgroundColor: this.generateRandomColor(), // Add a random background color
            }));
            this.totalRecords = response.data.totalRecords;
          }
        }
      });
  }

  generateRandomColor(): string {
    const r = Math.floor(Math.random() * 156) + 100; // Red: Range 100-255
    const g = Math.floor(Math.random() * 156) + 100; // Green: Range 100-255
    const b = Math.floor(Math.random() * 156) + 100; // Blue: Range 100-255
    return `rgba(${r}, ${g}, ${b}, 0.2)`; // Add opacity (0.8 for a subtle effect)
  }

  openDeleteNoteDialog(id: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      data: {
        title: `Delete Note`,
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.deleteNote(id);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  deleteNote(id: string): void {
    this.notesService
      .deleteNote(id, this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.createActivity('deleted', 'DELETE', 'note');
            this.getNotesList();
            this.fetchActivities();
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

  goBack(): void {
    this.location.back();
  }

  createNote(): void {
    const dialogRef = this.dialog.open(NotesDialogComponent, {
      width: '500px',
      data: {
        title: 'Add Note',
        submitBtn: 'Create',
        closeBtn: 'Close',
        relatedToId: this.taskId,
        accountName: this.authUser.accountName,
        accountId: this.authUser.accountId,
        locationId: this.authUser.employeeLocation[0].locationId,
        locationName: this.authUser.employeeLocation[0].locationName,
        activityRelatedToId: this.taskId,
        activityRelatedTo: TaskConstant.relatedTo,
        activityRelatedToName: this.taskDetails?.transactionNumber,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('Added', 'ADD', 'note');
        this.getNotesList();
        this.fetchActivities();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  onMultipleSelect(files: File[]): void {
    this.multipleFiles = files;

    // Clear previous file sources before adding new ones
    this.fileSrc = [];
    let filesRead = 0;

    // Loop through the selected files and read them
    this.multipleFiles.forEach((file, index) => {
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
            this.multipleFiles.forEach((file) => {
              formData.append('Documents', file, file.name);
            });

            formData.append('Id', this.id ? this.id : '');
            formData.append('RelatedToId', this.taskId);
            formData.append('UserId', this.authUser.employeeId);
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
                    this.createActivity('added', 'ADD', 'Document');
                    this.getDocumentList(); // Update document list
                    this.fetchActivities();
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
          if (response.statusCode === 200) {
            this.taskDocuments = response.data.documentList;
          }
        }
      });
  }

  previewDoc(event: { file: ProjectDocuments; flag: string }): any {
    const { file, flag } = event;
    if (flag === 'download') {
      this.documentService
        .getDownloadViewDocumentById(file?.id, flag)
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((pdfBlob: any) => {
          let receivedData = new Blob([pdfBlob], {
            type: file?.documentExtension,
          });
          const url = window.URL.createObjectURL(receivedData);
          const link = document.createElement('a');

          link.href = url;
          link.download = file?.documentFileName;
          link.click();
          URL.revokeObjectURL(url);
        });
    } else {
      const dialogRef = this.dialog.open(PreviewDialogComponent, {
        width: '90vw',
        height: '90vh',

        data: {
          title: 'Preview',
          file: file,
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
          if (response.statusCode === 200) {
            this.createActivity('deleted', 'DELETE', 'Document');
            this.getDocumentList();
            this.fetchActivities();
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

  tabChange(data: string): void {
    this.activeTab = data;
    switch (this.activeTab) {
      case 'notes':
        this.getNotesList();
        break;
      case 'documents':
        this.getDocumentList();
        break;
    }
  }

  createActivity(status: string, action: string, type: string): void {
    let description = `${type} ${status} by ${this.authUser?.employeeName}`;
    let data = {
      activityActionName: action,
      activityStatus: action === 'ADD' ? 'S' : action.charAt(0),
      activityDescription: description,
      activityRelatedToId: this.taskId,
      activityRelatedTo: TaskConstant.relatedTo,
      activityRelatedToName: this.taskDetails.transactionNumber,
      accountId: this.authUser.accountId,
      accountName: this.authUser.accountName,
      locationId: this.authUser.employeeLocation[0].locationId,
      locationName: this.authUser.employeeLocation[0].locationName,
      userId: this.authUser?.employeeId,
    };
    this.activityService
      .addActivity(data)
      .pipe(
        catchError((error: any) => {
          console.error('Error saving documents:', error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res) => {
        if (res?.statusCode < 399) {
          this.toaster.typeSuccess(res?.message);
        } else {
          this.toaster.typeError(res?.message);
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
      transactionNumber: this.taskDetails.transactionNumber,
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
          relatedToId: this.taskDetails.id,
          relatedToName: this.taskDetails.taskSubject,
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
        relatedToId: this.taskDetails?.id || '',
        relatedToName: this.taskDetails?.taskSubject || '',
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
}
