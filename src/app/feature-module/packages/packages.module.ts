import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PackagesRoutingModule } from './packages-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { PackagesListComponent } from './packages-list/packages-list.component';

@NgModule({
  declarations: [PackagesListComponent],
  imports: [CommonModule, PackagesRoutingModule, SharedModule],
})
export class PackagesModule { }
