import { Component, inject, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { routes } from 'src/app/core/helpers/routes/routes';
import { ProjectService } from '../project.service';
import { catchError, EMPTY, take } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import {
  NoteList,
  ProjectData,
  ProjectDocuments,
  TaskRecordData,
} from 'src/app/core/helpers/models/project.model';
import { PreviewDialogComponent } from 'src/app/shared/dialogs/preview-dialog/preview-dialog.component';
import { DepartmentContent } from 'src/app/core/helpers/constants/modals.constants';
import { MatDialog } from '@angular/material/dialog';
import { NotesDialogComponent } from '../notes-dialog/notes-dialog.component';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ProjectConstant } from 'src/app/core/helpers/constants/common.constant';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ProjectDialogComponent } from '../project-dialog/project-dialog.component';
import { AccountTeamMemberDropDown } from 'src/app/core/helpers/models/account.model';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { ActivityService } from 'src/app/core/services/activity/activity.service';
import { Activities } from 'src/app/core/helpers/models/common.model';

@Component({
  selector: 'app-project-details',
  templateUrl: './project-details.component.html',
  styleUrl: './project-details.component.scss',
})
export class ProjectDetailsComponent implements OnInit {
  public routes = routes;
  projectId!: string;
  totalRecords!: number;
  projectDetails!: ProjectData;
  authUser!: LoginUserData;
  tasks: TaskRecordData[] = [];
  teamMembers: AccountTeamMemberDropDown[] = [];
  id!: string;
  isfile: boolean = false;
  isSuccess = false;
  base64Image!: string | ArrayBuffer | null;
  isImageChanged = false;
  multipleFiles: File[] = [];
  projectDocuments: ProjectDocuments[] = [];
  projectActivities: Activities[] = [];
  fileSrc: string[] = [];
  notesList: NoteList[] = [];
  bugCount!: number;
  epicCount!: number;
  featureCount!: number;
  issueCount!: number;
  taskCount!: number;
  testCaseCount!: number;
  userStoryCount!: number;
  public activeTab = 'overview';
  private location = inject(Location);
  private activateRoute = inject(ActivatedRoute);
  private projectService = inject(ProjectService);
  private notesService = inject(NotesService);
  private toaster = inject(ToasterService);
  private documentService = inject(DocumentsService);
  private dropdownService = inject(DropdownService);
  private activityService = inject(ActivityService);
  public router = inject(Router);
  public dialog = inject(MatDialog);

  ngOnInit(): void {
    this.activateRoute.params.subscribe((params) => {
      const projectId = params['id'];
      if (projectId) {
        this.projectId = projectId;
        this.getProjectById(this.projectId);
        this.fetchActivities();
      }
    });

    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
  }

  fetchActivities(): void {
    this.activityService
      .getActivityList(this.projectId, ProjectConstant.relatedTo, 1, 50)
      .subscribe({
        next: (response) => {
          if (response.statusCode === 200) {
            this.projectActivities = response.data.activityHistoryList;
          } else {
            console.error('Failed to fetch lead activities:', response.message);
          }
        },
        error: (error) => {
          console.error('Error fetching lead activities:', error);
        },
      });
  }

  generateRandomColor(): string {
    const r = Math.floor(Math.random() * 156) + 100; // Red: Range 100-255
    const g = Math.floor(Math.random() * 156) + 100; // Green: Range 100-255
    const b = Math.floor(Math.random() * 156) + 100; // Blue: Range 100-255
    return `rgba(${r}, ${g}, ${b}, 0.2)`; // Add opacity (0.2 for a subtle effect)
  }

  getNotesList(): void {
    this.notesList = [];
    this.notesService
      .getAllNotes(
        this.projectId,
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
          this.teamMembers = response?.data;
        }
      });
  }

  getProjectTaskList(): void {
    this.projectService
      .getTaskByProjectId(this.projectId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.tasks = response.data;
            const bugCount = this.tasks.filter((x) => x.workItemType === 'bug');
            this.bugCount = bugCount.length;

            const epicCount = this.tasks.filter(
              (x) => x.workItemType === 'epic'
            );
            this.epicCount = epicCount.length;

            const featureCount = this.tasks.filter(
              (x) => x.workItemType === 'feature'
            );
            this.featureCount = featureCount.length;

            const issueCount = this.tasks.filter(
              (x) => x.workItemType === 'issue'
            );
            this.issueCount = issueCount.length;

            const taskCount = this.tasks.filter(
              (x) => x.workItemType === 'task'
            );
            this.taskCount = taskCount.length;

            const testCaseCount = this.tasks.filter(
              (x) => x.workItemType === 'testCase'
            );
            this.testCaseCount = testCaseCount.length;

            const userStoryCount = this.tasks.filter(
              (x) => x.workItemType === 'user-story'
            );
            this.userStoryCount = userStoryCount.length;
          }
        }
      });
  }

  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const maxSize = 2 * 1024 * 1024;
      if (file.size > maxSize) {
        this.toaster.typeError(
          'File size exceeds the maximum limit of 2MB',
          'Error'
        );
        return;
      }

      const allowedFormats = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedFormats.includes(file.type)) {
        this.toaster.typeError(
          'Invalid file format. Please upload a JPG, JPEG, or PNG file.',
          'Error'
        );
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const base64Data = reader.result;
        this.base64Image = base64Data;
        this.isImageChanged = true;
      };
      reader.readAsDataURL(file);
      this.updateProfileImage(file);
    }
  }

  updateProfileImage(file: File): void {
    const formData = new FormData();
    formData.append('projecId', this.projectId);
    formData.append('profilePicture', file);
    formData.append('userId', this.authUser.employeeId);
    formData.append('isImageUpdate', 'true');
    formData.append('fileData', file);

    // API call to update the profile data
    // this.projectService
    //   .updateProjectProfileImage(formData)
    //   .pipe(take(1))
    //   .subscribe((res: any) => {
    //     if (res && res.message) {
    //       if (res.statusCode === 200) {
    //         this.getProjectById(this.projectId);
    //         this.toaster.typeSuccess(res?.message, 'Success');
    //       } else {
    //         this.toaster.typeError(res.message, 'Error');
    //         return;
    //       }
    //     }
    //   });
  }

  createNote(): void {
    const dialogRef = this.dialog.open(NotesDialogComponent, {
      width: '500px',
      data: {
        title: 'Add Note',
        submitBtn: 'Create',
        closeBtn: 'Close',
        relatedToId: this.projectId,
        accountId: this.projectDetails.accountId,
        accountName: this.projectDetails.accountName,
        locationId: this.projectDetails.locationId,
        locationName: this.projectDetails.locationName,
        activityRelatedToId: this.projectId,
        activityRelatedTo: ProjectConstant.relatedTo,
        activityRelatedToName: this.projectDetails?.projectCode,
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
            if (this.projectDetails?.profilePicture) {
              this.base64Image = `data:image/jpeg;base64,${this.projectDetails?.profilePicture}`;
            } else {
              this.base64Image = 'assets/img/profiles/avatar-2.jpg';
            }
            this.getTeamMemberList(this.projectDetails.accountTeamId);
          }
        }
      });
  }

  goBack(): void {
    this.location.back();
  }

  editProject(id: string): void {
    const dialogRef = this.dialog.open(ProjectDialogComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Edit Project',
        submitBtn: 'Update',
        closeBtn: 'Close',

        id: id,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('updated', 'UPDATE', 'Project');
        this.getProjectById(this.projectId);
        this.fetchActivities();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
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
            formData.append('RelatedToId', this.projectId);
            formData.append('UserId', this.authUser.employeeId);
            formData.append('RelatedTo', ProjectConstant.relatedTo);
            formData.append('RelatedToName', ProjectConstant.relatedToName);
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
        this.projectId,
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
            this.projectDocuments = response.data.documentList;
          }
        }
      });
  }

  convertIntoNumber(value: string): number {
    return Number(value);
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

  // Handle file removal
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
      case 'tasks':
        this.getProjectTaskList();
        break;
    }
  }

  createActivity(status: string, action: string, type: string): void {
    let description = `${type} ${status} by ${this.authUser?.employeeName}`;
    let data = {
      activityActionName: action,
      activityStatus: action === 'ADD' ? 'S' : action.charAt(0),
      activityDescription: description,
      activityRelatedToId: this.projectId,
      activityRelatedTo: ProjectConstant.relatedTo,
      activityRelatedToName: this.projectDetails.projectCode,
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

  openTaskDeleteDialog(id: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      data: {
        title: 'Delete Task',
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.deleteTask(id);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  deleteTask(id: string): void {
    this.projectService
      .deleteProjectTask(id, this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.getProjectTaskList();
            this.toaster.typeSuccess(
              response ? response.data.message : response.message,
              'Success'
            );
          } else {
            this.toaster.typeError(
              response ? response.data.message : response.message,
              'Error'
            );
            return;
          }
        }
      });
  }
}
