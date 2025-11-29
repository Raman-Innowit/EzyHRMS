import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PagesRoutingModule } from './pages-routing.module';
import { PagesComponent } from './pages.component';
import { SearchComponent } from './search/search.component';
import { FaqComponent } from './faq/faq.component';
import { TermsComponent } from './terms/terms.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { BlankPageComponent } from './blank-page/blank-page.component';
import { ComingSoonComponent } from './coming-soon/coming-soon.component';
import { UnderMaintenanceComponent } from './under-maintenance/under-maintenance.component';
import { MatDialogModule } from '@angular/material/dialog';
import { PageModalComponent } from './page-modal/page-modal.component';
import { BrowserModule } from '@angular/platform-browser';
import { PageViewComponent } from './page-view/page-view.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PageListComponent } from './page-list/page-list.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    PagesComponent,
    SearchComponent,
    FaqComponent,
    TermsComponent,
    PrivacyPolicyComponent,
    BlankPageComponent,
    ComingSoonComponent,
    UnderMaintenanceComponent,
    PageModalComponent,
    PageViewComponent,
    PageListComponent,
  ],
  imports: [
    CommonModule,
    PagesRoutingModule,
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
  
  ]
})
export class PagesModule { }
