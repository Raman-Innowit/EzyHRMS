import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseResponse } from '../../helpers/models/common.model';
import { HttpService } from '../http/http.service';
import { HttpHeaders } from '@angular/common/http';
import {
  CandidatePasswod,
  CandidateRecord,
  SaveDocument,
} from '../../helpers/constants/candidate.constant';

@Injectable({
  providedIn: 'root',
})
export class CandidateAppInfoService {
  private httpService = inject(HttpService);

  headers = new HttpHeaders({
    clientId: 'DigiHRMS',
    clientSecret: 'DigiHRMSSecret',
  });
  options = { headers: this.headers };

  saveAndUpdateCandidateDocument(data: FormData): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/CandidateApplicationInfo/SaveAndUpdateCandidateDocument`,
      data,
      this.options
    );
  }

  upsertCandidateDocumentRecord(data: FormData): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/CandidateApplicationInfo/UpsertCandidateDocumentRecord`,
      data,
      this.options
    );
  }

  updateCandidateProfileImage(data: FormData): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/CandidateApplicationInfo/UpdateCandidateProfileImage`,
      data,
      this.options
    );
  }

  changeCandidatePassword(data: CandidatePasswod): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/CandidateApplicationInfo/ChangeCandidatePassword`,
      data,
      this.options
    );
  }

  updateCandidateRecord(data: CandidateRecord): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/CandidateApplicationInfo/UpdateCandidateRecord`,
      data,
      this.options
    );
  }

  getCandidateFilterList(
    searchKeyword: string,
    pageNumber: number,
    pageSize: number,
    locationId: string,
    accountId: string,
    employeeId: string
  ): Observable<BaseResponse> {
    let params = `PageNumber=${pageNumber}&PageSize=${pageSize}`;
    if (searchKeyword) params += `&SearchKeyword=${searchKeyword}`;
    if (employeeId) params += `&EmployeeId=${employeeId}`;
    if (accountId) params += `&AccountId=${accountId}`;
    if (locationId) params += `&LocationId=${locationId}`;
    const url = `/api/CandidateApplicationInfo/GetCandidateFilterList?${params}`;
    return this.httpService.get(url, this.options);
  }

  getCandidateDocumentList(
    pageNumber: number,
    pageSize: number,
    candidateId: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/CandidateApplicationInfo/GetCandidateDocumentList?CandidateId=${candidateId}&PageNumber=${pageNumber}&PageSize=${pageSize}`,
      this.options
    );
  }

  getCandidateDocumentByDocumentId(
    candidateId: string,
    documentId: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/CandidateApplicationInfo/GetCandidateDocumentByDocumentId?CandidateId=${candidateId}&documentId=${documentId}`,
      this.options
    );
  }

  getDownloadViewCandidateDocumentByDocumentId(
    documentId: string,
    mode?: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/CandidateApplicationInfo/GetDownloadViewCandidateDocumentByDocumentId?documentId=${documentId}&mode=${mode}`,
      this.options
    );
  }

  getDownloadExcelForCandidateDocument(): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/CandidateApplicationInfo/GetDownloadExcelForCandidateDocument`,
      this.options
    );
  }

  getCandidateDetailById(candidateId: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/CandidateApplicationInfo/GetCandidateDetailById?candidateId=${candidateId}`,
      this.options
    );
  }

  deleteCandidateDocumentRecordByDocumentId(
    documentId: string
  ): Observable<BaseResponse> {
    return this.httpService.delete(
      `/api/CandidateApplicationInfo/DeleteCandidateDocumentRecordByDocumentId?documentId=${documentId}`,
      this.options
    );
  }
}
