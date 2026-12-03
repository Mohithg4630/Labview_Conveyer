import { Component, inject} from '@angular/core';
import { 
  IonFooter,
  IonToolbar,
  IonGrid,
  IonRow,
  IonCol} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../services/global';
import { Router} from '@angular/router';
import { CommonModule} from '@angular/common';

@Component({
  selector: 'page-footer',
  templateUrl: 'footer.component.html',
  standalone: true,
  imports: [
    CommonModule,
    IonFooter,
    IonToolbar,
    IonGrid,
    IonRow,
    IonCol]
})
export class FooterComponent {
  public global = inject(GlobalProvider);
  private router = inject(Router);

  constructor() {}

  DashboardClick() {
    if (this.global.WelcomeNavigateType == 1) {
      this.router.navigate(['/dashboard']); // Supervisor
    } else {
      this.router.navigate(['/stdashboard']); // Technician
    }
  }

  CommunicationClick() {
    this.router.navigate(['/communication']);
  }

  GovernanceClick() {
    this.router.navigate(['/governance']);
  }
}
