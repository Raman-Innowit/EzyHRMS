import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseResponse } from 'src/app/core/helpers/models/common.model';
import { HttpService } from 'src/app/core/services/http/http.service';

@Injectable({
  providedIn: 'root',
})
export class MasterService {
  private http = inject(HttpService);
  constructor() {}
  public getLookUpList(param: any): Observable<any[]> {
    const url = `/api/LookUp/GetLookUpList?PageNumber=${param?.pageNo}&PageSize=${param?.pageSize}`;
    return this.http.get(url);
  }
  public addLookUpListView(param: any): Observable<BaseResponse> {
    const url = `/api/LookUp/GetLookUpList?SearchQuery=${param?.search}&PageNumber=${param?.pageNo}&PageSize=${param?.pageSize}`;
    return this.http.get(url);
  }
  public getLookUpById(lookUpId: string): Observable<any> {
    const url = `/api/LookUp/GetLookUpDataById?lookUpId=${lookUpId}`;
    return this.http.get(url);
  }
  public getSubLookUpById(lookUpId: string): Observable<any> {
    const url = `/api/LookUp/GetSubLookUpListRecord?lookupId=${lookUpId}`;
    return this.http.get(url);
  }
  public addLookUp(data: any): Observable<any> {
    const url = '/api/LookUp/SaveAndUpdateLookUp';
    return this.http.post(url, data);
  }
  public addSubLookUp(data: any): Observable<any> {
    const url = '/api/LookUp/SaveAndUpdateSubLookUp';
    return this.http.post(url, data);
  }

  public deleteLookUpRecord(lookUpId: string, userId: string): Observable<any> {
    const url = `/api/LookUp/DeleteLookUpDataById?lookUpId=${lookUpId}&userId=${userId}`;
    return this.http.delete(url);
  }

  //  Designation API

  public addDesignation(data: any): Observable<any> {
    const url = '/api/Designation/SaveAndUpdateDesignation';
    return this.http.post(url, data);
  }
  public getDesignationList(params: {
    search: string;
    pageNo: number;
    pageSize: number;
    totalCount: number;
  }): Observable<any[]> {
    let param: any = `PageNumber=${params?.pageNo.toString()}`;
    param += `&PageSize=${params?.pageSize.toString()}`;
    if (params?.search) param += `&SearchQuery=${params?.search}`;

    const url = `/api/Designation/GetDesignationList?${param}`;
    return this.http.get(url);
  }
  public deleteDesignationRecord(designationId: string, userId: string): Observable<any> {
    const url = `/api/Designation/DeleteDesignationRecordById?designationId=${designationId}&userId=${userId}`;
    return this.http.delete(url);
  }
  public getDesignationById(designationId: string): Observable<any> {
    const url = `/api/Designation/GetDesignationDataById?designationId=${designationId}`;
    return this.http.get(url);
  }

  //  Department API

  public addDepartment(data: any): Observable<any> {
    const url = '/api/Department/SaveAndUpdateDepartment';
    return this.http.post(url, data);
  }
  public getDepartmentList(params: {
    search: string;
    pageNo: number;
    pageSize: number;
    totalCount: number;
  }): Observable<any[]> {
    let param: any = `PageNumber=${params?.pageNo.toString()}`;
    param += `&PageSize=${params?.pageSize.toString()}`;
    if (params?.search) param += `&SearchQuery=${params?.search}`;
    const url = `/api/Department/GetDepartmentList?${param}`;
    return this.http.get(url);
  }
  public deleteDepartmentRecord(departmentId: string, userId: string): Observable<any> {
    const url = `/api/Department/DeleteDepartmentRecordById?departmentId=${departmentId}&userId=${userId}`;
    return this.http.delete(url);
  }
  public getDepartmentById(departmentId: string): Observable<any> {
    const url = ``;
    // const url = `/api/Department/DeleteDepartmentRecordById=${departmentId}`;
    return this.http.get(url);
  }

  //  Role API

  public addRole(data: any): Observable<any> {
    const url = '/api/Role/SaveAndUpdateRole';
    return this.http.post(url, data);
  }
  public addRoleList(): Observable<any[]> {
    const url = '/api/Role/GetRoleList';
    return this.http.get(url);
  }
  public deleteRoleRecord(id: string, userId: string): Observable<any> {
    const url = `/api/Role/DeleteRoleDataById?id=${id}&userId=${userId}`;
    return this.http.delete(url);
  }
  public getRoleById(id: string): Observable<any> {
    const url = `/api/Role/GetRoleDataById?id=${id}`;
    return this.http.get(url);
  }

  //  Team API

  public addTeam(data: any): Observable<any> {
    const url = '/api/Team/SaveAndUpdateTeam';
    return this.http.post(url, data);
  }
  public getTeamList(params: {
    search: string;
    pageNo: number;
    pageSize: number;
    totalCount: number;
  }): Observable<any[]> {
    let param: any = `PageNumber=${params?.pageNo.toString()}`;
    param += `&PageSize=${params?.pageSize.toString()}`;
    if (params?.search) param += `&SearchQuery=${params?.search}`;
    const url = `/api/Team/GetTeamList?${param}`;
    return this.http.get(url);
  }
  public deleteTeamRecord(teamId: string, userId: string): Observable<any> {
    const url = `/api/Team/DeleteTeamRecordById?teamId=${teamId}&userId=${userId}`;
    return this.http.delete(url);
  }
  public getTeamById(teamId: string): Observable<any> {
    const url = `/api/Team/GetTeamDataById?teamId=${teamId}`;
    return this.http.get(url);
  }

  public addLookUpPage(data: any): Observable<any> {
    const url = '/api/Page/SaveAndUpdatePage';
    return this.http.post(url, data);
  }
  public getLookUpPageList(): Observable<any[]> {
    const url = '/api/Page/GetPageList';
    return this.http.get(url);
  }
  public getLookUpPageById(id: string): Observable<any> {
    const url = `/api/Page/GetPageDataById?id=${id}`;
    return this.http.get(url);
  }
  public deleteLookUpPageRecord(id: string): Observable<any> {
    const url = `/api/Page/DeletePageDataById?id=${id}`;
    return this.http.delete(url);
  }
  public deleteSubLookUpPageRecord(
    id: string,
    userId: string
  ): Observable<any> {
    const url = `/api/LookUp/DeleteSubLookUpRecordById?subLookUpId=${id}&userId=${userId}`;
    return this.http.delete(url);
  }

  //  Action API

  public addLookUpAction(data: any): Observable<any> {
    const url = '/api/Action/SaveAndUpdateAction';
    return this.http.post(url, data);
  }
  public getLookUpActionList(pageId: any): Observable<any[]> {
    const url = `/api/Action/GetActionList?pageId=${pageId}`;
    return this.http.get(url);
  }
  public getLookUpActionById(pageId: string): Observable<any> {
    const url = `/api/Action/GetActionDataById?id=${pageId}`;
    return this.http.get(url);
  }
  public deleteLookUpActionRecord(
    pageId: string,
    userId: string
  ): Observable<any> {
    const url = `/api/Action/DeleteActionDataById?id=${pageId}&userId=${userId}`;
    return this.http.delete(url);
  }
  // country Api

  addOrUpdateState(formData: { Name: any; isActive: boolean; id: any }) {
    const url = '';
    return this.http.post(url, formData);
  }
  addOrUpdateCity(formData: { Name: any; isActive: boolean; id: any }) {
    const url = '';
    return this.http.post(url, formData);
  }
  addOrUpdateCountry(formData: { Name: any; isActive: boolean; id: any }) {
    const url = '';
    return this.http.post(url, formData);
  }

  // status Api
  public addUpdateStatus(data: any): Observable<any> {
    const url = '/api/StatusMaster/SaveAndUpdateStatusMaster';
    return this.http.post(url, data);
  }

  public getStatusList(data: any): Observable<any> {
    let param = `PageNumber=1&PageSize=50&StatusType=${data?.statusType}`;
    if (data?.id) param += `&Id=${data?.id}`;
    const url = `/api/StatusMaster/GetStatusMasterList?${param}`;
    return this.http.get(url);
  }
  public getSubLookupList(): Observable<any> {
    const url = `/api/LookUp/GetSubLookUpListRecord?lookupId=64d12316-ff8d-47e2-99f9-284c7617f58f`;
    return this.http.get(url);
  }

  public getProductList(
    PageNumber: number,
    PageSize: number
  ): Observable<any[]> {
    const url = `/api/Product/GetProductFilterList?PageNumber=${PageNumber}&PageSize=${PageSize}`;
    return this.http.get(url);
  }
  public updateProductDetails(data: any): Observable<any> {
    const url = '/api/Product/UpdateProductRecord';
    return this.http.put(url, data);
  }

  public saveProductDetail(data: any): Observable<any> {
    const url = '/api/Product/SaveProductRecord';
    return this.http.post(url, data);
  }
  public deleteProductRecord(productId: string): Observable<any> {
    const url = `/api/Product/DeleteProductRecordByProductId?productId=${productId}`;
    return this.http.delete(url);
  }
}
