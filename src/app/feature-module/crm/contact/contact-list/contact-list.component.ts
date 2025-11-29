import { Component, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  take,
} from 'rxjs';
import { routes } from 'src/app/core/core.index';
import { ContactDetailService } from 'src/app/core/services/contactDetail/contact-detail.service';
import { Subject } from 'rxjs';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
@Component({
  selector: 'app-contact-list',
  templateUrl: './contact-list.component.html',
  styleUrl: './contact-list.component.scss',
})
export class ContactListComponent {
  public searchDataValue = '';
  public routes = routes;
  public filter = false;
  public filterObservable$: Subject<string> = new Subject<string>();
  elem = document.documentElement;
  isFilterDropdownOpen: boolean = false;
  bsValue = new Date();
  maxDate = new Date();
  authUser!: LoginUserData;

  public pageSize = 10;
  public pageNumber = 1;
  public contactList: [] = [];
  public total = 0;
  //** / pagination variables
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  columnsToDisplay: string[] = [
    'name',
    'phone',
    'email',
    'relatedTo',
    'createdBy',
    'status',
  ];
  displayColumns: string[] = ['footer'];
  constructor(private contactService: ContactDetailService) {
    this.maxDate.setDate(this.maxDate.getDate() + 7);
  }

  ngOnInit(): void {
    const authUser = localStorage.getItem('authObj');
    if (authUser) this.authUser = JSON.parse(authUser);
    this.getContactList();
    this.filterObservable$
      .pipe(debounceTime(1000), distinctUntilChanged())
      .subscribe((c: any) => {
        this.getContactList();
      });
  }

  private getContactList(): void {
    let data = {
      pageSize: this.pageSize,
      pageNumber: this.pageNumber,
      search: this.searchDataValue,
      accountId: this.authUser.accountId,
      locationId: this.authUser.employeeLocation[0].locationId,
    };

    this.contactService
      .getAllContactList(data)
      .pipe(
        catchError((error: any) => {
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res) => {
        if (res?.statusCode < 399) {
          this.contactList = res?.data?.contactList;
          this.total = res?.data?.totalRecords;
        } else {
        }
      });
  }

  public searchData(value: string): void {
    this.filterObservable$.next(value);
  }

  openFilter() {
    this.filter = !this.filter;
  }

  fullscreen() {
    if (!document.fullscreenElement) {
      this.elem.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
}
