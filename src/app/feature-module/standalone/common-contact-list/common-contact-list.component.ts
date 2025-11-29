import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactDetailService } from 'src/app/core/services/contactDetail/contact-detail.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from 'src/app/shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { CommonContactDetailModalComponent } from '../common-contact-detail-modal/common-contact-detail-modal.component';

@Component({
  selector: 'app-common-contact-list',
  standalone: true,
  imports: [CommonModule, SharedModule],
  templateUrl: './common-contact-list.component.html',
  styleUrl: './common-contact-list.component.scss'
})
export class CommonContactListComponent {
  authUser: any
  private contactDetailService = inject(ContactDetailService);
  private dialog = inject(MatDialog);
  constructor() {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
  }


  @Input() clientContactsDetail: any = [];
  @Output() getList: EventEmitter<any> = new EventEmitter();



  ngOnChanges() { }

  deleteContact(data: any) {
    this.dialog.open(ConfirmationDialogComponent, {
      width: '500px',
      data: {
        title: 'Delete Contact detail',
        submitBtn: 'Delete',
        closeBtn: 'Close',
      },
    }).afterClosed().subscribe((result) => {
      if (result) {
        this.contactDetailService.deleteContactDetailById(data?.id, this.authUser?.employeeId).subscribe(res => {
          if (res?.statusCode < 399) {
            this.getList.emit(data);
          }
        })
      }
    })
  }



  openUpdateClientContact(type: string, data?: any) {
    this.dialog
      .open(CommonContactDetailModalComponent, {
        width: '700px',
        maxHeight: '70vh',
        disableClose: true,
        data: {
          relatedToData: {
            relatedTo: '',
            relatedToId: '',
            relatedToName: ''

          },
          type: type, contactDetail: data || ''
        },
      })
      .afterClosed()
      .subscribe((res: Boolean) => {
        if (res) {
          this.getList.emit(res);
        }
      });
  }



}
