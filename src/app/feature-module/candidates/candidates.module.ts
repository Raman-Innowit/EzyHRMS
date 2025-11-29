import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CandidatesRoutingModule } from './candidates-routing.module';
import { CandidateListComponent } from './candidate-list/candidate-list.component';
import { CandidateDetailComponent } from './candidate-detail/candidate-detail.component';
import { ManageCandidateComponent } from './manage-candidate/manage-candidate.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { SharedModule } from '../../shared/shared.module';
import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';

@NgModule({
  declarations: [
    CandidateListComponent,
    CandidateDetailComponent,
    ManageCandidateComponent,
  ],
  imports: [
    CommonModule,
    CandidatesRoutingModule,
    SharedModule,
    MatDialogModule,
    MatTableModule,
    MatPaginatorModule,
    FormsModule,
    ReactiveFormsModule,
    MatPaginatorModule,
    NgxIntlTelInputModule,
  ],

  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CandidatesModule {}
