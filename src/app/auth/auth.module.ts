import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthRoutingModule } from './auth-routing.module';
import { LoginComponent } from './login/login.component';
import { OtpComponent } from './otp/otp.component';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LockScreenComponent } from './lock-screen/lock-screen.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { InterviewerProcessComponent } from './interviewer-process/interviewer-process.component';
import { SharedModule } from '../shared/shared.module';
import { CandidateLoginComponent } from './candidate-login/candidate-login.component';

@NgModule({
  declarations: [
    LoginComponent,
    OtpComponent,
    LockScreenComponent,
    ChangePasswordComponent,
    ForgotPasswordComponent,
    InterviewerProcessComponent,
    CandidateLoginComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    AuthRoutingModule,
    SharedModule,
  ],
})
export class AuthModule {}
