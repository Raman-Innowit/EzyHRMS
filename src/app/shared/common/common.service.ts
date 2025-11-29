import { HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { BaseResponse } from 'src/app/core/helpers/models/common.model';
import { HttpService } from 'src/app/core/services/http/http.service';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
   headers = new HttpHeaders({
      clientId: 'DigiHRMS',
      clientSecret: 'DigiHRMSSecret',
    });
    options = { headers: this.headers };
  
  private httpService = inject(HttpService);
  public base: BehaviorSubject<string> = new BehaviorSubject<string>('');
  public page: BehaviorSubject<string> = new BehaviorSubject<string>('');
  public last: BehaviorSubject<string> = new BehaviorSubject<string>('');



   
    public getListCount(accountId: string, locationId: string){
      const url = `/api/Lead/GetLeadCount?accountId=${accountId}&locationId=${locationId}`;
      return this.httpService.get(url);
    }
}