import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SubscriptionsRoutingModule } from './subscriptions-routing.module';
import { SubscriptionsListComponent } from './subscriptions-list/subscriptions-list.component';
import { ManageSubscriptionComponent } from './manage-subscription/manage-subscription.component';


@NgModule({
  declarations: [
    SubscriptionsListComponent,
    ManageSubscriptionComponent
  ],
  imports: [
    CommonModule,
    SubscriptionsRoutingModule
  ]
})
export class SubscriptionsModule { }
