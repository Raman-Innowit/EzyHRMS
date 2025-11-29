import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';

@Injectable({
  providedIn: 'root'
})
export class ConsultancyAgencyService {
  private http = inject(HttpService);
  constructor() { }

  public addAgency(data: any): Observable<any> {
    const url = '/api/Vendors/SaveVendersRecord';
    return this.http.post(url, data);
  }
  public getAgencyList(data:any): Observable<any[]> {
    const url = `/api/Vendors/GetVenderFilterList?searchQuery=${data?.search}&PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}`;
    return this.http.get(url);
  }

  public updateAgencyDetails(data: any){
    const url ='/api/Vendors/UpdateVenderRecord'
    return this.http.put(url, data);
  }
  public deleteAgencyRecord(venderId: string): Observable<any> {
    const url = `/api/Vendors/DeleteVendersRecord?venderId=${venderId}`;
    return this.http.delete(url);
  }
  public getAgencyById(id: string): Observable<any> {
    const url = `/api/Vendors/GetVenderDataByVenderId?venderId=${id}`;
    return this.http.get(url);
  }

  getConsultantCount(): Observable<any> {
    const url = '/api/Account/GetVendersCount';
    return this.http.get(url);
  }

}