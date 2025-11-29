import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CompanyListComponent } from './company-list/company-list.component';
import { CompanyDetailComponent } from './company-detail/company-detail.component';

const routes: Routes = [
  {
    path: '',
    data: { claimType: ['CMP_EDIT','COMP_VIEW','CMP_BULK', 'CMP_BULK_NOTI','CMP_DEL','CMP_ADD'] },
    component: CompanyListComponent
  },
  {
    path: 'detail/:id',
    data: { claimType: ['CMP_EDIT','COMP_VIEW'] },
    component: CompanyDetailComponent
  },
  {
    path: 'detail', 
    data: { claimType: ['CMP_EDIT','COMP_VIEW'] },
    component: CompanyDetailComponent
  },
  {
    path: '**', redirectTo: '', pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CompanyListRoutingModule { }
