import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TicketsRoutingModule } from './tickets-routing.module';
import { TicketsComponent } from './tickets.component';
import { TicketPageComponent } from './ticket-page/ticket-page.component';
import { TicketViewComponent } from './ticket-view/ticket-view.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { AddEditTicketComponent } from './add-edit-ticket/add-edit-ticket.component';
import { MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    TicketsComponent,
    TicketPageComponent,
    TicketViewComponent,
    AddEditTicketComponent
  ],
  imports: [
    CommonModule,
    MatDialogModule,
    MatTabsModule,
    MatPaginatorModule,
    MatSelectModule,
    ReactiveFormsModule,
    FormsModule,
    TicketsRoutingModule,
    SharedModule

   
  ]
})
export class TicketsModule { }
