import { Component, Inject, OnInit } from '@angular/core';
import { FormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { catchError, EMPTY, take } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { CompanyListService } from '../company-list.service';
import * as XLSX from 'xlsx';


// import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-bulk-upload-company',
  templateUrl: './bulk-upload-company.component.html',
  styleUrl: './bulk-upload-company.component.scss'
})
export class BulkUploadCompanyComponent implements OnInit {
  tabIndex:number=0
  todayDate:any
  uploadedList: any = []
  warehouseId: any = '';
  selectedBatchNo: any = '';
  batchList: any = [];
  warehouseList: any = []
  inventoryResource: any;
  uploadedFiles: File[] = [];
  ImportResultHtml = "";
  loading: boolean = false;
  isReceiving: boolean = false;
  filteredList:any = [];
  theList = [];
  TheExcelFile: File[] = [];
  pageNo = 1;
  pageSize = 10;
  totalRecords = 0
  displayedColumns: string[] = ['name','domain','category','subCategory','fullAddress','phone','email','website',
      'rating','socialLinks'];
  constructor(
    public dialogRef: MatDialogRef<BulkUploadCompanyComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: UntypedFormBuilder,
    private companyService: CompanyListService,
    private toasterService: ToastrService,
  ) { }

  ngOnInit(): void { }
  
 
  onImportFileChange(event:any) {
    this.loading = true
    let fileSelected = event?.files[0];
    if (!fileSelected) {
      this.loading = false
      return;
    }
    //this.previewFile = false;
    const fileExtension: string = fileSelected.name.split('.').pop()?.toLowerCase() || '';

    if (fileExtension === 'xls' || fileExtension === 'xlsx') {
      //this.addedFile = [];
      //this.addedFile.push(fileSelected);
    } else {
      //this.toastrService.error('Please upload valid file type')
    }

    const file = event.files[0];

    this.TheExcelFile = [];
    this.TheExcelFile.push(file)
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const binaryStr = e.target.result;
      const workBook = XLSX.read(binaryStr, { type: 'binary' });
      const firstSheetName = workBook.SheetNames[0];
      const worksheet = workBook.Sheets[firstSheetName];
      // this.uploadedList = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      this.uploadedList = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      this.uploadedList = this.uploadedList.slice(1).map((row: any) => {
        const obj: any = {};
        if (row[0] !== undefined) {
          this.uploadedList[0].forEach((key: string, index: number) => {
            obj[key] = row[index];
          });
          this.loading = false
        }
        return obj;
      });
      this.uploadedList = this.uploadedList.filter((obj:any) => Object.keys(obj).length !== 0);

      // this.uploadedList = this.uploadedList.map(row => ({
      //   ...row,
      //   pI_Date: new Date(row['PI_DATE'])
      // }));
      // this.uploadedList = this.uploadedList.map((row: any) => {
      //   if (row.PI_Date) {
      //     // Convert Excel date serial number to a JavaScript date
      //     row.PI_Date = this.convertExcelDateToJSDate(row.PI_Date);
      //   }
      //   return row;
      // });
      this.loading = false
    };
    reader.readAsBinaryString(file);
    
  }
  convertExcelDateToJSDate(excelDate: number): string {
    const date = new Date(Math.round((excelDate - 25569) * 86400 * 1000));
    const formattedDate = date.toISOString().slice(0, 10); // YYYY-MM-DD format
    return formattedDate;
  }
  addBulkInventory(): any {
    // if (this.TheExcelFile?.length) {
    //   this.loading = true
    //   let warehouseName = this.warehouseList.find(e => e.id == this.warehouseId).name;
    //   let data = {
    //     warehouseId: this.warehouseId,
    //     warehouseName: warehouseName,
    //     value: this.isReceiving ? 'Bulk' : 'Single'
    //   }
    //   this.InventoryService.addBulkInventory(this.TheExcelFile, data).subscribe(res => {
    //     this.loading = false
    //     this.route.navigateByUrl('inventory/bulk-inventory-list');
    //     this.toastrService.success(this.translationService.getValue('Save Excel Data Successfully'));
    //   }, error => {
    //     this.loading = false
    //     this.toastrService.error(error);
    //   })
    // } else {
    //   this.toastrService.warning('Please select file');
    //   this.loading = false
    // }
  }

  deleteFile(index: number) {
    this.TheExcelFile.splice(index, 1); // Remove the element at the given index
  }

  CancelImport() {
    this.uploadedFiles = [];
    this.TheExcelFile = [];
    //this.Fetch(true);
  }
  pageChange(event:any) {
    this.pageSize = event?.pageSize
    this.pageNo = event?.pageIndex + 1
    this.getAllExcel();
  }

  getAllExcel() {
    // let data = {
    //   pageSize: this.pageSize,
    //   pageNo: this.pageNo
    // }
    // this.InventoryService.getBulkHistory(data).subscribe((res: any) => {
    //   this.filteredList = res?.productMasterExcelRecord;
    //   this.totalRecords = res?.totalRecords
    // });
  }
  downloadExcel() {

  }

  openDialog(item: any) {
    // if (item?.duplicateWSNCount) {
    //   this.dialog.open(DuplicateRecordListComponent, {
    //     width: '90vw',
    //     minHeight: '500px',
    //     disableClose: true,
    //     data: item
    //   });
    // }
  }

  onFileRemove(e:any) {
    this.uploadedList = [];
    this.isReceiving = false;
  }
  deleteByBatch() {
    
  }


}
