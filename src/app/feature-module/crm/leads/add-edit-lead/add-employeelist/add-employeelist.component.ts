import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormControl, FormGroup, UntypedFormGroup } from '@angular/forms';
import { catchError, EMPTY, take } from 'rxjs';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';

@Component({
  selector: 'app-add-employeelist',
  templateUrl: './add-employeelist.component.html',
  styleUrl: './add-employeelist.component.scss'
})
export class AddEmployeelistComponent implements OnInit {
  public locationId: string = '';
  public accountId: string = '';
  userData: any;
  employees: any[] = [];
  selectedEmployees: any = [];
  searchControl = new FormControl('');
  constructor(
    private dialogRef: MatDialogRef<AddEmployeelistComponent>,
    private dropdownService: DropdownService,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
    this.selectedEmployees = this.data;
  }
  ngOnInit(): void {
    this.getEmployeeList(this.accountId, this.locationId);
  }

  private getEmployeeList(accountId: string, locationId: string): void {
    this.employees = [];
    this.dropdownService
      .getEmployeeList(accountId, locationId)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response) {
          this.employees = response.data;

          if (typeof this.selectedEmployees == 'string') {
            let data = this.selectedEmployees.split(',');
            this.selectedEmployees = [];
            for (let i = 0; i < data.length; i++) {
              this.selectedEmployees.push(this.employees.find(e => e?.employeeId == data[i]))
            }
          }
        }
      });
  }
  toggleSelection(employee: any): void {
    if (!this.isSelected(employee?.employeeId)) {
      this.selectedEmployees.push(employee);
    } else {
      let index = this.selectedEmployees.findIndex((e: any) => e?.employeeId == employee.employeeId);
      this.selectedEmployees.splice(index, 1)
    }
  }

  closeDialog(): void {
    let res = [...this.selectedEmployees]
    this.dialogRef.close(res);
  }
  isSelected(id: string) {
    let selectedId = this.selectedEmployees.find((e:any) => e?.employeeId == id);
    return selectedId ? true : false
  }
  saveSelection(): void {
    if (this.selectedEmployees.length) {
      let res = [...this.selectedEmployees]
      this.dialogRef.close(res);
    } else {
      alert('Please select employees');
    }
  }
}
