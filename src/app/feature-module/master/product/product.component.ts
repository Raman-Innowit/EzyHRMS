import { Component, OnInit, ViewChild } from '@angular/core';
import { Product, routes } from 'src/app/core/core.index';
import { MasterService } from '../master.service';
import { pageSelection } from 'src/app/core/helpers/models/common.model';
import { catchError, EMPTY } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
 import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { take } from 'rxjs';
import { MasterTeam } from 'src/app/core/helpers/models/team.model';
import { AddProductComponent } from './add-product/add-product.component';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-product',
  templateUrl: './product.component.html',
  styleUrl: './product.component.scss'
})
export class ProductComponent  implements OnInit {
  pageSize: number = 10;
  totalCount: number = 0;
  pageNo: number = 1;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = ['action', 'productName', 'productDescription','active'];
  displayColumns: string[] = ['footer'];
  public routes = routes;
  listData: Product[] = [];
 


  // pagination variables
  public product = new MatTableDataSource<Product>();
  public lastIndex = 0;
  public totalData = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;
  public searchDataValue = '';
  public accountId: string = '';
  public locationId: string = '';
  public employeeId: string = '';
  //** / pagination variables
  constructor(
    private masterService: MasterService,
    public dialog: MatDialog,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
    this.employeeId = userData.employeeId;
  }
  ngOnInit(): void {
    this.loadProductList();
  }
  ngAfterViewInit() {
    this.product.paginator = this.paginator;
    this.product.sort = this.sort;
  }

  loadProductList() {
    
    this.listData = [];
    this.masterService.getProductList(1, 50)
    .pipe(
      catchError((error: any) => {
        return EMPTY;
      }),
      take(1)
    ).subscribe((response: any) => {
      if (response.data) {
       
        if (response.statusCode === 200) {
        this.listData = response.data?.productList;
        
      }
    }
    });
  }

  openProductModal(productList?: MasterTeam): void {
    const dialogRef = this.dialog.open(AddProductComponent, {
      width: '400px',
      disableClose: true,
      data: productList || null,
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.loadProductList();
      }
    });
  }
 public deleteProduct(productId: string,): void {
  this.commonService
    .deleteConformationDialog('Are you sure you want to delete this Product?')
    .subscribe((res: Boolean) => {
      if (res) {
        this.masterService
          .deleteProductRecord(productId) // Pass both productId and employeeId
          .pipe(
            catchError((error) => {
              alert(error);
              return EMPTY;
            }),
            take(1)
          )
          .subscribe((res: any) => {
            if (res?.statusCode === 200 || res?.statusCode === 201) {
              this.toast.typeSuccess(
                res.data ? res.data.message : res.message,
                'Success'
              );
              this.loadProductList();
            } else {
              this.toast.typeError(
                res.data ? res.data.message : res.message,
                'Error'
              );
            }
          });
      }
    });
}

}
