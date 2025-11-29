import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { DashboardComponent } from "./dashboard.component";
import { AdminDashboardComponent } from "./admin-dashboard/admin-dashboard.component";
import { EmployeeDashboardComponent } from "./employee-dashboard/employee-dashboard.component";
import { DealsComponent } from "../../crm/deals/deals.component";
import { DealsDashboardComponent } from "./deals-dashboard/deals-dashboard.component";
import { LeadsDashboardComponent } from "./leads-dashboard/leads-dashboard.component";
import { AuthGuard } from "src/app/core/guards/auth.guard";


const routes: Routes = [
      { path: "", redirectTo:'admin',pathMatch:'full' },
      { path: "admin",
        canActivate: [AuthGuard], 
        data: { claimType: ['DASH_ADMIN'] },
        component: AdminDashboardComponent,
       },
      { path: "employee",  
        canActivate: [AuthGuard], 
        data: { claimType: ['DSH_EMP'] },
        component: EmployeeDashboardComponent },
      { path: "deals", 
        canActivate: [AuthGuard], 
        data: { claimType: ['DASH_DEAL'] },
        component: DealsDashboardComponent},
      { path: "leads", 
        canActivate: [AuthGuard], 
        data: { claimType: ['DASH_LED'] },
        component: LeadsDashboardComponent },
   
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DashboardRoutingModule {}
