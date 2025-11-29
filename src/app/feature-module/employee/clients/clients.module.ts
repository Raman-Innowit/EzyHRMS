import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClientsRoutingModule } from './clients-routing.module';
import { ClientsComponent } from './clients.component';
import { ClientsContentPageComponent } from './clients-content-page/clients-content-page.component';
import { ClientsListComponent } from './clients-list/clients-list.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { ClientDialogComponent } from './client-dialog/client-dialog.component';
import { ClientDetailsComponent } from './client-details/client-details.component';
import { CommonContactListComponent } from "../../standalone/common-contact-list/common-contact-list.component";

@NgModule({
  declarations: [
    ClientsComponent,
    ClientsContentPageComponent,
    ClientsListComponent,
    ClientDialogComponent,
    ClientDetailsComponent,
  ],
  imports: [CommonModule, ClientsRoutingModule, SharedModule, CommonContactListComponent],
})
export class ClientsModule {}
