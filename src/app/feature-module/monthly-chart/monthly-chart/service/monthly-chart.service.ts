import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MonthlyChartService {

 

  private apiUrl = `${environment.apiUrl}/api/Attendance/EmpChartInsert`;
  
  constructor(private http: HttpClient) {}

  getMonthlyChartData(payload: {
    accountID: string;
    locationID: string;
    employeeID: string;
    startDate: string;
    endDate: string;
    ip: string | null;
    userId: string | null;
  }): Observable<any> {
    
    return this.http.post<any>(this.apiUrl, payload);
  }

  public getEmployeeChartDetails(data: any): Observable<any> {
    const url = `${environment.apiUrl}/api/Attendance/EmpChartDetails?EmployeeID=${data.employeeID}&StartDate=${data.startDate}&EndDate=${data.endDate}`;
    return this.http.get(url)
  }
 
   
}
