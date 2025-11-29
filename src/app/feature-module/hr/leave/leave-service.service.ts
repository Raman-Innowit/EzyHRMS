import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LeaveServiceService {
  private apiUrl = 'https://api.example.com/leave-approvals'; // Replace with your API URL

  constructor(private http: HttpClient) {}

  // Fetch leave approval data
  getLeaveApprovals(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Approve a leave request
  approveLeave(leaveId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/approve`, { leaveId });
  }

  // Reject a leave request
  rejectLeave(leaveId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/reject`, { leaveId });
  }


  // TimeSheet

  public getTimesheetByEmpId(data:any): Observable<any> {
    const url = `${environment.apiUrl}/api/Attendance/GetTimesheetByEmpid?EmpId=${data}`
    return this.http.get(url);
  }

  
  public addTimesheet(data: any): Observable<any> {
    const url = `${environment.apiUrl}/api/Attendance/EmpOdTimesheetInsertUpdate`;
    return this.http.post(url, data)
  }

  public deleteTimesheetRecord(timesheetId: string): Observable<any> {
    const url = `/api/Timesheet/DeleteTimesheetRecordById=${timesheetId}`;
    return this.http.delete(url);
  }

  // OD and Out-Of-Duty Timeheet
  public getOdTimesheetList(): Observable<any> {
    const url = ''
    return this.http.get(url);
  }

  public getOutofDutyTimesheetList(): Observable<any> {
    const url = ''
    return this.http.get(url);
  }

  
  public addOdTimesheet(data: any): Observable<any> {
    const url = `${environment.apiUrl}/api/Attendance/EmpOutstationInsertUpdate`;
    return this.http.post(url, data)
  }


  public addOutOfDutyTimesheet(data: any): Observable<any> {
    const url = `${environment.apiUrl}/api/Attendance/EmpODInsertUpdate`;
    return this.http.post(url, data)
  }

  public deleteOdTimesheetRecord(timesheetId: string): Observable<any> {
    const url = `/api/Timesheet/DeleteTimesheetRecordById=${timesheetId}`;
    return this.http.delete(url);
  }
}
