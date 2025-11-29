import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-site-details',
  templateUrl: './site-details.component.html',
  styleUrl: './site-details.component.scss',
})
export class SiteDetailsComponent {
  appointmentForm!: FormGroup;
  isSubmitted: boolean = false;
  constructor() {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.appointmentForm = new FormGroup({
      empCode: new FormControl(''),
      rejoinee: new FormControl(''),
      prevEmpCode: new FormControl(''),
      designation: new FormControl(''),
      process: new FormControl(''),
      department: new FormControl(''),
      grade: new FormControl(''),
      branch: new FormControl(''),
      division: new FormControl(''),
      dateOfJoining: new FormControl(''),
      salaryCalculate: new FormControl(''),
      esi: new FormControl(''),
      esicNo: new FormControl(''),
      pf: new FormControl(''),
      uan: new FormControl(''),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.appointmentForm.controls;
  }

  submit(): void {
    console.log(this.appointmentForm.controls);
  }
}
