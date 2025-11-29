import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';
@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
private http = inject(HttpService);
  constructor() { }

  public getSubscriptionList(data: any): Observable<any> {
    const url = `/api?SearchQuery=${data?.search}&PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}`;
    return this.http.get(url);
  }
  public addSubscription(data:any): Observable<any> {
    const url = '/api'
    return this.http.post(url,data)
  }
  public updateSubscription(data:any): Observable<any> {
    const url = '/api'
    return this.http.put(url,data)
  }

  public deleteSubscription(id: string): Observable<any> {
    const url = `/api?id=${id}`;
    return this.http.delete(url);
  }
}