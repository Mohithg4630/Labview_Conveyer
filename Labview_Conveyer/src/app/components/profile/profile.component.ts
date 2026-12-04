import { Component, inject, OnInit} from '@angular/core';
import { Router} from '@angular/router';
import {
  IonHeader,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonIcon,
  IonButton,
  IonLabel,
  IonFooter,
  IonSegment,
  IonSegmentButton,
  IonInput,
  IonAvatar} from '@ionic/angular/standalone';
import { addIcons} from 'ionicons';
import {
  camera,
  eye,
  eyeOff,
  informationCircle,
  checkmarkCircle,
  ellipseOutline,
  closeCircle,
  lockClosedOutline,
  shieldCheckmarkOutline} from 'ionicons/icons';
import { GlobalProvider} from '../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { Camera, CameraResultType, CameraSource} from '@capacitor/camera';
import { HeaderComponent} from '../header/header.component';
import { FooterComponent} from '../footer/footer.component';
import { AlertService} from '../../services/alert.service';

@Component({
  selector: 'page-profile',
  templateUrl: 'profile.component.html',
  styleUrls: ['profile.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonIcon,
    IonButton,
    IonLabel,
    IonFooter,
    IonSegment,
    IonSegmentButton,
    IonInput,
    IonAvatar,
    HeaderComponent,
    FooterComponent],
})
export class ProfilePage implements OnInit {
  ProfileSegment: string = "Profile";
  OldPassword: string = "";
  NewPassword: string = "";
  ConfirmPassword: string = "";
  LastProfilePhoto: any;
  isProfilePhotoChange: boolean = false;
  showPassword1: boolean = false;
  showPassword2: boolean = false;
  showPassword3: boolean = false;

  private router = inject(Router);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  private alertService = inject(AlertService);

  constructor() {
  }

  ionViewWillEnter() {
    this.global.HeaderTitle = this.global.UserDetails[0]?.Name || 'Profile';
    if (this.global.UserDetails && this.global.UserDetails[0]) {
      if (this.global.UserDetails[0].ProfilePhoto && (!this.global.UserDetails[0].ProfilePhotoPath || this.global.UserDetails[0].ProfilePhotoPath === 'assets/imgs/profile.png')) {
        this.global.UserDetails[0].ProfilePhotoPath = this.formatProfilePhotoUrl(this.global.UserDetails[0].ProfilePhoto);
      }
    }
  }

  ngOnInit() {
    addIcons({
      camera,
      eye,
      'eye-off': eyeOff,
      'information-circle': informationCircle,
      'checkmark-circle': checkmarkCircle,
      'ellipse-outline': ellipseOutline,
      'close-circle': closeCircle,
      'lock-closed-outline': lockClosedOutline,
      'shield-checkmark-outline': shieldCheckmarkOutline
    });
    if (this.global.UserDetails[0]?.NewPassword === " ") {
      this.OldPassword = '';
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

  UpdatePasswordClick() {
    if (this.OldPassword && this.NewPassword && this.ConfirmPassword) {
      if (this.NewPassword === this.ConfirmPassword) {
        if (this.OldPassword !== this.NewPassword) {
          if (!this.isPasswordValid) {
            this.global.ToastShow("Password must be at least 8 characters long, contain uppercase, lowercase, numbers, and special characters.");
            return;
          }
          if (this.global.CheckInternetConnection()) {
            this.global.LoadingShow("Please wait...");
            
            const payload = {
              Username: this.global.UserDetails[0].Username,
              OldPassword: this.OldPassword,
              NewPassword: this.ConfirmPassword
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
                this.global.ToastShow("Something went wrong, please try again later");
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

  async ProfilePhotoClick() {
    await this.alertService.actionSheet('Add Photo', [
      {
        text: 'Capture Photo',
        handler: () => {
          this.isProfilePhotoChange = true;
          this.CameraClick(CameraSource.Camera);
        }
      },
      {
        text: 'Choose from Gallery',
        handler: () => {
          this.isProfilePhotoChange = true;
          this.CameraClick(CameraSource.Photos);
        }
      },
      {
        text: 'Cancel',
        role: "cancel"
      },
    ]);
  }

  async CameraClick(sourceType: CameraSource) {
    try {
      const image = await Camera.getPhoto({
        quality: 60,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: sourceType
      });

      if (image.webPath) {
        this.global.UserDetails[0].ProfilePhotoPath = image.webPath;
        const response = await fetch(image.webPath);
        this.LastProfilePhoto = await response.blob();
      }
    } catch (err) {
      this.isProfilePhotoChange = false;
    }
  }

  formatProfilePhotoUrl(photo: string): string {
    if (!photo || photo === "") {
      return "assets/imgs/profile.png";
    }
    if (photo.startsWith("http://") || photo.startsWith("https://")) {
      return photo;
    }
    let clean = photo.replace(/\\/g, '/');
    if (clean.startsWith('/')) {
      clean = clean.substring(1);
    }
    const timestamp = new Date().getTime();
    if (clean.toLowerCase().startsWith('uploadedfiles/')) {
      return this.global.getBaseHostedPath + clean + '?t=' + timestamp;
    }
    return this.global.getBaseHostedPath + 'UploadedFiles/' + clean + '?t=' + timestamp;
  }

  ProfilePhototUpdateClick() {
    if (!this.LastProfilePhoto) return;

    if (!this.global.CheckInternetConnection()) {
      this.global.ToastShow(this.global.NetworkMessage);
      return;
    }

    this.global.LoadingShow("Uploading photo...");

    var formData = new FormData();
    formData.append("Photo", this.LastProfilePhoto, "profile.jpg");

    this.httpClient.post<any>(this.global.HostedPath + 'UploadFile?EmpCode=' + this.global.UserDetails[0].Code, formData, {
      headers: this.global.ApiUpdateHeaders
    }).subscribe({
      next: (result: any) => {
        if (result && result.StatusCode === 200) {
          this.isProfilePhotoChange = false;
          this.LastProfilePhoto = null;

          // If backend returned the uploaded filename in result.Output, use it immediately
          if (result.Output && result.Output !== "Updated Successfully" && !result.Output.includes("Exception")) {
            this.global.UserDetails[0].ProfilePhoto = result.Output;
            this.global.UserDetails[0].ProfilePhotoPath = this.formatProfilePhotoUrl(result.Output);
          }

          // Refresh user profile details to ensure complete sync
          this.httpClient.get<any>(this.global.HostedPath + "GetUserProfile", {
            headers: this.global.ApiGetHeaders
          }).subscribe({
            next: (profileDetails: any) => {
              this.global.LoadingHide();
              if (profileDetails.StatusCode === 200) {
                const profile = JSON.parse(profileDetails.Output);
                const existingToken = this.global.UserDetails[0].Token;
                const existingRequireOTP = this.global.UserDetails[0].RequireOTP;

                this.global.UserDetails = [{
                  ...profile[0],
                  Token: existingToken,
                  RequireOTP: existingRequireOTP
                }];

                if (!this.global.UserDetails[0].ProfilePhoto || this.global.UserDetails[0].ProfilePhoto === "") {
                  this.global.UserDetails[0].ProfilePhotoPath = "assets/imgs/profile.png";
                } else {
                  this.global.UserDetails[0].ProfilePhotoPath = this.formatProfilePhotoUrl(this.global.UserDetails[0].ProfilePhoto);
                }
                localStorage.setItem("Session", JSON.stringify(this.global.UserDetails));
              }
              this.global.ToastShow("Your profile photo updated successfully");
            },
            error: () => {
              this.global.LoadingHide();
              this.global.ToastShow("Your profile photo updated successfully");
            }
          });
        } else {
          this.global.LoadingHide();
          this.global.ToastShow(result?.StatusMessage || result?.Output || "Failed to update profile photo");
        }
      },
      error: () => {
        this.global.LoadingHide();
        this.global.ToastShow("Failed to upload profile photo");
      }
    });
  }

  dataURItoBlob(dataURI: any) {
    var byteString = atob(dataURI.split(',')[1]);
    var mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
    var ab = new ArrayBuffer(byteString.length);
    var ia = new Uint8Array(ab);
    for (var i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { "type": mimeString });
  }

  ShowClick(fieldNumber: number) {
    if (fieldNumber === 1) this.showPassword1 = !this.showPassword1;
    else if (fieldNumber === 2) this.showPassword2 = !this.showPassword2;
    else if (fieldNumber === 3) this.showPassword3 = !this.showPassword3;
  }

  segmentChanged(event: any) {
    this.ProfileSegment = event.detail.value;
  }
}
