import { Component, inject, OnInit, OnDestroy} from '@angular/core';
import { Router} from '@angular/router';
import { 
  ModalController, 
  IonContent} from '@ionic/angular/standalone';
import { addIcons} from 'ionicons';
import { chevronForwardCircleOutline} from 'ionicons/icons';
import { GlobalProvider} from '../../services/global'; 
import { AlertService} from '../../services/alert.service';
import { CommonModule} from '@angular/common';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.scss'],
  standalone: true,
  imports: [CommonModule, IonContent],
})
export class WelcomePage implements OnInit, OnDestroy {
  private router = inject(Router);
  public global = inject(GlobalProvider);
  private modalCtrl = inject(ModalController);
  public alertService = inject(AlertService);

  private setTimeOutDetails: any;

  constructor() {
    this.callWelcomePage();
  }

  ngOnInit() {
    addIcons({ chevronForwardCircleOutline });
    this.global.LoadingHide(); // Safety cleanup from login flow
    this.global.RealTimeNotificationAlertCountFunction();
  }

  ngOnDestroy() {
    if (this.setTimeOutDetails) {
      clearTimeout(this.setTimeOutDetails);
    }
  }

  nextClick() {
    if (this.setTimeOutDetails) {
      clearTimeout(this.setTimeOutDetails);
    }

    if (this.global.WelcomeNavigateType == 1) {
      this.router.navigate(['/dashboard'], { replaceUrl: true });      
    } else if (this.global.WelcomeNavigateType == 2) {
      this.router.navigate(['/stwip'], { replaceUrl: true });
    } else if (this.global.WelcomeNavigateType == 3) {
      this.router.navigate(['/styts'], { replaceUrl: true });
    } else if (this.global.WelcomeNavigateType == 4) {
      this.router.navigate(['/stdashboard'], { replaceUrl: true });
    } else if (this.global.WelcomeNavigateType == 5) {
      this.router.navigate(['/sependingjc'], { replaceUrl: true });
    }
  }

  callWelcomePage() {
    this.setTimeOutDetails = setTimeout(() => {
      this.nextClick();
    }, this.global.WelcomeScreentime || 3000);
  }
}
