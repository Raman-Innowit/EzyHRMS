import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, routes } from 'src/app/core/core.index';
import { CandidateService } from 'src/app/core/services/candidate/candidate.service';
import { LocalService } from 'src/app/core/services/local/local.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { EmployeeService } from 'src/app/feature-module/employee/employees/employee.service';
import { MonthlyChartService } from 'src/app/feature-module/monthly-chart/monthly-chart/service/monthly-chart.service';

@Component({
  selector: 'app-candidate-login',
  templateUrl: './candidate-login.component.html',
  styleUrl: './candidate-login.component.scss',
})
export class CandidateLoginComponent {
  private toast = inject(ToasterService);
  changePasswordForm!: FormGroup;
  isChangePasswordModalOpen: boolean = false;
  public employeeId: string = '';
  public userId: string = '';
  public companyId: string = '';
  public accountId: string = '';
  public locationId: string = '';
  public routes = routes;
  loginForm!: FormGroup;
  searchForm!: FormGroup;
  password: boolean[] = [false];
  isSubmitted: boolean = false;
  isLoading: boolean = false;

  private router = inject(Router);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  public candidateService = inject(CandidateService);

  constructor() {}

  ngOnInit(): void {
    this.changePasswordForm = this.fb.group(
      {
        // newPassword: ['', [Validators.required,  PasswordValidator.validate()]],
        // newPassword: ['', [Validators.required, this.passwordMatchValidator]],
        // confirmPassword: ['', [Validators.required,]],
      }
      // { validators: this.passwordMatchValidator } // Attach custom validator
    );
    this.initForms();
  }
  // Open the modal
  openChangePasswordModal(): void {
    this.isChangePasswordModalOpen = true;
  }

  // Close the modal
  closeChangePasswordModal(): void {
    this.isChangePasswordModalOpen = false;
  }

  // Custom validator to check if passwords match
  passwordMatchValidator(group: FormGroup) {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  // Submit form
  onChangePassword(): void {
    if (this.changePasswordForm.invalid) return;

    const { newPassword } = this.changePasswordForm.value;
  }
  // Initialize both forms
  initForms(): void {
    // Login form
    this.loginForm = this.fb.group({
      email: ['', [Validators.required]],
      password: ['', [Validators.required]],
    });
  }

  // Get login form controls
  get c(): { [key: string]: AbstractControl } {
    return this.loginForm.controls;
  }

  // Login logic
  Login(): void {
    if (this.loginForm.invalid) return;
    this.isSubmitted = true;
    const payload = {
      userName: this.loginForm.value.email,
      password: this.loginForm.value.password,
    };

    this.candidateService.candidateLogin(payload).subscribe(
      (response: any) => {
        if (response && response?.statusCode < 399) {
          const userData: any = response.data;

          localStorage.setItem('authObj', JSON.stringify(response.data));
          localStorage.setItem('bearerToken', response.data?.bearerToken);

          // Redirect after login
          this.router.navigate([
            userData.userType === 'SUPER_ADMIN'
              ? routes.adminDashboard
              : routes.employee,
          ]);
          this.toast.typeSuccess('Login successfully!');

          // Fetch data automatically after successful login
        } else {
          this.toast.typeError(response?.message);
          this.router.navigate(['/candidate-login']);
        }
      },

      (error) => {
        this.toast.typeError(error?.message);
        this.isLoading = false;
      }
    );
  }

  // Toggle password visibility
  public togglePassword(index: any) {
    this.password[index] = !this.password[index];
  }
}
