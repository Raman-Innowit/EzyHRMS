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
import { PageAction } from 'src/app/core/core.index';
import { PagesService } from '../pages.service';

@Component({
  selector: 'app-page-modal',
  templateUrl: './page-modal.component.html',
  styleUrls: ['./page-modal.component.scss'],
})
export class PageModalComponent implements OnInit {
  public generalValueForm!: FormGroup;
  public title: string = 'Add Action';

  constructor(
    private fb: FormBuilder,
    private toast: ToasterService,
    private pageService: PagesService,
    public dialogRef: MatDialogRef<PageModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: PageAction | any
  ) {}

  ngOnInit(): void {
    this.createForm();
  }

  private createForm(): void {
    this.generalValueForm = this.fb.group({
      name: [this.data?.name || '', Validators.required],
      isActive: new FormControl(
        this.data ? (!this.data?.isActive ? 'inactive' : 'active') : 'active',
        [Validators.required]
      ),

      // order: [this.data?.order || '', Validators.required]
    });
  }

  submit(): void {
    if (this.generalValueForm.invalid) {
      this.generalValueForm.markAllAsTouched();
      this.toast.typeError('Please fill out all required fields');
      return;
    }

    const pageData = {
      id: this.data?.id || '',
      name: this.generalValueForm.get('name')?.value,
      isActive:
        this.generalValueForm.value?.isActive == 'active' ? true : false,
    };

    this.pageService
      .addPage(pageData)
      .pipe(
        take(1),
        catchError((error) => {
          this.toast.typeError('An error occurred while saving the data');
          console.error(error);
          return EMPTY;
        })
      )
      .subscribe((res: any) => {
        if (res?.statusCode < 400) {
          this.toast.typeSuccess('Page saved successfully');
          this.dialogRef.close(true);
        } else {
          this.toast.typeError('Failed to save action');
        }
      });
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
