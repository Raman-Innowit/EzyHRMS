import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';

@Injectable({
  providedIn: 'root',
})
export class OutsourceService {
  private http = inject(HttpService);
  constructor() {}

  public getOutsourceClientList(
    search: string,
    pageNo: number,
    pageSize: number,
    accountId?: string,
    locationId?: string
  ): Observable<any[]> {
    const url = `/api/OutSourceClient/GetOutSourceClientsFilterList?SearchQuery=${search}&PageNumber=${pageNo}&PageSize=${pageSize}&accountId=${accountId}&locationId=${locationId}`;
    return this.http.get(url);
  }

  // public getOutsourceClientList(data:any): Observable<any[]> {
  //   const url =`/api/OutSourceClient/GetOutSourceClientsFilterList?SearchQuery=${data?.search}&PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}&AccountId=${data?.accountId}&LocationId=${data?.locationId}`;
  //   return this.http.get(url);
  // }

  public AddOutsourceClient(data:any): Observable<any[]> {
    const url = `/api/OutSourceClient/SaveOutSourceClients`;
    return this.http.post(url, data);
  }
  public updateOutsourceClient(data: any): Observable<any[]> {
    const url = `/api/OutSourceClient/UpdateOutSourceClients`;
    return this.http.put(url, data);
  }

  public deleteOutsourceClientRecord(
    clientId: string,
    userId: string
  ): Observable<any> {
    const url = `/api/OutSourceClient/DeleteOutSourceClients?clientId=${clientId}&userId=${userId}`;
    return this.http.delete(url);
  }
  public getOutsourceClientById(outsourceClientId: string): Observable<any> {
    const url = `/api/OutSourceClient/GetOutSourceClientsDataByClientId?clientId=${outsourceClientId}`;
    return this.http.get(url);
  }

  getOutSourceCount(data: any): Observable<any> {
    const url = `/api/Account/GetOutSourceClientsCount?AccountId=${data?.accountId}&LocationId=${data?.locationId}`;
    return this.http.get(url);
  }

  getServiceList(data: any) {
    let param = `PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}&AccountId=${data?.accountId}&LocationId=${data?.locationId}`;
    if (data?.search) param += `&SearchQuery=${data?.search}`;
    if (data?.clientId) param += `&ClientId=${data?.clientId}`;
    if (data?.venderId) param += `&VenderId=${data?.venderId}`;
    const url = `/api/ServiceRequest/GetClientServiceRequestFilterList?${param}`;
    return this.http.get(url);
  }
}
