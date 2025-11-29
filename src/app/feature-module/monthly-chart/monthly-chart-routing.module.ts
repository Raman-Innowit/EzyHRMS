import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MonthlyChartComponent } from './monthly-chart/monthly-chart.component';

const routes: Routes = [
  { 
    path: '', 
    component: MonthlyChartComponent,
    children: [
      { path: "", redirectTo:'view',pathMatch:'full' },
      { path: "monthly-chart", 
        data:{claimType: ['MNTH_CHART_VIEW']},
        component: MonthlyChartComponent },
      { path: "**", redirectTo: '', pathMatch: 'full' },
    ] 
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MonthlyChartRoutingModule { }
