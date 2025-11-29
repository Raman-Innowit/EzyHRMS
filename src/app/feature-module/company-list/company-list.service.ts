import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';

@Injectable({
  providedIn: 'root'
})
export class CompanyListService {

  private http = inject(HttpService);
  constructor() { }



  getCompanyList(data: any): Observable<any> {
    const url = `/api/Company/GetCompanyRecordsList?SearchQuery=${data?.search}&PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}&AccountId=${data?.accountId}&LocationId=${data?.locationId}`;
    return this.http.get(url);
  }
  getCompanyLeadList(data: any): Observable<any> {
    let param = `PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}&CustomerId=${data?.customerId}`
    if(data?.search) param+=`SearchQuery=${data?.search}`
    const url = `/api/Company/GetCompanyLeadListByCustomerId?${param}`;
    return this.http.get(url);
  }
  public addCompany(data:any): Observable<any> {
    const url = '/api/Company/SaveAndUpdateCompany'
    return this.http.post(url,data)
  }
  public getCompanyListById(accountId: string): Observable<any> {
    const url = `/api/Company/GetCompanyDataById?Id=${accountId}`;
    return this.http.get(url);
  }
  public deleteCompanyRecord(id: string,userId:string): Observable<any> {
    const url = `/api/Company/DeleteCompanyRecordById?id=${id}&userId=${userId}`;
    return this.http.delete(url);
  }
  public getCompanyCount(){
    const url ='/api/Company/GetCompanyCount';
    return this.http.get(url);
  }
}
