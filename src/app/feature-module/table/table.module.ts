import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableRoutingModule } from './table-routing.module';
import { TableViewComponent } from './table-view/table-view.component';
import { TableColumnComponent } from './table-column/table-column.component';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { ColumnsAddEditComponent } from './columns-add-edit/columns-add-edit.component';


@NgModule({
  declarations: [
    TableViewComponent,
    TableColumnComponent,
    ColumnsAddEditComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatCheckboxModule,
    MatSelectModule,
    MatPaginatorModule,
    MatTableModule,
    MatSelectModule,
    TableRoutingModule,
  ]
})
export class TableModule { }
