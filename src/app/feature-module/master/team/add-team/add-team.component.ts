import { Component, Inject, OnInit } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormControl,
  FormBuilder,
} from '@angular/forms';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MasterService } from '../../master.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-add-team',
  templateUrl: './add-team.component.html',
  styleUrl: './add-team.component.scss',
})
export class AddTeamComponent implements OnInit {
  public addTeamForm!: FormGroup;
  authUser!: LoginUserData;
 
  constructor(
    private fb: FormBuilder,
    private toast: ToasterService,
    private masterService: MasterService,
    public dialogRef: MatDialogRef<AddTeamComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.createForm();
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    // if (this.data?.teamId) {
    //   this.addTeamForm.patchValue({
    //     teamName: this.data.teamName,
    //     isActive: this.data.isActive,
    //   });
    // }
  }
  createForm(): void {
    this.addTeamForm = this.fb.group({
      teamName: [this.data?.teamName || ''],
      isActive: [this.data ? !this.data?.isActive ? false : true : true, [Validators.required]],
    });
  }

  submit() {
    if (this.addTeamForm.invalid) {
      this.addTeamForm.markAllAsTouched();
      return;
    }
    const localData = JSON.parse(localStorage.getItem('authObj') || '{}');
    const teamData = {
      userId: localData?.employeeId,
      teamId: this.data?.teamId || '',
      teamName: this.addTeamForm.value?.teamName,
      isActive: this.addTeamForm.value?.isActive,
      edit: this.data?.teamId ? 1 : 0,
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
    };

    this.masterService
      .addTeam(teamData)
      .pipe(
        catchError((error) => {
          alert(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode === 200 || res?.statusCode === 201) {
          this.toast.typeSuccess(
            res.data ? res.data.message : res.message,
            'Success'
          );
          this.dialogRef.close(true);
        } else {
          this.toast.typeError(
            res.data ? res.data.message : res.message,
            'Error'
          );
        }
      });
  }
}
