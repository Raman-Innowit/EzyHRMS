import { Component, inject, Inject } from '@angular/core';
import { AbstractControl, FormBuilder, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { TicketService } from '../ticket.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { Validators } from 'ngx-editor';
import { catchError, EMPTY, take } from 'rxjs';
import { StatusData } from 'src/app/core/helpers/models/common.model';
import { StatusService } from 'src/app/core/services/status/status.service';
import {  routes } from 'src/app/core/core.index';
import { LeadLookups, TicketsModuleLookUps } from 'src/app/core/helpers/constants/common.constant';
import { LeadService } from 'src/app/feature-module/crm/leads/lead.service';
import { EmployeeService } from '../../employees/employee.service';
import { Employee } from 'src/app/core/helpers/models/department.model';
import { NotesService } from 'src/app/core/services/notes/notes.service';
import { ClientService } from '../../clients/client.service';
import { DropdownService } from 'src/app/core/services/dropdown/dropdown.service';
import { AccountDropDown, AccountLocationDropDown } from 'src/app/core/helpers/models/account.model';

@Component({
  selector: 'app-add-edit-ticket',
  templateUrl: './add-edit-ticket.component.html',
  styleUrl: './add-edit-ticket.component.scss'
})
export class AddEditTicketComponent {
  private empService = inject(EmployeeService);
  private notesService = inject(NotesService);
  public routes = routes;
  isSubmitted = false;
  accountName!: string;
public addTicketForm!: UntypedFormGroup;
ownerId: string = '';
public employeeId: string = '';
public locationId: string = '';
public accountId: string = '';
public assignToId: string = '';
statusDesc!: string;
LocationList: AccountLocationDropDown[] = [];
ticketActivities: any[] = [];
status: StatusData[] = [];
public leadPriority: any[] = [];
employeeList: Employee[] = [];
  accountList: AccountDropDown[] = [];
minDate= new Date();
  private dropdownService = inject(DropdownService);

constructor(
  public dialogRef: MatDialogRef<AddEditTicketComponent>,
  private dialog: MatDialog,
  private fb: FormBuilder,
  private ticketService: TicketService,
  private toast: ToasterService,
  private statusService: StatusService,
  private leadService: LeadService,
  private clientService: ClientService,
  @Inject(MAT_DIALOG_DATA) public data: any
) {
 

 
  let userData = JSON.parse(localStorage.getItem('authObj') || '');
  this.employeeId = userData?.employeeId;
  this.accountId = userData?.accountId;
  this.assignToId = userData?.employeeId;
  this.locationId = userData?.employeeLocation[0]?.locationId;
 
}
ngOnInit(): void {
  this.getAccounts();
  this.createForm();
  this.patchValueForm();
  this.getStatusList();
  this.getLookupPriority();

  this.getEmployeeMangerList(this.locationId);
}
get c(): { [key: string]: AbstractControl } {
  return this.addTicketForm.controls;
}
patchValueForm(): void{
 
this.addTicketForm.patchValue({
  // statusId: this.data?.statusId,
  statusDesc: this.data?.statusId,
  priority: this.data?.priorityId,
  ownerName: this.data?.ownerId,
  subject: this.data?.subject,
  description: this.data?.description,
  categoryName: this.data?.categoryName,
  subCategoryName: this.data?.subCategoryName,
  relatedToName: this.data?.relatedToId,
  targetEndTime: this.data?.targetEndTime,
  assignToName: this.data?.assignToId,
 
})
}
createForm(): void{
   this.addTicketForm = this.fb.group({
     subject: [this.data?.subject || '',[Validators.required] ],
     description: [this.data?.description || '',[Validators.required] ],
     assignToName: [this.data?.assignToName || '',[Validators.required] ],
     assignToId: [this.data?.assignToId || ''],
     relatedToId: [this.data?.relatedToId || ''],
     ownerId: [this.data?.ownerId || ''],
    priorityId: [this.data?.priorityId || '', [Validators.required]],
     priority: [this.data?.priority || ''],
     ownerName: [this.data?.ownerName || '',[Validators.required] ],
     categoryId: [this.data?.categoryId || ''],
     categoryName: [this.data?.categoryName || '',[Validators.required] ],
     subCategoryId: [this.data?.subCategoryId || ''],
     subCategoryName: [this.data?.subCategoryName || '',[Validators.required] ],
     statusId: [this.data?.statusId || '',[Validators.required]],
     targetEndTime: [this.data?.targetEndTime || '' ],
    
   });

}

submit() {
     
  if (this.addTicketForm.invalid) {
    this.addTicketForm.markAllAsTouched();
    return;
  }
  const localData = JSON.parse(localStorage.getItem('authObj') || '{}');

  // Prepare data for API submission
  let payload = {
    id: this.addTicketForm.value?.id,
    subject: this.addTicketForm.value?.subject,
    description: this.addTicketForm.value?.description,
    relatedToId: this.addTicketForm.value?.relatedToId,
    relatedToName: this.accountName ? this.accountName : '',
    ownerId: localData?.employeeId,
    ownerName: this.addTicketForm.value?.ownerName,
    categoryId: this.addTicketForm.value?.categoryId,
    categoryName: this.addTicketForm.value?.categoryName,
    subCategoryId: this.addTicketForm.value?.subCategoryId,
    subCategoryName: this.addTicketForm.value?.subCategoryName,
    statusId:    '40',
    statusDesc:   'New',
    // statusId:    this.addTicketForm.value?.statusId,
    // statusDesc:   this.status.find( e=>e.id==this.addTicketForm.value?.statusId)?.name,
    priorityId: this.addTicketForm.value?.priorityId,
      priority: this.leadPriority.find(
        (e) => e.subLookUpId === this.addTicketForm.value?.priorityId
      )?.subLookUpName,
    // assignToId: this.employeeList.find(
    // (e) => e.employeeId === this.addTicketForm.value?.employeeList
    // )?.employeeId,
    assignToId:  this.addTicketForm.value?.assignToId,
    assignToName: this.employeeList.find(
    (e) => e.employeeId === this.addTicketForm.value?.assignToId
    )?.employeeName,
    targetEndTime: this.addTicketForm.value?.targetEndTime,
      
  }
  if (this.data?.id) {
    this.ticketService
      .updateTicketsDetails(payload)
      .pipe(
        catchError((error) => {
          console.error('Error updating Tickets:', error);
          alert(error.message || 'Failed to update Tickets.');
          return EMPTY;
        }),
        take(1) 
      )
      .subscribe((res: any) => {
        if (res?.statusCode > 200) {
          this.dialogRef.close(true);
          this.toast.typeSuccess(
            res?.data?.message || 'Tickets updated successfully!'
          );
          // this.fetchTicketActivities();
        }
      });
  } else {
    this.ticketService
      .addTickets(payload)
      .pipe(
        catchError((error) => {
          console.error('Error adding Tickets:', error);
          alert(error.message || 'Failed to add Tickets.');
          return EMPTY;
        }),
        take(1)
      )
      .subscribe((res: any) => {
       if (res?.statusCode > 200) {
          this.dialogRef.close(true);
          this.toast.typeSuccess(
            res?.data?.message || 'Tickets added successfully!'
          );
          // this.fetchTicketActivities();
        }
      });
  }

}
private getStatusList(): void {
 let SubLookUpId = TicketsModuleLookUps.ticketModelLookUpId;
     this.status = [];
     this.statusService
       .getDropdownForStatusMasterListBySubLookUpId(SubLookUpId )
       .pipe(
         catchError((error: any) => {
           return EMPTY;
         }),
         take(1)
       )
       .subscribe((response: any) => {
         if (response) {
           this.status = response?.data;
         }
       });
}
getLookupPriority(): void {
  let lookUpId = LeadLookups.LeadPriorityLookUPId;
  this.dropdownService
  .getSUbLookUpDropDownList(lookUpId)
  .pipe(
    catchError((error: any) => {
      return EMPTY;
    }),
    take(1)
  )
  .subscribe((response: any) => {
    if (response && response.message) {
      if (response.statusCode === 200) {
        this.leadPriority = response.data;
      }
    }
  });
}
getEmployeeMangerList(locationId: string): void {
  this.empService
    .getEmployeeMangerList(this.accountId, locationId)
    .pipe(
      catchError((error: any) => {
        return EMPTY;
      }),
      take(1)
    )
    .subscribe((response: any) => {
      if (response && response.message) {
        if (response.statusCode === 200) {
          this.employeeList = response.data;
        }
      }
    });
}
fetchTicketActivities(): void {
  this.notesService.getAllActivities(this.assignToId).subscribe({
    next: (response) => {
      if (response.statusCode === 200) {
        this.ticketActivities = response.data;
      } else {
        console.error('Failed to fetch lead activities:', response.message);
      }
    },
    error: (error) => {
      console.error('Error fetching lead activities:', error);
    },
  });
}

// getClientList(): void{
// this.clientService.getClientById().subscribe((res: any) =>{
//   this.clientlist = 
// })
// }
private getAccounts(): void {
  this.dropdownService
    .getAccountList()
    .pipe(
      catchError((error: any) => {
        return EMPTY;
      }),
      take(1)
    )
    .subscribe((response: any) => {
      if (response && response.message) {
        if (response.statusCode === 200) {
          this.accountList = response.data;
        }
      }
    });
}
getAccountName(id: string): void {
  const account = this.accountList.find((x) => x.accountId === id);
  this.accountName = account ? account.accountName : '';
  this.getLocations(id);
}
private getLocations(id: string): void {
  this.dropdownService
    .getLocationList(id)
    .pipe(
      catchError((error: any) => {
        return EMPTY;
      }),
      take(1)
    )
    .subscribe((response: any) => {
      if (response && response.message) {
        if (response.statusCode === 200) {
          this.LocationList = response.data;
        }
      }
    });
}
}

