

import { Component, OnInit } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, FormArray } from '@angular/forms';

@Component({
  selector: 'app-table-view',
  templateUrl: './table-view.component.html',
  styleUrl: './table-view.component.scss'
})
export class TableViewComponent implements OnInit {
  columns = ['Action', 'Id', 'Name', 'LegalName', 'shortName', 'Active', 'Email', 'Category', 'Mobile', 'Country', 'State', 'City', 'Pin', 'Region',];
  selectedColumn:string[] = [];
  operator=['equals','not equals to','contains','does not contain','less than','greater than','less or equal',
    'greater or equal','includes','excludes','between'];
  selectedView: string = '';
  selectColumn!: string;
  viewForm!: UntypedFormGroup;
  constructor(
    private fb: UntypedFormBuilder,
  ) { }

  ngOnInit() {
    this.createForm();
  }
  transferSelectColumn(type:any) {
    if (this.selectColumn) {
      if (type == 'column') {
        let index = this.columns.findIndex(x => x == this.selectColumn)
        this.selectedColumn.push(this.selectColumn);
        this.columns.splice(index, 1)
        this.selectColumn = '';
      } else {
        let index = this.selectedColumn.findIndex(x => x == this.selectColumn)
        this.columns.push(this.selectColumn);
        this.selectedColumn.splice(index, 1)
        this.selectColumn = '';
      }
    }
  }

  createForm() {
    this.viewForm = this.fb.group({
      createdBy: [],
      viewName: [],
      isPrivate:[false],
      createdAt:[],
      pageSize:[10],
      desc:[],
      customCriteria:[false],
      customCondition:['AND'],
      viewQuery: this.fb.array([
        this.fb.group({
          column: [],
          operator: [],
          value: [],
          separator: [],
        })
      ])
    });
  }
  get viewQuery(): FormArray {
    return this.viewForm.get('viewQuery') as FormArray;
  }
  addQuery(): void {
    this.viewQuery.push(this.fb.group({
      column: [],
      operator: [],
      value: [],
      separator: [],
    }));
  }
  removeQuery(index: number): void {
    this.viewQuery.removeAt(index);
  }
}
