import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';
@Injectable({
  providedIn: 'root'
})
export class TransactionService {
private http = inject(HttpService);
  constructor() { }

  public getTransactionsList(data: any): Observable<any> {
    const url = `/api?SearchQuery=${data?.search}&PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}`;
    return this.http.get(url);
  }
  public addTransaction(data:any): Observable<any> {
    const url = '/api'
    return this.http.post(url,data)
  }
  public updateTransaction(data:any): Observable<any> {
    const url = '/api'
    return this.http.put(url,data)
  }

  public deleteTransaction(id: string): Observable<any> {
    const url = `/api?id=${id}`;
    return this.http.delete(url);
  }
}
