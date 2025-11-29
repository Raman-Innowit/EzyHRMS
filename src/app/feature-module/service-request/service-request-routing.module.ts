import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ServiceRequestListComponent } from './service-request-list/service-request-list.component';
import { CommonServiceRequestDetailComponent } from '../standalone/common-service-request-detail/common-service-request-detail.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';


const routes: Routes = [
  {
    path: '', component: ServiceRequestListComponent,
    data: { claimType: ['SR_ADD','SR_UPDATE','SR_DEL','SR_VIEW','SR_EXPO'] },
    canActivate: [AuthGuard],
  },
  {
    path: 'detail/:id', component: CommonServiceRequestDetailComponent,
    data: { claimType: ['SR_UPDATE','SR_DEL','SR_VIEW'] },
    canActivate: [AuthGuard],
  },
  {
    path: '**', redirectTo: '', pathMatch: 'full'
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ServiceRequestRoutingModule { }
