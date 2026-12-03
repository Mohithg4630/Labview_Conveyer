import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { 
  IonHeader,
  IonContent,
  IonIcon,
  Platform,
  IonRouterOutlet
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  lockClosedOutline, 
  eyeOutline, 
  eyeOffOutline, 
  shieldCheckmarkOutline, 
  keyOutline, 
  checkmarkCircleOutline,
  checkmarkCircle,
  ellipseOutline,
  closeCircle,
  warningOutline
} from 'ionicons/icons';
import { GlobalProvider } from '../../services/global';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'page-changepassword',
  templateUrl: 'changepassword.component.html',
  styleUrls: ['changepassword.component.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonHeader,
    IonContent,
    IonIcon,
    HeaderComponent
  ],
})
export class ChangepasswordPage implements OnInit, OnDestroy {

  OldPassword: string = "";
  NewPassword: string = "";
  ConfirmPassword: string = "";
  showPassword1: boolean = false;
  showPassword2: boolean = false;
  showPassword3: boolean = false;

  private router = inject(Router);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  private platform = inject(Platform);
  private routerOutlet = inject(IonRouterOutlet, { optional: true });
  private backButtonSub?: Subscription;
  private popStateListener?: () => void;

  constructor() {
    addIcons({
      'lock-closed-outline': lockClosedOutline,
      'eye-outline': eyeOutline,
      'eye-off-outline': eyeOffOutline,
      'shield-checkmark-outline': shieldCheckmarkOutline,
      'key-outline': keyOutline,
      'checkmark-circle-outline': checkmarkCircleOutline,
      'checkmark-circle': checkmarkCircle,
      'ellipse-outline': ellipseOutline,
      'close-circle': closeCircle,
      'warning-outline': warningOutline
    });
  }

  ionViewWillEnter() {
    this.global.HeaderTitle = 'Change Password';

    // Disable iOS swipe-to-go-back gesture
    if (this.routerOutlet) {
      this.routerOutlet.swipeGesture = false;
    }

    // Trap browser / iOS Safari edge-swipe history navigation
    try {
      window.history.pushState(null, '', window.location.href);
      this.popStateListener = () => {
        window.history.pushState(null, '', window.location.href);
        this.global.ToastShow("Password change is mandatory. Please update your password to proceed.");
      };
      window.addEventListener('popstate', this.popStateListener);
    } catch (e) { }
  }

  ionViewWillLeave() {
    // Re-enable swipe gesture when navigating away after successful password change
    if (this.routerOutlet) {
      this.routerOutlet.swipeGesture = true;
    }
    if (this.popStateListener) {
      window.removeEventListener('popstate', this.popStateListener);
    }
  }

  ngOnInit() {
    // Intercept hardware / platform back button (Android): password update is mandatory
    this.backButtonSub = this.platform.backButton.subscribeWithPriority(9999, () => {
      this.global.ToastShow("Password change is mandatory. Please update your password to proceed.");
    });
  }

  ngOnDestroy() {
    if (this.backButtonSub) {
      this.backButtonSub.unsubscribe();
    }
    if (this.routerOutlet) {
      this.routerOutlet.swipeGesture = true;
    }
    if (this.popStateListener) {
      window.removeEventListener('popstate', this.popStateListener);
    }
  }

  get hasMinLength(): boolean {
    return (this.NewPassword || '').length >= 8;
  }

  get hasUppercase(): boolean {
    return /[A-Z]/.test(this.NewPassword || '');
  }

  get hasLowercase(): boolean {
    return /[a-z]/.test(this.NewPassword || '');
  }

  get hasNumber(): boolean {
    return /[0-9]/.test(this.NewPassword || '');
  }

  get hasSpecialChar(): boolean {
    return /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(this.NewPassword || '');
  }

  get rulesPassedCount(): number {
    let count = 0;
    if (this.hasMinLength) count++;
    if (this.hasUppercase) count++;
    if (this.hasLowercase) count++;
    if (this.hasNumber) count++;
    if (this.hasSpecialChar) count++;
    return count;
  }

  get isPasswordValid(): boolean {
    return this.rulesPassedCount === 5;
  }

  get passwordStrengthText(): string {
    if (!this.NewPassword) return '';
    const passed = this.rulesPassedCount;
    if (passed <= 2) return 'Weak';
    if (passed === 3) return 'Fair';
    if (passed === 4) return 'Good';
    return 'Strong';
  }

  get passwordStrengthColor(): string {
    if (!this.NewPassword) return '#e0e0e0';
    const passed = this.rulesPassedCount;
    if (passed <= 2) return '#e33239';
    if (passed === 3) return '#ff9800';
    if (passed === 4) return '#294785';
    return '#2e7d32';
  }

  get passwordStrengthPercent(): number {
    if (!this.NewPassword) return 0;
    return (this.rulesPassedCount / 5) * 100;
  }

  get passwordsMatch(): boolean {
    return !!(this.NewPassword && this.ConfirmPassword && this.NewPassword === this.ConfirmPassword);
  }

  closeModal() {
    this.global.ToastShow("Password change is mandatory. Please update your password to proceed.");
  }

  UpdatePasswordClick(OldPassword: string, NewPassword: string, ConfirmPassword: string) {
    if (OldPassword != "" && NewPassword != "" && ConfirmPassword != "") {
      if (NewPassword == ConfirmPassword) {
        if (OldPassword != NewPassword) {
          if (!this.isPasswordValid) {
            this.global.ToastShow("Password must be at least 8 characters long, contain uppercase, lowercase, numbers, and special characters.");
            return;
          }
          if (this.global.CheckInternetConnection()) {
            this.global.LoadingShow("Please wait...");
            
            const payload = {
              Username: this.global.UserDetails && this.global.UserDetails[0] ? this.global.UserDetails[0].Username : "",
              OldPassword: OldPassword,
              NewPassword: ConfirmPassword
            };

            this.httpClient.post<any>(this.global.HostedPath + "ChangePassword", payload, {
              headers: this.global.ApiUpdateHeaders
            }).subscribe({
              next: (result: any) => {
                this.global.LoadingHide();
                if (result.StatusCode == 200) {
                  this.global.ToastShow("Password Updated Successfully, Please login again with new Password");
                  localStorage.clear();
                  this.router.navigate(['/login'], { replaceUrl: true });
                } else {
                  this.global.ToastShow(result.StatusMessage);
                }
              },
              error: () => {
                this.global.LoadingHide();
                this.global.ToastShow("Something went wrong, Please try again later");
              }
            });
          } else {
            this.global.ToastShow(this.global.NetworkMessage);
          }
        } else {
          this.global.ToastShow("New password can not be old password");
        }
      } else {
        this.global.ToastShow("New Password and Confirm Password is not matching");
      }
    } else {
      this.global.ToastShow("Please enter all the fields");
    }
  }

  ShowClick(fieldNumber: number) {
    if (fieldNumber === 1) {
      this.showPassword1 = !this.showPassword1;
    } else if (fieldNumber === 2) {
      this.showPassword2 = !this.showPassword2;
    } else if (fieldNumber === 3) {
      this.showPassword3 = !this.showPassword3;
    }
  }
}
