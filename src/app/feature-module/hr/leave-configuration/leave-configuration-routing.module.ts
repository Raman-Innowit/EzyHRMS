import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LeaveConfigurationComponent } from './leave-configuration.component';
import { AccrualManagementComponent } from './accrual-management/accrual-management.component';
import { BalanceConfigurationComponent } from './balance-configuration/balance-configuration.component';
import { PolicyConfigurationComponent } from './policy-configuration/policy-configuration.component';
import { PolicyEnforcementComponent } from './policy-enforcement/policy-enforcement.component';
import { TypeConfigurationComponent } from './type-configuration/type-configuration.component';

const routes: Routes = [
  {
    path: '',
    component: LeaveConfigurationComponent,
    children: [
      { path: 'accrual-management', component: AccrualManagementComponent },
      { path: 'balance-config', component: BalanceConfigurationComponent },
      { path: 'policy-config', component: PolicyConfigurationComponent },
      { path: 'policy-enforce', component: PolicyEnforcementComponent },
      { path: 'type-config', component: TypeConfigurationComponent },
      
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LeaveConfigurationRoutingModule { }
