import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { StatusModalComponent } from './status-modal/status-modal.component';
import { MasterService } from '../master.service';
import { catchError, EMPTY, take } from 'rxjs';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';

@Component({
  selector: 'app-status',
  templateUrl: './status.component.html',
  styleUrl: './status.component.scss',
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class StatusComponent implements OnInit {
  pageSize:number=10;
  totalCount:number=0;
  totalRecords:number=0;
  pageNo:number=1;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columnsToDisplay: string[] = [
    'subStatus',
    'action','moduleName','name', 'description',];
  subStatusColumnToDisplay: string[] = ['action', 'name', 'description',];
  status: any[] = [];
  subStatus: any[] = [];
  expandedElement: any | null;
  constructor(private dialog: MatDialog,
    private cd: ChangeDetectorRef,
    private masterService: MasterService,
    private toastrService: ToastrService,
  ) { }


  ngOnInit(): void {
    this.getStatus();
  }

  getStatus(): void {
    let data = {
      id: '',
      statusType: 'Parent'
    }
    let params = {
      search:'',
      pageNo:this.pageNo,
      pageSize:this.pageSize,
      totalCount: this.totalCount
    }
    this.masterService.getStatusList(data).pipe(catchError((error: any) => {
      return EMPTY;
    }),
      take(1)).subscribe((res: any) => {
        this.status = res?.data?.statusMatserList;
        //  this.totalRecords = res?.data?.totalRecords
      })

  }

  deleteInteractionStatus(id: string): void {
    // this.InteractionStatusService.delete(id).subscribe(d => {
    //   this.toastrService.success(this.translationService.getValue(`Status_DELETED_SUCCESSFULLY`));
    //   this.getStatus();
    // });
  }


  toggleRow(element: any) {
    this.subStatus = []
    let data = {
      id: element?.id,
      statusType: 'Child'
    }
    this.masterService.getStatusList(data).pipe(catchError((error: any) => {
      return EMPTY;
    }),
      take(1)).subscribe((res: any) => {
        this.subStatus = res?.data?.statusMatserList;
        // this.totalRecord = res?.data?.totalRecords
      })
    this.expandedElement = this.expandedElement === element ? null : element;
      this.cd.detectChanges();
    // });
  }


  deleteStatus(Status: any): void {
    //  this.commonDialogService
    //     .deleteConformationDialog(`Are you sure you want to delete`)
    //     .subscribe((isTrue:boolean) => {
    //       if (isTrue) {
    //         this.deleteStatusById(Status?.id)
    //       }
    //     });
  }


  deleteStatusById(id: string) {
    // this.InteractionStatusService.deleteStatus(id).subscribe((res: any) => {
    //   if (res) {
    //     this.toastrService.success('Status deleted Sucessfully')
    //     this.getStatus();
    //   }
    // }, error => {
    //   this.toastrService.error(error);
    // })
  }



  manageStatus(Status: any): void {
    const dialogRef = this.dialog.open(StatusModalComponent, {
      width: '350px',
      disableClose: true,
      data: Object.assign({}, Status)
    });

    dialogRef.afterClosed()
      .subscribe((result: any) => {
        if (result) {
          this.getStatus();
          this.expandedElement = null;
        }
        // dialogRef.afterClosed().subscribe((result) => {
        //   if (result.data?.success) {
        //     // this.loadDepartmentList();
        //     // this.toast.typeSuccess(result.data.message);

        //   }
      });
  }

  addSubStatus(status: any) {
    this.manageStatus({
      id: '',
      name: '',
      parentId: status?.id,
      isEnabled: false,
      statusType: 'Child'
    });
  }


}

