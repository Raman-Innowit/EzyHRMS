import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LeadsComponent } from './leads.component';
import { LeadsDetailsComponent } from './leads-details/leads-details.component';
import { LeadsKanbanComponent } from './leads-kanban/leads-kanban.component';
import { LeadsListComponent } from './leads-list/leads-list.component';

const routes: Routes = [{ path: '', component: LeadsComponent, children : [
  { path: 'leads-list', 
    data: { claimType: ['CMP_LEDS','LEAD_EDIT','LED_VIEW','LEAD_DEL','LED_EXPO','LED_BULK','LEAD_BULK_HIST']},
    component: LeadsListComponent },
  { path: 'leads-details/:id',
    data: { claimType: ['LEAD_EDIT','LED_VIEW','LEAD_BULK_HIST']},
    component: LeadsDetailsComponent },
  { path: 'leads-kanban', component: LeadsKanbanComponent },
] }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LeadsRoutingModule { }
