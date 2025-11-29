import { Component, Inject, inject } from '@angular/core';
import { FormGroup, UntypedFormGroup } from '@angular/forms';
import { Editor } from 'ngx-editor';
import { routes } from 'src/app/core/helpers/routes/routes';
import { LeadsNotificationComponent } from '../leads-notification/leads-notification.component';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { LeadService } from '../lead.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { catchError, EMPTY, take } from 'rxjs';
import { NotesDialogComponent } from 'src/app/feature-module/employee/projects/notes-dialog/notes-dialog.component';
import { AddTeamMember } from 'src/app/core/helpers/models/team.model';
import {
  NoteList,
  ProjectData,
  ProjectDocuments,
} from 'src/app/core/helpers/models/project.model';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import {
  Activities,
  CityModel,
  CountryModel,
  employeeListModel,
  priorityModel,
  StateModel,
  StatusData,
} from 'src/app/core/helpers/models/common.model';
import { Employee } from 'src/app/core/helpers/models/department.model';
import { PreviewDialogComponent } from 'src/app/shared/dialogs/preview-dialog/preview-dialog.component';
import { DepartmentContent } from 'src/app/core/helpers/constants/modals.constants';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import {
  LeadConstant,
  LeadPriorityLookUps,
} from 'src/app/core/helpers/constants/common.constant';
import { UpdatePersonalLeadDetailComponent } from '../update-personal-lead-detail/update-personal-lead-detail.component';
import { Lead } from '../lead.model';
import { ActivityService } from 'src/app/core/services/activity/activity.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

export interface datasModel {
  name: string;
}

@Component({
  selector: 'app-leads-details',
  templateUrl: './leads-details.component.html',
  styleUrl: './leads-details.component.scss',
})
export class LeadsDetailsComponent {
  public router = inject(Router);
  leadActivities:  Activities[] = [];
  countries: CountryModel[] = [];
  states: StateModel[] = [];
  cities: CityModel[] = [];
  // public companyList: any[] = [];
  // public leadType: any[] = [];
  // public leadSource: any[] = [];
  id!: string;
  public addLeadForm!: UntypedFormGroup;
  isfile: boolean = false;
  isSuccess = false;
  multipleFiles: File[] = [];
  projectDocuments: ProjectDocuments[] = [];
  fileSrc: string[] = [];
  notesList: NoteList[] = [];
  // activitiesList: any[] = [];
  // statusName!: string;
  // public LeadList: any[] = [];
  private documentService = inject(DocumentsService);
  updateRecord: any[] = [];
  status: StatusData[] = [];
  priority: priorityModel[] = [];
  subStatus: StatusData[] = [];
  public employees: employeeListModel[] = [];
  employeeList: Employee[] = [];
  public leadPriority: priorityModel[] = [];
  private toaster = inject(ToasterService);
  public routes = routes;

  totalRecords!: number;
  teamData!: AddTeamMember;
  projectDetails!: ProjectData;
  authUser!: LoginUserData;
  stickyNotesForm!: FormGroup;
  private notesService = inject(NotesService);
  private activateRoute = inject(ActivatedRoute);

  text: string | undefined;
  leadId: string = '';
  public companyId: string = '';
  public accountId: string = '';
  public locationId: string = '';
  elem = document.documentElement;
  editor!: Editor;
  leadDetail!: Lead;
  activeTab = 'activities';
  activeStep = 0;
  comment: any;
  // leads: any;
  // pagination variables

  public lastIndex = 0;
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;

  activateTab(tabName: string) {
    this.activeTab = tabName;
  }

  setActiveStep(step: number) {
    this.activeStep = step;
  }

  fullscreen() {
    if (!document.fullscreenElement) {
      this.elem.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
  showForbiddenMessage: boolean = false;
  forbiddenMessage: string = '';
  constructor(
    public dialog: MatDialog,
    private leadService: LeadService,
    private route: ActivatedRoute,
    private activityService: ActivityService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.route.params.subscribe((data) => {
      this.leadId = data['id'];
      let userData = JSON.parse(localStorage.getItem('authObj') || '');
      this.accountId = userData?.accountId;
      this.locationId = userData?.employeeLocation[0]?.locationId;
      // this.userId = userData.employeeId
    });
  }

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getLeadDetailById();
    this.fetchLeadActivities();
    if (this.leadId) {
      this.getNotesList();
      this.getDocumentList();
    }
  }

  ngOnDestroy(): void {}

  openNotification() {
    this.dialog
      .open(LeadsNotificationComponent, {
        width: '60vw',
        minHeight: '300px',
        maxHeight: '80vh',
        disableClose: false,
      })
      .afterClosed()
      .subscribe((res) => {});
  }

  getLeadDetailById() {
    this.leadService
      .getLeadDetailById(this.leadId)
      .pipe()
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode < 399) {
            this.leadDetail = response?.data;
          } else {
            console.error('this lead is not found');
          }
        }
      });
  }

  getNotesList(): void {
    this.notesList = [];
    this.notesService
      .getAllNotes(
        this.leadId,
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
            this.notesList = response.data?.notesList.map((note: any) => ({
              ...note,
              backgroundColor: this.generateRandomColor(), // Add a random background color
            }));
            this.totalRecords = response.data.totalRecords;
          }
        }
      });
  }

  fetchLeadActivities(): void {
    this.activityService
      .getActivityList(this.leadId, LeadConstant.relatedTo, 1, 50)
      .subscribe({
        next: (response) => {
          if (response.statusCode === 200) {
            this.leadActivities = response.data.activityHistoryList;
            this.showForbiddenMessage = false; // Hide forbidden message
          } else {
            console.error('Failed to fetch lead activities:', response.message);
          }
        },
        error: (error) => {
          if (error.status === 403) {
            this.showForbiddenMessage = true;
            this.forbiddenMessage = 'Access Denied: You do not have permission to view this data.';
          } else {
            console.error('Error fetching lead activities:', error);
          }
        }
      });
    }

  createNote(): void {
    let userDetail = JSON.parse(localStorage.getItem('authObj') || '');
    const dialogRef = this.dialog.open(NotesDialogComponent, {
      width: '500px',
      data: {
        title: 'Add Note',
        submitBtn: 'Create',
        closeBtn: 'Close',
        leadId: this.leadId,
        accountId: userDetail.accountId,
        accountName: userDetail.accountName,
        locationId: userDetail.employeeLocation[0].locationId,
        locationName: userDetail.employeeLocation[0].locationName,
        relatedToId: this.leadId,
        activityRelatedTo: LeadConstant.relatedTo,
        relatedToName: this.leadDetail.leadCode,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('Added', 'ADD', 'note');
        this.getNotesList();
        this.fetchLeadActivities();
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
            this.fetchLeadActivities();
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

  generateRandomColor(): string {
    const r = Math.floor(Math.random() * 156) + 100; // Red: Range 100-255
    const g = Math.floor(Math.random() * 156) + 100; // Green: Range 100-255
    const b = Math.floor(Math.random() * 156) + 100; // Blue: Range 100-255
    return `rgba(${r}, ${g}, ${b}, 0.2)`; // Add opacity (0.8 for a subtle effect)
  }

  getLookupPriority(): void {
    let lookUpId = LeadPriorityLookUps.priorityLookUpId;
    this.leadService
      .getSubLookUpById(lookUpId)
      .pipe()
      .subscribe((res) => {
        this.leadPriority = res?.data;
      });
  }

  private getDocumentList(): void {
    this.documentService
      .getDocumentList(
        1,
        50,
        this.leadId,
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

  // previewDoc(data: any, flag: string): any {
  //   if (flag === 'download') {
  //     this.documentService
  //       .getDownloadViewDocumentById(data?.id, flag)
  //       .pipe(
  //         catchError((error: any) => {
  //           return EMPTY;
  //         }),
  //         take(1)
  //       )
  //       .subscribe((pdfBlob: any) => {
  //         let receivedData = new Blob([pdfBlob], {
  //           type: data?.documentExtension,
  //         });
  //         const url = window.URL.createObjectURL(receivedData);
  //         const link = document.createElement('a');

  //         link.href = url;
  //         link.download = data?.documentFileName;
  //         link.click();
  //         URL.revokeObjectURL(url);
  //       });
  //   } else {
  //     const dialogRef = this.dialog.open(PreviewDialogComponent, {
  //       width: '90vw',
  //       height: '90vh',

  //       data: {
  //         title: 'Preview',
  //         file: data,
  //         submitBtn: DepartmentContent.SUBMIT,
  //         closeBtn: DepartmentContent.CLOSE,
  //       },
  //     });

  //     dialogRef.afterClosed().subscribe((result) => {
  //       if (result) {
  //         // console.log('Department added:', result);
  //       } else {
  //         // console.log('Dialog was closed without adding a department.');
  //       }
  //     });
  //   }
  // }

  openDeleteDocumentDialog(id: string, flag: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      data: {
        title: `Delete ${flag}`,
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
            this.fetchLeadActivities();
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

  openLeadDetailPopUp() {
    this.dialog
      .open(UpdatePersonalLeadDetailComponent, {
        width: '500px',
        minHeight: '200px',
        maxHeight: '70vh',
        data: this.leadDetail,
        disableClose: true,
      })
      .afterClosed()
      .subscribe((res) => {
        if (res) {
          this.getLeadDetailById();
        }
      });
  }

  generateDynamicStyle(tag: string): { [key: string]: string } {
    const hashCode = this.generateHash(tag);

    const backgroundColor = `hsl(${hashCode % 360}, 70%, 85%)`;
    const textColor = `hsl(${hashCode % 360}, 70%, 30%)`;

    return {
      background: backgroundColor,
      color: textColor,
      borderRadius: '12px',
      padding: '0.4em 0.6em',
      fontSize: '0.85rem',
      fontWeight: '500',
    };
  }

  generateHash(input: string): number {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  onMultipleSelect(event: any): void {
    this.multipleFiles = event; 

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
            Array.from(this.multipleFiles).forEach((file) => {
              formData.append('Documents', file, file.name);
            });

            formData.append('Id', this.id ? this.id : '');
            formData.append('RelatedToId', this.leadId);
            formData.append('RelatedTo', LeadConstant.relatedTo);
            formData.append('RelatedToName', LeadConstant.relatedToName);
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
                    this.fetchLeadActivities();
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

  createActivity(status: string, action: string, type: string): void {
    let userDetail = JSON.parse(localStorage.getItem('authObj') || '');
    let description = `${type} ${status} by ${userDetail?.employeeName}`;
    let data = {
      activityActionName: action,
      activityStatus: action === 'ADD' ? 'S' : action.charAt(0),
      activityDescription: description,
      activityRelatedToId: this.leadId,
      activityRelatedTo: LeadConstant.relatedTo,
      activityRelatedToName: this.leadDetail.leadCode,
      accountId: userDetail.accountId,
      accountName: userDetail.accountName,
      locationId: userDetail.employeeLocation[0].locationId,
      locationName: userDetail.employeeLocation[0].locationName,
      userId: userDetail?.employeeId,
    };
    this.activityService
      .addActivity(data)
      .pipe(
        catchError((error: any) => {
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
          submitBtn: 'Submit',
          closeBtn: 'Close',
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



}
