import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import { catchError, EMPTY, take } from 'rxjs';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { DepartmentContent } from 'src/app/core/helpers/constants/modals.constants';
import { PreviewDialogComponent } from 'src/app/shared/dialogs/preview-dialog/preview-dialog.component';
import {
  NoteList,
  ProjectData,
  ProjectDocuments,
} from 'src/app/core/helpers/models/project.model';
import { NotesDialogComponent } from '../../projects/notes-dialog/notes-dialog.component';
import { ClientService } from '../client.service';
import { ClientDetails } from 'src/app/core/helpers/models/client.model';
import { ProjectService } from '../../projects/project.service';
import { ClientConstant } from 'src/app/core/helpers/constants/common.constant';
import { ClientDialogComponent } from '../client-dialog/client-dialog.component';
import { Activities } from 'src/app/core/helpers/models/common.model';
import { ActivityService } from 'src/app/core/services/activity/activity.service';
import { ProjectDialogComponent } from '../../projects/project-dialog/project-dialog.component';
import { CommonContactDetailModalComponent } from 'src/app/feature-module/standalone/common-contact-detail-modal/common-contact-detail-modal.component';
import { ContactDetailService } from 'src/app/core/services/contactDetail/contact-detail.service';

@Component({
  selector: 'app-client-details',
  templateUrl: './client-details.component.html',
  styleUrl: './client-details.component.scss',
})
export class ClientDetailsComponent implements OnInit {
  isSuccess = false;
  isfile = false;
  clientId!: string;
  id!: string;
  totalRecords!: number;
  authUser!: LoginUserData;
  base64Image!: string | ArrayBuffer | null;
  isImageChanged = false;
  notesList: NoteList[] = [];
  multipleFiles: File[] = [];
  clientDocuments: ProjectDocuments[] = [];
  clientActivities: Activities[] = [];
  fileSrc: string[] = [];
  clientData!: ClientDetails;
  clientContactsDetail: any = [];
  projects: ProjectData[] = [];
  activeTab = 'activities';

  public router = inject(Router);
  public activateRoute = inject(ActivatedRoute);
  private notesService = inject(NotesService);
  private documentService = inject(DocumentsService);
  private clientService = inject(ClientService);
  private contactDetailService = inject(ContactDetailService);
  private activityService = inject(ActivityService);
  private projectService = inject(ProjectService);
  readonly dialog = inject(MatDialog);
  private toaster = inject(ToasterService);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    this.activateRoute.params.subscribe((params) => {
      const clientId = params['id'];
      this.clientId = clientId;
      if (this.clientId) {
        this.clientDetails(this.clientId);
        this.getContactDetailsByClientId();
        this.fetchActivities();
      }
    });
  }

  private clientDetails(id: string): void {
    this.clientService
      .getClientById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.clientData = response.data;
            if (this.clientData?.profilePicture) {
              this.base64Image = `data:image/jpeg;base64,${this.clientData?.profilePicture}`;
            } else {
              this.base64Image = 'assets/img/profiles/avatar-2.jpg';
            }
          }
        }
      });
  }

  fetchActivities(): void {
    this.activityService
      .getActivityList(this.clientId, ClientConstant.relatedTo, 1, 50)
      .subscribe({
        next: (response) => {
          if (response.statusCode === 200) {
            this.clientActivities = response.data.activityHistoryList;
          } else {
            console.error('Failed to fetch lead activities:', response.message);
          }
        },
        error: (error) => {
          console.error('Error fetching lead activities:', error);
        },
      });
  }

  private getProjectList(): void {
    this.projectService
      .getProjectList(
        '',
        1,
        1000,
        this.authUser.accountId,
        this.authUser.employeeLocation[0].locationId,
        this.clientId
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
            this.projects = response?.data?.projectList;
            this.totalRecords = response?.data?.totalRecords;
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
    formData.append('clientId', this.clientId);
    formData.append('profilePicture', file);
    formData.append('userId', this.authUser.employeeId);
    formData.append('isImageUpdate', 'true');
    formData.append('fileData', file);

    // API call to update the profile data
    this.clientService
      .updateClientProfileImage(formData)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (res && res.message) {
          if (res.statusCode === 200) {
            this.clientDetails(this.clientId);
            this.toaster.typeSuccess(res?.message, 'Success');
          } else {
            this.toaster.typeError(res.message, 'Error');
            return;
          }
        }
      });
  }

  createNote(): void {
    const dialogRef = this.dialog.open(NotesDialogComponent, {
      width: '500px',
      data: {
        title: 'Add Note',
        submitBtn: 'Create',
        closeBtn: 'Close',
        relatedToId: this.clientId,
        accountId:this.authUser.accountId,
        accountName: this.authUser.accountName,
        locationId: this.authUser.employeeLocation[0].locationId,
        locationName: this.authUser.employeeLocation[0].locationName,
        activityRelatedToId: this.clientId,
        activityRelatedTo: ClientConstant.relatedTo,
        activityRelatedToName: this.clientData?.clientCode,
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
  createProject() {
    const dialogRef = this.dialog.open(ProjectDialogComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: 'Add Project',
        submitBtn: 'Submit',
        closeBtn: 'Close',
        clientId: this.clientId,
        clientName:
          this.clientData?.firstName + ' ' + this.clientData?.lastName,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getProjectList();
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }
  getNotesList(): void {
    this.notesList = [];
    this.notesService
      .getAllNotes(
        this.clientId,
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
    const r = Math.floor(Math.random() * 156) + 100;
    const g = Math.floor(Math.random() * 156) + 100;
    const b = Math.floor(Math.random() * 156) + 100;
    return `rgba(${r}, ${g}, ${b}, 0.2)`;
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
            formData.append('RelatedToId', this.clientId);
            formData.append('UserId', this.authUser.employeeId);
            formData.append('RelatedTo', ClientConstant.relatedTo);
            formData.append('RelatedToName', ClientConstant.relatedToName);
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

  editClient(id: string): void {
    const dialogRef = this.dialog.open(ClientDialogComponent, {
      width: '800px',
      data: {
        title: 'Edit Client',
        submitBtn: 'Update',
        closeBtn: 'Close',
        id: id,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('updated', 'UPDATE', 'Client');
        this.clientDetails(this.clientId);
        this.fetchActivities();
      } else {
        // console.log('Dialog was closed without adding a department.');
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
      case 'projects':
        this.getProjectList();
        break;
    }
  }

  createActivity(status: string, action: string, type: string): void {
    let description = `${type} ${status} by ${this.authUser?.employeeName}`;
    let data = {
      activityActionName: action,
      activityStatus: action === 'ADD' ? 'S' : action.charAt(0),
      activityDescription: description,
      activityRelatedToId: this.clientId,
      activityRelatedTo: ClientConstant.relatedTo,
      activityRelatedToName: this.clientData.clientCode,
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

  openUpdateClientContact(type: string, data?: any) {
    this.dialog
      .open(CommonContactDetailModalComponent, {
        width: '700px',
        maxHeight: '70vh',
        disableClose: true,
        data: {
          relatedToData: {
            relatedTo: ClientConstant?.relatedTo,
            relatedToId: this.clientId,
            relatedToName: this.clientData?.clientCode,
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
  getContactDetailsByClientId(): void {
    this.contactDetailService
      .getContactDetailById(this.clientId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response?.statusCode < 399) {
          this.clientContactsDetail = response.data || [];
        } else {
          this.toaster.typeError(response.message, 'Error');
          return;
        }
      });
  }
  getList(event: any) {
    this.createContactActivity(event);
  }
  createContactActivity(activityData: any) {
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
}
