import { Component, inject, OnInit} from '@angular/core';
import { Router} from '@angular/router';
import { 
  IonHeader,
  IonToolbar,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonIcon,
  IonList,
  IonItem,
  IonFooter,
  IonRefresher,
  IonRefresherContent,
  IonMenuToggle,
  IonListHeader,
  MenuController} from '@ionic/angular/standalone';
import { addIcons} from 'ionicons';
import { 
  optionsOutline, 
  trendingUpOutline, 
  trendingDownOutline, 
  informationCircleOutline,
  informationCircle,
  closeCircle,
  searchOutline,
  openOutline} from 'ionicons/icons';
import { GlobalProvider} from '../../../../services/global'; 
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../../../../components/header/header.component';
import { FooterComponent} from '../../../../components/footer/footer.component';
import { CommonFilterComponent, FilterSection} from '../../../../components/common-filter/common-filter.component';
import { AlertService} from '../../../../services/alert.service';

@Component({
  selector: 'page-scdashboard',
  templateUrl: 'scdashboard.page.html',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonHeader,
    IonToolbar,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonIcon,
    IonList,
    IonItem,
    IonFooter,
    IonRefresher,
    IonRefresherContent,
    IonListHeader,
    HeaderComponent,
    FooterComponent,
    CommonFilterComponent],
})
export class ScdashboardPage implements OnInit {
  DashboardDetails: any = {};
  SelectedFilter = "2";
  SelectedFilterName = "Last 7 Days";
  SearchFromDate: any;
  SearchToDate: any;
  Last6Month: any;
  TodaysDate: any;
  GlobalSearchText: string = "";
  GlobalDataList: any[] = [];
  SearchResults: any[] = [];
  SearchHistory: any[] = [];
  IsSearchFocused: boolean = false;
  IsSearchSorted: boolean = false;

  private router = inject(Router);
  private menuCtrl = inject(MenuController);
  private httpClient = inject(HttpClient);
  public global = inject(GlobalProvider);
  public alertService = inject(AlertService);

  // Filter state for common component
  filterSections: FilterSection[] = [];

  constructor() {
    this.menuCtrl.enable(true);

    let date = new Date();
    let date1 = new Date();

    let d1 = new Date(date.setMonth(date.getMonth() - 6));
    this.Last6Month = d1.getFullYear() + "-" + ((d1.getMonth() + 1) > 9 ? (d1.getMonth() + 1) : ("0" + (d1.getMonth() + 1))) + "-" + ((d1.getDate() + 1) > 9 ? (d1.getDate()) : ("0" + (d1.getDate())));

    this.TodaysDate = date1.getFullYear() + "-" + ((date1.getMonth() + 1) > 9 ? (date1.getMonth() + 1) : ("0" + (date1.getMonth() + 1))) + "-" + ((date1.getDate() + 1) > 9 ? (date1.getDate()) : ("0" + (date1.getDate())));
  }

  ngOnInit() {
    addIcons({ 
      'options-outline': optionsOutline, 
      'trending-up-outline': trendingUpOutline, 
      'trending-down-outline': trendingDownOutline, 
      'information-circle-outline': informationCircleOutline, 
      'information-circle': informationCircle,
      'close-circle': closeCircle, 
      'search-outline': searchOutline, 
      'open-outline': openOutline 
    });
  }

  ionViewWillEnter() {
    this.loadDashboardData(undefined);
  }

  async loadDashboardData(refresher: any) {
    if (this.global.CheckInternetConnection()) {
      await this.global.LoadingShow("Please wait...");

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

      this.httpClient.get<any>(this.global.HostedPath + "GetSupDashboardCounts?BranchID=" + this.global.UserDetails[0].BranchID + "&Type=" + this.SelectedFilter + "&FromeDate=" + fromDate + "&ToDate=" + toDate, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (result: any) => {
          if (result.StatusCode == 200) {
            this.DashboardDetails = JSON.parse(result.Output)[0];
            this.DashboardDetails.UtilizationPercRange = (this.DashboardDetails.UtilizationPerc || 0) / 100;
            this.DashboardDetails.RealizationPercRange = (this.DashboardDetails.RealizationPerc || 0) / 100;
            this.DashboardDetails.ProductivityPercRange = (this.DashboardDetails.ProductivityPerc || 0) / 100;

            if (refresher != undefined) {
              refresher.target.complete();
            }
          } else {
            this.global.ToastShow("Something went wrong, Pls try again later");
          }
          this.global.LoadingHide();
        },
        error: (error) => {
          this.global.LoadingHide();
        }
      });

      this.httpClient.get<any>(this.global.HostedPath + "GetGlobalSearchData?BranchID=" + this.global.UserDetails[0].BranchID, { headers: this.global.ApiGetHeaders }).subscribe({
        next: (res) => {
          if (res.StatusCode == 200) this.GlobalDataList = JSON.parse(res.Output);
        }
      });
      this.LoadSearchHistory();

    } else {
      this.global.ToastShow(this.global.NetworkMessage);
    }
  }

  doRefresh(val: any) {
    this.loadDashboardData(val);
  }

  JcBtnClick(value: string) {
    this.router.navigate(['/commonjclist'], { queryParams: { statusType: value } });
  }

  TechAVLClick() {
    this.router.navigate(['/sctechavl']);
  }

  TechWIPClick() {
    this.router.navigate(['/sctechwipl']);
  }

  TechYTSClick() {
    this.router.navigate(['/sctechyts']);
  }

  TechPAUSEClick() {
    this.router.navigate(['/sctechpause']);
  }

  TechnicianCountClick() {
    this.router.navigate(['/sctechlist']);
  }


  FilterClick() {
    this.global.iscardOpen = !this.global.iscardOpen;
    this.UpdateFilterSections();
  }

  UpdateFilterSections() {
    this.filterSections = [{
      title: 'Filter Duration',
      type: 'radio',
      items: this.global.FilterList,
      selectedId: this.SelectedFilter
    }];
  }

  FilterApplyClick(event: any) {
    if (event && event.sections) {
      this.SelectedFilter = event.sections[0].selectedId;
      this.SearchFromDate = event.dateFrom;
      this.SearchToDate = event.dateTo;
    }

    if (this.SelectedFilter == "6") {
      if (this.SearchFromDate && this.SearchToDate) {
        this.global.iscardOpen = !this.global.iscardOpen;
        const filter = this.global.FilterList.find((a: any) => a.id == this.SelectedFilter);
        this.SelectedFilterName = filter ? filter.name : "";
        this.loadDashboardData(undefined);
      } else {
        this.global.ToastShow("Please enter From date and To date");
      }
    } else {
      this.global.iscardOpen = !this.global.iscardOpen;
      const filter = this.global.FilterList.find((a: any) => a.id == this.SelectedFilter);
      this.SelectedFilterName = filter ? filter.name : "";
      this.loadDashboardData(undefined);
    }
  }

  FilterResetClick() {
    this.SelectedFilter = "2";
    this.SelectedFilterName = "Last 7 Days";
    this.SearchFromDate = null;
    this.SearchToDate = null;
    this.global.FilterList.forEach((a: any) => a.isSelected = (a.id == "2"));
    this.loadDashboardData(undefined);
    this.global.iscardOpen = false;
  }

  LoadSearchHistory() {
    this.httpClient.get<any>(this.global.HostedPath + "GetSearchHistory?EmployeeIC=" + this.global.UserDetails[0].Employee_IC, { headers: this.global.ApiGetHeaders }).subscribe({
      next: (res) => {
        if (res.StatusCode == 200) this.SearchHistory = JSON.parse(res.Output);
      }
    });
  }

  SearchFocus() {
    this.IsSearchFocused = true;
    this.ExecuteSearch();
  }

  SearchBlur() {
    setTimeout(() => { this.IsSearchFocused = false; }, 200);
  }

  ExecuteSearch() {
    let val = this.GlobalSearchText.toLowerCase().trim();
    if (val.length > 0)
      this.SearchResults = this.GlobalDataList.filter(item => item.Title.toLowerCase().includes(val) || item.SubTitle.toLowerCase().includes(val));
    else
      this.SearchResults = [];
    
    this.IsSearchSorted = false;
  }

  SortSearchResults(event?: any) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (this.SearchResults.length > 0) {
      if (!this.IsSearchSorted) {
        this.SearchResults.sort((a, b) => a.Title.localeCompare(b.Title));
        this.IsSearchSorted = true;
      } else {
        this.SearchResults.sort((a, b) => b.Title.localeCompare(a.Title));
        this.IsSearchSorted = false;
      }
    } else if (this.SearchHistory.length > 0) {
      if (!this.IsSearchSorted) {
        this.SearchHistory.sort((a, b) => a.Title.localeCompare(b.Title));
        this.IsSearchSorted = true;
      } else {
        this.SearchHistory.sort((a, b) => b.Title.localeCompare(a.Title));
        this.IsSearchSorted = false;
      }
    }
  }

  RouteSearchResult(result: any) {
    let postData = { Employee_IC: this.global.UserDetails[0].Employee_IC, EntityType: result.EntityType, EntityID: result.EntityID, Title: result.Title, SubTitle: result.SubTitle };
    this.httpClient.post<any>(this.global.HostedPath + "SaveSearchHistory", postData, { headers: this.global.ApiUpdateHeaders }).subscribe(() => this.LoadSearchHistory());

    this.SearchResults = [];
    this.GlobalSearchText = "";
    this.IsSearchFocused = false;

    if (result.EntityType === 'JobCard') {
      let jc = { JobCardHedIC: result.EntityID, OrderNo: result.Title };
      let mappedStatus = this.MapStatusNameToConfig(result.SubTitle);

      this.global.FromCommonJcList = mappedStatus;
      this.global.CommonJcSearchText = "";
      this.global.CommonJcToggleStatus = (result.SubTitle === 'Completed' ? 'Closed' : 'Open');
      this.global.CommonJcActiveStatuses = [result.SubTitle];
      this.global.CommonJcActiveTypes = [];
      this.global.IsFromDashboardSearch = true;

      this.router.navigate(['/commonjcdetails'], { queryParams: { data: JSON.stringify(jc), statusType: mappedStatus } });
    } else if (result.EntityType === 'Vehicle') {
      this.router.navigate(['/commonjclist'], { queryParams: { statusType: 'SearchVehicle', identifier: result.Title } });
    } else if (result.EntityType === 'Technician') {
      this.router.navigate(['/commonjclist'], { queryParams: { statusType: 'SearchTechnician', identifier: result.EntityID, identifierName: result.Title } });
    }
  }

  MapStatusNameToConfig(statusName: string) {
    if (!statusName) return 'WIP';
    const firstStatus = statusName.split('-')[0].trim();
    if (firstStatus.includes('Pending for')) return 'Pending';
    if (firstStatus.includes('ETD')) return 'ETD';
    if (firstStatus.includes('T5 Done')) return 'Completed T5 Done';
    if (firstStatus.includes('T5 Pending')) return 'Completed T5 Pending';
    if (firstStatus.includes('Rejected')) return 'Rejected';
    if (firstStatus.includes('Allocated') || firstStatus.includes('YTS')) return 'AllocatedYTS';
    if (firstStatus.includes('Progress') || firstStatus.includes('Work')) return 'WIP';
    if (firstStatus.includes('Hold')) return 'Hold';
    return 'Completed';
  }

  UtilizationClick(e: any) {
    this.router.navigate(['/utilization']);
  }

  RealizationClick(e: any) {
    this.router.navigate(['/realization']);
  }

  ProductivityClick(e: any) {
    this.router.navigate(['/productivity']);
  }

  NotificationClick() {
    this.router.navigate(['/notifications']);
  }
}

