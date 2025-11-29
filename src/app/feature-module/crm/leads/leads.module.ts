import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LeadsRoutingModule } from './leads-routing.module';
import { LeadsComponent } from './leads.component';
import { LeadsDetailsComponent } from './leads-details/leads-details.component';
import { LeadsKanbanComponent } from './leads-kanban/leads-kanban.component';
import { LeadsListComponent } from './leads-list/leads-list.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { EditorModule } from 'primeng/editor';
import { LeadsNotificationComponent } from './leads-notification/leads-notification.component';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSelectModule } from '@angular/material/select';
import { BulkUploadLeadsComponent } from './bulk-upload-leads/bulk-upload-leads.component';
import { FileUploadModule } from 'primeng/fileupload';
import { AddEditLeadComponent } from './add-edit-lead/add-edit-lead.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { AddCompanyComponent } from './add-edit-lead/add-company/add-company.component';
import { UpdatePersonalLeadDetailComponent } from './update-personal-lead-detail/update-personal-lead-detail.component';
import { ForbiddenIssueComponent } from 'src/app/shared/common/forbidden-issue/forbidden-issue.component';
import { AddEmployeelistComponent } from './add-edit-lead/add-employeelist/add-employeelist.component';
@NgModule({
  declarations: [
    LeadsComponent,
    LeadsDetailsComponent,
    LeadsKanbanComponent,
    LeadsListComponent,
    LeadsNotificationComponent,
    BulkUploadLeadsComponent,
    AddEditLeadComponent,
    AddCompanyComponent,
    UpdatePersonalLeadDetailComponent,
    ForbiddenIssueComponent,
    AddEmployeelistComponent,
  ],
  imports: [
    CommonModule,
    LeadsRoutingModule,
    MatDialogModule,
    MatTabsModule,
    MatPaginatorModule,
    MatSelectModule,
    FileUploadModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    EditorModule,
  ],
  providers: [
    { provide: MAT_DIALOG_DATA, useValue: {} },
    { provide: MatDialogRef, useValue: {} },
  ],
})
export class LeadsModule {}
