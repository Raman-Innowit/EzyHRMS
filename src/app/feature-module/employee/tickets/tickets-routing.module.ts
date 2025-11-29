import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TicketPageComponent } from './ticket-page/ticket-page.component';
import { TicketViewComponent } from './ticket-view/ticket-view.component';
import { TicketsComponent } from './tickets.component';
import { TicketDetailsComponent } from './ticket-details/ticket-details.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: TicketsComponent,
    children: [
      {
        path: "ticket-page",
        canActivate: [AuthGuard],
        data: { claimType: ['TICKET_HSTRY','TICKET_VIEW','TICKET_ADD','TICKET_EXPO','TICKET_DEL','TICKET_EDIT','TICKET_ATTACHMENT']},
        component: TicketPageComponent
      },
      {
        path: "ticket-view",
        canActivate: [AuthGuard],
        data: { claimType: ['TICKET_HSTRY','TICKET_VIEW','TICKET_EDIT','TICKET_ATTACHMENT'] },
        component: TicketViewComponent
      },
      {
        path: "ticket-details",
        canActivate: [AuthGuard],
        data: { claimType: ['TICKET_HSTRY','TICKET_VIEW','TICKET_EDIT','TICKET_ATTACHMENT'] },
        component: TicketDetailsComponent
      },
    ]
  }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TicketsRoutingModule { }
