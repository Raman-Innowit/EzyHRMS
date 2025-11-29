import { Component, inject, Inject } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { AddTeam, MasterTeam } from 'src/app/core/helpers/models/team.model';
import { AccountService } from 'src/app/core/services/account/account.service';
import { TeamsService } from 'src/app/core/services/teams/teams.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';

@Component({
  selector: 'app-sprint-meeting-dialog',
  templateUrl: './sprint-meeting-dialog.component.html',
  styleUrl: './sprint-meeting-dialog.component.scss',
})
export class SprintMeetingDialogComponent {
  teamForm!: FormGroup;
  teamId!: string;
  teamData!: AddTeam;
  authUser!: LoginUserData;
  masterTeamList: MasterTeam[] = [];

  private teamService = inject(TeamsService);
  private accountService = inject(AccountService);
  private toaster = inject(ToasterService);
  isEdit = false;
  teamName!: string;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<SprintMeetingDialogComponent>
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getMasterTeams();
    if (this.data.id) {
      this.isEdit = true;
      this.getTeamById(this.data.id);
    }
    this.teamFormInit();
  }

  private getTeamById(id: string): void {
    this.accountService
      .getAccountTeamById(id)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.teamData = response.data;
            this.teamForm.patchValue({
              teamName: this.teamData.teamId,
              isActive: this.teamData.isActive,
            });

            if (this.teamData.teamId) {
              this.teamForm.get('teamName')?.disable();
            } else {
              this.teamForm.get('teamName')?.enable();
            }
          }
        }
      });
  }

  private teamFormInit(team?: any): void {
    this.teamForm = new FormGroup({
      teamName: new FormControl(''),
      isActive: new FormControl(''),
    });
  }

  private getMasterTeams(): void {
    this.teamService
      .getAllTeams()
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.masterTeamList = response.data;
          }
        }
      });
  }

  getTeamName(id: string): void {
    const team = this.masterTeamList.find((x) => x.teamId === id);
    this.teamName = team ? team.teamName : '';
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    if (this.teamForm.invalid) {
      return;
    }

    this.getTeamName(
      this.teamForm.value.teamName
        ? this.teamForm.value.teamName
        : this.teamData.teamId
    );

    const teamPayload = {
      id: this.data.id ? this.data.id : null,
      teamId: this.teamForm.value.teamName
        ? this.teamForm.value.teamName
        : this.teamData.teamId,
      teamName: this.teamName,
      accountId: this.data.accountId ? this.data.accountId : '',
      locationId: this.data.locationId ? this.data.locationId : '',
      edit: this.data.id ? 1 : 0,
      isActive: this.teamForm.value.isActive,
      userId: this.authUser.employeeId,
    };
    this.accountService
      .addAccountTeam(teamPayload)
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
