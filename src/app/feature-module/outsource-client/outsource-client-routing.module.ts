import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OutsourceClientComponent } from './outsource-client/outsource-client.component';
import { OutsourceClientDetailComponent } from './outsource-client-detail/outsource-client-detail.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

const routes: Routes = [
  {
    path: '', component: OutsourceClientComponent,
    data: { claimType: ['OSC_Delete','OSC_EDIT','OSC_ADD','OSC_VIEW'] },
    canActivate: [AuthGuard],
  },
  {
    path: 'detail/:id', component: OutsourceClientDetailComponent,
    data: { claimType: ['OSC_EDIT','OSC_VIEW'] },
    canActivate: [AuthGuard],
  },
  { path: '**', redirectTo: '', pathMatch: 'full' }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OutsourceClientRoutingModule { }
