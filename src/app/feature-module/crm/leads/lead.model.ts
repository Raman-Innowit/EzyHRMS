export interface Lead {
  accountId: string;
  accountName: string;
  assignToId: string;
  assignToName: string;
  createdDate: string;
  description: string;
  leadAddress: string;
  leadCode: string;
  leadContactEmail: string;
  leadContactMobile: string;
  leadContactName: string;
  leadCustomerName: string;
  leadSource: string;
  leadSourceValue: string;
  leadStatusId: string;
  leadStatusName: string;
  leadSubStatusId: string;
  leadSubStatusName: string;
  leadTypeId: string;
  leadTypeName: string;
  locationId: string;
  locationName: string;
  priorityId: string;
  priorityName: string;
  statusId: number;
  statusName: string;
  subStatus: string;
  subStatusId: number;
  subStatusName: string;  
  subject: string;
  visibility: string;
  tag: string;
  leadDescription: string;
  
}
export interface LeadTeamList {
  accountName: number;
  close: number;
  inprogress: number;
  locationName: number;
  new: number;
  open : number;
  teamName : number;
  total : number;

}