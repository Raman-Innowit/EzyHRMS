import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { VenderRoutingModule } from './vender-routing.module';
import { VenderComponent } from './vender-comp/vender.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { VenderListComponent } from './vender-list/vender-list.component';
import { VenderAddComponent } from './vender-add/vender-add.component';
import { VenderDetailComponent } from './vender-detail/vender-detail.component';


@NgModule({
  declarations: [
    VenderComponent,
    VenderListComponent,
    VenderAddComponent,
    VenderDetailComponent
  ],
  imports: [
    CommonModule,
    VenderRoutingModule,
    SharedModule
  ]
})
export class VenderModule { }
