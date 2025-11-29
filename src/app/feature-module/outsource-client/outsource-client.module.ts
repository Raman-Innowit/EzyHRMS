import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { OutsourceClientRoutingModule } from './outsource-client-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { OutsourceClientComponent } from './outsource-client/outsource-client.component';
import { OutsourceClientAddComponent } from './outsource-client-add/outsource-client-add.component';
import { OutsourceClientDetailComponent } from './outsource-client-detail/outsource-client-detail.component';
import { MatTableModule } from '@angular/material/table';
import { CommonServiceRequestListComponent } from "../standalone/service-request-list/service-request-list.component";
import { CommonContactListComponent } from "../standalone/common-contact-list/common-contact-list.component";


@NgModule({
  declarations: [
    OutsourceClientComponent,
    OutsourceClientAddComponent,
    OutsourceClientDetailComponent,
  ],
  imports: [
    CommonModule,
    OutsourceClientRoutingModule,
    SharedModule,
    MatDialogModule,
    MatTableModule,
    MatPaginatorModule,
    FormsModule,
    ReactiveFormsModule,
    MatPaginatorModule,
    CommonServiceRequestListComponent,
    CommonContactListComponent
]
})
export class OutsourceClientModule { }
