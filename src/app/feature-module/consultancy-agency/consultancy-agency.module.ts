import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { ConsultancyAgencyRoutingModule } from './consultancy-agency-routing.module';
import { ConsultancyAgencyListComponent } from './consultancy-agency-list/consultancy-agency-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { ConsultantAgencyAddComponent } from './consultant-agency-add/consultant-agency-add.component';
import { ConsultancyAgencyDetailComponent } from './consultancy-agency-detail/consultancy-agency-detail.component';
import { CommonServiceRequestListComponent } from "../standalone/service-request-list/service-request-list.component";
import { MatCheckboxModule } from '@angular/material/checkbox';



@NgModule({
  declarations: [
    ConsultancyAgencyListComponent,
    ConsultantAgencyAddComponent,
    ConsultancyAgencyDetailComponent
  ],
  imports: [
    CommonModule,
    ConsultancyAgencyRoutingModule,
    SharedModule,
    MatCheckboxModule,
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatPaginatorModule,
    CommonServiceRequestListComponent
  ]
})
export class ConsultancyAgencyModule { }
