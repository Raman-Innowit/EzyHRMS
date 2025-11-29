import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TransactionsRoutingModule } from './transactions-routing.module';
import { TransactionsListComponent } from './transactions-list/transactions-list.component';
import { ManageTransactionComponent } from './manage-transaction/manage-transaction.component';


@NgModule({
  declarations: [
    TransactionsListComponent,
    ManageTransactionComponent
  ],
  imports: [
    CommonModule,
    TransactionsRoutingModule
  ]
})
export class TransactionsModule { }
