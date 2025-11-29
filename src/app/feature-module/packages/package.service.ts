import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';
@Injectable({
  providedIn: 'root'
})
export class PackageService {
private http = inject(HttpService);
  constructor() { }

  public getPackageList(data: any): Observable<any> {
    const url = `/api?SearchQuery=${data?.search}&PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}`;
    return this.http.get(url);
  }
  public addPackage(data:any): Observable<any> {
    const url = '/api'
    return this.http.post(url,data)
  }
  public updatePackage(data:any): Observable<any> {
    const url = '/api'
    return this.http.put(url,data)
  }

  public deletePackage(id: string): Observable<any> {
    const url = `/api?id=${id}`;
    return this.http.delete(url);
  }
  getPackageCount(): Observable<any> {
    const url = '/api/Account/GetPackageCount';
    return this.http.get(url);
  }
}
