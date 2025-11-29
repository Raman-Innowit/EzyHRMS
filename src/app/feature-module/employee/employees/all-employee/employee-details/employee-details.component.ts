import { Location } from '@angular/common';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, EMPTY, take } from 'rxjs';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { NoteList, ProjectDocuments } from 'src/app/core/helpers/models/project.model';
import { routes } from 'src/app/core/helpers/routes/routes';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { environment } from 'src/environments/environment';
import { MatDialog } from '@angular/material/dialog';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { DocumentsService } from 'src/app/core/services/documents/documents.service';
import { EmployeeConstant } from 'src/app/core/helpers/constants/common.constant';
import { DepartmentContent } from 'src/app/core/helpers/constants/modals.constants';
import { PreviewDialogComponent } from 'src/app/shared/dialogs/preview-dialog/preview-dialog.component';
import { NotesDialogComponent } from '../../../projects/notes-dialog/notes-dialog.component';
import { EmployeeService } from '../../employee.service';
import { EducationDetails, EmployeeModal } from 'src/app/core/helpers/models/employee.modal';
import { UpdateDesignationComponent } from '../employee-update-dialog/update-designation/update-designation.component';
import { UpdatePersonalInfoComponent } from '../employee-update-dialog/update-personal-info/update-personal-info.component';
import { UpdateEmergencyInfoComponent } from '../employee-update-dialog/update-emergency-info/update-emergency-info.component';
import { UpdateBankDetailComponent } from '../employee-update-dialog/update-bank-detail/update-bank-detail.component';
import { UpdateEducationInfoComponent } from '../employee-update-dialog/update-education-info/update-education-info.component';
import { UpdateExperienceInfoComponent } from '../employee-update-dialog/update-experience-info/update-experience-info.component';
import * as moment from 'moment';
import { MonthlyChartService } from 'src/app/feature-module/monthly-chart/monthly-chart/service/monthly-chart.service';
import { MatTableDataSource } from '@angular/material/table';
import { CommonService } from 'src/app/core/services/common/common.service';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { UpdateExitInfoComponent } from '../employee-update-dialog/update-exit-info/update-exit-info.component';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { Employee } from 'src/app/core/helpers/models/department.model';
import { EditDayChartComponent } from '../../../attendance/employee-daychart/edit-day-chart/edit-day-chart.component';
import { ChartDetails } from 'src/app/core/helpers/models/attendance.model';
import { Activities } from 'src/app/core/helpers/models/common.model';
import { ActivityService } from 'src/app/core/services/activity/activity.service';

@Component({
  selector: 'app-employee-details',
  templateUrl: './employee-details.component.html',
  styleUrl: './employee-details.component.scss',
})
export class EmployeeDetailsComponent implements OnInit {
  assetsList: any[] = [];
  projectsList: any[] = [];
  public routes = routes;
  employeeId!: string;
  id!: string;
  base64Image!: string | ArrayBuffer | null;
  isImageChanged = false;
  authUser!: LoginUserData;
  notesList: NoteList[] = [];
  employeeDetails!: EmployeeModal;
  multipleFiles: File[] = [];
  isSuccess = false;
  employeesDocuments: ProjectDocuments[] = [];
  employeesActivities: Activities[] = [];
  employeeList: Employee[] = [];
  fileSrc: string[] = [];
  todayDate = new Date();
  totalRecords!: number;
  isfile: boolean = false;
  apiUrl = environment.apiUrl;
  public totalData = 0;
  activeTab = 'overview';
  chartList = new MatTableDataSource<ChartDetails>();

  private activateRoute = inject(ActivatedRoute);
  public router = inject(Router);
  private toaster = inject(ToasterService);
  private employeeService = inject(EmployeeService);
  private location = inject(Location);
  private notesService = inject(NotesService);
  private documentService = inject(DocumentsService);
  private monthlyChartService = inject(MonthlyChartService);
  public commonService = inject(CommonService);
  public dropdownService = inject(DropdownService);
  public activityService = inject(ActivityService);
  readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);

    this.activateRoute.params.subscribe((params) => {
      const employeeId = params['id'];
      this.employeeId = employeeId;
      if (this.employeeId) {
        this.getEmployeeDetails(this.employeeId);
        this.fetchActivities();
      }
    });
    this.getAssetsListById(this.employeeId);
    this.getProjectsListById(this.employeeId);
  }

  fetchActivities(): void {
    this.activityService
      .getActivityList(this.employeeId, EmployeeConstant.relatedTo, 1, 50)
      .subscribe({
        next: (response) => {
          if (response.statusCode === 200) {
            this.employeesActivities = response.data.activityHistoryList;
          } else {
            console.error('Failed to fetch lead activities:', response.message);
          }
        },
        error: (error) => {
          console.error('Error fetching lead activities:', error);
        },
      });
  }

  private getEmployeeList(): void {
    this.dropdownService
      .getEmployeeList(
        this.employeeDetails.accountId,
        this.employeeDetails.locationId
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
            this.employeeList = response.data;
          }
        }
      });
  }

  getEmployeeDetails(id: string): void {
    this.employeeService
      .getEmployeeById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.employeeDetails = response.data;
            if (this.employeeDetails?.fileData) {
              this.base64Image = `data:image/jpeg;base64,${this.employeeDetails?.fileData}`;
            } else {
              this.base64Image = 'assets/img/profiles/avatar-2.jpg';
            }
          }
        }
      });
  }

  private getEmployeeDailyChart(): void {
    const month = new Date().getMonth();
    const year = new Date().getFullYear();
    let firstDate: any = new Date(year, month);
    let lastDate: any = new Date(year, month + 1, 0);
    let data = {
      first: firstDate,
      last: lastDate,
    };
    const payload = {
      employeeID: this.employeeId,
      startDate: data?.first ? moment(data.first).format('YYYY-MM-DD') : null,
      endDate: data?.last ? moment(data.last).format('YYYY-MM-DD') : null,
    };

    this.monthlyChartService
      .getEmployeeChartDetails(payload)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.chartList.data = response.data;
            this.totalData = response.data.length;
            this.chartList.paginator?.firstPage();
          }
        }
      });
  }

  getNotesList(): void {
    this.notesList = [];
    this.notesService
      .getAllNotes(
        this.employeeId,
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

  downloadPayslip(): void {
    const data = document.getElementById('pdf-content');
    if (data) {
      html2canvas(data).then((canvas) => {
        const imgWidth = 208;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        const contentDataURL = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const position = 0;
        pdf.addImage(contentDataURL, 'PNG', 0, position, imgWidth, imgHeight);
        pdf.save('salarySlip.pdf');
      });
    }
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
    formData.append('EmployeeId', this.employeeId);
    formData.append('ProfilePicture', file);
    formData.append('UserId', this.authUser.employeeId);
    formData.append('IsImageUpdate', 'true');
    formData.append('FileData', file);

    // API call to update the profile data
    this.employeeService
      .UpdatePersonalInformation(formData)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (res && res.message) {
          if (res.statusCode === 200) {
            this.getEmployeeDetails(this.employeeId);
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
        relatedToId: this.employeeId,
        accountName: this.authUser.accountName,
        accountId: this.authUser.accountId,
        locationId: this.authUser.employeeLocation[0].locationId,
        locationName: this.authUser.employeeLocation[0].locationName,
        activityRelatedToId: this.employeeId,
        activityRelatedTo: EmployeeConstant.relatedTo,
        activityRelatedToName: this.employeeDetails?.employeeCode,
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

            formData.append('RelatedToId', this.employeeId);
            formData.append('UserId', this.authUser.employeeId);
            formData.append('RelatedTo', EmployeeConstant.relatedTo);
            formData.append('RelatedToName', EmployeeConstant.relatedToName);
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

  private getDocumentList(): void {
    this.documentService
      .getDocumentList(
        1,
        50,
        this.employeeId,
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
            this.employeesDocuments = response.data.documentList;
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
      disableClose: true,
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

  editDepartmentDetails(): void {
    const dialogRef = this.dialog.open(UpdateDesignationComponent, {
      width: '800px',
      disableClose: true,
      data: {
        title: `Department Details`,
        submitBtn: 'Save',
        closeBtn: 'Close',
        data: this.employeeDetails,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('updated', 'UPDATE', 'Department');
        this.getEmployeeDetails(this.employeeId);
      }
    });
  }

  openPersonalInfoDialog() {
    const dialogRef = this.dialog.open(UpdatePersonalInfoComponent, {
      width: '70vw',
      minHeight: '200px',
      maxHeight: '70vh',
      disableClose: true,
      data: {
        title: `Personal Details`,
        submitBtn: 'Save',
        closeBtn: 'Close',
        data: this.employeeDetails,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('updated', 'UPDATE', 'Personal-information');
        this.getEmployeeDetails(this.employeeId);
      }
    });
  }

  openEmergencyInfoDialog() {
    const dialogRef = this.dialog.open(UpdateEmergencyInfoComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: `Emergency Information`,
        submitBtn: 'Save',
        closeBtn: 'Close',
        data: this.employeeDetails,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('updated', 'UPDATE', 'Emergency-information');
        this.getEmployeeDetails(this.employeeId);
      }
    });
  }

  openBankDetailDialog() {
    const dialogRef = this.dialog.open(UpdateBankDetailComponent, {
      width: '800px',
      minHeight: '400px',
      disableClose: true,
      maxHeight: '75vh',
      data: {
        title: `Bank Information`,
        submitBtn: 'Save',
        closeBtn: 'Close',
        data: this.employeeDetails,
        disableClose: true,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('updated', 'UPDATE', 'Bank-information');
        this.getEmployeeDetails(this.employeeId);
      }
    });
  }

  openEducationInfoDialog() {
    const dialogRef = this.dialog.open(UpdateEducationInfoComponent, {
      width: '70vw',
      disableClose: true,
      data: {
        title: `Add Education Details`,
        submitBtn: 'Submit',
        closeBtn: 'Close',
        isEdit: false,
        data: this.employeeDetails,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('added', 'ADD', 'Education-details');
        this.getEmployeeDetails(this.employeeId);
      }
    });
  }

  updateEducationInfoDialog(data: EducationDetails) {
    const dialogRef = this.dialog.open(UpdateEducationInfoComponent, {
      width: '50vw',
      disableClose: true,
      data: {
        title: `Update Education Details`,
        submitBtn: 'Update',
        closeBtn: 'Close',
        isEdit: true,
        data: data,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('updated', 'UPDATE', 'Education-details');
        this.getEmployeeDetails(this.employeeId);
      }
    });
  }

  openExperienceInfoDialog() {
    const dialogRef = this.dialog.open(UpdateExperienceInfoComponent, {
      width: '70vw',
      disableClose: true,
      data: {
        title: `Add Experience Details`,
        submitBtn: 'Submit',
        closeBtn: 'Close',
        isEdit: false,
        data: this.employeeDetails,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('added', 'ADD', 'Experience-details');
        this.getEmployeeDetails(this.employeeId);
      }
    });
  }

  updateExperienceInfoDialog(data: EducationDetails) {
    const dialogRef = this.dialog.open(UpdateExperienceInfoComponent, {
      width: '50vw',
      disableClose: true,
      data: {
        title: `Update Experience Details`,
        submitBtn: 'Update',
        closeBtn: 'Close',
        isEdit: true,
        data: data,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('updated', 'UPDATE', 'Experience-details');
        this.getEmployeeDetails(this.employeeId);
      }
    });
  }

  openDeleteEducationDialog(id: string, flag: string): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: `Delete Record`,
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        if (flag === 'Education') {
          this.deleteEducationRecord(id);
        } else {
          this.deleteExperienceRecord(id);
        }
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  deleteEducationRecord(id: string): void {
    this.employeeService
      .deleteEducationRecord(id, this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.createActivity('deleted', 'DELETE', 'Education-record');
            this.getEmployeeDetails(this.employeeId);
            this.toaster.typeSuccess(response.message, 'Success');
          } else {
            this.toaster.typeError(response.message, 'Error');
            return;
          }
        }
      });
  }

  deleteExperienceRecord(id: string): void {
    this.employeeService
      .deleteExperienceRecord(id, this.authUser.employeeId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.createActivity('deleted', 'DELETE', 'Experience-record');
            this.getEmployeeDetails(this.employeeId);
            this.toaster.typeSuccess(response.message, 'Success');
          } else {
            this.toaster.typeError(response.message, 'Error');
            return;
          }
        }
      });
  }

  addExitInfo(): void {
    const dialogRef = this.dialog.open(UpdateExitInfoComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: `Exit Information`,
        submitBtn: 'Submit',
        closeBtn: 'Close',
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('added', 'ADD', 'Exit-information');
        this.getEmployeeDetails(this.employeeId);
      }
    });
  }

  openExitInfoDialog(): void {
    const dialogRef = this.dialog.open(UpdateExitInfoComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: `Exit Information`,
        submitBtn: 'Update',
        closeBtn: 'Close',
        data: this.employeeDetails,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('updated', 'UPDATE', 'Exit-information');
        this.getEmployeeDetails(this.employeeId);
      }
    });
  }

  getEmployee(id: string): void { }

  tabChange(data: string): void {
    this.activeTab = data;
    switch (this.activeTab) {
      case 'notes':
        this.getNotesList();
        break;
      case 'documents':
        this.getDocumentList();
        break;
      case 'monthlyChart':
        this.getEmployeeDailyChart();
        break;
      case 'paySlip':
        this.getEmployeeList();
        break;
    }
  }

  editDayChart(data: ChartDetails): void {
    const dialogRef = this.dialog.open(EditDayChartComponent, {
      width: '500px',
      disableClose: true,
      data: {
        title: 'Edit Day Chart',
        submitBtn: 'Update',
        closeBtn: 'Close',
        chartData: data,
        employeeId: this.authUser.employeeId,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createActivity('updated', 'UPDATE', 'Day-chart');
        this.getEmployeeDetails(this.employeeId);
      } else {
        console.log('Dialog was closed without adding a department.');
      }
    });
  }

  createActivity(status: string, action: string, type: string): void {
    let description = `${type} ${status} by ${this.authUser?.employeeName}`;

    let data = {
      activityActionName: action,
      activityStatus: action === 'ADD' ? 'S' : action.charAt(0),
      activityDescription: description,
      activityRelatedToId: this.employeeId,
      activityRelatedTo: EmployeeConstant.relatedTo,
      activityRelatedToName: this.employeeDetails.employeeCode,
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
  getAssetsListById(id: string) {
    this.employeeService
      .getAssetsListById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.assetsList = response?.data;
          }
        }
      });
  }
  getProjectsListById(id: string) {
    this.employeeService
      .getProjectsListById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.projectsList = response?.data;
          }
        }
      });
  }

  onIpSettingChange(event: any) {
    this.updateRestriction(event.target.checked);
    // const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
    //   width: '500px',
    //   data: {
    //     title: `Are you sure to ${event.target.checked ? 'Add' : 'Remove'} Restrictions from THis employee`,
    //     submitBtn: 'Save',
    //     closeBtn: 'Close',
    //   },
    // });

    // dialogRef.afterClosed().subscribe((result) => {
    //   if (result) {
      
    //   } else {

    //   }
    // });
  }

  updateRestriction(event: boolean) {
    let data = {
      employeeId: this.employeeId,
      ipRestriction: event == true ? 'Y' : 'N'
    }
    this.employeeService.updateIPRestriction(data).subscribe(res => {
     if(res?.statusCode<399){
      this.toaster.typeSuccess('IPRestriction settings update Successfully ');
      this.getEmployeeDetails(this.employeeId);
     }else{
      this.toaster.typeError(res?.message);
     }
    })
  }

}
