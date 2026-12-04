import { Component, inject, Input} from '@angular/core';
import { Router} from '@angular/router';
import { CommonModule} from '@angular/common';
import {
  IonToolbar, IonButtons, IonTitle,
  IonMenuToggle, IonButton, IonBadge} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../services/global';
import { AlertService} from '../../services/alert.service';
import { addIcons} from 'ionicons';
import { notifications, menu, home, arrowBack} from 'ionicons/icons';

@Component({
  selector: 'page-header',
  templateUrl: 'header.component.html',
  styleUrls: ['header.component.scss'],
  standalone: true,
  imports: [CommonModule, IonToolbar, IonButtons, IonTitle, IonMenuToggle, IonButton, IonBadge],
})
export class HeaderComponent {
  @Input() isDashboard: boolean = false;
  @Input() hideBackButton: boolean = false;
  @Input() hideNotification: boolean = false;

  public global = inject(GlobalProvider);
  private router = inject(Router);
  private alertService = inject(AlertService);

  constructor() {
    addIcons({ notifications, menu, home, arrowBack });
  }

  // --- Navigation Logic ---

  private ROUTE_HIERARCHY: { [key: string]: string } = {
    '/commonjcdetails': '/commonjclist',
    '/sesearch': '/commonjcdetails',
    '/commonjclist': '/dashboard',
    '/sctechlog': '/commonjcdetails',
    '/sctechavl': '/dashboard',
    '/sctechwipl': '/dashboard',
    '/sctechyts': '/dashboard',
    '/sctechpause': '/dashboard',
    '/sctechpdetails': '/sctechpause',
    '/sctechydetails': '/sctechyts',
    '/sctechlist': '/dashboard',
    // Technician-specific paths
    '/strealization': '/stdashboard'
  };

  NotificationClick() {
    this.router.navigate(['/notifications']);
  }

  BackButtonClick() {
    const currentUrl = this.router.url.split('?')[0];
    const designation = this.global.UserDetails[0].Designation;
    const technicianRoles = ["Technician", "Assistant Technician", "Electrician"];

    // 1. Check for specific overrides (e.g., from search result back to dashboard)
    if (this.global.IsFromDashboardSearch && currentUrl === '/commonjcdetails') {
      const target = technicianRoles.includes(designation) ? '/stdashboard' : '/dashboard';
      this.router.navigate([target], { replaceUrl: true });
      return;
    }

    // 2. Technician-specific back navigation for Job Details
    if (currentUrl === '/stjcdetails') {
      const status = this.global.TechnicianJcSourceStatus || 'YTS';
      let target = '/styts';
      if (status === 'WIP') target = '/stwip';
      else if (status === 'Paused') target = '/stpaused';
      else if (status === 'Completed') target = '/stcompleted';
      
      this.router.navigate([target], { replaceUrl: true });
      return;
    }

    // 3. Simple back navigation for Technician Lists (Bucket -> Dashboard)
    const techLists = ['/styts', '/stwip', '/stpaused', '/stcompleted'];
    if (techLists.includes(currentUrl)) {
      this.router.navigate(['/stdashboard'], { replaceUrl: true });
      return;
    }

    // 4. Breadcrumb-based navigation
    if (this.ROUTE_HIERARCHY[currentUrl]) {
      let target = this.ROUTE_HIERARCHY[currentUrl];

      // Custom parameters for commonjclist back-navigation
      let navParams: any = { replaceUrl: true };
      if (currentUrl === '/commonjcdetails' && target === '/commonjclist') {
        const status = this.global.CommonJcSourceStatus || this.global.navigationStatusType || this.global.FromCommonJcList || 'AllOpen';
        navParams.queryParams = { statusType: status };

        // Handle specific search sub-types to restore vehicle/tech labels
        if (status === 'SearchVehicle' && this.global.CommonJcIdentifier) {
          navParams.queryParams.identifier = this.global.CommonJcIdentifier;
        } else if (status === 'SearchTechnician' && this.global.CommonJcIdentifier) {
          navParams.queryParams.identifier = this.global.CommonJcIdentifier;
          navParams.queryParams.identifierName = this.global.CommonJcIdentifierName;
        }
      }

      // Fine-grained dashboard routing
      if (target === '/dashboard' && technicianRoles.includes(designation)) {
        target = '/stdashboard';
      }

      this.router.navigate([target], navParams);
      return;
    }

    // 5. Fallback for undefined routes or root pages
    if (window.history.length <= 1 || currentUrl === '/dashboard' || currentUrl === '/stdashboard') {
      const target = technicianRoles.includes(designation) ? '/stdashboard' : '/dashboard';
      this.router.navigate([target], { replaceUrl: true });
    } else {
      window.history.back();
    }
  }

  LogoutClick() {
    if (!this.global.IsAlertOpen) {
      this.RegistrationBackClick("Are you sure, you want to Logout?");
    }
  }

  async RegistrationBackClick(msg: string) {
    this.global.IsAlertOpen = true;

    const confirmed = await this.alertService.confirm(msg, 'Confirm', 'Yes', 'No');
    
    if (confirmed) {
      if (this.global.CheckInternetConnection()) {
        this.global.LoadingShow("Please wait...");
        this.global.GPSLogDetalis('Logged Out', 1, 2);
        this.global.LoadingHide();
        this.global.isLoginNotificationShow = true;

        localStorage.clear();
        this.global.IsAlertOpen = false;
        this.router.navigate(['/login'], { replaceUrl: true });
      } else {
        this.global.ToastShow(this.global.NetworkMessage);
        this.global.IsAlertOpen = false;
      }
    } else {
      this.global.IsAlertOpen = false;
    }
  }
}