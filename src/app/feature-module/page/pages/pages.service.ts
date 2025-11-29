import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseResponse } from 'src/app/core/helpers/models/common.model';
import { HttpService } from 'src/app/core/services/http/http.service';

@Injectable({
  providedIn: 'root',
})
export class PagesService {
  private http = inject(HttpService);
  constructor() {}

  public addPage(data: any): Observable<any> {
    const url = '/api/Page/SaveAndUpdatePage';
    return this.http.post(url, data);
  }
  public getPageList(): Observable<any[]> {
    const url = '/api/Page/GetPageList';
    return this.http.get(url);
  }
  public getPageById(id: string): Observable<any> {
    const url = `/api/Page/GetPageDataById?id=${id}`;
    return this.http.get(url);
  }
  public deletePageRecord(id: string): Observable<any> {
    const url = `/api/Page/DeletePageDataById?id=${id}`;
    return this.http.delete(url);
  }

  //  Action API

  public addAction(data: any): Observable<any> {
    const url = '/api/Action/SaveAndUpdateAction';
    return this.http.post(url, data);
  }
  public getActionList(pageId: any): Observable<any[]> {
    const url = `/api/Action/GetActionList?pageId=${pageId}`;
    return this.http.get(url);
  }
  public getActionById(pageId: string): Observable<any> {
    const url = `/api/Action/GetActionDataById?id=${pageId}`;
    return this.http.get(url);
  }
  public deleteActionRecord(pageId: string, userId: string): Observable<any> {
    const url = `/api/Action/DeleteActionDataById?id=${pageId}&userId=${userId}`;
    return this.http.delete(url);
  }
}
