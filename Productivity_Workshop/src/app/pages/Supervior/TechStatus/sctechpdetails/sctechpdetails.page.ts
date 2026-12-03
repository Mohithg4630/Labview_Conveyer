import { Component, inject, OnInit, ViewChild} from '@angular/core';
import { Router, ActivatedRoute} from '@angular/router';
import { 
  IonHeader,
  IonTitle,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonRefresher,
  IonRefresherContent,
  IonFooter} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../../../../components/header/header.component';
import { FooterComponent} from '../../../../components/footer/footer.component';
import { SearchComponent} from '../../../../components/search/search.component';
import { PageTitleComponent} from '../../../../components/page-title/page-title.component';

@Component({
  selector: 'page-sctechpdetails',
  templateUrl: 'sctechpdetails.page.html',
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
    IonRefresher,
    IonRefresherContent,
    IonFooter,
    HeaderComponent,
    FooterComponent,
    SearchComponent,
    PageTitleComponent],
})
export class SctechpdetailsPage implements OnInit {
  @ViewChild(IonContent) content!: IonContent;

  PauseList: any[] = [];
  FinalPauseList: any[] = [];
  SerachText: string = "";
  IsSorted: boolean = false;
  SelectedTechnician: any;

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);

  constructor() {
    this.SelectedTechnician = this.global.navigationData;
    this.global.HeaderTitle = "Pause Details";
  }

  ngOnInit() {
    this.fetchPausedDetails();
  }

  fetchPausedDetails(refresher?: any) {
    if (this.global.CheckInternetConnection()) {
      if (!this.SelectedTechnician?.EmployeeID) return;

      this.global.LoadingShow("Please wait...");
      this.httpClient.get<any>(this.global.HostedPath + "GetPausedTechnicianDetailsList?TechnicianID=" + this.SelectedTechnician.EmployeeID, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (result: any) => {
          this.global.LoadingHide();
          if (result.StatusCode == 200) {
            this.PauseList = JSON.parse(result.Output);
            this.FinalPauseList = [...this.PauseList];
          } else {
            this.global.ToastShow("Something went wrong, Pls try again later");
          }
          if (refresher) refresher.target.complete();
        },
        error: () => {
          this.global.LoadingHide();
          if (refresher) refresher.target.complete();
        }
      });
    } else {
      this.global.ToastShow(this.global.NetworkMessage);
      if (refresher) refresher.target.complete();
    }
  }

  doRefresh(event: any) {
    this.fetchPausedDetails(event);
  }

  JCSearch(val: string) {
    this.SerachText = val;
    const searchVal = this.SerachText?.toLowerCase().trim();
    if (!searchVal) {
      this.FinalPauseList = [...this.PauseList];
    } else {
      this.FinalPauseList = this.PauseList.filter(e =>
        e.EmployeeName?.toLowerCase().includes(searchVal) ||
        e.JCOrderNo?.toString().toLowerCase().includes(searchVal) ||
        e.JobRole?.toString().toLowerCase().includes(searchVal) ||
        e.EmployeeCode?.toString().toLowerCase().includes(searchVal) ||
        e.CompetencyLevel?.toString().toLowerCase().includes(searchVal) ||
        e.AvailableFrom?.toString().toLowerCase().includes(searchVal) ||
        e.PauseReason?.toString().toLowerCase().includes(searchVal)
      );
    }
  }

  JCSortClick(event?: any) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (!this.IsSorted) {
      this.FinalPauseList.sort((a, b) => (a.JCOrderNo || '').toString().localeCompare((b.JCOrderNo || '').toString()));
      this.IsSorted = true;
    } else {
      this.FinalPauseList.sort((a, b) => (b.JCOrderNo || '').toString().localeCompare((a.JCOrderNo || '').toString()));
      this.IsSorted = false;
    }
    this.FinalPauseList = [...this.FinalPauseList];
  }
}
