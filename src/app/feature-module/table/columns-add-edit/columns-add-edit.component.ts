import { Component, inject, Inject, OnInit } from '@angular/core';
import {FormGroup, UntypedFormBuilder } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { TableService } from '../table.service';
import { Validators } from 'ngx-editor';
@Component({
  selector: 'app-columns-add-edit',
  templateUrl: './columns-add-edit.component.html',
  styleUrl: './columns-add-edit.component.scss'
})
export class ColumnsAddEditComponent implements OnInit {
  columnForm!: FormGroup;
  private toaster = inject(ToasterService);
  isEdit = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<ColumnsAddEditComponent>,
    public tableService: TableService,
    private fb:UntypedFormBuilder
  ) {}

  ngOnInit(): void {
    this.createForm();
  }


  private createForm(): void {
    this.columnForm = this.fb.group({
      columnHeader:['',Validators.required],
      columnName:['',Validators.required],
      operator:['',Validators.required],
      sequence:['',Validators.required],
      isActive: ['',Validators.required],
    });
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    if (this.columnForm.invalid) {
      return;
    }

    const departmentPayload = {
    };
    // this.tableService
    //   .addColoumns(departmentPayload)
    //   .pipe(
    //     catchError((error: any) => {
    //       return EMPTY;
    //     }),
    //     take(1)
    //   )
    //   .subscribe((response: any) => {
    //     if (response && response.message) {
    //       if (response.statusCode === 200 || response.statusCode === 201) {
    //         this.dialogRef.close(response);
    //         this.toaster.typeSuccess(response.data.message, 'Success');
    //       } else {
    //         this.toaster.typeError(response.data.message, 'Error');
    //         return;
    //       }
    //     }
    //   });
  }
}
