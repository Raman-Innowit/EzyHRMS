import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { FileInfo } from '../fileInfo';
import { EditorConfig } from 'src/app/shared/editor.config';
@Component({
  selector: 'app-leads-notification',
  templateUrl: './leads-notification.component.html',
  styleUrl: './leads-notification.component.scss'
})

export class LeadsNotificationComponent implements OnInit {
  tabIndex:number = 0;
  editorConfig= EditorConfig;
  files: any = [];
  fileData: any[] = [];
  extension: string = '';
  fileType: string = '';
constructor(
  public dialogRef: MatDialogRef<LeadsNotificationComponent>,
  @Inject(MAT_DIALOG_DATA) public data: any,
  private fb: UntypedFormBuilder,
){}

ngOnInit() {}

fileBrowseHandler(files?: any) {
  for (let file of files?.files) {
    this.files.push(file);
  }
  this.getFileInfo();
}
getFileInfo() {
  this.fileData = [];
  for (let i = 0; i < this.files.length; i++) {
    const reader = new FileReader();
    this.extension = this.files[i].name.split('.').pop().toLowerCase();
    this.fileType = this.files[i].type;
    reader.onload = (ev: ProgressEvent<FileReader>) => {
      const fileInfo = new FileInfo();
      fileInfo.src = ev?.target?.result?.toString();
      fileInfo.extension = this.extension;
      fileInfo.name = this.files[i].name;
      fileInfo.fileType = this.fileType;
      this.fileData.push(fileInfo);
    }
    reader.readAsDataURL(this.files[i]);
  };
}


formatBytes(bytes: number) {
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  if (bytes === 0) return 'n/a'
  const value = Math.floor(Math.log(bytes) / Math.log(1024));
  const i = parseInt(value.toString(), 10)
  if (i === 0) return `${bytes} ${sizes[i]})`
  return `${(bytes / (1024 ** i)).toFixed(1)} ${sizes[i]}`
}
onDeleteFile(index: number) {
  this.files.splice(index, 1);
}

onFileDropped($event?:any) {
  for (let file of $event) {
    this.files.push(file);
  }
  this.getFileInfo();

}
}
