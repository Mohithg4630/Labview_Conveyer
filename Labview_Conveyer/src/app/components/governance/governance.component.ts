import { Component, inject} from '@angular/core';
import { 
  IonHeader,
  IonContent,
  IonFooter} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../services/global';
import { HeaderComponent} from '../header/header.component';
import { FooterComponent} from '../footer/footer.component';
import { CommonModule} from '@angular/common';

@Component({
  selector: 'page-governance',
  templateUrl: 'governance.component.html',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonContent,
    IonFooter,
    HeaderComponent,
    FooterComponent]
})
export class GovernancePage {
  public global = inject(GlobalProvider);

  constructor() {
  }

  ionViewWillEnter() {
    this.global.HeaderTitle = "Governance";
  }
}
