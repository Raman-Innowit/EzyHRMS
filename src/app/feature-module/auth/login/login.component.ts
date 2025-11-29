import { Component, OnInit, inject } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, routes } from 'src/app/core/core.index';
import { LocalConstant } from 'src/app/core/helpers/constants/local.constant';
import { PasswordValidator } from 'src/app/core/helpers/constants/pattern.constant';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { LocalService } from 'src/app/core/services/local/local.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  public routes = routes;
  loginForm!: FormGroup;
  password: boolean[] = [false];
  isSubmitted: boolean = false;

  private localService = inject(LocalService);
  private router = inject(Router);
  private authService = inject(AuthService);

  constructor() {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [
        Validators.required,
        PasswordValidator.validate(),
      ]),
    });
  }

  get c(): { [key: string]: AbstractControl } {
    return this.loginForm.controls;
  }

  Login(): void {
    this.isSubmitted = true;
    if (this.loginForm.invalid) return;

    const payload = {
      userName: this.loginForm.value.email,
      password: this.loginForm.value.password,
    };

    this.authService.login(payload).subscribe(
      (response) => {
        if (response && response.statusCode === 200) {
          const userData: LoginUserData = response.data;

          // Set user role and user data in local storage
          this.localService
            .setLocalData(LocalConstant.ROLE, userData.employeeType)
            .subscribe((roleSuccess) => {
              if (roleSuccess) {
                this.localService
                  .setLocalData(LocalConstant.USER_DATA, userData)
                  .subscribe((userDataSuccess) => {
                    if (userDataSuccess) {
                      // Navigate to the appropriate dashboard based on the role
                      this.router.navigate([
                        userData.userType === 'SUPER_ADMIN'
                          ? routes.adminDashboard
                          : routes.employee,
                      ]);
                    } else {
                      // Handle failure to set user data
                      this.router.navigate([routes.login]);
                    }
                  });
              } else {
                // Handle failure to set role
                this.router.navigate([routes.login]);
              }
            });
        }
      },
       
    );
  }

  public togglePassword(index: any) {
    this.password[index] = !this.password[index];
  }
}
