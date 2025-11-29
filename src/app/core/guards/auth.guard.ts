import { Injectable } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  CanActivateChild,
  CanLoad,
  Route,
} from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Observable } from 'rxjs';
import { AuthService } from '../core.index';
import { LoginUserData } from '../helpers/models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild, CanLoad {
  userData!: LoginUserData;
  constructor(
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) {
    this.userData = JSON.parse(localStorage.getItem('authObj') || '');
  }

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    if (this.authService.isLogin()) {
      const claimType: string = next.data['claimType'];

      if (claimType && !this.authService.hasClaim(claimType)) {
        if (this.userData.userType === 'CANDIDATE') {
          this.router.navigate(['/admin/candidate-profile']);
        } else {
          this.toastr.error(`You don't have rights to access this page`);
          this.router.navigate(['/admin/profile']);
        }
        return false;
      }

      return true; // User is logged in and either has claim or no claim required
    } else {
      if (this.userData.userType === 'CANDIDATE') {
        this.router.navigate(['candidate-login']);
      } else {
        this.router.navigate(['login']);
      }
      return false; // Not logged in
    }
  }

  canActivateChild(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    if (this.authService.isLogin()) {
      let claimType: string = next.data['claimType'];
      // if (claimType) {
      //   if (!this.authService.hasClaim(claimType)) {
      //     if (this.userData.userType === 'CANDIDATE') {
      //       this.router.navigate(['/admin/candidate-profile']);
      //     } else {
      //       this.toastr.error(`You don't have right to access this page`);
      //       return false;
      //     }
      //   }
      // }
      return true;
    } else {
      this.router.navigate(['login']);
      return false;
    }
  }
  canLoad(route: Route): boolean {
    if (this.authService.isLogin()) {
      return true;
    } else {
      this.router.navigate(['login']);
      return false;
    }
  }
}
