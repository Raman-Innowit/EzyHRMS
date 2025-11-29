import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LeaveConfigurationRoutingModule } from './leave-configuration-routing.module';
import { AccrualManagementComponent } from './accrual-management/accrual-management.component';
import { BalanceConfigurationComponent } from './balance-configuration/balance-configuration.component';
import { LeaveConfigurationComponent } from './leave-configuration.component';
import { PolicyConfigurationComponent } from './policy-configuration/policy-configuration.component';
import { PolicyEnforcementComponent } from './policy-enforcement/policy-enforcement.component';
import { TypeConfigurationComponent } from './type-configuration/type-configuration.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    LeaveConfigurationComponent,
    AccrualManagementComponent,
    BalanceConfigurationComponent,
    PolicyConfigurationComponent,
    PolicyEnforcementComponent,
    TypeConfigurationComponent,
  ],
  imports: [
    CommonModule,
    LeaveConfigurationRoutingModule,
    SharedModule,
  ]
})
export class LeaveConfigurationModule { }
