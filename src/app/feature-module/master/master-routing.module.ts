import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TeamComponent } from './team/team.component';
import { RoleComponent } from './role/role.component';
import { LookupComponent } from './lookup/lookup.component';
import { DesignationComponent } from './designation/designation.component';
import { DepartmentComponent } from './department/department.component';
import { StatusComponent } from './status/status.component';
import { CategoryComponent } from './category/category.component';
import { CountryComponent } from './country/country.component';
import { ProductComponent } from './product/product.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'team', pathMatch: 'full' },
  {
    path: "team",
    canActivate: [AuthGuard],
    data: { claimType: ['MST_ADD', 'MST_VIEW', 'MST_DEL', 'MASTER_EDIT'] },
    component: TeamComponent
  },
  {
    path: "role",
    canActivate: [AuthGuard],
    data: { claimType: ['MST_ADD', 'MST_VIEW', 'MST_DEL', 'MASTER_EDIT'] },
    component: RoleComponent
  },
  {
    path: "lookup",
    canActivate: [AuthGuard],
    data: { claimType: ['MST_ADD', 'MST_VIEW', 'MST_DEL', 'MASTER_EDIT']},
    component: LookupComponent
  },
  {
    path: "designation",
    canActivate: [AuthGuard],
    data: { claimType: ['MST_ADD', 'MST_VIEW', 'MST_DEL', 'MASTER_EDIT'] },
    component: DesignationComponent
  },
  {
    path: "department",
    canActivate: [AuthGuard],
    data: { claimType: ['MST_ADD', 'MST_VIEW', 'MST_DEL', 'MASTER_EDIT'] },
    component: DepartmentComponent
  },
  {
    path: "status",
    canActivate: [AuthGuard],
    data: { claimType: ['MST_ADD', 'MST_VIEW', 'MST_DEL', 'MASTER_EDIT']},
    component: StatusComponent
  },
  {
    path: "category",
    canActivate: [AuthGuard],
    data: { claimType: ['MST_ADD', 'MST_VIEW', 'MST_DEL', 'MASTER_EDIT']},
    component: CategoryComponent
  },
  {
    path: "country",
    canActivate: [AuthGuard],
    data: { claimType: ['MST_ADD', 'MST_VIEW', 'MST_DEL', 'MASTER_EDIT'] },
    component: CountryComponent
  },
  {
    path: "product",
    canActivate: [AuthGuard],
    data: { claimType: ['MST_ADD', 'MST_VIEW', 'MST_DEL', 'MASTER_EDIT'] },
    component: ProductComponent
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MasterRoutingModule { }
