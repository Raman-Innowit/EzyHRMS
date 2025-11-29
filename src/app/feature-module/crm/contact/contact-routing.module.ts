import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ContactComponent } from './contact.component';
import { ContactListComponent } from './contact-list/contact-list.component';
import { ContactGridComponent } from './contact-grid/contact-grid.component';
import { ContactDetailsComponent } from './contact-details/contact-details.component';

const routes: Routes = [{ path: '', component: ContactComponent ,children:[
  { path: '', component: ContactListComponent },
  { path: 'contact-list', 
    data: { claimType:['CNT_EXPO','CNT_VIEW','CNT_ADD','CNT_DEL','CNT_EDIT'] },
    component: ContactListComponent },
  { path: 'contact-grid', component: ContactGridComponent },
  { path: 'contact-details', 
    data: { claimType:['CNT_EXPO','CNT_VIEW','CNT_ADD','CNT_DEL','CNT_EDIT'] },
    component: ContactDetailsComponent },

]}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ContactRoutingModule { }
