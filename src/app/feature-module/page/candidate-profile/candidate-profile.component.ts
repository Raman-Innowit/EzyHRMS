import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, EMPTY, take } from 'rxjs';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import {
  NoteList,
  ProjectDocuments,
} from 'src/app/core/helpers/models/project.model';
import { routes } from 'src/app/core/helpers/routes/routes';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { environment } from 'src/environments/environment';
import { MatDialog } from '@angular/material/dialog';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import {
  CandidateConstant,
  EmployeeConstant,
} from 'src/app/core/helpers/constants/common.constant';
import { DepartmentContent } from 'src/app/core/helpers/constants/modals.constants';
import { PreviewDialogComponent } from 'src/app/shared/dialogs/preview-dialog/preview-dialog.component';
import { MonthlyChartService } from 'src/app/feature-module/monthly-chart/monthly-chart/service/monthly-chart.service';
import { MatTableDataSource } from '@angular/material/table';
import { CommonService } from 'src/app/core/services/common/common.service';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { ChartDetails } from 'src/app/core/helpers/models/attendance.model';
import { Activities } from 'src/app/core/helpers/models/common.model';
import { ActivityService } from 'src/app/core/services/activity/activity.service';
import { NotesDialogComponent } from '../../employee/projects/notes-dialog/notes-dialog.component';

import { CandidateAppInfoService } from 'src/app/core/services/candidate-app-info/candidate-app-info.service';
import {
  CandidateRecord,
  DocumentItem,
} from 'src/app/core/helpers/constants/candidate.constant';
import { CandidateDialogComponent } from './candidate-dialog/candidate-dialog.component';
import { AccountLocationDropDown } from 'src/app/core/helpers/models/account.model';

@Component({
  selector: 'app-candidate-profile',
  templateUrl: './candidate-profile.component.html',
  styleUrl: './candidate-profile.component.scss',
})
export class CandidateProfileComponent {
  assetsList: any[] = [];
  projectsList: any[] = [];
  public routes = routes;
  candidateId!: string;
  id!: string;
  remarks!: string;
  locationName!: string;
  documentId!: string;
  base64Image!: string | ArrayBuffer | null;
  isImageChanged = false;
  authUser!: LoginUserData;
  notesList: NoteList[] = [];
  candidateDetails!: CandidateRecord;
  multipleFiles: File[] = [];
  isSuccess = false;
  candidateDocuments: ProjectDocuments[] = [];
  candidateActivities: Activities[] = [];
  locationList: AccountLocationDropDown[] = [];
  fileSrc: string[] = [];
  todayDate = new Date();
  totalRecords!: number;
  isfile: boolean = false;
  apiUrl = environment.apiUrl;
  public totalData = 0;
  activeTab = 'overview';
  chartList = new MatTableDataSource<ChartDetails>();
  uploadedDocuments: { [key: string]: File } = {};
  base64Documents: { [key: string]: string } = {};

  requiredDocuments = [
    // Personal
    {
      key: 'Photo',
      label: 'Photograph',
      category: 'Personal',
      remark: 'JPG/PNG format',
    },
    {
      key: 'Signature',
      label: 'Signature',
      category: 'Personal',
      remark: 'JPG/PNG format',
    },

    // Identity
    {
      key: 'AadharFront',
      label: 'Aadhar Card (Front)',
      category: 'Identity',
      remark: 'PDF/JPG/PNG',
    },
    {
      key: 'AadharBack',
      label: 'Aadhar Card (Back)',
      category: 'Identity',
      remark: 'PDF/JPG/PNG',
    },
    {
      key: 'PAN',
      label: 'PAN Card',
      category: 'Identity',
      remark: 'PDF/JPG/PNG',
    },
    {
      key: 'BankProof',
      label: 'Bank Proof (Passbook or Cancelled Cheque)',
      category: 'Identity',
      remark: 'PDF/JPG/PNG',
    },

    // Education
    {
      key: 'HighSchoolCertificate',
      label: 'High School Certificate / Diploma',
      category: 'Education',
      remark: 'PDF format',
    },
    {
      key: 'DegreeCertificate',
      label: 'College or University Degree',
      category: 'Education',
      remark: 'PDF format',
    },

    // Experience
    {
      key: 'Resume/CV',
      label: 'Resume / CV',
      category: 'Experience',
      remark: 'PDF format',
    },
    {
      key: 'ResignationLetter',
      label: 'Resignation Letter',
      category: 'Experience',
      remark: 'PDF format',
    },
    {
      key: 'AcceptanceLetter',
      label: 'Acceptance Letter / Joining Letter',
      category: 'Experience',
      remark: 'PDF format',
    },
    {
      key: 'SalarySlip',
      label: 'Salary Slip',
      category: 'Experience',
      remark: 'PDF format',
    },
  ];

  public router = inject(Router);
  private toaster = inject(ToasterService);
  private candidateAppInfoService = inject(CandidateAppInfoService);
  private location = inject(Location);
  private notesService = inject(NotesService);
  private documentService = inject(DocumentsService);
  public commonService = inject(CommonService);
  public dropdownService = inject(DropdownService);
  public activityService = inject(ActivityService);
  readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    this.getLocations();
    this.candidateId = this.authUser.employeeId;
    if (this.candidateId) {
      this.getCandidateDetails(this.candidateId);
      this.fetchActivities();
    }
  }

  private getLocations(): void {
    const lookupId = 'C68E1B06-35A8-4400-8B10-3B3D1FAF23C9';
    this.dropdownService
      .getLocationList(lookupId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.locationList = response.data;
        }
      });
  }

  fetchActivities(): void {
    this.activityService
      .getActivityList(this.candidateId, CandidateConstant.relatedTo, 1, 50)
      .subscribe({
        next: (response) => {
          if (response.statusCode === 200) {
            this.candidateActivities = response.data.activityHistoryList;
          } else {
            console.error('Failed to fetch lead activities:', response.message);
          }
        },
        error: (error) => {
          console.error('Error fetching lead activities:', error);
        },
      });
  }

  getCandidateDetails(id: string): void {
    this.candidateAppInfoService
      .getCandidateDetailById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.candidateDetails = response.data;
            this.locationName =
              this.locationList.find(
                (x) => x.locationId === this.candidateDetails.locationId
              )?.locationName ?? '';
            if (this.candidateDetails?.fileData) {
              this.base64Image = `data:image/jpeg;base64,${this.candidateDetails?.fileData}`;
            } else {
              this.base64Image = 'assets/img/profiles/avatar-2.jpg';
            }
          }
        }
      });
  }

  // In your component.ts
  getAcceptString(remark: string): string {
    if (!remark) return '';

    remark = remark.toLowerCase();

    // Map keywords to accept mime types
    const acceptMap: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      pdf: 'application/pdf',
      // Add more if needed
    };

    // Extract formats from remark like 'JPG/PNG format' or 'PDF format'
    // This regex grabs words like jpg, png, pdf ignoring case
    const formats = remark.match(/pdf|jpe?g|png/g);

    if (!formats || formats.length === 0) {
      // default accept all common docs
      return 'image/jpeg,image/png,image/jpg,application/pdf';
    }

    // Map formats to mime types
    const mimeTypes = formats.map((f) => acceptMap[f]).filter(Boolean); // remove undefined

    // Join unique mime types with comma
    return Array.from(new Set(mimeTypes)).join(',');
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
    formData.append('CandidateId', this.candidateId);
    formData.append('ProfilePicture', file);

    // API call to update the profile data
    this.candidateAppInfoService
      .updateCandidateProfileImage(formData)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (res && res.message) {
          if (res.statusCode === 200) {
            this.getCandidateDetails(this.candidateId);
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
      disableClose: true,
      data: {
        title: 'Add Note',
        submitBtn: 'Create',
        closeBtn: 'Close',
        relatedToId: this.candidateId,
        accountName: this.authUser.accountName,
        accountId: this.authUser.accountId,
        locationId: this.authUser.employeeLocation[0].locationId,
        locationName: this.authUser.employeeLocation[0].locationName,
        activityRelatedToId: this.candidateId,
        activityRelatedTo: CandidateConstant.relatedTo,
        activityRelatedToName: this.candidateDetails?.code,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('Added', 'ADD', 'note');
        this.getNotesList();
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

            formData.append('RelatedToId', this.candidateId);
            formData.append('UserId', this.authUser.employeeId);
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
                    this.isSuccess = response.data.success;
                    this.createActivity('added', 'ADD', 'Document');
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

  getDocumentList(): void {
    this.candidateAppInfoService
      .getCandidateDocumentList(1, 50, this.candidateId)
      .pipe(
        catchError((error: any) => {
          console.error('Error fetching documents:', error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        const docList: any[] = Array.isArray(
          response?.data?.camdidateDocumentList
        )
          ? response.data.camdidateDocumentList
          : [];

        this.candidateDocuments = [];
        docList.forEach((doc: any) => {
          const index = Number(doc.candidateDocType);
          if (
            !isNaN(index) &&
            index >= 0 &&
            index < this.requiredDocuments.length
          ) {
            this.candidateDocuments[index] = doc;
          }
        });
      });
  }

  convertToNumber(value: string): number {
    return Number(value);
  }

  openDeleteDialog(id: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: `Delete Document`,
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.removeFile(id);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  editCandidate(data: any): void {
    const dialogRef = this.dialog.open(CandidateDialogComponent, {
      width: '70vw',
      height: '80vh',
      disableClose: true,
      data: {
        title: `Update Candidate`,
        submitBtn: 'Update',
        closeBtn: 'Close',
        candidateDetails: data,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.getCandidateDetails(this.candidateId);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  onRemoveMultiple(id: string): void {
    this.candidateAppInfoService
      .deleteCandidateDocumentRecordByDocumentId(id)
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
      activityRelatedToId: this.candidateId,
      activityRelatedTo: EmployeeConstant.relatedTo,
      activityRelatedToName: this.candidateDetails.code,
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
          this.fetchActivities();
        } else {
          this.toaster.typeError(res?.message);
        }
      });
  }

  onFileSelect(event: Event, key: string, documentTypeIndex: number): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.uploadedDocuments[key] = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.base64Documents[key] = reader.result as string; // base64 string
      };
      reader.readAsDataURL(file); // Generates base64: data:*/*;base64,...

      const formData = new FormData();
      formData.append('documents.documentFile', file);
      formData.append('documents.documentType', documentTypeIndex.toString());

      // Append other fields
      formData.append('candidateId', this.candidateId);
      formData.append('documentId', this.documentId || '');
      formData.append('remarks', this.remarks || '');

      this.candidateAppInfoService
        .upsertCandidateDocumentRecord(formData)
        .pipe(
          catchError((error: any) => {
            this.toaster.typeError('Upload failed.');
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((response: any) => {
          if (response && response.message) {
            if (response.statusCode < 400) {
              this.toaster.typeSuccess(response.message);
              this.getDocumentList();
            } else {
              this.toaster.typeError(response.message);
            }
          }
        });
    }
  }

  previewDocument(file: ProjectDocuments) {
    const dialogRef = this.dialog.open(PreviewDialogComponent, {
      width: '90vw',
      height: '90vh',
      disableClose: true,
      data: {
        title: 'Preview',
        file: file,
        submitBtn: DepartmentContent.SUBMIT,
        closeBtn: DepartmentContent.CLOSE,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Handle result if needed
      }
    });
  }

  downloadDoc(file: any): void {
    if (!file?.fileData) {
      this.toaster.typeError('No file data available.');
      return;
    }

    // Convert base64 or binary to Blob
    const byteCharacters = atob(file.fileData);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: file.documentMimeType });

    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.documentFileName || 'downloaded_file';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  removeFile(id: string) {
    if (id)
      this.candidateAppInfoService
        .deleteCandidateDocumentRecordByDocumentId(id)
        .pipe(
          catchError((error: any) => {
            return EMPTY;
          }),
          take(1)
        )
        .subscribe((response: any) => {
          if (response && response.message) {
            if (response.statusCode < 399) {
              this.getDocumentList();
              this.toaster.typeSuccess(response.message);
            } else {
              this.toaster.typeError(response?.message);
            }
          }
        });
  }

  submitDocs(): void {
    const formData = new FormData();

    this.requiredDocuments.forEach((doc, index) => {
      const file = this.uploadedDocuments[doc.key];
      if (file) {
        // Append file using array-like naming
        formData.append(`documents[${index}].documentFile`, file);
        formData.append(`documents[${index}].documentType`, index.toString());
      }
    });

    // Append other fields
    formData.append('candidateId', this.candidateId);
    formData.append('documentId', this.documentId || '');
    formData.append('remarks', this.remarks || '');

    this.candidateAppInfoService
      .saveAndUpdateCandidateDocument(formData)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode < 399) {
            this.toaster.typeSuccess(response.message);
          } else {
            this.toaster.typeError(response?.message);
          }
        }
      });
  }
}
