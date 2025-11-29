import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ConsultancyAgencyListComponent } from './consultancy-agency-list/consultancy-agency-list.component';
import { ConsultancyAgencyDetailComponent } from './consultancy-agency-detail/consultancy-agency-detail.component';

const routes: Routes = [
    { path: '',
      data: { claimType: ['CONSULT_DEL','CONSULT_EXPORT','CONSULT_UPDATE','CONSULT_ADD','CONSULT_VIEW']},
      component: ConsultancyAgencyListComponent },
    { path: 'detail/:id', 
      data: { claimType: ['CONSULT_UPDATE','CONSULT_VIEW']},
      component: ConsultancyAgencyDetailComponent },
    { path: '**', redirectTo:'',pathMatch:'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ConsultancyAgencyRoutingModule { }
