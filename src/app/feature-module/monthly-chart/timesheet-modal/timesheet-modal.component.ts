import { Component, Inject, OnInit } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
} from '@angular/forms';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Pages } from 'src/app/core/core.index';
 

@Component({
  selector: 'app-timesheet-modal',
  templateUrl: './timesheet-modal.component.html',
  styleUrl: './timesheet-modal.component.scss'
})
export class TimesheetModalComponent implements OnInit{
  // addTimeSheetForm!: FormGroup;

  // constructor(private fb: FormBuilder,
  //   public dialogRef: MatDialogRef<TimesheetModalComponent>,
  // ) {
    
  // }
  // ngOnInit(): void {
  //   this.addTimeSheetForm = this.fb.group({
  //     date: ['', Validators.required],
  //     formTime: ['', Validators.required],
  //     toTime: ['', Validators.required],
  //     actionType: ['', Validators.required],
  //     task: ['', Validators.required],
  //     remark: ['', Validators.required],
  //   });
  // }
  // submit() {
  //   if (this.addTimeSheetForm.valid) {
     
  //     console.log(this.addTimeSheetForm.value);
  //   } else {
  //     this.addTimeSheetForm.markAllAsTouched(); 
  //   }
  // }
  public addTimeSheetForm!: FormGroup;
  public listData: any;
  tittle: string = 'Add Time Sheet';
  constructor(
  
    private fb: FormBuilder,

    private toast: ToasterService,
    public dialogRef: MatDialogRef<TimesheetModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Pages | any,
  ) {}

  ngOnInit(): void {
    this.createForm();
  }


  private createForm(): void {
    // this.addPageForm = this.fb.group({
    //   name: new FormControl(this.data?.name || '', [Validators.required]),
    //   order: new FormControl(this.data?.order || '', [Validators.required]),
    //   code: new FormControl(this.data?.code || '', [Validators.required]),
    //   isActive: new FormControl(this.data?.isActive ? 'active' : 'inactive', [Validators.required]),
    //     });
  }
 
  submit() {
    // if (this.addPageForm.invalid) {
    //   this.addPageForm.markAllAsTouched();
    //   return;
    // }
    // const pageData = {
    //   id: this.data?.id || '',
    //   pageId: this.data?.parentId || '',
    //   name: this.addPageForm.value?.name,
    //   code: this.addPageForm.value?.code,
    //   order: this.addPageForm.value?.order,
    //   edit: this.data?.id ? 1 : 0,
    //   isActive: this.addPageForm.value?.isActive == 'active' ? true : false,
    // };

    // this.PageService
    //   .addAction(pageData)
    //   .pipe(
    //     catchError((error) => {
    //       alert(error);
    //       return EMPTY;
    //     }),
    //     take(1)
    //   )
    //   .subscribe((res: any) => {
    //     if (res?.statusCode < 400) {
    //       this.toast.typeSuccess(res?.message);
    //       this.dialogRef.close(pageData);
    //     }

    //   });
  }
  onClose(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    // Handle save logic here
    this.dialogRef.close({ success: true });
  }
}


 