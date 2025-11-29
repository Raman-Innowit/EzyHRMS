import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DealsComponent } from './deals.component';
import { DealsDetailsComponent } from './deals-details/deals-details.component';
import { DealsKanbanComponent } from './deals-kanban/deals-kanban.component';
import { DealsListComponent } from './deals-list/deals-list.component';

const routes: Routes = [
  {
    path: '',
    component: DealsComponent,
    children: [
      { path: '', redirectTo:'deals-list',pathMatch:'full' },
      { path: 'deals-list',
        data: { claimType: ['DEAL_VIEW','DEALS_EDIT','DEAL_ADD','DEAL_DEL','DEAL_EXPO']},
        component: DealsListComponent },
      { path: 'deals-details', 
        data: { claimType: ['DEAL_VIEW','DEALS_EDIT']},
        component: DealsDetailsComponent },
      { path: 'deals-kanban', component: DealsKanbanComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DealsRoutingModule {}
