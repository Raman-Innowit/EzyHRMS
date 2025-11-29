import { Component, inject, Inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { catchError, EMPTY, take } from 'rxjs';
import {
  AccountConstant,
  ClientConstant,
  CompanyConstant,
  DocumentConstant,
  EmployeeConstant,
  LeadConstant,
  ProjectConstant,
  TaskConstant,
  UserConstant,
} from 'src/app/core/helpers/constants/common.constant';
import { ActivityService } from 'src/app/core/services/activity/activity.service';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';

@Component({
  selector: 'app-notes-dialog',
  templateUrl: './notes-dialog.component.html',
  styleUrl: './notes-dialog.component.scss',
})
export class NotesDialogComponent {
  noteForm!: FormGroup;
  isSubmitted = false;
  changeAccessType = false;
  Date = new Date();
  private activityService = inject(ActivityService);
  private notesService = inject(NotesService);
  private toaster = inject(ToasterService);
  private router = inject(Router);
  selectedConstant!: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<NotesDialogComponent>
  ) {}

  ngOnInit(): void {
    console.log(this.data);
    this.notesFormInit();
    this.selectedConstant = this.getConstantBasedOnRoute();
  }

  getConstantBasedOnRoute() {
    const currentUrl = this.router.url;
    if (currentUrl.includes('projects')) {
      return ProjectConstant;
    } else if (currentUrl.includes('tasks')) {
      return TaskConstant;
    } else if (currentUrl.includes('clients')) {
      return ClientConstant;
    } else if (currentUrl.includes('accounts')) {
      return AccountConstant;
    } else if (currentUrl.includes('company-list')) {
      return CompanyConstant;
    } else if (currentUrl.includes('employees')) {
      return EmployeeConstant;
    } else if (currentUrl.includes('leads')) {
      return LeadConstant;
    } else if (currentUrl.includes('users')) {
      return UserConstant;
    } else {
      return ProjectConstant;
    }
  }

  private notesFormInit(): void {
    this.noteForm = new FormGroup({
      description: new FormControl(''),
      followupDate: new FormControl(''),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.noteForm.controls;
  }

  close(): void {
    this.dialogRef.close();
  }

  changeAccess() {
    this.changeAccessType = !this.changeAccessType;
  }

  submit(): void {
    this.isSubmitted = true;

    if (this.noteForm.invalid) {
      return;
    }
    let userDetail = JSON.parse(localStorage.getItem('authObj') || '');
    const payload = {
      relatesTo: this.data?.activityRelatedTo,
      relatesToId: this.data.relatedToId,
      relatesToName: this.data.relatedToName,
      noteType: this.changeAccessType ? 'Private' : 'Public',
      noteDescription: this.noteForm.value.description,
      accountId: this.data.accountId,
      accountName: this.data.accountName,
      locationId: this.data.locationId,
      locationName: this.data.locationName,
      userId: userDetail.employeeId,
      nextFollowUpTime: this.noteForm.value.followupDate,
    };

    this.notesService
      .addNote(payload)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200 || response.statusCode === 201) {
            this.dialogRef.close(response);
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
}
