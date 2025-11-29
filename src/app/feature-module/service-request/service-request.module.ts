import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ServiceRequestRoutingModule } from './service-request-routing.module';
import { ServiceRequestListComponent } from './service-request-list/service-request-list.component';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CommonServiceRequestListComponent } from '../standalone/service-request-list/service-request-list.component';
import { SharedModule } from "../../shared/shared.module";

@NgModule({
  declarations: [
    ServiceRequestListComponent,
  ],
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    CommonServiceRequestListComponent,
    ServiceRequestRoutingModule,
    SharedModule
]
})
export class ServiceRequestModule { }
