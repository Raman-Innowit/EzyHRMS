import { Component, inject, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { catchError, EMPTY, take } from 'rxjs';
import { routes } from 'src/app/core/helpers/routes/routes';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { environment } from 'src/environments/environment';
import { MatDialog } from '@angular/material/dialog';
import {
  NoteList,
  ProjectDocuments,
} from 'src/app/core/helpers/models/project.model';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import { NotesDialogComponent } from '../../employee/projects/notes-dialog/notes-dialog.component';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { PreviewDialogComponent } from 'src/app/shared/dialogs/preview-dialog/preview-dialog.component';
import { CandidateConstant } from 'src/app/core/helpers/constants/common.constant';
import { CandidateService } from '../candidate.service';
import { ManageCandidateComponent } from '../manage-candidate/manage-candidate.component';
import { ActivityService } from 'src/app/core/services/activity/activity.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-candidate-detail',
  templateUrl: './candidate-detail.component.html',
  styleUrl: './candidate-detail.component.scss',
})
export class CandidateDetailComponent implements OnInit {
  public routes = routes;
  accountId!: string;
  candidateId!: string;
  base64Image: string | ArrayBuffer | null = '';
  candidateDetail: any;
  isLoading: boolean = false;
  apiUrl = environment.apiUrl;
  notesList: NoteList[] = [];
  activityList: any = [];
  totalRecords: number = 0;
  clientDocuments: ProjectDocuments[] = [];
  multipleFiles: File[] = [];
  fileSrc: string[] = [];
  isfile: boolean = false;
  authUser!: LoginUserData;

  private activateRoute = inject(ActivatedRoute);
  private toaster = inject(ToasterService);
  private candidateService = inject(CandidateService);
  private location = inject(Location);
  private dialog = inject(MatDialog);
  private notesService = inject(NotesService);
  private activityService = inject(ActivityService);
  private documentService = inject(DocumentsService);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.activateRoute.params.subscribe((params) => {
      this.candidateId = params['id'];
      if (this.candidateId) {
        this.getCandidateDetails(this.candidateId);
        this.getNotesList();
        this.getDocumentList();
        this.getActivityDetail();
      } else {
        this.location.back();
      }
    });
  }

  private getCandidateDetails(id: string): void {
    this.isLoading = true;
    this.candidateService
      .getCandidateById(id)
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
          this.candidateDetail = response.data;
        } else {
          this.isLoading = false;
          this.toaster.typeError(response.message, 'Error');
          return;
        }
      });
  }
  loadData(event: any) {}

  goBack(): void {
    this.location.back();
  }

  openOutsourceClientModal() {
    this.dialog
      .open(ManageCandidateComponent, {
        width: '700px',
        maxHeight: '70vh',
        disableClose: false,
        data: this.candidateDetail,
      })
      .afterClosed()
      .subscribe((res: Boolean) => {
        if (res) {
          this.getCandidateDetails(this.candidateId);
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
        this.candidateId,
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

  createNote(): void {
    let userDetail = JSON.parse(localStorage.getItem('authObj') || '');
    const dialogRef = this.dialog.open(NotesDialogComponent, {
      width: '500px',
      data: {
        title: 'Add Note',
        submitBtn: 'Create',
        closeBtn: 'Close',
        relatedToId: this.candidateId,
        accountName: userDetail?.accountName,
        accountId: userDetail?.accountId,
        locationId: userDetail?.employeeLocation[0].locationId,
        locationName: userDetail?.employeeLocation[0].locationName,
        activityRelatedToId: this.candidateId,
        activityRelatedTo: CandidateConstant.relatedTo,
        activityRelatedToName: this.candidateDetail?.code,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getNotesList();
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
            let userDetail = JSON.parse(localStorage.getItem('authObj') || '');
            formData.append('userId', userDetail?.employeeId);
            formData.append('RelatedToId', this.candidateId);
            formData.append('RelatedTo', CandidateConstant.relatedTo);
            formData.append('RelatedToName', CandidateConstant.relatedToName);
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
                    this.createDocumentActivity();
                    this.getActivityDetail();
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
        this.candidateId,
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
            this.getActivityDetail();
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

  getActivityDetail() {
    this.activityService
      .getActivityList(this.candidateId, CandidateConstant.relatedTo, 1, 50)
      .subscribe({
        next: (response) => {
          if (response.statusCode === 200) {
            this.activityList = response.data.activityHistoryList;
          } else {
            console.error('Failed to fetch lead activities:', response.message);
          }
        },
        error: (error) => {
          console.error('Error fetching lead activities:', error);
        },
      });
  }

  createDocumentActivity(type?: string) {
    let userDetail = JSON.parse(localStorage.getItem('authObj') || '');
    let description = '';
    if (type == 'Delete') {
      description = ` Document delete by ${userDetail?.employeeName}`;
    } else {
      description = ` Document added by ${userDetail?.employeeName}`;
    }
    let data = {
      activityActionName: type == 'Delete' ? 'DELETE' : 'ADD',
      activityStatus: type == 'Delete' ? 'D' : 'A',
      activityDescription: description,
      activityRelatedToId: this.candidateDetail?.candidateId,
      activityRelatedTo: CandidateConstant.relatedTo,
      activityRelatedToName: this.candidateDetail?.code,
      locationId: userDetail?.employeeLocation[0]?.locationId,
      locationName: userDetail?.employeeLocation[0]?.locationName,
      accountId: userDetail?.accountId,
      accountName: userDetail?.accountName,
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
        }
      });
  }
}
