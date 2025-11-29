import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-preview-dialog',
  templateUrl: './preview-dialog.component.html',
  styleUrl: './preview-dialog.component.scss',
})
export class PreviewDialogComponent implements OnInit {
  filePrefix!: string;
  userData!: LoginUserData;
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<PreviewDialogComponent>
  ) {}
  ngOnInit(): void {
    const extension = this.data.file.documentExtension.split('.')[1];
    this.filePrefix = `data:${
      extension === 'pdf' ? 'application' : 'image'
    }/${extension};base64,`;
  }

  close() {
    this.dialogRef.close();
  }
}
