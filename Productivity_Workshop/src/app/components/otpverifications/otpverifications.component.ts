import { Component, ElementRef, ViewChild, inject, OnInit, OnDestroy} from '@angular/core';
import { Router} from '@angular/router';
import {
  IonContent,
  IonButton,
  MenuController} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { AlertService} from '../../services/alert.service';
import { FormsModule} from '@angular/forms';

@Component({
  selector: 'page-otpverification',
  templateUrl: 'otpverifications.component.html',
  styleUrls: ['./otpverifications.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonButton],
})
export class OtpverificationPage implements OnInit, OnDestroy {

  @ViewChild('otp1Input', { static: false }) otp1Input!: ElementRef;
  @ViewChild('otp2Input', { static: false }) otp2Input!: ElementRef;
  @ViewChild('otp3Input', { static: false }) otp3Input!: ElementRef;
  @ViewChild('otp4Input', { static: false }) otp4Input!: ElementRef;

  totalSeconds: number = 0;
  resendAppearsec: number = 0;

  interval: any;
  formattedTime: string = "";
  otp1: string = '';
  otp2: string = '';
  otp3: string = '';
  otp4: string = '';
  isResendVisible = false;
  longInterval: any;

  private router = inject(Router);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  public alertService = inject(AlertService);
  private menuCtrl = inject(MenuController);

  constructor() { }

  ionViewWillEnter() {
    this.menuCtrl.enable(false);
    this.menuCtrl.swipeGesture(false);

    // Reset OTP fields
    this.otp1 = '';
    this.otp2 = '';
    this.otp3 = '';
    this.otp4 = '';
    this.isResendVisible = false;

    // Initialize/Refresh state for current user
    if (this.global.UserDetails && this.global.UserDetails.length > 0) {
      this.totalSeconds = this.global.UserDetails[0].OTPTotalsec;
      this.resendAppearsec = this.global.UserDetails[0].ResendAppearsec;

      // Updated by Madhusudan 18-05-2026 Send fresh OTP every time the page is entered
      this.SendPWSMS(this.global.UserDetails[0].Mobile);

    }
  }

  ionViewWillLeave() {
    this.menuCtrl.enable(true);
    this.menuCtrl.swipeGesture(true);
  }

  ngOnInit() { }

  ngOnDestroy() {
    this.clearTimers();
  }

  clearTimers() {
    if (this.interval) clearInterval(this.interval);
    if (this.longInterval) clearInterval(this.longInterval);
  }



  startTimer() {
    this.clearTimers();
    let durationInSeconds = this.global.UserDetails[0].OTPTotalsec;
    let resendAppearInSeconds = this.global.UserDetails[0].ResendAppearsec;
    this.totalSeconds = durationInSeconds;
    this.resendAppearsec = resendAppearInSeconds;

    let endTime = new Date().getTime() + durationInSeconds * 1000;
    let endResend = new Date().getTime() + resendAppearInSeconds * 1000;

    this.interval = setInterval(() => {
      const now = new Date().getTime();
      const remaining = Math.floor((endTime - now) / 1000);

      if (remaining > 0) {
        this.totalSeconds = remaining;
      } else {
        clearInterval(this.interval);
        this.totalSeconds = 0;
        this.isResendVisible = true;
      }
    }, 1000);

    this.longInterval = setInterval(() => {
      const now = new Date().getTime();
      const remainingResend = Math.floor((endResend - now) / 1000);

      if (remainingResend > 0) {
        this.resendAppearsec = remainingResend;
        this.updateFormattedTime();
      } else {
        clearInterval(this.longInterval);
        this.resendAppearsec = 0;
        this.updateFormattedTime();
      }
    }, 1000);
  }

  updateFormattedTime() {
    const minutes = Math.floor(this.resendAppearsec / 60);
    const seconds = this.resendAppearsec % 60;
    this.formattedTime = `${this.pad(minutes)}:${this.pad(seconds)}`;
  }

  pad(num: number): string {
    return num < 10 ? '0' + num : num.toString();
  }

  submitOtp() {
  
    //Updated by Madhusudan 18-05-2026
    // 1. Concatenate OTP values
    const otp = `${this.otp1}${this.otp2}${this.otp3}${this.otp4}`;


    this.global.LoadingShow("Please wait...");
    //this.httpClient.post<any>("http://localhost:64500/api/V3/Eicher/" + "VerifyOTP?UserOTP=" + otp, {}, {
    this.httpClient.post<any>(this.global.HostedPath + "VerifyOTP?UserOTP=" + otp + "&Username=" + this.global.UserDetails[0].Username, {}, {
      headers: this.global.ApiUpdateHeaders, withCredentials: true
    }).subscribe({
      next: (Response: any) => {
    
        if (Response.StatusCode === 200) {
          //const url = `${this.global.HostedPath}RecordSuccessfulOTPLogin?Username=${this.global.UserDetails[0].Username}`;
             setTimeout(() => {
                  this.clearTimers();
                  this.global.LoadingHide();
                  this.ExpiredPasswordAlertFunction();
                }, 1500);

          // this.httpClient.post<any>(url, {}, { headers: this.global.ApiInsertHeaders })
          //   .subscribe({
          //     next: (result) => {
             
          //     },
          //     error: (err) => {
          //       this.global.LoadingHide();
          //       this.global.ToastShow("Network error, but proceeding to login...");
          //       this.ExpiredPasswordAlertFunction();
          //     }
          //   });
        }
        else {
          setTimeout(() => {
            this.global.LoadingHide();
            this.global.ToastShow('Invalid OTP. Please try again.');

            // Keep inputs as requested by user

            // Set focus back to first input
            if (this.otp1Input) {
              this.otp1Input.nativeElement.focus();
            }
          }, 1000);
        }
      },
      error: () => {
        this.global.LoadingHide();
      }
    });
  }

  resendOtp() {
    this.clearTimers();
    this.isResendVisible = false;
    //Updated by Madhusudan 18-05-2026 Send fresh OTP every time the page is entered
    this.SendPWSMS(this.global.UserDetails[0].Mobile);
    this.otp1 = this.otp2 = this.otp3 = this.otp4 = '';
  }

  isOtpComplete(): boolean {
    return this.otp1 !== '' && this.otp2 !== '' && this.otp3 !== '' && this.otp4 !== '';
  }

  //Updated by Madhusudan 18-05-2026
  private lastToastSentTime = 0;
  SendPWSMS(mobile: string) {
    
    const now = Date.now();
    if (now - this.lastToastSentTime < 2000) return; // Prevent double toast within 2 seconds
    this.lastToastSentTime = now;

    this.startTimer();
    //this.httpClient.post<any>("http://localhost:64500/api/V3/Eicher/" + "SendOTP?MobileNumber=" + mobile, {}, {
    this.httpClient.post<any>(this.global.HostedPath + "SendOTP?MobileNumber=" + mobile + "&Username=" + this.global.UserDetails[0].Username, {}, {
      headers: this.global.ApiUpdateHeaders, withCredentials: true
    }).subscribe({
      next: () => {
        setTimeout(() => {
          if (this.otp1Input) this.otp1Input.nativeElement.focus();
        }, 3000);
      },
      error: () => {
        this.global.LoadingHide();
      }
    });
  }

  async ExpiredPasswordAlertFunction() {
    const user = this.global.UserDetails[0];
    if (user.LastPasswordChangeDate && user.LastPasswordChangeDate !== "0001-01-01T00:00:00") {
      let expiryDays = 90;
      let lastChangeDate = new Date(user.LastPasswordChangeDate);
      let today = new Date();
      let diffInMs = today.getTime() - lastChangeDate.getTime();
      let diffInDays = Math.floor(diffInMs / (1000 * 3600 * 24));
      let remainingDays = expiryDays - diffInDays;

      if (remainingDays > 0 && remainingDays <= 5) {
        await this.alertService.alert(
          `Your password will expire in ${remainingDays} days.\nYou may change the password using the Change Password option in the Profile section.\n\nYou shall not be able to access the Profitech application after the password expiration.`,
          'WARNING!'
        );
        this.router.navigate(['/welcome']);
      } else if (remainingDays <= 0) {
        const confirmed = await this.alertService.confirm(
          'Your password has expired. Please change it now.',
          'WARNING!',
          'Change',
          'Cancel'
        );
        if (confirmed) {
          this.router.navigate(['/changepassword']);
        }
      } else {
        this.router.navigate(['/welcome']);
      }
    } else {
      await this.alertService.alert('Please reset your password', 'WARNING!');
      this.router.navigate(['/changepassword']);
    }
  }

  moveFocus(currentValue: string, nextInputName: string | null, isLast: boolean = false): void {
    if (currentValue && currentValue.length === 1) {
      if (isLast) {
        // Just keep focus on the last input, allowing the user to click Confirm OTP
        this.otp4Input.nativeElement.blur();
      }
      else {
        switch (nextInputName) {
          case 'otp2Input': this.otp2Input.nativeElement.focus(); break;
          case 'otp3Input': this.otp3Input.nativeElement.focus(); break;
          case 'otp4Input': this.otp4Input.nativeElement.focus(); break;
        }
      }
    }
  }
}