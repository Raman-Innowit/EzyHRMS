import { HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AttendancePayload,
  CalenderHolidayUpdate,
  EmpChartInOutPayload,
  EmpDailyActivity,
  EmpLeaveBalancePayload,
  EmployeeChartInsert,
  EmpTimesheetInsertUpdate,
  RosterInsert,
  EmpApprovalDetails,
  EmpApprovalHRDetails,
  UpdateLeaveBalance,
  UpdateEmployeeTimesheetByHR,
  UpdateEmployeeTimesheetByID,
  EmpOutStationInsertUpdate,
  EmpODInsertUpdate,
  AddUpdateExpense,
  CalenderInsert,
  EmpInoutTimeUpdate,
  UpdateEmpApproval,
} from 'src/app/core/helpers/models/attendance.model';
import { BaseResponse } from 'src/app/core/helpers/models/common.model';
import { HttpService } from 'src/app/core/services/http/http.service';

@Injectable({
  providedIn: 'root',
})
export class AttendanceService {
  private httpService = inject(HttpService);

  headers = new HttpHeaders({
    clientId: 'DigiHRMS',
    clientSecret: 'DigiHRMSSecret',
  });
  options = { headers: this.headers };

  //post method
  saveAndUpdateEmpLeave(data: AttendancePayload): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/SaveAndUpdateEmpLeave`,
      data,
      this.options
    );
  }

  saveAndUpdateEmpLeaveBalance(
    data: EmpLeaveBalancePayload
  ): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/SaveAndUpdateEmpLeaveBalance`,
      data,
      this.options
    );
  }

  calenderHolidayUpdate(data: CalenderHolidayUpdate): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/CalenderHolidayUpdate`,
      data,
      this.options
    );
  }

  empChartInsert(data: EmployeeChartInsert): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/EmpChartInsert`,
      data,
      this.options
    );
  }

  empDailyActivity(data: EmpDailyActivity): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/EmpDailyActivity`,
      data,
      this.options
    );
  }

  empODInsertUpdate(data: EmpODInsertUpdate): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/EmpODInsertUpdate`,
      data,
      this.options
    );
  }

  empTimesheetInsertUpdate(
    data: EmpTimesheetInsertUpdate
  ): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/UpsertEmployeeTimesheetRecord`,
      data,
      this.options
    );
  }

  empOutstationInsertUpdate(
    data: EmpOutStationInsertUpdate
  ): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/EmpOutstationInsertUpdate`,
      data,
      this.options
    );
  }

  empRoasterInsert(data: RosterInsert): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/EmpRoasterInsert`,
      data,
      this.options
    );
  }

  empApprovalDetails(data: EmpApprovalDetails): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/EmpApprovalDetails`,
      data,
      this.options
    );
  }

  empApprovalHRDetails(data: EmpApprovalHRDetails): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/EmpApprovalHRDetails`,
      data,
      this.options
    );
  }

  updateLeaveBalanceOfCalendarMaster(
    data: UpdateLeaveBalance
  ): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/UpdateLeaveBalanceOfCalendarMaster`,
      data,
      this.options
    );
  }

  addUpdateExpense(data: AddUpdateExpense): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/AddUpdateExpense`,
      data,
      this.options
    );
  }

  calenderInsert(data: CalenderInsert): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/CalenderInsert`,
      data,
      this.options
    );
  }

  updateEmpApprovalByManager(
    data: UpdateEmpApproval
  ): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/UpdateEmpApprovalByManager`,
      data,
      this.options
    );
  }

  updateEmpApprovalByHR(data: UpdateEmpApproval): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Attendance/UpdateEmpApprovalByHR`,
      data,
      this.options
    );
  }

  //put method
  empChartInoutTimeUpdate(
    data: EmpChartInOutPayload
  ): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/Attendance/EmpChartInoutTimeUpdate`,
      data,
      this.options
    );
  }

  empInoutTimeUpdate(data: EmpInoutTimeUpdate): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/Attendance/EmpInoutTimeUpdate`,
      data,
      this.options
    );
  }

  updateEmployeeTimesheetStatusById(
    data: UpdateEmployeeTimesheetByID
  ): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/Attendance/UpdateEmployeeTimesheetStatusById`,
      data,
      this.options
    );
  }

  updateEmployeeTimesheetStatusByHRId(
    data: UpdateEmployeeTimesheetByHR
  ): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/Attendance/UpdateEmployeeTimesheetStatusByHRId`,
      data,
      this.options
    );
  }

  updateODStatusById(
    data: UpdateEmployeeTimesheetByID
  ): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/Attendance/UpdateODStatusById`,
      data,
      this.options
    );
  }

  updateODStatusByHRId(
    data: UpdateEmployeeTimesheetByHR
  ): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/Attendance/UpdateODStatusByHRId`,
      data,
      this.options
    );
  }

  updateOutStationStatusById(
    data: UpdateEmployeeTimesheetByID
  ): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/Attendance/UpdateOutStationStatusById`,
      data,
      this.options
    );
  }

  updateOutStationStatusByHRId(
    data: UpdateEmployeeTimesheetByHR
  ): Observable<BaseResponse> {
    return this.httpService.put(
      `/api/Attendance/UpdateOutStationStatusByHRId`,
      data,
      this.options
    );
  }

  //get method
  getEmpChartDetails(
    employeeID: string,
    startDate: string,
    endDate: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/EmpChartDetails?EmployeeID=${employeeID}&StartDate=${startDate}&EndDate=${endDate}`,
      this.options
    );
  }

  getTimesheetByEmpid(employeeID: string[]): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetTimesheetByEmpid?EmpId=${employeeID}`,
      this.options
    );
  }

  getTimesheetByTimesheetId(id: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetEmployeeTimesheetById?id=${id}`,
      this.options
    );
  }

  getMasterCalendar(year: number): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetMasterCalendar?year=${year}`,
      this.options
    );
  }

  getEmployeeLeaveList(
    search: string,
    employeeID: string,
    pageNumber: number,
    pageSize: number
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/EmployeeLeaveList?SearchQuery=${search}&EmployeeId=${employeeID}&PageNumber=${pageNumber}&PageSize=${pageSize}`,
      this.options
    );
  }

  getODByEmpId(employeeId: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetODByEmpId?EmployeeId=${employeeId}`,
      this.options
    );
  }

  getOutstationByEmpId(employeeId: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetOutstationByEmpId?EmployeeId=${employeeId}`,
      this.options
    );
  }

  getEmpDayChartRoles(
    szType: string,
    AccountId: string,
    LocationId: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetEmpDayChartRoles?szType=${szType}&AccountId=${AccountId}&LocationId=${LocationId}`,
      this.options
    );
  }

  getODCountByEmployeeId(employeeId: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetODCountByEmployeeId?Empid=${employeeId}`,
      this.options
    );
  }

  getEmpExpenseCountByEmployeeId(employeeId: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetEmpExpenseCountByEmployeeId?Empid=${employeeId}`,
      this.options
    );
  }

  getOutStationCountByEmployeeId(employeeId: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetOutStationCountByEmployeeId?Empid=${employeeId}`,
      this.options
    );
  }

  getLeaveCountByEmployeeId(employeeId: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetLeaveCountByEmployeeId?Empid=${employeeId}`,
      this.options
    );
  }
  getLeaveCountLeaveDetailByEmployeeId(
    employeeId: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetLeaveCountByEmployeeId?Empid=${employeeId}`,
      this.options
    );
  }
 
  getLeaveCountAttendanceDetailByEmployeeId(
    employeeId: string | null,
    fromDate: string,
    toDate: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Employee/GetCalculateAttendanceStats?employeeId=${employeeId}&fromDate=${fromDate}&toDate=${toDate}`,
      this.options
    );
  }
  

  getExpenseByEmployeeId(
    searchQuery: string,
    employeeId: string,
    pageNumber: number,
    pageSize: number
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetExpenseByEmployeeId?SearchQuery=${searchQuery}&EmployeeId=${employeeId}&PageNumber=${pageNumber}&PageSize=${pageSize}`,
      this.options
    );
  }

  getHolidayCalendar(
    accountId: string,
    locationId: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetHolidayCalendar?AccountId=${accountId}&LocationId=${locationId}`,
      this.options
    );
  }

  getEmpParameterDay(actionType?: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetEmpParameterDay?actionType=${actionType}`,
      this.options
    );
  }

  getEmployeeLeaveListByAdmin(
    searchQuery: string,
    employeeId: string,
    pageNumber: number,
    pageSize: number
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetEmployeeLeaveListByAdmin?SearchQuery=${searchQuery}&EmployeeId=${employeeId}&PageNumber=${pageNumber}&PageSize=${pageSize}`,
      this.options
    );
  }

  getEmployeeLeaveListByHR(
    searchQuery: string,
    leaveTypeRequest: string,
    employeeId: string,
    pageNumber: number,
    pageSize: number
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetEmployeeLeaveListByHR?SearchQuery=${searchQuery}&LeaveTypeRequest=${leaveTypeRequest}&EmployeeId=${employeeId}&PageNumber=${pageNumber}&PageSize=${pageSize}`,
      this.options
    );
  }

  getDashboardLeaveCountByEmpId(
    Empid: string,
    fromDate: string,
    toDate: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetDashboardLeaveCountByEmpId?Empid=${Empid}&fromDate=${fromDate}&toDate=${toDate}`,
      this.options
    );
  }

  //delete method
  deleteEmpLeaveByEmpId(id: string): Observable<BaseResponse> {
    return this.httpService.delete(
      `/api/Attendance/DeleteEmpLeaveByLeaveId?Id=${id}`,
      this.options
    );
  }

  deleteExpenseByEmpId(id: string, userId: string): Observable<BaseResponse> {
    return this.httpService.delete(
      `/api/Attendance/DeleteExpenseByEmpId?Id=${id}&userId=${userId}`,
      this.options
    );
  }

  public getHolidayCount(accountId: string, locationId: string) {
    const url = `/api/Attendance/GetHolidayCount?accountId=${accountId}&locationId=${locationId}`;
    return this.httpService.get(url);
  }
  public getEmployeeDashBoardDataList(employeeId: string) {
    const url = `/api/Employee/GetEmployeeDashBoardDataList?employeeId=${employeeId}`;
    return this.httpService.get(url);
  }

  getTimesheetCountByEmployeeId(employeeId: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Attendance/GetTimesheetCountByEmployeeId?Empid=${employeeId}`,
      this.options
    );
  }
}
