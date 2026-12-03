import { Component, inject, OnInit, ViewChild} from '@angular/core';
import { Router} from '@angular/router';
import {
  IonHeader,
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
  selector: 'page-sctechyts',
  templateUrl: 'sctechyts.page.html',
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
export class SctechytsPage implements OnInit {
  @ViewChild(IonContent) content!: IonContent;

  YtsList: any[] = [];
  FinalYtslList: any[] = [];
  SerachText: string = "";
  IsSorted: boolean = false;

  private router = inject(Router);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);

  constructor() {
    this.global.HeaderTitle = "Yet to Start";
  }

  ngOnInit() {
    this.fetchYTSTechnicians();
  }

  async fetchYTSTechnicians(refresher?: any) {
    if (this.global.CheckInternetConnection()) {
      await this.global.LoadingShow("Please wait...");
      this.httpClient.get<any>(this.global.HostedPath + "GetYetToStartTechnicianList?BranchID=" + this.global.UserDetails[0].BranchID, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (result: any) => {
          this.global.LoadingHide();
          if (result.StatusCode == 200) {
            this.YtsList = JSON.parse(result.Output);
            this.FinalYtslList = [...this.YtsList];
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
    this.fetchYTSTechnicians(event);
  }

  YTSListClick(val: any) {
    this.global.navigationData = val;
    this.router.navigate(['/sctechydetails']);
  }

  JCSearch(val: string) {
    this.SerachText = val;
    const searchVal = this.SerachText?.toLowerCase().trim();
    if (!searchVal) {
      this.FinalYtslList = [...this.YtsList];
    } else {
      this.FinalYtslList = this.YtsList.filter(e =>
        e.EmployeeName?.toLowerCase().includes(searchVal) ||
        e.JobRole?.toString().toLowerCase().includes(searchVal) ||
        e.JCOrderNo?.toString().toLowerCase().includes(searchVal) ||
        e.EmployeeCode?.toString().toLowerCase().includes(searchVal) ||
        e.CompetencyLevel?.toString().toLowerCase().includes(searchVal) ||
        e.AvailableFrom?.toString().toLowerCase().includes(searchVal)
      );
    }
  }

  JCSortClick(event?: any) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (!this.IsSorted) {
      this.FinalYtslList.sort((a, b) => (a.JCOrderNo || '').toString().localeCompare((b.JCOrderNo || '').toString()));
      this.IsSorted = true;
    } else {
      this.FinalYtslList.sort((a, b) => (b.JCOrderNo || '').toString().localeCompare((a.JCOrderNo || '').toString()));
      this.IsSorted = false;
    }
    this.FinalYtslList = [...this.FinalYtslList];
  }
}
