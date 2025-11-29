import { Component, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { ColumnsAddEditComponent } from '../columns-add-edit/columns-add-edit.component';
import { MatDialog } from '@angular/material/dialog';
import { TableService } from '../table.service';

@Component({
  selector: 'app-table-column',
  templateUrl: './table-column.component.html',
  styleUrl: './table-column.component.scss'
})
export class TableColumnComponent implements OnInit {
  columnList = [];
  tableData: any[] = [];
  totalCount: number = 0;
  pageNo: number = 1
  pageSize: number = 10;
  displayedColumns: string[] = ['action', 'columnHeader', 'columnName', 'operator', 'sequence', 'active'];
  columnsToDisplay: string[] = ["footer"];
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  constructor(
    private dialog: MatDialog,
    private tableService: TableService
  ) { }

  ngOnInit() {

  }

  openAddEditDialog(data?: any) {
    const dialogRef = this.dialog.open(ColumnsAddEditComponent, {
      width: '600px',
      height: '90vh',
      data: data || '',
      disableClose: true
    });
  }
}
