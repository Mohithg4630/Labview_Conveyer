import { Component, inject, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { DeviceSecurityDetect } from '@capacitor-community/device-security-detect';
import { App } from '@capacitor/app';
import {
  IonApp,
  IonRouterOutlet,
  IonMenu,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonFooter,
  MenuController,
  Platform,
  AlertController
} from '@ionic/angular/standalone';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard } from '@capacitor/keyboard';
import { GlobalProvider } from './services/global';
import { AlertService } from './services/alert.service';
import { CommonModule } from '@angular/common';

declare var Pushy: any;

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [CommonModule, IonApp, IonRouterOutlet, IonMenu, IonContent, IonGrid, IonRow, IonCol, IonFooter],
})
export class AppComponent implements OnInit {
  public global = inject(GlobalProvider);
  private router = inject(Router);
  private menuCtrl = inject(MenuController);
  private platform = inject(Platform);
  private alertService = inject(AlertService);
  private alertController = inject(AlertController);

  constructor() {
    this.initializeApp();
  }

  async initializeApp() {
    this.platform.ready().then(async () => {
      if (this.platform.is('capacitor')) {
        await StatusBar.setStyle({ style: Style.Dark });

         if (this.platform.is('hybrid')) {
            this.performSecurityCheck();
          }

        if (this.platform.is('android')) {
          await StatusBar.setBackgroundColor({ color: '#d32f2f' });
        }

        // Handle Keyboard Class for CSS
        Keyboard.addListener('keyboardWillShow', () => {
          document.body.classList.add('keyboard-is-open');
        });

        Keyboard.addListener('keyboardWillHide', () => {
          document.body.classList.remove('keyboard-is-open');
        });
      }
    });

    this.platform.backButton.subscribeWithPriority(999, () => {
      this.handleBackButton();
    });

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects;
      if (url.includes('/login') || url.includes('/welcome')) {
        this.menuCtrl.enable(false);
      } else {
        this.menuCtrl.enable(true);
      }
    });
  }

  ngOnInit() {
    this.setupPushy();

  }

  async performSecurityCheck() {
    try {

      const result = await DeviceSecurityDetect.isJailBreakOrRooted();

      if (result && result.value){

        const platformName = this.platform.is('android') ? 'Rooted Android' : 'Jailbroken iOS';
        this.handleCompromisedDevice(platformName);
      } else {

        console.log('Device security check passed.');
      }
    } catch (error) {
      console.error('Security check failed to execute:', error);
    }
  }


  async handleCompromisedDevice(platformDetails: string) {
    const messageText = `For security reasons, this application cannot run on device with these privileges. The application is now automatically closing.`;

    await this.alertService.showSecurityAlert(messageText, 'Security Alert', 'OK');

    App.exitApp();
  }
  setupPushy() {
    let that = this;
    if (typeof Pushy !== 'undefined') {
      // Pushy registration and click handling logic from previous app.routes.ts
      // Simplified for standalone
      Pushy.setNotificationClickListener((data: any) => {
        if (that.global.isDeviceLogedIn) {
          // Business logic for pushy clicks...
          // Note: navigate to routes instead of using nav.setRoot
        }
      });
    }
  }

  handleBackButton() {
    const activeRoute = this.router.url;

    // Extract page identifier from URL for the switch statement
    let pageIdentifier = "";
    if (activeRoute.includes('sependingjc')) pageIdentifier = "SependingjcPage";
    else if (activeRoute.includes('/login')) pageIdentifier = "LoginPage";
    else if (activeRoute.includes('/welcome')) pageIdentifier = "WelcomePage";
    else if (activeRoute.includes('dashboard') || activeRoute === '/scdashboard' || activeRoute === '/stdashboard') pageIdentifier = "DashboardPage";

    switch (pageIdentifier) {
      case "LoginPage":
      case "WelcomePage":
        (navigator as any)['app'].exitApp();
        break;

      case "SependingjcPage":
        if (!this.global.IsAlertOpen) {
          this.global.IsAlertOpen = true;
          this.alertService.alert("Punch in your stopped time or else app cannot be used", "Confirm", "OK").then(() => {
            this.global.IsAlertOpen = false;
          });
        }
        break;

      case "DashboardPage":
        if (!this.global.IsAlertOpen) {
          this.LogoutConfirm();
        }
        break;

      default:
        window.history.back();
        break;
    }
  }

  LogoutClick() {
    this.menuCtrl.close('MyMenu');
    this.LogoutConfirm();
  }

  async LogoutConfirm() {
    this.global.IsAlertOpen = true;
    const confirmed = await this.alertService.confirm('Are you sure, you want to logout?', 'Confirm Logout', 'Yes', 'No');

    if (confirmed) {
      if (this.global.CheckInternetConnection()) {
        this.global.GPSLogDetalis('Logged Out', 1, 2);
        this.global.isLoginNotificationShow = true;
        this.global.IsAlertOpen = false;
        this.global.UserDetails = [{ Designation: "" }];
        localStorage.clear();
        this.router.navigate(['/login'], { replaceUrl: true });
      } else {
        this.global.ToastShow(this.global.NetworkMessage);
        this.global.IsAlertOpen = false;
      }
    } else {
      this.global.IsAlertOpen = false;
    }
  }

  ProfilePencilClick() {
    this.menuCtrl.close('MyMenu');
    this.router.navigate(['/profile']);
  }
}