import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { CountryModalComponent } from './country-modal/country-modal.component';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { merge, take, tap } from 'rxjs';

@Component({
  selector: 'app-country',
  templateUrl: './country.component.html',
  styleUrl: './country.component.scss',
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class CountryComponent implements OnInit  {
  pageSize:number=10;
  totalCount:number=0
  pageNo:number=1;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
    country: any[] = [];
    columnsToDisplay: string[] = ['subcategory', 'name', 'description', 'action'];
    stateColumnToDisplay: string[] = ['subcat','name','nIndex', 'description', 'action'];
    cityColumnToDisplayInner: string[] = ['name','nIndex', 'description', 'action'];
    displayColumns: string[] = ["footer"];
    state: any[] = [];
    city: any[] = [];
    expandedElement: any | null;
    expandedElementInner: any | null;
    constructor(private dialog: MatDialog,
      private cd: ChangeDetectorRef,
      private toastrService: ToastrService,
    ) {

    }
  
  
    ngOnInit(): void {
      this.getCategories()
    }
    ngAfterViewInit() {
      this.sort?.sortChange.subscribe(() => this.paginator.pageIndex = 0);
      merge(this.sort?.sortChange, this.paginator.page)
        .pipe(take(1),
          tap(() => {
            this.paginator.pageIndex * this.paginator.pageSize;
            this.paginator.pageSize;
            this.sort.active + ' ' + this.sort.direction;
          //  api call here
          })
        )
        .subscribe();
    }
    getCategories(): void {
      let param = {
        search:'',
        pageNo: this.pageNo,
        pageSize: this.pageSize,
        totalCount: this.totalCount
      };
        this.country =[{
          id: '1',
          name: 'country 1',
          description: 'Description for country 1',
        },
        {
          id: '2',
          name: 'country 2',
          description: 'Description for country 2',
        }]
    }
  
    deleteInteractionCategory(id: string): void {
      // this.InteractionCategoryService.delete(id).subscribe(d => {
      //   this.toastrService.success(this.translationService.getValue(`CATEGORY_DELETED_SUCCESSFULLY`));
      //   this.getCategories();
      // });
    }
  
  
    toggleRow(element: any) {
      this.state = [];
     
        this.state = [{ id: '1', name: 'state', nIndex: 1, description: 'Description for Subcountry 2.1' },
      
        ];;
        this.expandedElement = this.expandedElement === element ? null : element;
      
    }
    toggleInnerRow(element: any) {
      this.city = [];
        this.city = [{ id: '1', name: 'demo', nIndex: 1, description: 'Description demo' },
          { id: '2', name: 'demo', nIndex: 2, description: 'Description for demo' }]
          this.expandedElementInner = this.expandedElementInner === element ? null : element;
      // this.InteractionCategoryService.getAllCategoriesForDropDown(element.id).subscribe(subCat => {
      //   this.city = subCat
      //   this.expandedElementInner = this.expandedElementInner === element ? null : element;
      //   this.cd.detectChanges();
      // });
    }
  
    deleteCategory(category: any): void {
      // this.commonDialogService
      //   .deleteConformationDialog(`${this.translationService.getValue('ARE_YOU_SURE_YOU_WANT_TO_DELETE')} ${category.name}`)
      //   .subscribe((isTrue:boolean) => {
      //     if (isTrue) {
      //        this.deleteCategoryById(category?.id)
      //     }
      //   });
    }
  
  
    deleteCategoryById(id:string){
      // this.InteractionCategoryService.deleteCategory(id).subscribe(res=>{
      //   if(res){
      //     this.toastrService.success('Category deleted Successfully')
      //     this.getCategories();
      //   }
      // },error=>{
      //   this.toastrService.error(error);
      // })
    }
  
  
  
    manageCountry(category: any,type?:string): void {
      category.type=category?.type||type
      const dialogRef = this.dialog.open(CountryModalComponent, {
        width: '350px',
        disableClose: true,
        data: Object.assign({}, category)
      });
    dialogRef.afterClosed()
        .subscribe((result: any) => {
          if (result) {
            this.getCategories();
          }
        });
    }
  
    addState(category: any,type?:string) {
      this.manageCountry({
        id:  category?.id||'',
        name: '',
        parentId: category?.id||'',
        isEnabled: category?.isEnabled,
        nIndex: category?.nIndex,
        type:type
      });
    }
  
  
  }
  
