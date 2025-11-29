import { Component, Inject, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { MasterService } from '../../master.service';

@Component({
  selector: 'app-country-modal',
  templateUrl: './country-modal.component.html',
  styleUrls: ['./country-modal.component.scss']
})
export class CountryModalComponent implements OnInit {

  public addForm!: FormGroup;
  public tittle: string = 'Add Country';
  
  constructor(
    private fb: FormBuilder,
    private toast: ToasterService,
    private masterService: MasterService,
    public dialogRef: MatDialogRef<CountryModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {}

  ngOnInit(): void {
    this.createForm();
  }

  createForm(): void {
    this.addForm = this.fb.group({
      Name: new FormControl(this.data?.Name || '', [Validators.required]),
      isActive: new FormControl(this.data?.isActive?'inactive':'active', [Validators.required]),

      // isActive: [this.data?.isActive || 'active', [Validators.required]]
    });
  }

  submit() {
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      return;
    }

    const formData = {
      Name: this.addForm.value?.name,
      isActive: this.addForm.value?.isActive === 'active',
      id: this.data?.id || null, // For editing, if `id` exists
    };

    // Handle add/edit logic for country/state/city
    if (this.data?.type === 'state') {
      this.masterService.addOrUpdateState(formData).subscribe(response => {
        this.dialogRef.close(response);
      });
    } else if (this.data?.type === 'city') {
      this.masterService.addOrUpdateCity(formData).subscribe(response => {
        this.dialogRef.close(response);
      });
    } else if (this.data?.type === 'country') {
      // Handle country logic
      this.masterService.addOrUpdateCountry(formData).subscribe(response => {
        this.dialogRef.close(response);
      });
    }

  }
}