import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { PackagesListComponent } from './packages-list/packages-list.component';

const routes: Routes = [

  { path: '', redirectTo: 'packages-list', pathMatch: 'full' },
  {
    path: 'packages-list',
    canActivate: [AuthGuard],
    data: { claimType: [
      'SA_PKG_VIEW',
      'SA_PKG_ADD',
      'SA_PKG_UPDATE',
      'SA_PKG_DEL',
      'SA_PKG_EXPO',
    ] },
    component: PackagesListComponent
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PackagesRoutingModule { }
