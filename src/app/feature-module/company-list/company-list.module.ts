import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyListRoutingModule } from './company-list-routing.module';
import { CompanyListComponent } from './company-list/company-list.component';
import { CompanyDetailComponent } from './company-detail/company-detail.component';
import { MatTableModule } from '@angular/material/table';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { SharedModule } from '../../shared/shared.module';
import { MatSelectModule } from '@angular/material/select';
import { AddCompanyComponent } from './add-company/add-company.component';
import { MatTabsModule } from '@angular/material/tabs';
import { BulkUploadCompanyComponent } from './bulk-upload-company/bulk-upload-company.component';
import { FileUploadModule } from 'primeng/fileupload';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatCheckboxModule } from '@angular/material/checkbox';
@NgModule({
  declarations: [
    CompanyListComponent,
    CompanyDetailComponent,
    AddCompanyComponent,
    BulkUploadCompanyComponent,
  ],
  imports: [
    CommonModule,
    MatTableModule,
    MatDialogModule,
    MatTabsModule,
    FormsModule,
    ReactiveFormsModule,
    MatSelectModule,
    SharedModule,
    MatCheckboxModule,
    CompanyListRoutingModule,
    FileUploadModule,
    MatPaginatorModule,
    MatSortModule,
  ],
})
export class CompanyListModule {}
