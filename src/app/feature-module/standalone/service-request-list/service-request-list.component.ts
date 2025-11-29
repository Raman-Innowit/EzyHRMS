import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output, SimpleChanges, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { catchError, EMPTY, take } from 'rxjs';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { ServiceRequestService } from '../../service-request/service-request.service';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonManageServiceRequestComponent } from '../common-manage-service-request/common-manage-service-request.component';

@Component({
  selector: 'common-service-request-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    RouterModule,
    MatFormFieldModule,
    FormsModule],
  templateUrl: './service-request-list.component.html',
  styleUrl: './service-request-list.component.scss'
})
export class CommonServiceRequestListComponent {
  @Input() listData?: any = [];
  @Input() pageSize?: number = 10;
  @Input() totalCount?: number = 0;
  @Output() pagination = new EventEmitter<any>();
  @Output() loadData = new EventEmitter<any>();
  clientType:string = 'ForMultipleClients'
  public accountId: string = '';
  public locationId: string = '';
  columnsToDisplay: string[] = [
    'action',
    'transactionNumber',
    'createdDate',
    'status',
    'priority',
    'clientName',
    'skill',
    'skillCount',
    'contactName',
    'contactMobile',
    'contactEmail',
    'description',
  ];
  displayColumns: string[] = ['footer'];
  private serviceRequestService = inject(ServiceRequestService)
  private commonService = inject(CommonDialogService)
  private activatedRoute = inject(ActivatedRoute)
  constructor(
    private dialog: MatDialog,
    private toast: ToasterService,
  ) {
    let userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.accountId = userData?.accountId;
    this.locationId = userData?.employeeLocation[0]?.locationId;
    this.activatedRoute.params.subscribe(res=>{
      if(res['id']){
        this.clientType = 'singleClient'
      }
    })
  }
  ngOnChanges(changes: SimpleChanges) {
  }
  ngOnInit(): void {

  }
  public deleteLead(data: any): void {
    this.commonService
      .deleteConformationDialog('Are you sure you want to delete this request?')
      .subscribe((res: Boolean) => {
        if (res) {
          let userData = JSON.parse(localStorage.getItem('authObj') || '');
          let value = {
            id:data?.id,
            userId:userData?.employeeId
          }
          this.serviceRequestService
            .deleteService(value)
            .pipe(
              catchError((error) => {
                alert(error);
                return EMPTY;
              }),
              take(1)
            )
            .subscribe((res: any) => {
              if (res?.statusCode < 400) {
                this.loadData.emit(true);
                this.toast.typeSuccess('Service request deleted successfully');
              } else {
                this.toast.typeError(res?.message);
              }
            });
        }
      });
  }
  pageChange(value: any) {
    this.pagination.emit(value);
  }
  openManageServiceModal(data?: any) {
    this.dialog.open(CommonManageServiceRequestComponent, {
      width: '700px',
      maxHeight:'70vh',
      disableClose:false,
      data:{type:this.clientType,clientData:data||''}
    }).afterClosed().subscribe((res:Boolean)=>{
      if(res){
        this.loadData.emit(true);
      }
    })
  }

}