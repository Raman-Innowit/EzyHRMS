import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { TransactionsListComponent } from './transactions-list/transactions-list.component';

const routes: Routes = [
   { path: '', redirectTo: 'transactions-list', pathMatch: 'full' },
      {
        path: 'transactions-list',
        canActivate: [AuthGuard],
        data: { claimType: ['SuperAdmin_Transaction_View', 'SuperAdmin_Transaction_Add', 'SuperAdmin_Transaction_Update', 'SuperAdmin_Transaction_Delete', 'SuperAdmin_Transaction_Export'] },
        component: TransactionsListComponent
      },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TransactionsRoutingModule { }
