import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClientsContentPageComponent } from './clients-content-page/clients-content-page.component';
import { ClientsListComponent } from './clients-list/clients-list.component';
import { ClientsComponent } from './clients.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { ClientDetailsComponent } from './client-details/client-details.component';

const routes: Routes = [
  {
    path: '',
    component: ClientsComponent,
    children: [
      {
        path: 'client-page',
        canActivate: [AuthGuard],
        data: {claimType: ['CLIENT_DEL','CLIENT_EXPO','CLIENT_ADD','CLIENT_UPDATE','CLIENT_VIEW']},
        component: ClientsContentPageComponent,
      },
      {
        path: 'client-list',
        canActivate: [AuthGuard],
        data: {claimType: ['CLIENT_DEL','CLIENT_EXPO','CLIENT_ADD','CLIENT_UPDATE','CLIENT_VIEW']},
        component: ClientsListComponent,
      },
      {
        path: 'client-details/:id',
        canActivate: [AuthGuard],
        data: {claimType: ['CLIENT_DEL','CLIENT_EXPO','CLIENT_ADD','CLIENT_UPDATE','CLIENT_VIEW']},
        component: ClientDetailsComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClientsRoutingModule {}
