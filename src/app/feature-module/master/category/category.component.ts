import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { CategoryModalComponent } from './category-modal/category-modal.component';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { catchError, EMPTY, merge, take, tap } from 'rxjs';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { Category } from 'src/app/core/helpers/models/role.model';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';

@Component({
  selector: 'app-category',
  templateUrl: './category.component.html',
  styleUrl: './category.component.scss',
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class CategoryComponent implements OnInit {
  categories:Category[] =[];
  pageSize:number=10;
  totalCount:number=0
  totalRecords:number=0
  pageNo:number=1;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  displayColumns: string[] = ["footer"];
  columnsToDisplay: string[] =['act','categoryName', 'active', 'action'];
  // subCategoryColumnToDisplay: string[] = ['subcategory', 'name', 'description', 'action'];
  // // categoryColumnToDisplay: string[] = ['categoryName', 'active', 'action'];
   subCategoryColumnToDisplayInner: string[] =['categoryName', 'active', 'action'];
  subCategories: any[] = [];
  expandedElement: any | null;
  constructor( private dialog: MatDialog,
    private dropdownService: DropdownService,
    private cd: ChangeDetectorRef,
    private toastrService: ToastrService,
    private commonDialogService: CommonDialogService,
  ) { }


  ngOnInit(): void {
    this.getCategories();
   
  
  }
  // ngAfterViewInit() {
  //   this.sort?.sortChange.subscribe(() => this.paginator.pageIndex = 0);
  //   merge(this.sort?.sortChange, this.paginator.page)
  //     .pipe(take(1),
  //       tap(() => {
  //         this.paginator.pageIndex * this.paginator.pageSize;
  //         this.paginator.pageSize;
  //         this.sort.active + ' ' + this.sort.direction;
  //       //  api call here
  //       })
  //     )
  //     .subscribe();x`
  // }
  getCategories(): void {
    let param = {
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      totalCount: this.totalCount,
      categoryType: 'Parent',
      parentId: ''
    };
    this.dropdownService.getCategoryMasterList(param).subscribe((response: any) => {
      this.categories = response.data?.categoryMasterList;
      this.totalRecords= response.data?.totalRecords;
      
    });
   
  }

 
  toggleRow(element: any) {
      this.subCategories = []
      let data = {
        parentId : element?.categoryId,
        categoryType: 'Child'
      }
      this.dropdownService.getCategoryMasterList(data).pipe(catchError((error: any) => {
        return EMPTY;
      }),
        take(1)).subscribe((res: any) => {
          this.subCategories = res?.data?.categoryMasterList;
        })
      this.expandedElement = this.expandedElement === element ? null : element;
        this.cd.detectChanges();
     
    }
 

  deleteCategory(category: any): void {
   this.commonDialogService
      .deleteConformationDialog(`Are you sure you want to delete`)
      .subscribe((isTrue:boolean) => {
        if (isTrue) {
          this.deleteCategoryById(category?.id)
        }
      });
  }


  deleteCategoryById(id:string) {
    
  }

  manageCategory(category: any): void {
    const dialogRef = this.dialog.open(CategoryModalComponent, {
      width: '350px',
      disableClose: true,
      data:category,
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getCategories();
      }
    });
  }


  addSubCategory(category: any) {
    this.manageCategory({
      parentId: category?.categoryId,
     categoryType: 'Child'
    });
  }


}

