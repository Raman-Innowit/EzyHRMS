import { inject, Injectable } from '@angular/core';
import { HttpService } from '../../../core/services/http/http.service';
import { Observable } from 'rxjs';
import { BaseResponse } from 'src/app/core/helpers/models/common.model';
import { HttpHeaders } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import {
  BreakTimePayload,
  BreakTimeRecord,
  EducationDetails,
  EducationPayload,
  ExperienceDetails,
  ExperiencePayload,
  LeaveStatusByHR,
  ResignationRecord,
  UpdateEmployeeBreakRecord,
  UpdateEmployeeLeaveStatus,
} from 'src/app/core/helpers/models/employee.modal';
@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private httpService = inject(HttpService);

  headers = new HttpHeaders({
    clientId: 'DigiHRMS',
    clientSecret: 'DigiHRMSSecret',
  });
  options = { headers: this.headers };
  private http = inject(HttpService);
  constructor() {}

  public updateIPRestriction(data: any): Observable<any> {
    const url = `/api/Employee/UpdateIPRestrictionByEmployeeId?employeeId=${data?.employeeId}&ipRestriction=${data?.ipRestriction}`;
    return this.http.put(url, data);
  }

  public addEmployee(data: any): Observable<any> {
    const url = '/api/Employee/SaveEmployeeRecord';
    return this.http.post(url, data);
  }
  public updatePersonalInfo(data: any): Observable<any> {
    const url = '/api/Employee/UpdatePersonalInformation';
    return this.http.put(url, data);
  }
  public updateDepartmentInfo(data: any): Observable<any> {
    const url = '/api/Employee/UpdateEmployeeInformationStatusRecord';
    return this.http.put(url, data);
  }
  public updateBankInfo(data: any): Observable<any> {
    const url = '/api/Employee/UpdateEmployeeBankInformation';
    return this.http.put(url, data);
  }

  addEducationInfo(data: EducationPayload): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Employee/AddEducationalInformationRecord`,
      data,
      this.options
    );
  }

  public updateEducationInfo(data: EducationDetails): Observable<any> {
    const url = '/api/Employee/UpdateEducationalInformationRecord';
    return this.http.post(url, data);
  }

  deleteEducationRecord(
    educationId: string,
    userId: string
  ): Observable<BaseResponse> {
    return this.httpService.delete(
      `/api/Employee/DeleteEducationalInformationRecord?educationId=${educationId}&userId=${userId}`,
      this.options
    );
  }

  addExperienceInfo(data: ExperiencePayload): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Employee/SaveEmployeeExperienceInformation`,
      data,
      this.options
    );
  }

  deleteExperienceRecord(
    experienceId: string,
    userId: string
  ): Observable<BaseResponse> {
    return this.httpService.delete(
      `/api/Employee/DeleteEmployeeExperianceInfoRecord?experienceId=${experienceId}&userId=${userId}`,
      this.options
    );
  }

  public updateExperienceInfo(data: ExperienceDetails): Observable<any> {
    const url = '/api/Employee/UpdateEmployeeExperianceInfo';
    return this.http.put(url, data);
  }

  public updateEmergencyInfo(data: any): Observable<any> {
    const url = '/api/Employee/UpdateEmployeeEmergencyContact';
    return this.http.put(url, data);
  }
  public updateLoginInfo(employeeId: string): Observable<any> {
    const url = `/api/Employee/UpdateEmployeeLoginLogoutTime?employeeId=${employeeId}`;
    return this.http.put(url, '');
  }

  public getAccountList(): Observable<any> {
    const url = '/api/Dropdown/GetAccountDropdownList';
    return this.http.get(url);
  }
  public getLocationList(accountId: any): Observable<any> {
    const url = `/api/Dropdown/GetAccountLocationDropdownList?accountId=${accountId}`;
    return this.http.get(url);
  }
  public getEmployeeMangerList(
    accountId: string,
    locationId: string
  ): Observable<any> {
    const url = `/api/Dropdown/GetEmployeeDropdownList?accountId=${accountId}&locationId=${locationId}`;
    return this.http.get(url);
  }
  public getDepartmentList(
    accountId: any,
    locationId: string
  ): Observable<any> {
    const url = `/api/Dropdown/GetDepartmentDropdownList?accountId=${accountId}&locationId=${locationId}`;
    return this.http.get(url);
  }
  public getDesignations(
    accountId?: string,
    locationId?: string
  ): Observable<any[]> {
    const url = `/api/Dropdown/GetDesignationDropdownList?accountId=${accountId}&locationId=${locationId}`;
    return this.http.get(url);
  }
  public getEmployeeTypeList(lookupId: string): Observable<any[]> {
    const url = `/api/LookUp/GetSubLookUpListRecord?lookupId=${lookupId}`;
    return this.http.get(url);
  }
  public getEmployeeById(employeeId: string): Observable<any> {
    const url = `/api/Employee/GetEmployeeDataByEmployeeId?employeeId=${employeeId}`;
    return this.http.get(url);
  }
  public getEmployeeList(
    search: string,
    pageNo: number,
    pageSize: number,
    locationId: string,
    accountId: string,
    userId: string
  ): Observable<any[]> {
    const url = `/api/Employee/GetEmployeeRecordList?SearchQuery=${search}&PageNumber=${pageNo}&PageSize=${pageSize}&AccountId=${accountId}&LocationId=${locationId}&UserId=${userId}`;
    return this.http.get(url);
  }

  public deleteEmployeeRecord(empId: string, userId: string): Observable<any> {
    const url = `/api/Employee/DeleteEmployeeRecordById?employeeId=${empId}&userId=${userId}`;
    return this.http.delete(url);
  }

  // Permission

  getPermissionsById(id: number): Observable<any> {
    const url = `/api/Employee/GetUserClaimsDataByEmployeeId?employeeId=${id}`;
    return this.http.get(url);
  }

  public getRolesList(
    accountId: string,
    locationId: string
  ): Observable<any[]> {
    const url = `/api/Dropdown/GetDropdownListForRoles?accountId=${accountId}&locationId=${locationId}`;
    return this.http.get(url);
  }

  // Role List

  getAccountRoleById(id: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Account/GetAccountRolesById?id=${id}`,
      this.options
    );
  }

  getAccountRoleList(id: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Account/GetAccountRoleListByLocationId?locationId=${id}`,
      this.options
    );
  }
  getAllRoles(): Observable<BaseResponse> {
    return this.httpService.get(`/api/Role/GetRoleList`, this.options);
  }

  // public getDepartmentList(accountId:any,locationId:string): Observable<any> {
  //   const url = `/api/Dropdown/GetDepartmentDropdownList?accountId=${accountId}&locationId=${locationId}`;
  //   return this.http.get(url);
  // }
  // public getLocationList(accountId:any): Observable<any> {
  //   const url = `/api/Dropdown/GetAccountLocationDropdownList?accountId=${accountId}`;
  //   return this.http.get(url);
  // }

  // Leave Employee
  public getLeaveEmployeeList(data: any): Observable<any[]> {
    // const url = `${environment.apiUrl}/api/Attendance/GetEmpLeaveListSearchQuery=${data?.search}&PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}`;
    const url = `/api/Attendance/EmployeeLeaveList?SearchQuery=${data?.search}&employeeId=${data?.employeeId}&PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}`;
    return this.http.get(url);
  }

  public getLookUpList(): Observable<any[]> {
    const url = '/api/LookUp/GetLookUpList';
    return this.http.get(url);
  }
  public getSubLookUpById(lookUpId: string): Observable<any> {
    const url = `/api/LookUp/GetSubLookUpListRecord?lookupId=${lookUpId}`;
    return this.http.get(url);
  }
  public addLeaveEmployee(data: any): Observable<any> {
    const url = '/api/Attendance/SaveAndUpdateEmpLeave';
    return this.http.post(url, data);
  }

  // permission APis

  public getPageList(): Observable<any[]> {
    const url = `/api/Page/GetPageList`;
    return this.http.get(url);
  }

  public getActionList(): Observable<any[]> {
    const url = `/api/Action/GetActionRecordList`;
    return this.http.get(url);
  }

  public updateUserPermissions(data: any): Observable<any[]> {
    const url = `/api/Employee/UpsertUserClaimsRecord`;
    return this.http.post(url, data);
  }

  // Break APIs

  public addEmployeeBreak(data: BreakTimeRecord): Observable<BaseResponse> {
    const url = '/api/Employee/InsertEmployeeBreakRecord';
    return this.http.post(url, data);
  }

  public updateEmployeeBreakRecord(
    data: UpdateEmployeeBreakRecord
  ): Observable<BaseResponse> {
    const url = '/api/Employee/UpdateEmployeeBreakRecord';
    return this.http.put(url, data);
  }

  public getEmployeeBreak(payload: BreakTimePayload): Observable<BaseResponse> {
    const url = `/api/Employee/GetEmployeeBreakRecord?RelatedToId=${payload.relatedToId}&EmployeeId=${payload.employeeId}`;
    return this.http.get(url);
  }

  public UpdatePersonalInformation(data: FormData): Observable<any> {
    const headers = new HttpHeaders();
    headers.append('Content-Type', 'multipart/form-data');
    const url = '/api/Employee/UpdateEmployeeProfileImage';
    return this.http.put(url, data, { headers: headers });
  }

  // Method to change password
  changePassword(
    newPassword: string,
    employeeId: string,
    userId: string
  ): Observable<any> {
    const payload = { newPassword, employeeId, userId };
    return this.http.put(
      `/api/Employee/ChangeEmployeePasswordByEmployeeId`,
      payload
    );
  }

  updatePassword(payload: any): Observable<any> {
    return this.http.put(
      `/api/Employee/ChangeEmployeePasswordByEmployeeId`,
      payload
    );
  }

  updateEmployeeLeaveStatusById(
    payload: UpdateEmployeeLeaveStatus
  ): Observable<any> {
    return this.http.put(
      `/api/Employee/UpdateEmployeeLeaveStatusById`,
      payload
    );
  }

  updateEmployeeLeaveStatusByHRId(payload: LeaveStatusByHR): Observable<any> {
    return this.http.put(
      `/api/Employee/UpdateEmployeeLeaveStatusByHRId`,
      payload
    );
  }

  updateEmployeeResignationRecord(payload: ResignationRecord): Observable<any> {
    return this.http.put(
      `/api/Employee/UpdateEmployeeResignationRecord`,
      payload
    );
  }

  updateEmployeeActiveAndInActiveStatus(
    employeeId: string,
    userId: string,
    isActive: boolean
  ): Observable<any> {
    const data = {
      employeeId: employeeId,
      userId: userId,
      isActive: isActive,
    };
    return this.http.put(
      `/api/Employee/UpdateEmployeeActiveAndInActiveStatus`,
      data
    );
  }

  public getEmployeeCount(accountId: string, locationId: string) {
    const url = `/api/Employee/GetEmployeeCount?AccountId=${accountId}&LocationId=${locationId}`;
    return this.http.get(url);
  }
  public getEmployeeLeaveListByAdmin(
    employeeId: string,
    accountId: string,
    locationId: string
  ): Observable<any[]> {
    const url = `/api/Attendance/GetEmpApprovalListByManager?employeeId=${employeeId}&accountId=${accountId}&locationId=${locationId}`;

    return this.http.get(url);
  }
  public getEmployeeLeaveListByHr(
    accountId: string,
    locationId: string
  ): Observable<any[]> {
    const url = `/api/Attendance/GetEmpApprovalListByHR?accountId=${accountId}&locationId=${locationId}`;
    return this.http.get(url);
  }
  public getAssetsListById(employeeId: string): Observable<any> {
    const url = `/api/Assets/GetAssetsDetailByEmpId?employeeId=${employeeId}`;
    return this.http.get(url);
  }
  public getProjectsListById(employeeId: string): Observable<any> {
    const url = `/api/Project/GetProjectDetailByEmpId?employeeId=${employeeId}`;
    return this.http.get(url);
  }

  getDashboardEmployeeCount(
    fromDate: string,
    toDate: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Employee/GetDashboardEmployeeCount?fromDate=${fromDate}&toDate=${toDate}`,
      this.options
    );
  }

  getEmployeeBirthdayList(
    accountId: string,
    locationId: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Employee/GetEmployeeBirthdayList?AccountId=${accountId}&LocationId=${locationId}`,
      this.options
    );
  }
}
