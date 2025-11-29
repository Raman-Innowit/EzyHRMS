import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BlankPageComponent } from './blank-page/blank-page.component';
import { FaqComponent } from './faq/faq.component';
import { PagesComponent } from './pages.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { SearchComponent } from './search/search.component';
import { TermsComponent } from './terms/terms.component';
import { ComingSoonComponent } from './coming-soon/coming-soon.component';
import { UnderMaintenanceComponent } from './under-maintenance/under-maintenance.component';
import { PageViewComponent } from './page-view/page-view.component';
import { PageListComponent } from './page-list/page-list.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: PagesComponent,
    children: [
      { path: "", redirectTo: 'view', pathMatch: 'full' },
      {
        path: "view",
        canActivate: [AuthGuard],
        data: { claimType: ['PAGE_ADD','PAGE_UPDATE','PAGE_VIEW','PAGE_EDIT','PAGE_DEL'] },
        component: PageViewComponent
      },
      // { path: "page-list", component: PageListComponent },
      { path: "**", redirectTo: '', pathMatch: 'full' },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PagesRoutingModule { }
