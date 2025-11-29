import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MasterRoutingModule } from './master-routing.module';
import { TeamComponent } from './team/team.component';
import { DepartmentComponent } from './department/department.component';
import { DesignationComponent } from './designation/designation.component';
import { LookupComponent } from './lookup/lookup.component';
import { RoleComponent } from './role/role.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { SharedModule } from 'src/app/shared/shared.module';
import { AddLookupComponent } from './lookup/add-lookup/add-lookup.component';
import { AddDesinationComponent } from './designation/add-desination/add-desination.component';
import { AddDepartmentComponent } from './department/add-department/add-department.component';
import { AddTeamComponent } from './team/add-team/add-team.component';
import { CategoryComponent } from './category/category.component';
import { CountryComponent } from './country/country.component';
import { StatusComponent } from './status/status.component';
import { AddActionLookupComponent } from './lookup/add-action-lookup/add-action-lookup.component';
import { RoleModalComponent } from './role/role-modal/role-modal.component';
import { CategoryModalComponent } from './category/category-modal/category-modal.component';
import { StatusModalComponent } from './status/status-modal/status-modal.component';
import { CountryModalComponent } from './country/country-modal/country-modal.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { ProductComponent } from './product/product.component';
import { AddProductComponent } from './product/add-product/add-product.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
 

@NgModule({
  declarations: [
    TeamComponent,
    DepartmentComponent,
    DesignationComponent,
    LookupComponent,
    RoleComponent,
    AddLookupComponent,
    AddDesinationComponent,
    AddDepartmentComponent,
    AddTeamComponent,
    CategoryComponent,
    CountryComponent,
    StatusComponent,
    AddActionLookupComponent,
    RoleModalComponent,
    CategoryModalComponent,
    StatusModalComponent,
    CountryModalComponent,
    ProductComponent,
    AddProductComponent
    
  ],
  imports: [
    CommonModule,
    MasterRoutingModule,
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    MatPaginatorModule,
    MatSlideToggleModule,
  ]
})
export class MasterModule { }
