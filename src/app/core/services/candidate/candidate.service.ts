import { inject, Injectable } from '@angular/core';
import { HttpService } from '../http/http.service';
import { HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseResponse } from '../../helpers/models/common.model';
import { AddDepartment } from '../../helpers/models/department.model';

@Injectable({
  providedIn: 'root',
})
export class CandidateService {
  private httpService = inject(HttpService);

  headers = new HttpHeaders({
    clientId: 'DigiHRMS',
    clientSecret: 'DigiHRMSSecret',
  });
  options = { headers: this.headers };

  candidateRegisteration(data: any): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/CandidateAuthentication/CandidateRegisteration`,
      data,
      this.options
    );
  }

  candidateLogin(data: any): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/CandidateAuthentication/CandidateLogin`,
      data,
      this.options
    );
  }
}
