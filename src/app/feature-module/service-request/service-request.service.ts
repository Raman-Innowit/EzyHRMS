import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';

@Injectable({
  providedIn: 'root',
})
export class ServiceRequestService {
  private http = inject(HttpService);
  constructor() {}

  getServiceList(data: any) {
    let param = `PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}&AccountId=${data?.accountId}&LocationId=${data?.locationId}`;
    if (data?.search) param += `&SearchQuery=${data?.search}`;
    if (data?.clientId) param += `&ClientId=${data?.clientId}`;
    if (data?.venderId) param += `&VenderId=${data?.venderId}`;
    const url = `/api/ServiceRequest/GetClientServiceRequestFilterList?${param}`;
    return this.http.get(url);
  }
  deleteService(data: any) {
    const url = `/api/ServiceRequest/DeleteClientsServiceRequestRecord?id=${data?.id}&userId=${data?.userId}`;
    return this.http.delete(url);
  }
  getServiceCount(accountId: string, locationId: string) {
    const url = `/api/Clients/GetClientsServiceRequestCount?AccountId=${accountId}&LocationId=${locationId}`;
    return this.http.get(url);
  }
  addServiceRequest(data: any) {
    const url = `/api/ServiceRequest/SaveClientsServiceRequest`;
    return this.http.post(url, data);
  }
  updateServiceRequest(data: any) {
    const url = `/api/ServiceRequest/UpdateClientsServiceRequestRecord`;
    return this.http.put(url, data);
  }

  getServiceRequestDataById(id: string) {
    const url = `/api/ServiceRequest/GetClientServiceRequestDataById?id=${id}`;
    return this.http.get(url);
  }
  getCandidateListByServiceRequestId(serviceRequestId: string) {
    // FIXME: change api end point
    // let params = `PageNumber=1&PageSize=30&ServiceRequestId=${serviceRequestId}`    
    const url = `/api/Recruitment/GetCandidateDocumentRecordsList?serviceRequestId=${serviceRequestId}`
    return this.http.get(url);
  }
}
