import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageModalComponent } from '../page-modal/page-modal.component';
import { PageAction, Pages } from 'src/app/core/core.index';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { CommonDialogService } from 'src/app/shared/common/common-dialog/common-dialog.service';
import { PagesService } from '../pages.service';
import { catchError, EMPTY, take } from 'rxjs';
import { PageListComponent } from '../page-list/page-list.component';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';

@Component({
  selector: 'app-page-view',
  templateUrl: './page-view.component.html',
  styleUrls: ['./page-view.component.scss'],
})
export class PageViewComponent implements OnInit {
  toggleSections: PageAction[] = [];
  actionData: any = [];
  listData: Pages[] = [];
  pageID: any;
  authUser!: LoginUserData;
  constructor(
    public dialog: MatDialog,
    private PageService: PagesService,
    private toast: ToasterService,
    private commonService: CommonDialogService
  ) {}

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.loadPageList();
  }

  loadToggleSections(pageId: any) {
    this.PageService.getActionList(pageId).subscribe((response: any) => {
      this.actionData = response.data;
    });
  }

  loadPageList() {
    this.PageService.getPageList().subscribe((response: any) => {
      this.listData = response?.data;
    });
  }

  toggleContent(pageId: any): void {
    this.pageID == pageId ? (this.pageID = '') : (this.pageID = pageId);
    this.pageID ? this.loadToggleSections(pageId) : '';
  }
  openPageModal(data?: any) {
    const dialogRef = this.dialog.open(PageModalComponent, {
      width: '400px',
      data: data,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadPageList();
      }
    });
  }

  openAddAction(data: any, parentId: any): void {
    let value = data;
    value.parentId = parentId;
    const dialogRef = this.dialog.open(PageListComponent, {
      width: '400px',
      data: value,
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadToggleSections(result?.pageId);
      }
    });
  }

  deletePage(data: any): void {
    this.commonService
      .deleteConformationDialog('Are you sure you want to delete?')
      .subscribe((res: boolean) => {
        if (res) {
          this.PageService.deleteActionRecord(data.id, this.authUser.employeeId)
            .pipe(
              catchError((error) => {
                alert(error);
                return EMPTY;
              }),
              take(1)
            )
            .subscribe((res: any) => {
              if (res?.statusCode === 200) {
                this.toast.typeSuccess('Page deleted successfully');
                this.loadToggleSections(this.pageID);
              } else {
                this.toast.typeError('Page was not deleted');
              }
            });
        }
      });
  }
}
