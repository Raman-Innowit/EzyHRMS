import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TableViewComponent } from './table-view/table-view.component';
import { TableColumnComponent } from './table-column/table-column.component';

const routes: Routes = [
  { path: '', redirectTo: 'table-view', pathMatch: 'full' },
  { path: 'table-view', component: TableViewComponent },
  { path: 'table-column', component: TableColumnComponent },
  { path: '**', redirectTo: 'table-view', pathMatch: 'full' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TableRoutingModule { }
