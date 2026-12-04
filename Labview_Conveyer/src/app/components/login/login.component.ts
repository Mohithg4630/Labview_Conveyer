import { Component, inject, OnInit} from '@angular/core';
import { Router} from '@angular/router';
import {
  MenuController,
  Platform,
  IonContent,
  IonIcon} from '@ionic/angular/standalone';
import { addIcons} from 'ionicons';
import { personOutline, lockClosedOutline, eyeOutline, eyeOffOutline} from 'ionicons/icons';
import { GlobalProvider} from '../../services/global';
import { AlertService} from '../../services/alert.service';
import { HttpClient} from '@angular/common/http';
import { Preferences} from '@capacitor/preferences';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { environment} from '../../../environments/environment';

declare var Pushy: any;

@Component({
  selector: 'page-login',
  templateUrl: 'login.component.html',
  styleUrl: './login.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonIcon],
})
export class LoginPage implements OnInit {
  Username: string = "";
  Password: string = "";
  ApplicationID: number = 1;
  showPassword: boolean = false;
  currentversion: any;
  DeviceID: string = "";

  private router = inject(Router);
  private httpClient = inject(HttpClient);
  public global = inject(GlobalProvider);
  private alertService = inject(AlertService);
  private platform = inject(Platform);
  private menuCtrl = inject(MenuController);

  constructor() { }

  ionViewWillEnter() {
    this.menuCtrl.enable(false);
    this.menuCtrl.swipeGesture(false);
  }

  ionViewWillLeave() {
    this.menuCtrl.enable(true);
    this.menuCtrl.swipeGesture(true);
  }

  async ngOnInit() {
    addIcons({
      'person-outline': personOutline,
      'lock-closed-outline': lockClosedOutline,
      'eye-outline': eyeOutline,
      'eye-off-outline': eyeOffOutline
    });
    await this.loadSavedCredentials();
  }

  async LoginClick() {
    if (this.Username && this.Password) {
       this.setApiUrlsBasedOnUser();

      if (this.global.CheckInternetConnection()) {
        await this.global.LoadingShow("Please wait...");

        this.httpClient.post<any>(this.global.HostedPath + "GetLoginDetails?Username=" + encodeURIComponent(this.Username.trim()) + "&Password=" + encodeURIComponent(this.Password.trim()), {}, {
          headers: this.global.ApiUpdateHeaders
        }).subscribe({
          next: (loginDetails: any) => {
            if (loginDetails.StatusCode === 200) {
              const loginList = JSON.parse(loginDetails.Output);
              if (loginList.length > 0) {
                // Temporarily store credentials and token to activate authorization headers
                this.global.UserDetails = [{
                  Employee_IC: loginList[0].Employee_IC,
                  Username: loginList[0].Username,
                  Token: loginList[0].Token,
                  RequireOTP: loginList[0].RequireOTP
                }];

                // Securely fetch profile details using the newly acquired token
                this.httpClient.get<any>(this.global.HostedPath + "GetUserProfile", {
                  headers: this.global.ApiGetHeaders
                }).subscribe({
                  next: (profileDetails: any) => {
                    if (profileDetails.StatusCode === 200) {
                      const profile = JSON.parse(profileDetails.Output);
                      if (profile.length > 0) {
                        this.global.UserDetails = [{
                          ...profile[0],
                          Token: loginList[0].Token,
                          RequireOTP: loginList[0].RequireOTP
                        }];

                        if (this.global.UserDetails[0].ProfilePhoto == "" || this.global.UserDetails[0].ProfilePhoto == null) {
                          this.global.UserDetails[0].ProfilePhotoPath = "assets/imgs/profile.png";
                        } else {
                          let clean = this.global.UserDetails[0].ProfilePhoto.replace(/\\/g, '/');
                          if (clean.startsWith('/')) clean = clean.substring(1);
                          const ts = new Date().getTime();
                          if (clean.toLowerCase().startsWith('uploadedfiles/')) {
                            this.global.UserDetails[0].ProfilePhotoPath = this.global.getBaseHostedPath + clean + "?t=" + ts;
                          } else {
                            this.global.UserDetails[0].ProfilePhotoPath = this.global.getBaseHostedPath + "UploadedFiles/" + clean + "?t=" + ts;
                          }
                        }

                        this.global.GPSLogDetalis('Logged In', 1, 2)
                        this.global.isDeviceLogedIn = true;
                        localStorage.setItem("Session", JSON.stringify(this.global.UserDetails));
                        this.saveCredentials(this.Username, this.Password);

                        this.global.RealTimeNotificationAlertCountFunction();

                        if (this.global.CheckInternetConnection()) {
                          if (this.global.isDevice) {
                            var deviceIdInterval = setInterval(() => {
                              if (!this.DeviceID) {
                                this.FetchDeviceID();
                              } else {
                                this.httpClient.post(this.global.HostedPath + "UpdateUserDevices?EmployeIC=" + this.global.UserDetails[0].Employee_IC + "&DeviceID=" + this.DeviceID + "&Platform=" + this.platform.is('android'), null, {
                                  headers: this.global.ApiUpdateHeaders
                                }).subscribe({
                                  next: (success: any) => {
                                    if (loginDetails.StatusCode == 200) {
                                      clearInterval(deviceIdInterval);
                                      this.CheckAutoUpdate(this.global.UserDetails[0].Designation);
                                    } else {
                                      this.global.ToastShow("Device registration failed");
                                    }
                                  },
                                  error: () => { }
                                });
                              }
                            }, 1000);
                          } else if (this.DeviceID) {
                            this.httpClient.post(this.global.HostedPath + "UpdateUserDevices?EmployeIC=" + this.global.UserDetails[0].Employee_IC + "&DeviceID=" + this.DeviceID + "&Platform=" + this.platform.is('android'), null, {
                              headers: this.global.ApiUpdateHeaders
                            }).subscribe({
                              next: () => {
                                this.CheckAutoUpdate(this.global.UserDetails[0].Designation);
                              },
                              error: () => {
                                this.CheckAutoUpdate(this.global.UserDetails[0].Designation);
                              }
                            });
                          } else {
                            this.CheckAutoUpdate(this.global.UserDetails[0].Designation);
                          }
                        } else {
                          this.global.ToastShow(this.global.NetworkMessage);
                        }
                      } else {
                        this.global.ToastShow("Profile information not found.");
                        this.global.LoadingHide();
                      }
                    } else {
                      this.global.ToastShow("Failed to load user profile.");
                      this.global.LoadingHide();
                    }
                  },
                  error: () => {
                    this.global.ToastShow("Unable to load profile. Please check your network and try again.");
                    this.global.LoadingHide();
                  }
                });
              } else {
                this.global.ToastShow("Please enter correct User ID and Password");
                this.global.LoadingHide();
              }
            } else {
              this.global.ToastShow("Unable to complete login. Please try again.");
              this.global.LoadingHide();
            }
          },
          error: (error) => {
            this.global.ToastShow("Unable to connect. Please check your network and try again.");
            this.global.LoadingHide();
          }
        });
      } else {
        this.global.ToastShow(this.global.NetworkMessage);
      }
    } else {
      this.global.ToastShow("Please enter User ID and Password");
    }
  }

  async saveCredentials(username: string, password: string) {
    try {
      await Preferences.set({ key: 'username', value: username });
      await Preferences.set({ key: 'password', value: password });
    } catch (error) { }
  }

  async loadSavedCredentials() {
    try {
      const { value: username } = await Preferences.get({ key: 'username' });
      const { value: password } = await Preferences.get({ key: 'password' });
      if (username && password) {
        this.Username = username;
        this.Password = password;
      }
    } catch (error) { }
  }

  GetAllMasters(user: string) {
    this.httpClient.get<any>(this.global.HostedPath + "GetAllMasters", { headers: this.global.ApiGetHeaders }).subscribe({
      next: (masters: any) => {
        if (masters.StatusCode == 200) {
     
          this.global.MasterData = JSON.parse(masters.Output);
         
           let requiresOTP = this.Username.trim().toLowerCase() === 'dummyuser' ? false : this.global.UserDetails[0].RequireOTP;
          const supervisorRoles = ["Works Manager", "Floor Supervisor", "Floor Manager", "Work Manager", "Floormanager", "Worksmanager", "work manager", "floor manager"];
          if (supervisorRoles.includes(user)) {
            this.global.IsManager = (user !== "Floor Supervisor" && user !== "floor supervisor");
            this.global.WelcomeNavigateType = 1;
            if (this.global.UserDetails[0].Mobile != "") {
              if (requiresOTP) {
                this.router.navigate(['/otpverification'], { replaceUrl: true });
              } else {
                this.router.navigate(['/welcome'], { replaceUrl: true });
              }
            } else {
              this.global.ToastShow("Mobile number is not registered, Pls contact Admin");
            }
          } else if (user == "Technician" || user == "Assistant Technician" || user == "Electrician") {
            this.CheckTechinicianPendingJC();
          } else {
            this.global.ToastShow("You are not valid user");
          }
        } else {
          this.global.ToastShow("Something went wrong, Pls try again later");
        }
        this.global.LoadingHide();
      },
      error: () => { this.global.LoadingHide(); }
    });
  }

  CheckTechinicianPendingJC() {

  
    
    let requiresOTP = this.Username.trim().toLowerCase() === 'dummyuser' ? false : this.global.UserDetails[0].RequireOTP;

    this.httpClient.get<any>(this.global.HostedPath + "GetTechnicianPendingJC?TechnicianID=" + this.global.UserDetails[0].Employee_IC, {
      headers: this.global.ApiGetHeaders
    }).subscribe({
      next: (jobCards: any) => {
        if (jobCards.StatusCode == 200) {
          let jc = JSON.parse(jobCards.Output);
          if (jc.length > 0) {
            this.global.WelcomeNavigateType = 5;
            this.global.PendingJCData = jc;
            localStorage.setItem("PendingJCData", JSON.stringify(jc));
            this.global.LoadingHide(); // Added to dismiss loader before navigation if jc.length > 0
            if (this.global.UserDetails[0].Mobile != "") {
              if (requiresOTP) {
                this.router.navigate(['/otpverification'], { replaceUrl: true });
              } else {
                this.router.navigate(['/welcome'], { replaceUrl: true });
              }
            } else {
              this.global.ToastShow("Mobile number is not registered, Pls contact Admin");
            }
          } else {
            localStorage.removeItem("PendingJCData");
            this.global.PendingJCData = [];
            // Updated hardcoded dates to dynamic dates (Last 30 Days)
            let d1 = new Date();
            let toDate = d1.getFullYear() + "-" + ((d1.getMonth() + 1) > 9 ? (d1.getMonth() + 1) : ("0" + (d1.getMonth() + 1))) + "-" + (d1.getDate() > 9 ? d1.getDate() : ("0" + d1.getDate()));
            d1.setDate(d1.getDate() - 30);
            let fromDate = d1.getFullYear() + "-" + ((d1.getMonth() + 1) > 9 ? (d1.getMonth() + 1) : ("0" + (d1.getMonth() + 1))) + "-" + (d1.getDate() > 9 ? d1.getDate() : ("0" + d1.getDate()));

            this.httpClient.get<any>(this.global.HostedPath + "GetTechDashboardCounts?Technician_ID=" + this.global.UserDetails[0].Employee_IC + "&Type=2" + "&FromeDate=" + fromDate + "&ToDate=" + toDate, {
              headers: this.global.ApiGetHeaders
            }).subscribe({
              next: (dashCounts: any) => {
                if (dashCounts.StatusCode == 200) {
                  let counts = JSON.parse(dashCounts.Output)[0];
                  if (counts && (counts.WIP > 0)) this.global.WelcomeNavigateType = 2;
                  else if (counts && (counts.YTS > 0)) this.global.WelcomeNavigateType = 3;
                  else this.global.WelcomeNavigateType = 4;

                  this.global.LoadingHide(); // Added to dismiss loader before navigation
                  if (this.global.UserDetails[0].Mobile != "") {
                    if (requiresOTP) this.router.navigate(['/otpverification'], { replaceUrl: true });
                    else this.router.navigate(['/welcome'], { replaceUrl: true });
                  } else {
                    this.global.ToastShow("Mobile number is not registered, Pls contact Admin");
                  }
                } else {
                  this.global.LoadingHide(); // Added for error path
                  this.global.ToastShow("Something went wrong, Pls try again later");
                }
              },
              error: () => { this.global.LoadingHide(); } // Added error handler
            });
          }
        } else {
          this.global.LoadingHide(); // Added for error path
          this.global.ToastShow("Something went wrong, Pls try again later");
        }
      },
      error: () => { this.global.LoadingHide(); } // Added error handler
    });
  }

  CheckAutoUpdate(user: string) {
    this.httpClient.get<any>(this.global.HostedPath + "GetAutoUpdateAppDetails?ApplicationID=" + this.ApplicationID, {
      headers: this.global.ApiGetHeaders
    }).subscribe({
      next: async (autoUpdateDetails: any) => {
        if (autoUpdateDetails.StatusCode == 200) {
          let autoUpdate = JSON.parse(autoUpdateDetails.Output);
          this.global.AutoUpdateDetails = autoUpdate;
          if (autoUpdate.length > 0) {
            if ((autoUpdate[0].AppVersion > this.global.ApplicationVersion) && autoUpdate[0].AndroidUpdate) {
              this.global.LoadingHide();
              this.global.IsAlertOpen = true;
              let d = new Date(autoUpdate[0].FromDate).toString().split(" ");
              let fromDate = d[2] + "-" + d[1] + "-" + d[3];

              const confirmed = await this.alertService.confirm(
                `Please update the new version, Version: ${autoUpdate[0].AppStoreVersion}, Size: ${autoUpdate[0].AppSize}, Release Date: ${fromDate}`,
                'Update Availability',
                'Update',
                'Cancel'
              );
              if (confirmed) {
                this.global.IsAlertOpen = false;
                window.location.href = autoUpdate[0].Android_Link;
              } else {
                this.global.IsAlertOpen = false;
              }
            } else {
              this.GetAllMasters(user);
            }
          } else {
            this.GetAllMasters(user);
          }
        } else {
          this.global.LoadingHide();
          this.global.ToastShow("Something went wrong, Pls try again later");
        }
      },
      error: () => { this.global.LoadingHide(); }
    });
  }

  ShowClick() {
    this.showPassword = !this.showPassword;
  }
private setApiUrlsBasedOnUser() {
    if (this.Username.trim().toLowerCase() === 'dummyuser') {
      this.global.HostedPath = environment.apiConfig.qa.hostedPath;
      this.global.HostedSapData = environment.apiConfig.qa.hostedSapData;
    } else {
      this.global.HostedPath = this.global.HostedPath ;
      this.global.HostedSapData = this.global.HostedSapData;
    }
  }
  ForgotPasswordClick() {
    if (this.global.CheckInternetConnection()) {
      if (this.Username != "") {
    this.setApiUrlsBasedOnUser();
        this.global.LoadingShow("Please wait");
        

        // The backend now handles generating the secure temporary password and sending the SMS
        this.httpClient.post<any>(this.global.HostedPath + "ResetPassword?Username=" + this.Username, {}, {
          headers: this.global.ApiUpdateHeaders
        }).subscribe({
          next: (result: any) => {
            this.global.LoadingHide();
            if (result.StatusCode == 200) {
              this.global.ToastShow("New temporary password has been sent to your registered mobile number.");
            } else {
              this.global.ToastShow(result.StatusMessage);
            }
          },
          error: () => { 
            this.global.LoadingHide(); 
            this.global.ToastShow("Something went wrong, please try again later.");
          }
        });
      } else {
        this.global.ToastShow("Please enter User ID to reset password.");
      }
    } else {
      this.global.ToastShow(this.global.NetworkMessage);
    }
  }

  FetchDeviceID() {
    let that = this;
    if (typeof Pushy !== 'undefined') {
      Pushy.listen();
      Pushy.setNotificationIcon('ic_notification');
      Pushy.register(function (err: any, deviceToken: string) {
        if (!err) that.DeviceID = deviceToken;
      });
      Pushy.toggleInAppBanner(true);
    }
  }
}
