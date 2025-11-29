import { Component, inject, OnInit } from '@angular/core';
import { SideBarService } from 'src/app/core/services/side-bar/side-bar.service';
import { NavigationEnd, Router } from '@angular/router';
import { routes } from 'src/app/core/helpers/routes/routes';
import { LocalService } from 'src/app/core/services/local/local.service';
import { LocalConstant } from 'src/app/core/helpers/constants/local.constant';
import { EmployeeService } from 'src/app/feature-module/employee/employees/employee.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { LoginUserData } from 'src/app/core/helpers/models/auth.model';
import { DepartmentContent } from 'src/app/core/helpers/constants/modals.constants';
import { BreakDialogComponent } from 'src/app/shared/dialogs/break-dialog/break-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from 'src/app/core/core.index';
import { CheckInDialogComponent } from 'src/app/shared/dialogs/check-in-dialog/check-in-dialog.component';

@Component({
  selector: 'app-header-one',
  templateUrl: './header-one.component.html',
  styleUrls: ['./header-one.component.scss'],
})
export class HeaderOneComponent implements OnInit {
  changePasswordForm!: FormGroup;
  isChangePasswordModalOpen: boolean = false;
  public base = '';
  role!: string;
  public page = '';
  public routes = routes;
  public miniSidebar = false;
  public isCheckOut = false;
  public baricon = false;
  public isBreakStart = false;
  public employeeId: string = '';
  public locationId: string = '';
  public userId: string = '';
  title: string = 'Dashboard';
  userData!: LoginUserData;
  userDetails!: any;
  breakHours: number = 0;
  breakMinutes: number = 0;
  overtimeHours: number = 0;
  overtimeMinutes: number = 0;
  remainingHours: number = 9;
  remainingMinutes: number = 0;
  timer: any;
  breakTimer: any;
  totalWorkSeconds: number = 0;
  currentDate: string = '';
  isClockedIn: boolean = false;
  startTime: number = 0;
  breakStartTime: number = 0;
  breakSeconds: number = 0;
  overtimeSeconds: number = 0;
  inTime: string | null = null;
  outTime: string | null = null;
  Status: string = 'CheckOut';
  hours: number = 0;
  timeDifference: string = '';
  minutes: number = 0;
  seconds: number = 0;
  timeData: string = '';

  private localService = inject(LocalService);
  private sideBar = inject(SideBarService);
  private router = inject(Router);
  private toast = inject(ToasterService);
  private employeeService = inject(EmployeeService);
  readonly dialog = inject(MatDialog);
  private authService = inject(AuthService);
  private toaster = inject(ToasterService);

  constructor(private fb: FormBuilder) {
    this.userData = JSON.parse(localStorage.getItem('authObj') || '');
    this.employeeId = this.userData?.employeeId;
    this.userId = this.userData?.employeeId;
    this.sideBar.toggleSideBar.subscribe((res: string) => {
      if (res === 'true') {
        this.miniSidebar = true;
      } else {
        this.miniSidebar = false;
      }
    });
    this.router.events.subscribe((event: object) => {
      if (event instanceof NavigationEnd) {
        const splitVal = event.url.split('/');
        this.title = splitVal[2];
        this.base = splitVal[1];
        this.page = splitVal[2];
        if (
          this.base === 'components' ||
          this.page === 'tasks' ||
          this.page === 'email'
        ) {
          this.baricon = false;
          localStorage.setItem('baricon', 'false');
        } else {
          this.baricon = true;
          localStorage.setItem('baricon', 'true');
        }
      }
    });
    if (localStorage.getItem('baricon') == 'true') {
      this.baricon = true;
    } else {
      this.baricon = false;
    }
  }

  ngOnInit(): void {
    this.userDetails = this.authService.getUserDetail();

    if (this.userDetails?.isStaticPassword) {
      this.isChangePasswordModalOpen = true;
    }
    this.changePasswordForm = this.fb.group(
      {
        // newPassword: ['', [Validators.required,  PasswordValidator.validate()]],
        newPassword: ['', [Validators.required, this.passwordMatchValidator]],
        confirmPassword: ['', [Validators.required]],
      }
      // { validators: this.passwordMatchValidator } // Attach custom validator
    );
    this.localService.getLocalData(LocalConstant.ROLE).subscribe((role) => {
      this.role = role;
    });

    this.restoreTimerState();
  }

  transformToTitleCase(input: string): string {
    return input
      .replace(/_/g, ' ') // Replace underscores with spaces
      .toLowerCase() // Convert all letters to lowercase
      .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize first letter of each word
  }

  formatTime(date: Date): string {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}`;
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
    this.employeeService
      .changePassword(newPassword, this.employeeId, this.userId)
      .subscribe({
        next: (res: any) => {
          if (res?.statusCode < 399) {
            if (this.userData?.isStaticPassword) {
              this.toast.typeSuccess(
                'Password changed successfully! Please Re-login'
              );
              this.logout();
            } else {
              this.toast.typeSuccess('Password changed successfully!');
              this.closeChangePasswordModal();
              this.changePasswordForm.reset();
            }
          } else {
            this.toast.typeError(
              res?.message || 'Failed to change password. Please try again.'
            );
          }
        },
        error: (err) => {
          this.toast.typeError('Failed to change password. Please try again.');
        },
      });
  }
  public toggleSideBar(): void {
    this.sideBar.switchSideMenuPosition();
  }

  public togglesMobileSideBar(): void {
    this.sideBar.switchMobileSideBarPosition();
  }
  navigation() {
    this.router.navigate([routes.search]);
  }

  logout(): void {
    this.employeeService
      .updateLoginInfo(this.userData.employeeId)
      .subscribe((response) => {
        if (response && response.statusCode === 200) {
          this.localService.removeAllLocalData();
          this.router.navigate([
            this.userData.userType === 'CANDIDATE'
              ? '/candidate-login'
              : routes.login,
          ]);
        }
      });
  }

  IsCheckIn(flag: string): void {
    const dialogRef = this.dialog.open(CheckInDialogComponent, {
      width: '500px',
      data: {
        title: flag,
        submitBtn: flag,
        closeBtn: 'Close',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.startCheckInTimer(flag);
      } else {
        // console.log('Dialog was closed without adding a department.');
      }
    });
  }

  startCheckInTimer(flag: string): void {
    const requestData = this.createPayload(flag);

    this.authService.clockInOutTime(requestData).subscribe((response: any) => {
      // Check if response contains a message and handle success or failure
      if (response && response.message) {
        if (response.statusCode === 200 || response.statusCode === 201) {
          this.isCheckOut = response.data.isCheckOut;
          // Update the status based on the flag
          this.Status = flag;

          // Handle CheckOut logic
          if (flag === 'CheckOut') {
            this.stopTimer(); // Stop the timer on CheckOut
            this.calculateTimeDifference(); // Calculate the time difference for CheckOut
          }

          // Show success toaster message
          this.toaster.typeSuccess(
            response.data ? response.data.message : response.message,
            'Success'
          );
        } else {
          // Show error toaster message
          this.toaster.typeError(
            response.data ? response.data.message : response.message,
            'Error'
          );
          return; // Return early in case of an error
        }

        // If not clocked in and it's a CheckIn action, start the timer
        if (flag !== 'CheckOut' && !this.isClockedIn) {
          this.isClockedIn = true;
          this.startTime = Date.now();
          this.saveTimerState();
          this.startTimer();
        }
      }
    });
  }

  createPayload(flag: string) {
    const currentDate = new Date();
    const hours = currentDate.getHours();
    const minutes = currentDate.getMinutes();
    const formattedTime = hours * 100 + minutes; // Format as hhmm (integer without colon)

    const currentDateString = currentDate.toISOString().split('T')[0]; // YYYY-MM-DD format

    const localData = JSON.parse(localStorage.getItem('authObj') || '{}');
    this.locationId = localData?.employeeLocation[0]?.locationId; // Default to empty object if null

    return {
      accountID: localData.accountId,
      locationID: this.locationId,
      inTime: flag === 'CheckIn' ? formattedTime.toString() : '', // Include only for CheckIn
      outTime: flag === 'CheckOut' ? formattedTime.toString() : '', // Include only for CheckOut
      ip: '127.0.0.1',
      currentDate: currentDateString,
      employeeId: this.employeeId,
      status: flag,
      isCheckOut: flag === 'CheckIn' ? false : true,
      isCheckIn: true,
      isOT: currentDate.getDay() === 6 ? true : false,
    };
  }

  stopTimer(): void {
    const currentTime = new Date();
    this.outTime = this.formatTime(currentTime); // Format as 'HH:mm'

    if (this.isClockedIn) {
      clearInterval(this.timer);
      if (this.breakTimer) {
        clearInterval(this.breakTimer);
        this.breakTimer = null; // Reset break timer reference
      }

      // Reset timer values to zero
      this.hours = 0;
      this.minutes = 0;
      this.seconds = 0;
      this.breakHours = 0;
      this.breakMinutes = 0;
      this.breakSeconds = 0;
      this.overtimeHours = 0;
      this.overtimeMinutes = 0;
      this.overtimeSeconds = 0;
      this.remainingHours = 9;
      this.remainingMinutes = 0;
      this.totalWorkSeconds = 0;
      this.isClockedIn = false;

      // Clear stored state
      localStorage.removeItem('timerState');
    }
    this.isBreakStart = false;
    this.isClockedIn = false;
  }

  calculateTimeDifference() {
    if (this.inTime && this.outTime) {
      const inTimeArray = this.inTime.split('').map(Number); // [0, 8, 3, 0]
      const outTimeArray = this.outTime.split('').map(Number); // [1, 7, 4, 5]

      const inTimeMinutes = inTimeArray[0] * 60 + inTimeArray[1]; // Convert inTime to total minutes
      const outTimeMinutes = outTimeArray[0] * 60 + outTimeArray[1]; // Convert outTime to total minutes

      const diffInMinutes = outTimeMinutes - inTimeMinutes; // Calculate the time difference in minutes

      // Calculate hours and minutes
      this.hours = Math.floor(diffInMinutes / 60); // Get hours
      this.minutes = diffInMinutes % 60; // Get remaining minutes
    } else {
      // Reset hours and minutes if no inTime or outTime
      this.hours = 0;
      this.minutes = 0;
    }

    // Format time as a string without colon (e.g., 0205 for 2 hours 5 minutes)
    this.timeDifference = `${this.hours < 10 ? '0' : ''}${this.hours}${
      this.minutes < 10 ? '0' : ''
    }${this.minutes}`;
  }

  startBreak(): void {
    const dialogRef = this.dialog.open(BreakDialogComponent, {
      width: '500px',
      data: {
        title: 'Share this task',
        subTitle: `Sharing ${'task 2'} task`,
        isBreakStart: true,
        isBreakEnd: false,
        submitBtn: DepartmentContent.SUBMIT,
        closeBtn: DepartmentContent.CLOSE,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        if (this.isClockedIn && !this.breakTimer) {
          this.isBreakStart = true;
          // Check if a break is not already active
          this.breakStartTime = Date.now();
          this.saveTimerState();
          this.breakTimer = setInterval(() => {
            this.breakSeconds++;
            if (this.breakSeconds === 60) {
              this.breakSeconds = 0;
              this.breakMinutes++;
              if (this.breakMinutes === 60) {
                this.breakMinutes = 0;
                this.breakHours++;
              }
            }
            this.saveTimerState();
          }, 1000); // Update break time every second
        }
      } else {
        // console.log('Dialog was closed');
      }
    });
  }

  startTimer() {
    this.timer = setInterval(() => {
      const now = Date.now();
      const elapsedTime = now - this.startTime;

      this.totalWorkSeconds = Math.floor(elapsedTime / 1000);

      // Update work time display
      this.seconds = Math.floor(this.totalWorkSeconds % 60);
      this.minutes = Math.floor((this.totalWorkSeconds / 60) % 60);
      this.hours = Math.floor(this.totalWorkSeconds / 3600);

      // Calculate remaining time
      const totalMinutesWorked = this.hours * 60 + this.minutes;
      const totalMinutesRemaining = 9 * 60 - totalMinutesWorked;
      this.remainingHours = Math.max(Math.floor(totalMinutesRemaining / 60), 0);
      this.remainingMinutes = Math.max(totalMinutesRemaining % 60, 0);

      // Calculate overtime
      const totalSecondsWorkedIncludingBreaks =
        this.totalWorkSeconds -
        (this.breakHours * 3600 + this.breakMinutes * 60 + this.breakSeconds);
      const totalSecondsOvertime = Math.max(
        totalSecondsWorkedIncludingBreaks - 9 * 3600,
        0
      );
      this.overtimeHours = Math.floor(totalSecondsOvertime / 3600);
      this.overtimeMinutes = Math.floor((totalSecondsOvertime % 3600) / 60);
      this.overtimeSeconds = totalSecondsOvertime % 60;

      // Save timer state to localStorage
      this.saveTimerState();
    }, 1000);
  }

  saveTimerState() {
    const state = {
      hours: this.hours,
      minutes: this.minutes,
      seconds: this.seconds,
      breakHours: this.breakHours,
      breakMinutes: this.breakMinutes,
      breakSeconds: this.breakSeconds,
      overtimeHours: this.overtimeHours,
      overtimeMinutes: this.overtimeMinutes,
      overtimeSeconds: this.overtimeSeconds,
      remainingHours: this.remainingHours,
      remainingMinutes: this.remainingMinutes,
      totalWorkSeconds: this.totalWorkSeconds,
      startTime: this.startTime,
      breakStartTime: this.breakStartTime,
      isClockedIn: this.isClockedIn,
    };
    localStorage.setItem('timerState', JSON.stringify(state));
  }

  restoreTimerState() {
    const state = localStorage.getItem('timerState');
    if (state) {
      const parsedState = JSON.parse(state);
      this.hours = parsedState.hours || 0;
      this.minutes = parsedState.minutes || 0;
      this.seconds = parsedState.seconds || 0;
      this.breakHours = parsedState.breakHours || 0;
      this.breakMinutes = parsedState.breakMinutes || 0;
      this.breakSeconds = parsedState.breakSeconds || 0;
      this.overtimeHours = parsedState.overtimeHours || 0;
      this.overtimeMinutes = parsedState.overtimeMinutes || 0;
      this.overtimeSeconds = parsedState.overtimeSeconds || 0;
      this.remainingHours = parsedState.remainingHours || 9;
      this.remainingMinutes = parsedState.remainingMinutes || 0;
      this.totalWorkSeconds = parsedState.totalWorkSeconds || 0;
      this.startTime = parsedState.startTime || Date.now();
      this.breakStartTime = parsedState.breakStartTime || 0;
      this.isClockedIn = parsedState.isClockedIn || false;

      if (this.isClockedIn) {
        this.startTimer();
      }
    }
  }

  stopBreak(): void {
    const dialogRef = this.dialog.open(BreakDialogComponent, {
      width: '500px',
      data: {
        title: 'You want to end break',
        subTitle: `Sharing ${'task 2'} task`,
        isBreakStart: false,
        isBreakEnd: true,
        submitBtn: 'End',
        closeBtn: DepartmentContent.CLOSE,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.isBreakStart = false;
        if (this.breakTimer) {
          clearInterval(this.breakTimer);
          this.breakTimer = null; // Reset break timer reference
        }

        // Save the current break time state
        this.saveTimerState();
      }
    });
  }

  ngOnDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    if (this.breakTimer) {
      clearInterval(this.breakTimer);
    }
    this.saveTimerState();
  }
}
