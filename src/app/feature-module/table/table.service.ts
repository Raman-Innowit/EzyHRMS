import { inject, Injectable } from '@angular/core';
import { HttpService } from '../../core/services/http/http.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TableService {
  private http = inject(HttpService);
  constructor() { }

  public getColumnListByTableId(data:any): Observable<any> {
    const url = '/api/'
    return this.http.get(url)
  }
  public getTableList(): Observable<any> {
    const url = '/api/'
    return this.http.get(url)
  }
  public updateTableColumn(data:any): Observable<any> {
    const url = '/api/'
    return this.http.put(url,data)
  }
     
  public addTableColumn(data:any): Observable<any> {
    const url = '/api/';
    return this.http.post(url,data);
  }

}