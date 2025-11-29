import { Location } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { catchError, EMPTY, take } from 'rxjs';
import { routes } from 'src/app/core/helpers/routes/routes';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { environment } from 'src/environments/environment';
import { MatDialog } from '@angular/material/dialog';
import { ServiceRequestService } from '../../service-request/service-request.service';
import { ConsultancyAgencyService } from '../consultancy-agency.service';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import {
  NoteList,
  ProjectDocuments,
} from 'src/app/core/helpers/models/project.model';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { NotesDialogComponent } from '../../employee/projects/notes-dialog/notes-dialog.component';
import {
  ConsultantAgencyConstant,
  EmployeeConstant,
  VenderConstant,
} from 'src/app/core/helpers/constants/common.constant';
import { PreviewDialogComponent } from 'src/app/shared/dialogs/preview-dialog/preview-dialog.component';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { ActivityService } from 'src/app/core/services/activity/activity.service';
import { Activities } from 'src/app/core/helpers/models/common.model';
@Component({
  selector: 'app-consultancy-agency-detail',
  templateUrl: './consultancy-agency-detail.component.html',
  styleUrl: './consultancy-agency-detail.component.scss',
})
export class ConsultancyAgencyDetailComponent implements OnInit {
  public routes = routes;
  accountId!: string;
  agencyId!: string;
  base64Image!: string | ArrayBuffer | null;
  consultancyAgencyDetail!: any;
  isLoading: boolean = false;
  listData: any = [];
  pageSize: number = 10;
  pageNo: number = 1;
  totalCount: number = 0;
  apiUrl = environment.apiUrl;
  notesList: NoteList[] = [];
  activityList: Activities[] = [];
  totalRecords: number = 0;
  vendorDocuments: ProjectDocuments[] = [];
  authUser!: LoginUserData;
  multipleFiles: File[] = [];
  fileSrc: string[] = [];
  isfile: boolean = false;
  private activityService = inject(ActivityService);
  private activateRoute = inject(ActivatedRoute);
  private toaster = inject(ToasterService);
  private notesService = inject(NotesService);
  private documentService = inject(DocumentsService);
  private consultancyAgencyService = inject(ConsultancyAgencyService);
  private location = inject(Location);
  private dialog = inject(MatDialog);
  private serviceRequestService = inject(ServiceRequestService);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.activateRoute.params.subscribe((params) => {
      this.agencyId = params['id'];
      if (this.agencyId) {
        this.getAgencyDetails(this.agencyId);
        this.getServiceList();
      } else {
        this.location.back();
      }
      this.fetchActivities();
    });
  }

  private getAgencyDetails(id: string): void {
    this.isLoading = true;
    this.consultancyAgencyService
      .getAgencyById(id)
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
          this.consultancyAgencyDetail = response.data;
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
    let param = {
      search: '',
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      accountId: this.authUser?.accountId,
      locationId: this.authUser?.employeeLocation[0]?.locationId,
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
        this.agencyId,
        this.authUser.accountId,
        this.authUser.employeeLocation[0].locationId,
        1,
        150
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
            this.notesList = response?.data?.notesList.map((note: any) => ({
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
        relatedToId: this.agencyId,
        accountName: userDetail?.accountName,
        accountId: this.authUser.accountId,
        locationId: userDetail?.employeeLocation[0].locationId,
        locationName: userDetail?.employeeLocation[0].locationName,
        activityRelatedToId: this.agencyId,
        activityRelatedTo: VenderConstant.relatedTo,
        activityRelatedToName: this.consultancyAgencyDetail?.venderCode,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getNotesList();
        this.fetchActivities();
      } else {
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
            formData.append('UserId', this.authUser.employeeId);
            formData.append('RelatedToId', this.agencyId);
            formData.append('RelatedTo', VenderConstant.relatedTo);
            formData.append('RelatedToName', VenderConstant.relatedToName);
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
        150,
        this.agencyId,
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
            this.vendorDocuments = response.data.documentList;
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

  fetchActivities(): void {
    this.activityService
      .getActivityList(this.agencyId, VenderConstant.relatedTo, 1, 50)
      .subscribe({
        next: (response) => {
          if (response.statusCode === 200) {
            this.activityList = response.data.activityHistoryList;
          } else {
            console.error(
              'Failed to fetch Vender activities:',
              response.message
            );
          }
        },
        error: (error) => {
          console.error('Error fetching Vender activities:', error);
        },
      });
  }
}
