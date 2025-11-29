import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthService } from 'src/app/core/core.index';
import { HttpService } from 'src/app/core/services/http/http.service';

@Injectable({
  providedIn: 'root',
})
export class LeadService {
  private http = inject(HttpService);
  private authService = inject(AuthService);
  constructor() {
  }
  userData=this.authService.getUserDetail();

  public getLeadList(data: any): Observable<any[]> {
    const url = `/api/Lead/GetLeadRecordsList?SearchQuery=${data?.search}&PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}&AccountId=${data?.accountId}&LocationId=${data?.locationId}`;
    return this.http.get(url);
  }
  public getLeadDetailById(id: any): Observable<any[]> {
    const url = `/api/Lead/GetLeadDataById?LeadId=${id}`;
    return this.http.get(url);
  }

  public getTeamLeadList(): Observable<any[]> {
    const url = '/api/Lead/GetTeamWiseLeadAsync';
    return this.http.get(url);
  }
  public addLead(data: any): Observable<any> {
    const url = '/api/Lead/SaveLeadRecord';
    return this.http.post(url, data);
  }

  public updateLeadDetails(data: any): Observable<any> {
    const url = '/api/Lead/UpdateLeadRecord';
    return this.http.put(url, data);
  }

  public deleteLeadRecord(leadId: string): Observable<any> {
    const url = `/api/Lead/DeleteLeadRecordById?leadId=${leadId}&userId=${this.userData?.employeeId}`;
    return this.http.delete(url);
  }
  public getCompanyList(data: any, companyId: string): Observable<any> {
    const url = `/api/Company/GetCompanyRecordsList?SearchQuery=${data?.search}&PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}&AccountId=${data?.accountId}&LocationId=${data?.locationId}`;
    return this.http.get(url);
  }

  public addCompany(data: any): Observable<any> {
    const url = '/api/Company/SaveCompanyRecord';
    return this.http.post(url, data);
  }
  
  public updateCompany(data: any): Observable<any> {
    const url = '/api/Company/UpdateCompanyRecord';
    return this.http.post(url, data);
  }

  public getSubLookUpById(lookUpId: string): Observable<any> {
    const url = `/api/LookUp/GetSubLookUpListRecord?lookupId=${lookUpId}&PageNumber=1&PageSize=100`;
    return this.http.get(url);
  }

  public getCategoryId(categoryId: string): Observable<any> {
    const url = `/api/Category/GetCategoryMasterList?categoryId=${categoryId}`;
    return this.http.get(url);
  }

  getEmployeeList(accountId: string, locationId: string): Observable<any> {
    return this.http.get(
      `/api/Dropdown/GetEmployeeDropdownList?accountId=${accountId}&locationId=${locationId}`
    );
  }

  public getLeadListCount(accountId: string, locationId: string){
    const url = `/api/Lead/GetLeadCount?accountId=${accountId}&locationId=${locationId}`;
    return this.http.get(url);
  }

  public getLeadStatusAssignToId(assignToId: string){
    const url = `/api/Lead/GetLeadStatusbyAssignToAsync?userId=${assignToId}`;
    return this.http.get(url);
  }

  public getLeadStatusReasonByAssignTo(fromDate: string, toDate: string, userId: string) {
    const url = `/api/Lead/GetLeadStatusReasonbyAssignTo?fromDate=${fromDate}&toDate=${toDate}&userId=${userId}`;
    return this.http.get(url);
  }

  public getLeadStatusReason(fromDate: string, toDate: string ){
    const url = `/api/Lead/GetLeadStatusReason?fromDate=${fromDate}&toDate=${toDate}`;
    return this.http.get(url);
  }

  public getLeadStatusYearWise(fromDate: string, toDate: string ){
    const url = `/api/Lead/GetLeadStatusYearWise?fromDate=${fromDate}&toDate=${toDate}`;
    return this.http.get(url);
  }

  public getLeadStatusOwnerWise(fromDate: string, toDate: string ){
    const url = `/api/Lead/GetLeadStatusOwnerWise?fromDate=${fromDate}&toDate=${toDate}`;
    return this.http.get(url);
  }

  public getLeadDashboardCount(){
    const url = '/api/Lead/GetLeadStatusDashCount';
    return this.http.get(url);
  }
 
  // Fetch chart data
  getChartStatusYearData(): Observable<any> {
    const url = '/api/Lead/GetTeamWiseLeadAsync';
    return this.http.get(url);
  }
  getLeadFollowUpList(accountId: string, locationId: string): Observable<any> {
    return this.http.get(
      `/api/Lead/GetLeadFollowUpList?accountId=${accountId}&locationId=${locationId}`
    );
  }
}
  