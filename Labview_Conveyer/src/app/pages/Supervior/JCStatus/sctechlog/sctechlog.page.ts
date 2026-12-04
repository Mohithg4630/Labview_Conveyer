import { Component, inject, OnInit} from '@angular/core';
import { Router, ActivatedRoute} from '@angular/router';
import { addIcons} from 'ionicons';
import { personAdd, playCircle, pauseCircle, checkmarkDoneCircle, hourglassOutline} from 'ionicons/icons';
import { 
  IonHeader,
  IonContent,
  IonIcon,
  IonFooter} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../../../../components/header/header.component';
import { FooterComponent} from '../../../../components/footer/footer.component';

@Component({
  selector: 'page-sctechlog',
  templateUrl: 'sctechlog.page.html',
  styleUrl: './sctechlog.page.scss',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonHeader,
    IonContent,
    IonIcon,
    IonFooter,
    HeaderComponent,
    FooterComponent],
})
export class SctechlogPage implements OnInit {
  SelectedJC: any;
  SelectedTech: any;
  ActivityLogs: any[] = [];

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);

  constructor() {
    addIcons({ personAdd, playCircle, pauseCircle, checkmarkDoneCircle, hourglassOutline });
    this.route.queryParams.subscribe(params => {
      if (params['data']) {
        this.SelectedJC = JSON.parse(params['data']);
      }
      if (params['technician']) {
        this.SelectedTech = JSON.parse(params['technician']);
        this.global.HeaderTitle = this.SelectedTech.Name || 'Technician Log';
      }
    });
  }

  ngOnInit() {
    this.fetchActivityLogs();
  }

  async fetchActivityLogs() {
    if (this.global.CheckInternetConnection()) {
      if (!this.SelectedJC?.JobCardHedIC || !this.SelectedTech?.Employee_IC) return;

      await this.global.LoadingShow("Please wait...");
      this.httpClient.get<any>(this.global.HostedPath + "GetTechnicianActivityLog?JobCard_ID=" + this.SelectedJC.JobCardHedIC + "&Technician_ID=" + this.SelectedTech.Employee_IC, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (result: any) => {
          this.global.LoadingHide();
          if (result.StatusCode == 200) {
            const tempActivityLog = JSON.parse(result.Output);
            this.ActivityLogs = [];
            tempActivityLog.forEach((a: any, index: number) => {
              if (index == 0) {
                this.ActivityLogs.push({
                  ListType: 1,
                  Date: a.ActDateTime,
                  JobCardHeader_IC: a.JobCardHeader_IC,
                  TechnicianID: a.TechnicianID,
                  ActDateTime: a.ActDateTime,
                  Act_Type: a.Act_Type,
                  AssignedByName: a.AssignedByName
                });
              } else {
                const d1 = this.ActivityLogs[this.ActivityLogs.length - 1].ActDateTime.split("T")[0];
                const d2 = a.ActDateTime.split("T")[0];
                if (d1 == d2) {
                  this.ActivityLogs.push({
                    ListType: 2,
                    Date: a.ActDateTime,
                    JobCardHeader_IC: a.JobCardHeader_IC,
                    TechnicianID: a.TechnicianID,
                    ActDateTime: a.ActDateTime,
                    Act_Type: a.Act_Type,
                    AssignedByName: a.AssignedByName
                  });
                } else {
                  this.ActivityLogs.push({
                    ListType: 1,
                    Date: a.ActDateTime,
                    JobCardHeader_IC: a.JobCardHeader_IC,
                    TechnicianID: a.TechnicianID,
                    ActDateTime: a.ActDateTime,
                    Act_Type: a.Act_Type,
                    AssignedByName: a.AssignedByName
                  });
                }
              }
            });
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

  GetDateFormat(val: string) {
    const d = new Date(val);
    return d.toLocaleString('en-us', { weekday: 'long' }) + ", " + d.getDate() + " " + d.toString().split(" ")[1] + " " + d.toString().split(" ")[3];
  }
}
