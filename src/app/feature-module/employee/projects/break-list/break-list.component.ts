import { Component, inject, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { EmployeeService } from '../../employees/employee.service';
import { BreakData } from 'src/app/core/helpers/models/project.model';

@Component({
  selector: 'app-break-list',
  templateUrl: './break-list.component.html',
  styleUrl: './break-list.component.scss',
})
export class BreakListComponent {
  startTime!: string;
  endTime!: string;
  breakTimes: BreakData[] = [];

  private toaster = inject(ToasterService);
  private employeeService = inject(EmployeeService);
  breakDate!: string;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<BreakListComponent>
  ) {}

  ngOnInit(): void {
    this.getBreakList();
  }

  private getBreakList(): void {
    const payload = {
      relatedToId: this.data?.relatedToId,
      employeeId: this.data?.employeeId,
    };
    this.employeeService
      .getEmployeeBreak(payload)
      .pipe(
        catchError((error) => {
          console.error('Error occurred while ending break:', error);
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response.statusCode === 200 || response.statusCode === 201) {
          response.data.map((item: BreakData) => {
            if (item.endTime) {
              this.breakTimes.push(item);
            }
          });
          this.toaster.typeSuccess(
            response.data?.message || response.message,
            'Success'
          );
        } else {
          this.toaster.typeError(
            response.data?.message || response.message,
            'Error'
          );
        }
      });
  }

  close(): void {
    this.dialogRef.close();
  }

  formatTimestampWithAMPM(timestamp: string, flag: string): string {
    const date = new Date(timestamp);

    this.breakDate = date.toISOString();

    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');

    // Determine AM/PM
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedHours = hours.toString().padStart(2, '0');

    return `${formattedHours}:${minutes} ${ampm}`;
  }

  calculateTimeDifference(startTime: string, endTime: string): string {
    if (!startTime || !endTime) {
      return '-';
    }

    const startTimestamp = new Date(startTime).getTime();
    const endTimestamp = new Date(endTime).getTime();

    if (isNaN(startTimestamp) || isNaN(endTimestamp)) {
      return 'Invalid Time';
    }

    const timeDifferenceInMs = endTimestamp - startTimestamp;
    const hours = Math.floor(timeDifferenceInMs / (1000 * 60 * 60));
    const minutes = Math.floor(
      (timeDifferenceInMs % (1000 * 60 * 60)) / (1000 * 60)
    );
    const seconds = Math.floor((timeDifferenceInMs % (1000 * 60)) / 1000);

    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}
