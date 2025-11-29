import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { SubscriptionsListComponent } from './subscriptions-list/subscriptions-list.component';

const routes: Routes = [
    { path: '', redirectTo: 'subscriptions-list', pathMatch: 'full' },
    {
      path: 'subscriptions-list',
      canActivate: [AuthGuard],
      data: { claimType:[
        'SA_SUBS_VIEW',
        'SA_SUBSCRIPTIONS_ADD',
        'SA_SUB_UPDATE',
        'SA_SUB_DEL',
      ] },
      component: SubscriptionsListComponent
    },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SubscriptionsRoutingModule { }
