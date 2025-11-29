import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TemplatesComponent } from './templates.component';
import { CustomTemplateComponent } from './custom-template/custom-template.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: TemplatesComponent,
    children: [{
      path: 'custom-template',
      canActivate: [AuthGuard],
      data: { claimType: ['EML_TEMP_ADD','Email_Template_Edit','EML_TEMP_VIEW','EMAIL_TEMPLATE_DELETE'] },
      component: CustomTemplateComponent
    }],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TemplatesRoutingModule { }
