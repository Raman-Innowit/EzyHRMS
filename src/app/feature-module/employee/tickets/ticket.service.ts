import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private http = inject(HttpService);
  constructor() { }
  public getTicketList(data: any, employeeId: string): Observable<any[]> {
    let param = `PageNumber=${data?.pageNo}&PageSize=${data?.pageSize}`;
    if (data?.search) param += `&SearchQuery=${data?.search}`;
    const url = `/api/Ticket/GetTicketList?employeeId=${employeeId}&${param}`;
    return this.http.get(url);
  }
  public getTicketDetailById(id: any): Observable<any[]> {
    const url = `/api/Lead/GetLeadDataById?LeadId=${id}`;
    return this.http.get(url);
  }

  public addTickets(data: any): Observable<any> {
    const url = '/api/Ticket/InsertTicketRecord';
    return this.http.post(url, data);
  }

  public updateTicketsDetails(data: any): Observable<any> {
    const url = '/api/Ticket/UpdateTicketRecord';
    return this.http.put(url, data);
  }

  public deleteTicketRecord(ticketId: string): Observable<any> {
    const url = `/api/Ticket/DeleteTicketRecordById?ticketId=${ticketId}`;
    return this.http.delete(url);
  }
}
