import { Component, inject, OnInit} from '@angular/core';
import { Router} from '@angular/router';
import { 
  IonHeader,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonIcon,
  IonFooter,
  IonRefresher,
  IonRefresherContent} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { Browser} from '@capacitor/browser';
import { HeaderComponent} from '../header/header.component';
import { FooterComponent} from '../footer/footer.component';
import { CommonFilterComponent} from '../common-filter/common-filter.component';
import { PageTitleComponent} from '../page-title/page-title.component';

@Component({
  selector: 'page-communication',
  templateUrl: 'communication.component.html',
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
    IonIcon,
    IonFooter,
    IonRefresher,
    IonRefresherContent,
    HeaderComponent,
    FooterComponent,
    CommonFilterComponent,
    PageTitleComponent]
})
export class CommunicationPage implements OnInit {
  SelectedFilter = "2";
  SelectedFilterName = "Last 7 Days";
  SearchFromDate: any;
  SearchToDate: any;
  CommunicationList: any = [];
  FinalCommunicationList: any = [];
  TodaysDate: any;

  // Placeholder for calendar range if we keep it, otherwise use ion-datetime
  dateRange: any;
  optionsRange: any = {
    pickMode: 'range',
    from: new Date().setDate(new Date().getDate() - 30),
    to: new Date()
  };

  private router = inject(Router);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);

  // Filter state for common component
  filterSections: any[] = [];

  constructor() {
    let date = new Date();
    this.TodaysDate = date.getFullYear() + "-" + ((date.getMonth() + 1) > 9 ? (date.getMonth() + 1) : ("0" + (date.getMonth() + 1))) + "-" + ((date.getDate() + 1) > 9 ? (date.getDate()) : ("0" + (date.getDate())));
  }

  ionViewWillEnter() {
    this.global.HeaderTitle = "Communication Section";
    this.loadCommunicationData(undefined);
  }

  ngOnInit() {
  }

  loadCommunicationData(refresher?: any) {
    let fromDate;
    let toDate;

    if (this.SelectedFilter == "6") {
      let d1 = new Date(this.SearchFromDate);
      fromDate = d1.getFullYear() + "-" + ((d1.getMonth() + 1) > 9 ? (d1.getMonth() + 1) : ("0" + (d1.getMonth() + 1))) + "-" + ((d1.getDate() + 1) > 9 ? (d1.getDate()) : ("0" + (d1.getDate())));
      let d2 = new Date(this.SearchToDate);
      toDate = d2.getFullYear() + "-" + ((d2.getMonth() + 1) > 9 ? (d2.getMonth() + 1) : ("0" + (d2.getMonth() + 1))) + "-" + ((d2.getDate() + 1) > 9 ? (d2.getDate()) : ("0" + (d2.getDate())));
    } else {
      fromDate = this.TodaysDate;
      toDate = this.TodaysDate;
    }

    if (this.global.CheckInternetConnection()) {
      this.global.LoadingShow("Please wait...");
      this.httpClient.get<any>(this.global.HostedPath + "GetCommunicationDetailsList?Type=" + this.SelectedFilter + "&FromeDate=" + fromDate + "&ToDate=" + toDate, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (commList: any) => {
          if (commList.StatusCode == 200) {
            this.CommunicationList = JSON.parse(commList.Output);
            this.FinalCommunicationList = [...this.CommunicationList];
            if (refresher) refresher.target.complete();
          } else {
            this.global.ToastShow("Something went wrong, Pls try again later");
          }
          this.global.LoadingHide();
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
    this.loadCommunicationData(event);
  }

  async OnClickOpenPDF(item: any) {
    let path = this.global.HostedPath.split("api")[0];
    let url = path + "UploadedFiles/Communication/" + item.FilePath;
    
    // Use Capacitor Browser to open the PDF or Google Viewer
    const viewerUrl = 'https://docs.google.com/viewer?url=' + encodeURIComponent(url);
    await Browser.open({ url: viewerUrl });
  }

  backToNotification() {
    this.router.navigate(['/notifications']);
  }

  FilterClick() {
    this.UpdateFilterSections();
    this.global.iscardOpen = true;
  }

  UpdateFilterSections() {
    this.filterSections = [{
      title: 'Select Duration',
      type: 'radio',
      items: this.global.FilterList,
      selectedId: this.SelectedFilter
    }];
  }

  FilterApplyClick(event: any) {
    if (event && event.sections && event.sections.length > 0) {
      this.SelectedFilter = event.sections[0].selectedId;
      this.SearchFromDate = event.dateFrom;
      this.SearchToDate = event.dateTo;
    }

    if (this.SelectedFilter == "6") {
      if (this.SearchFromDate && this.SearchToDate) {
        this.global.iscardOpen = false;
        const filter = this.global.FilterList.find((a: any) => a.id == this.SelectedFilter);
        this.SelectedFilterName = filter ? filter.name : "";
        this.loadCommunicationData();
      } else {
        this.global.ToastShow("Please enter From date and To date");
      }
    } else {
      this.global.iscardOpen = false;
      const filter = this.global.FilterList.find((a: any) => a.id == this.SelectedFilter);
      this.SelectedFilterName = filter ? filter.name : "";
      this.loadCommunicationData();
    }
  }

  FilterResetClick() {
    this.SelectedFilter = "2";
    this.SelectedFilterName = "Last 7 Days";
    this.SearchFromDate = null;
    this.SearchToDate = null;
    this.global.FilterList.forEach((a: any) => a.isSelected = (a.id == "2"));
    this.UpdateFilterSections();
    this.loadCommunicationData();
    this.global.iscardOpen = false;
  }

  DateRangeChange(val: any) {
    if (val && val.from && val.to) {
      this.SearchFromDate = val.from._i || val.from;
      this.SearchToDate = val.to._i || val.to;
    }
  }
}
