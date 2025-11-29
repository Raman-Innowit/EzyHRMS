import { Location } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { catchError, EMPTY, take } from 'rxjs';
import { routes } from 'src/app/core/helpers/routes/routes';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { environment } from 'src/environments/environment';
import { OutsourceService } from '../outsource.service';
import { OutSourceClient } from 'src/app/core/helpers/models/outSourceClient.model';
import { CommonManageServiceRequestComponent } from '../../standalone/common-manage-service-request/common-manage-service-request.component';
import { MatDialog } from '@angular/material/dialog';
import { ServiceRequestService } from '../../service-request/service-request.service';
import {
  NoteList,
  ProjectDocuments,
} from 'src/app/core/helpers/models/project.model';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import { ContactDetailService } from 'src/app/core/services/contactDetail/contact-detail.service';
import { NotesDialogComponent } from '../../employee/projects/notes-dialog/notes-dialog.component';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { PreviewDialogComponent } from 'src/app/shared/dialogs/preview-dialog/preview-dialog.component';
import { OutSourceClientConstant } from 'src/app/core/helpers/constants/common.constant';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { CommonContactDetailModalComponent } from '../../standalone/common-contact-detail-modal/common-contact-detail-modal.component';
import { ActivityService } from 'src/app/core/services/activity/activity.service';
import { Activities } from 'src/app/core/helpers/models/common.model';
@Component({
  selector: 'app-outsource-client-detail',
  templateUrl: './outsource-client-detail.component.html',
  styleUrl: './outsource-client-detail.component.scss',
})
export class OutsourceClientDetailComponent implements OnInit {
  public routes = routes;
  accountId!: string;
  clientId!: string;
  base64Image: string | ArrayBuffer | null = '';
  outSourceClientDetail!: OutSourceClient;
  outSourceClientActivities: Activities[] = [];
  clientContactsDetail: any = [];
  isLoading: boolean = false;
  listData: any = [];
  pageSize: number = 10;
  pageNo: number = 1;
  totalCount: number = 0;
  apiUrl = environment.apiUrl;
  notesList: NoteList[] = [];
  activityList: any = [];
  // contactDetails: any = [];
  totalRecords: number = 0;
  clientDocuments: ProjectDocuments[] = [];
  authUser!: LoginUserData;
  multipleFiles: File[] = [];
  fileSrc: string[] = [];
  isfile: boolean = false;

  private activateRoute = inject(ActivatedRoute);
  private toaster = inject(ToasterService);
  private outSourceClientService = inject(OutsourceService);
  private contactDetailService = inject(ContactDetailService);
  private location = inject(Location);
  private dialog = inject(MatDialog);
  private notesService = inject(NotesService);
  private activityService = inject(ActivityService);
  private documentService = inject(DocumentsService);
  private serviceRequestService = inject(ServiceRequestService);
  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.activateRoute.params.subscribe((params) => {
      this.clientId = params['id'];
      if (this.clientId) {
        this.getClientDetails(this.clientId);
        this.getContactDetailsByClientId();
        this.getServiceList();
        this.getNotesList();
        this.getDocumentList();
        this.fetchActivities();
      } else {
        this.location.back();
      }
    });
  }

  getClientDetails(id: string): void {
    this.isLoading = true;
    this.outSourceClientService
      .getOutsourceClientById(id)
      .pipe(
        catchError((error: any) => {
          this.isLoading = false;
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        this.isLoading = false;
        if (response?.statusCode < 399) {
          this.outSourceClientDetail = response.data;
        } else {
          this.isLoading = false;
          this.toaster.typeError(response.message, 'Error');
          return;
        }
      });
  }
  getContactDetailsByClientId(): void {
    this.isLoading = true;
    this.contactDetailService
      .getContactDetailById(this.clientId)
      .pipe(
        catchError((error: any) => {
          this.isLoading = false;
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        this.isLoading = false;
        if (response?.statusCode < 399) {
          this.clientContactsDetail = response.data || [];
        } else {
          this.isLoading = false;
          this.toaster.typeError(response.message, 'Error');
          return;
        }
      });
  }
  loadData(event: any) {
    this.getServiceList();
  }
  getServiceList() {
    let userDetail = JSON.parse(localStorage.getItem('authObj') || '');
    let param = {
      search: '',
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      clientId: this.clientId,
      accountId: userDetail?.accountId,
      locationId: userDetail?.employeeLocation[0]?.locationId,
    };
    this.serviceRequestService.getServiceList(param).subscribe((res: any) => {
      this.listData = res?.data?.clientServiceRequestList;
      this.totalCount = res?.data?.totalRecords;
    });
  }
  pageChange(event: any) {}
  goBack(): void {
    this.location.back();
  }
  openOutsourceModal() {
    this.dialog
      .open(CommonManageServiceRequestComponent, {
        width: '700px',
        maxHeight: '70vh',
        disableClose: false,
        data: {
          clientData: this.outSourceClientDetail,
          contactDetail: this.clientContactsDetail,
          type: 'forSingleClient',
        },
      })
      .afterClosed()
      .subscribe((res: Boolean) => {
        if (res) {
          this.getServiceList();
          this.fetchActivities();
        }
      });
  }

  getList(event: any) {
    this.createActivity(event);
  }
  createActivity(activityData: any) {
    let description = '';
    if (activityData?.relatedToId) {
      description = `Contact deleted by ${this.authUser?.employeeName}`;
      (activityData.activityActionName = 'DELETE'),
        (activityData.activityStatus = 'D');
    } else {
      let value = this.clientContactsDetail.find(
        (e: any) => e?.id == activityData?.id
      );
      (activityData.activityActionName = 'UPDATE'),
        (activityData.activityStatus = 'U');
      activityData.relatedToId = value?.relatedToId;
      activityData.relatedTo = value?.relatedTo;
      activityData.relatedToName = value?.relatedToName;
      if (value?.name != activityData?.name)
        description += `Contact Name has been changed from ${value?.name} to ${activityData?.name}`;
      if (value?.phone != activityData?.phone)
        description += ` Contact phone has been changed from ${value?.phone} to ${activityData?.phone}`;
      if (value?.email != activityData?.email)
        description += ` Contact email has been changed from ${value?.email} to ${activityData?.email}`;
    }
    let data = {
      activityActionName: activityData?.activityActionName,
      activityStatus: activityData?.activityActionName,
      activityDescription: description,
      activityRelatedToId: activityData?.relatedToId,
      activityRelatedTo: activityData?.relatedTo,
      activityRelatedToName: activityData?.relatedToName,
      locationId: this.authUser?.employeeLocation[0]?.locationId,
      locationName: this.authUser?.employeeLocation[0]?.locationName,
      accountId: this.authUser?.accountId,
      accountName: this.authUser?.accountName,
      userId: this.authUser?.employeeId,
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
          this.getContactDetailsByClientId();
          this.fetchActivities();
        } else {
          this.toaster.typeError(res?.message);
        }
      });
  }

  openUpdateClientContact(type: string, data?: any) {
    this.dialog
      .open(CommonContactDetailModalComponent, {
        width: '700px',
        maxHeight: '70vh',
        disableClose: true,
        data: {
          relatedToData: {
            relatedTo: OutSourceClientConstant?.relatedTo,
            relatedToId: this.clientId,
            relatedToName: this.outSourceClientDetail?.clientCode,
          },
          type: type,
          contactDetail: data || '',
        },
      })
      .afterClosed()
      .subscribe((res: Boolean) => {
        if (res) {
          this.getContactDetailsByClientId();
          this.fetchActivities();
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
          if (response.statusCode < 399) {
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
  getNotesList(): void {
    this.notesList = [];
    this.notesService
      .getAllNotes(
        this.clientId,
        this.authUser?.accountId,
        this.authUser?.employeeLocation[0]?.locationId,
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

  createNote(): void {
    let userDetail = JSON.parse(localStorage.getItem('authObj') || '');
    const dialogRef = this.dialog.open(NotesDialogComponent, {
      width: '500px',
      data: {
        title: 'Add Note',
        submitBtn: 'Create',
        closeBtn: 'Close',
        relatedToId: this.clientId,
        accountName: userDetail?.accountName,
        accountId: userDetail?.accountId,
        locationId: userDetail?.employeeLocation[0].locationId,
        locationName: userDetail?.employeeLocation[0].locationName,
        activityRelatedToId: this.clientId,
        activityRelatedTo: OutSourceClientConstant.relatedTo,
        activityRelatedToName: this.outSourceClientDetail?.clientCode,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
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
            // let userDetail = JSON.parse(localStorage.getItem('authObj') || '');
            // formData.append('userId', userDetail?.employeeId);
            formData.append('RelatedToId', this.clientId);
            formData.append('UserId', this.authUser.employeeId);
            formData.append('RelatedTo', OutSourceClientConstant.relatedTo);
            formData.append(
              'RelatedToName',
              OutSourceClientConstant.relatedToName
            );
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
                  return EMPTY;
                }),
                take(1)
              )
              .subscribe((response: any) => {
                if (response && response.message) {
                  if (
                    response.statusCode === 200 ||
                    response.statusCode === 201
                  ) {
                    this.createDocumentActivity('Add');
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
        this.clientId,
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
            this.clientDocuments = response.data.documentList;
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
            this.createDocumentActivity('Delete');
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

  createDocumentActivity(type?: string) {
    let description = '';
    if (type == 'Delete') {
      description = ` Document delete by ${this.authUser?.employeeName}`;
    } else {
      description = ` Document added by ${this.authUser?.employeeName}`;
    }
    let data = {
      activityActionName: type == 'Delete' ? 'DELETE' : 'ADD',
      activityStatus: type == 'Delete' ? 'D' : 'A',
      activityDescription: description,
      activityRelatedToId: this.outSourceClientDetail?.clientId,
      activityRelatedTo: OutSourceClientConstant.relatedTo,
      activityRelatedToName: this.outSourceClientDetail?.clientCode,
      locationId: this.authUser?.employeeLocation[0]?.locationId,
      locationName: this.authUser?.employeeLocation[0]?.locationName,
      accountId: this.authUser?.accountId,
      accountName: this.authUser?.accountName,
      userId: this.authUser?.employeeId,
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
        }
      });
  }

  fetchActivities(): void {
    this.activityService
      .getActivityList(this.clientId, OutSourceClientConstant.relatedTo, 1, 50)
      .subscribe({
        next: (response) => {
          if (response.statusCode === 200) {
            this.outSourceClientActivities = response.data.activityHistoryList;
          } else {
            console.error('Failed to fetch lead activities:', response.message);
          }
        },
        error: (error) => {
          console.error('Error fetching lead activities:', error);
        },
      });
  }
}
