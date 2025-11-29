import { Component, inject, ViewChild } from '@angular/core';
import { MatChipInputEvent, MatChipEditedEvent } from '@angular/material/chips';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { companies, routes } from 'src/app/core/core.index';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AccountService } from 'src/app/core/services/account/account.service';
import { environment } from 'src/environments/environment';
import { MatPaginator } from '@angular/material/paginator';
import { catchError, EMPTY, take } from 'rxjs';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { PackageService } from '../package.service';
import { DataCount } from 'src/app/core/helpers/models/attendance.model';

@Component({
  selector: 'app-packages-list',
  templateUrl: './packages-list.component.html',
  styleUrl: './packages-list.component.scss',
})
export class PackagesListComponent {
  countData!: any;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = [
    'action',
    'status',
    'companyName',
    'phone1',
    'email',
    'tags',
    // 'ownerName',
    'contact',
  ];
  displayColumns: string[] = ['footer'];
  public routes = routes;
  public companies = new MatTableDataSource<companies>();
  pageSize: number = 10;
  public totalData = 0;
  public currentPage = 1;
  public searchDataValue = '';
  constructor(private service: PackageService){
    
  }
  ngOnInit(): void {
    this.getPackageCount();
  }
 
  public searchData(value: string): void {
    this.companies.filter = value.trim().toLowerCase();
  }
  private getPackageCount( ): void {
    this.service
      .getPackageCount()
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((response: any) => {
        if (response && response.message) {
          if (response.statusCode === 200) {
            this.countData = response.data;
          }
        }
      });
  }
}
