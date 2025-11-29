import { Component, Inject, OnInit } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
} from '@angular/forms';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Pages } from 'src/app/core/core.index';

@Component({
  selector: 'app-od-modal',
  templateUrl: './od-modal.component.html',
  styleUrl: './od-modal.component.scss'
})
export class OdModalComponent implements OnInit{

  // addOdForm!: FormGroup;

  // constructor(private fb: FormBuilder) {
   
  // }
  // ngOnInit(): void {
  //   this.addOdForm = this.fb.group({
  //     date: ['', Validators.required],
  //     formTime: ['', Validators.required],
  //     toTime: ['', Validators.required],
  //     actionType: ['', Validators.required],
  //     location: ['', Validators.required],
  //     service: ['', Validators.required],
  //   });
  // }
  // submit() {
  //   if (this.addOdForm.valid) {
  //     // Handle the form submission
  //     console.log(this.addOdForm.value);
  //   } else {
  //     this.addOdForm.markAllAsTouched(); // Marks all fields as touched to trigger validation messages
  //   }
  // }
  public addOdForm!: FormGroup;
  public listData: any;
  tittle: string = 'Add OD';
  constructor(
  
    private fb: FormBuilder,

    private toast: ToasterService,
    public dialogRef: MatDialogRef<OdModalComponent>,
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


