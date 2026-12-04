import { Component, inject, OnInit} from '@angular/core';
import { ActivatedRoute} from '@angular/router';
import { 
  IonHeader,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonFooter,
  IonIcon} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../../../components/header/header.component';
import { FooterComponent} from '../../../components/footer/footer.component';
import { addIcons} from 'ionicons';
import { 
  clipboardOutline, 
  timeOutline, 
  calendarOutline, 
  timerOutline, 
  carOutline, 
  speedometerOutline, 
  calendarClearOutline, 
  flagOutline, 
  personCircleOutline, 
  listOutline, 
  constructOutline, 
  peopleOutline, 
  documentTextOutline,
  personAddOutline, 
  createOutline, 
  swapHorizontalOutline, 
  arrowForwardOutline} from 'ionicons/icons';

@Component({
  selector: 'page-stjcdetails',
  templateUrl: 'stjcdetails.page.html',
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
    IonFooter,
    IonIcon,
    HeaderComponent,
    FooterComponent],
  styleUrls: ['./st-jcdetails.page.scss'],
})
export class StjcdetailsPage implements OnInit {
  SelectedJC: any = {};
  SelectedSEList: any = [];
  JobDetails: any = {};
  JobsList: any = [];

  private route = inject(ActivatedRoute);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);

  constructor() {
    this.route.queryParams.subscribe(params => {
      if (params['data']) {
        this.SelectedJC = JSON.parse(params['data']);
        this.global.HeaderTitle = this.SelectedJC.OrderNo ? 'JC ' + this.SelectedJC.OrderNo : 'JC Details';
      } else if (this.global.navigationData) {
        this.SelectedJC = this.global.navigationData;
        this.global.HeaderTitle = this.SelectedJC.OrderNo ? 'JC ' + this.SelectedJC.OrderNo : 'JC Details';
      }
    });
  }

  ngOnInit() {
    addIcons({ 
      'clipboard-outline': clipboardOutline, 
      'time-outline': timeOutline, 
      'calendar-outline': calendarOutline, 
      'timer-outline': timerOutline, 
      'car-outline': carOutline, 
      'speedometer-outline': speedometerOutline, 
      'calendar-clear-outline': calendarClearOutline, 
      'flag-outline': flagOutline, 
      'person-circle-outline': personCircleOutline, 
      'list-outline': listOutline, 
      'construct-outline': constructOutline, 
      'people-outline': peopleOutline, 
      'document-text-outline': documentTextOutline,
      'person-add-outline': personAddOutline, 
      'create-outline': createOutline, 
      'swap-horizontal-outline': swapHorizontalOutline, 
      'arrow-forward-outline': arrowForwardOutline
    });
    if (this.SelectedJC && this.SelectedJC.JobCardHedIC) {
      if (this.global.CheckInternetConnection()) {
        this.global.LoadingShow("Please wait...");
        this.httpClient.get<any>(this.global.HostedPath + "GetJobCardDetails?JobCardID=" + this.SelectedJC.JobCardHedIC, {
          headers: this.global.ApiGetHeaders
        }).subscribe({
          next: (jobs: any) => {
            this.global.LoadingHide();
            if (jobs.StatusCode == 200) {
              const output = JSON.parse(jobs.Output);
              this.JobDetails = output.JobCardOrderDetails;
              this.JobsList = output.GetJCJobDetails;
              this.SelectedSEList = output.GetJobCardTechnicianList;
            } else {
              this.global.ToastShow("Something went wrong, Pls try again later");
            }
          },
          error: () => {
            this.global.LoadingHide();
          }
        });
      } else {
        this.global.ToastShow(this.global.NetworkMessage);
      }
    }
  }
}
