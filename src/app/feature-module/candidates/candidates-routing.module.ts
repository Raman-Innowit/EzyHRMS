import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CandidateListComponent } from './candidate-list/candidate-list.component';
import { CandidateDetailComponent } from './candidate-detail/candidate-detail.component';

const routes: Routes = [
  {
    path: '',
    data: { claimType:  ['CANDID_VIEW', 'CANDID_EXPO', 'CANDID_EDIT', 'CANDID_DEL', 'CANDID_ADD']},
    component: CandidateListComponent
  },
  {
    path: 'detail/:id', 
    data: { claimType: ['CANDID_VIEW','CANDID_EDIT']},
    component: CandidateDetailComponent
  },
  {
    path: '**', redirectTo: '', pathMatch: 'full'
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CandidatesRoutingModule { }
