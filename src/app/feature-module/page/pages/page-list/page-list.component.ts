import { Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import {
  FormGroup,
  Validators,
  FormControl,
  UntypedFormGroup,
  UntypedFormBuilder,
  ValidatorFn,
  AbstractControl,
  FormBuilder,
} from '@angular/forms';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Pages } from 'src/app/core/core.index';
import { PagesService } from '../pages.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-page-list',
  templateUrl: './page-list.component.html',
  styleUrl: './page-list.component.scss',
})
export class PageListComponent implements OnInit {
  public addPageForm!: FormGroup;
  public listData: any;
  authUser!: LoginUserData;
  tittle: string = 'Add Page';
  constructor(
    private fb: FormBuilder,
    private toast: ToasterService,
    private PageService: PagesService,
    public dialogRef: MatDialogRef<PageListComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Pages | any
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.createForm();
  }

  private createForm(): void {
    this.addPageForm = this.fb.group({
      name: new FormControl(this.data?.name || '', [Validators.required]),
      order: new FormControl(this.data?.order || '', [Validators.required]),
      code: new FormControl(this.data?.code || '', [Validators.required]),
      isActive: new FormControl(
        this.data?.id
          ? !this.data?.isActive
            ? 'inactive'
            : 'active'
          : 'active',
        [Validators.required]
      ),
    });
  }

  submit() {
    if (this.addPageForm.invalid) {
      this.addPageForm.markAllAsTouched();
      return;
    }
    const pageData = {
      id: this.data?.id || '',
      pageId: this.data?.parentId || '',
      name: this.addPageForm.value?.name,
      code: this.addPageForm.value?.code,
      order: this.addPageForm.value?.order,
      edit: this.data?.id ? 1 : 0,
      isActive: this.addPageForm.value?.isActive == 'active' ? true : false,
      userId: this.authUser.employeeId,
    };

    this.PageService.addAction(pageData)
      .pipe(
        catchError((error) => {
          alert(error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 399) {
          this.toast.typeSuccess(res?.message);
          this.dialogRef.close(pageData);
        } else {
          this.toast.typeError(res?.message, 'Error');
        }
      });
  }
  onClose(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    // Handle save logic here
    this.dialogRef.close({ success: true });
  }
}
