import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';
@Injectable({
  providedIn: 'root',
})
export class CandidateService {
  private http = inject(HttpService);

  getCandidateList(data: any) {
    let params = `PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}`;
    if (data?.search) params += `&SearchQuery=${data?.search}`;
    const url = `/api/Recruitment/GetCandidateFilterList?${params}`;
    return this.http.get(url);
  }
  deleteCandidateRecord(id: string, userId: string) {
    const url = `/api/Recruitment/DeleteCandidateRecord?candidateId=${id}&userId=${userId}`;
    return this.http.delete(url);
  }

  public getCandidateById(candidateId: string): Observable<any> {
    const url = `/api/Recruitment/GetCandidateDataByCandidateId?candidateId=${candidateId}`;
    return this.http.get(url);
  }

  public addCandidate(data: any): Observable<any> {
    const url = `/api/Recruitment/SaveCandidateRecord`;
    return this.http.post(url, data);
  }

  public updateCandidate(data: any): Observable<any> {
    const url = `/api/Recruitment/UpdateCandidateRecord`;
    return this.http.put(url, data);
  }

  getCandidateCount(data: any): Observable<any> {
    const url = `/api/Recruitment/GetCandidateCounts?AccountId=${data?.accountId}&LocationId=${data?.locationId}`;
    return this.http.get(url);
  }
}
