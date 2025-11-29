import { inject, Injectable } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';
import { BaseResponse } from 'src/app/core/helpers/models/common.model';
import { ClientData } from 'src/app/core/helpers/models/client.model';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private httpService = inject(HttpService);

  headers = new HttpHeaders({
    clientId: 'DigiHRMS',
    clientSecret: 'DigiHRMSSecret',
  });
  options = { headers: this.headers };

  saveAndUpdateClient(data: ClientData): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Clients/SaveAndUpdateClient`,
      data,
      this.options
    );
  }

  getClientById(id: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Clients/GetClientDataById?clientId=${id}`,
      this.options
    );
  }

  getClientList(
    search: string,
    pageNumber: number,
    pageSize: number,
    AccountId: string,
    LocationId: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Clients/GetClientRecordsList?SearchQuery=${search}&PageNumber=${pageNumber}&PageSize=${pageSize}&AccountId=${AccountId}&LocationId=${LocationId}`,
      this.options
    );
  }

  updateClientProfileImage(payload: FormData): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/Clients/UpdateClientProfileImage`,
      payload,
      this.options
    );
  }

  deleteClient(id: string, userId: string): Observable<BaseResponse> {
    return this.httpService.delete(
      `/api/Clients/DeleteClientRecordById?clientId=${id}&userId=${userId}`,
      this.options
    );
  }

  public getClientCount(accountId: string, locationId: string) {
    const url = `/api/Clients/GetClientCount?accountId=${accountId}&locationId=${locationId}`;
    return this.httpService.get(url);
  }
}
