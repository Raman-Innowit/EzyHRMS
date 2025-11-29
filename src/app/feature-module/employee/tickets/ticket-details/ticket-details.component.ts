import { Component } from '@angular/core';
import { TicketService } from '../ticket.service';

@Component({
  selector: 'app-ticket-details',
  standalone: true,
  imports: [],
  templateUrl: './ticket-details.component.html',
  styleUrl: './ticket-details.component.scss'
})
export class TicketDetailsComponent {
  public pageSize = 10;
  public totalData = 0;
  pageNo: number = 1;
  ticketDetail: any;
  data: any;
  public employeeId: string = '';
constructor( private ticketService: TicketService,){
  let userData = JSON.parse(localStorage.getItem('authObj') || '');
  this.employeeId = userData?.employeeId;
}
ngOnInit(): void {
  this.fetchTicketDetails(this.employeeId);
 

}
fetchTicketDetails(id: string){
  let param = {
    search: '',
    pageNo: this.pageNo,
    pageSize: this.pageSize,
    totalData: this.totalData,
  };
  this.ticketService.getTicketList(param, id).subscribe((res: any) => {
    this.ticketDetail = res.data?.ticketList;
  }
);
}
}
