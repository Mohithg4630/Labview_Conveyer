import { Component, inject, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef} from '@angular/core';
import { Subject, Subscription} from 'rxjs';
import { debounceTime, distinctUntilChanged} from 'rxjs/operators';
import {
  MenuController,
  ModalController,
  IonHeader,
  IonContent,
  IonCard,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonFooter,
  IonItem,
  IonList,
  IonListHeader} from '@ionic/angular/standalone';
import { addIcons} from 'ionicons';
import {
  searchOutline,
  openOutline,
  trendingUpOutline,
  trendingDownOutline,
  optionsOutline,
  informationCircleOutline,
  closeCircle,
  notificationsOutline,
  documentTextOutline,
  carOutline,
  personOutline,
  timeOutline,
  checkmarkCircleOutline,
  flashOutline,
  openOutline as openLinkOutline} from 'ionicons/icons';
import { GlobalProvider} from '../../../../services/global';
import { HttpClient} from '@angular/common/http';
import { Router} from '@angular/router';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../../../../components/header/header.component';
import { FooterComponent} from '../../../../components/footer/footer.component';
import { AlertService} from '../../../../services/alert.service';
import { CommonFilterComponent} from '../../../../components/common-filter/common-filter.component';
import { PageTitleComponent} from '../../../../components/page-title/page-title.component';
import { SearchComponent} from '../../../../components/search/search.component';

@Component({
  selector: 'page-dashboard',
  templateUrl: 'dashboard.page.html',
  styleUrl: './dashboard.page.scss',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonContent,
    IonCard,
    IonIcon,
    IonRefresher,
    IonRefresherContent,
    IonFooter,
    IonItem,
    IonList,
    IonListHeader,
    HeaderComponent,
    FooterComponent,
    CommonFilterComponent,
    PageTitleComponent,
    SearchComponent],
  changeDetection: ChangeDetectionStrategy.OnPush
})

export class DashboardPage implements OnInit {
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
  isFilterOpen: boolean = false;
  filterSections: any[] = [];
  private searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;

  private router = inject(Router);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  private menuCtrl = inject(MenuController);
  private modalCtrl = inject(ModalController);
  public alertService = inject(AlertService);
  private cdr = inject(ChangeDetectorRef);

  constructor() {
    this.menuCtrl.enable(true);
    let date = new Date();
    let date1 = new Date();
    let d1 = new Date(date.setMonth(date.getMonth() - 6));
    this.Last6Month = d1.getFullYear() + "-" + ((d1.getMonth() + 1) > 9 ? (d1.getMonth() + 1) : ("0" + (d1.getMonth() + 1))) + "-" + ((d1.getDate() + 1) > 9 ? (d1.getDate()) : ("0" + (d1.getDate())));
    this.TodaysDate = date1.getFullYear() + "-" + ((date1.getMonth() + 1) > 9 ? (date1.getMonth() + 1) : ("0" + (date1.getMonth() + 1))) + "-" + ((date1.getDate() + 1) > 9 ? (date1.getDate()) : ("0" + (date1.getDate())));
  }

  // For initialization
  ngOnInit() {
    addIcons({
      'search': searchOutline,
      'open': openOutline,
      'trending-up': trendingUpOutline,
      'trending-down': trendingDownOutline,
      'options': optionsOutline,
      'information-circle': informationCircleOutline,
      'close-circle': closeCircle,
      'notifications': notificationsOutline,
      'document-text': documentTextOutline,
      'car': carOutline,
      'person': personOutline,
      'time': timeOutline,
      'checkmark-circle': checkmarkCircleOutline,
      'flash': flashOutline
    });
    this.UpdateFilterSections();

    // Setup debounced search - ONLY ONCE
    if (!this.searchSubscription) {
      this.searchSubscription = this.searchSubject.pipe(
        debounceTime(600),
        distinctUntilChanged()
      ).subscribe(val => {
        this.PerformSearch(val);
        // Manually trigger change detection only when results ready
        this.cdr.detectChanges();
      });
    }
  }

  ionViewWillEnter() {
    this.SearchClear();
    this.loadDashboardData();
  }

  async loadDashboardData(refresher?: any) {
    if (this.global.CheckInternetConnection()) {

      if (!refresher) {
        await this.global.LoadingShow("Please wait...");
      }

      let fromDate;
      let toDate;

      if (this.SelectedFilter == "6") {
        let d1 = new Date(this.SearchFromDate);
        fromDate = d1.getFullYear() + "-" + ((d1.getMonth() + 1) > 9 ? (d1.getMonth() + 1) : ("0" + (d1.getMonth() + 1))) + "-" + ((d1.getDate() + 1) > 9 ? (d1.getDate()) : ("0" + (d1.getDate())));
        let d2 = new Date(this.SearchToDate);
        toDate = d2.getFullYear() + "-" + ((d2.getMonth() + 1) > 9 ? (d2.getMonth() + 1) : ("0" + (d2.getMonth() + 1))) + "-" + ((d2.getDate() + 1) > 9 ? (d2.getDate()) : ("0" + (d2.getDate())));
      }
      else {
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
            this.Login_Notification();
          } else {
            this.global.ToastShow("Something went wrong, Pls try again later");
          }
          
          if (refresher) {
            refresher.target.complete();
          } else {
            this.global.LoadingHide();
          }
          this.cdr.markForCheck();
        },
        error: () => {
          if (refresher) {
            refresher.target.complete();
          } else {
            this.global.LoadingHide();
          }
          this.cdr.markForCheck();
        }
      });
      
      this.httpClient.get<any>(this.global.HostedPath + "GetGlobalSearchData?BranchID=" + this.global.UserDetails[0].BranchID, { headers: this.global.ApiGetHeaders }).subscribe(res => {
        if (res.StatusCode == 200) {
          const rawData = JSON.parse(res.Output);
          // Pre-process for faster filtering
          this.GlobalDataList = rawData.map((item: any) => ({
            ...item,
            _searchTitle: (item.Title || '').toLowerCase(),
            _searchSubTitle: (item.SubTitle || '').toLowerCase()
          }));


          this.cdr.markForCheck();
        }
      });
      this.LoadSearchHistory();

    }
    else {
      this.global.ToastShow(this.global.NetworkMessage);
      if (refresher) {
        refresher.target.complete();
      }
    }
  }
  LoadSearchHistory() {
    this.httpClient.get<any>(this.global.HostedPath + "GetSearchHistory?EmployeeIC=" + this.global.UserDetails[0].Employee_IC, { headers: this.global.ApiGetHeaders }).subscribe(res => {
      if (res.StatusCode == 200) {
        this.SearchHistory = JSON.parse(res.Output);
        this.cdr.markForCheck();
      }
    });
  }
  SearchFocus() {
    this.IsSearchFocused = true;
    // Detach CD while typing for buttery smooth performance
    this.cdr.detach();
    this.ExecuteSearch();
    this.cdr.detectChanges();
  }

  SearchBlur() {
    setTimeout(() => {
      this.IsSearchFocused = false;
      // Re-attach CD when search is over
      this.cdr.reattach();
      this.cdr.markForCheck();
    }, 200);
  }

  ExecuteSearch() {
    this.searchSubject.next(this.GlobalSearchText);
  }

  PerformSearch(val: string) {
    val = (val || '').toLowerCase().trim();
    this.global.DashboardSearchText = val; // Sync with global
    if (val.length > 0) {
      this.SearchResults = this.GlobalDataList.filter(item =>
        item._searchTitle.includes(val) || item._searchSubTitle.includes(val)
      );
      this.global.DashboardSearchResults = this.SearchResults; // Sync with global
    } else {
      this.SearchResults = [];
      this.global.DashboardSearchResults = [];
    }
    this.IsSearchSorted = false;
  }
  SearchClear() {
    this.IsSearchFocused = false;
    this.SearchResults = [];
    this.GlobalSearchText = "";
    this.global.DashboardSearchText = "";
    this.global.CommonJcSearchText = "";
    this.global.DashboardSearchResults = [];
    this.global.IsFromDashboardSearch = false;
    this.cdr.detectChanges();
  }
  SortSearchResults(event?: any) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    // Maintain focus so the dropdown doesn't disappear
    this.IsSearchFocused = true;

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

    // Preserve state when routing, do not clear text/results here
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
      this.global.CommonJcSourceStatus = mappedStatus; // Essential for correct back-nav

      this.router.navigate(['/commonjcdetails'], { queryParams: { data: JSON.stringify(jc), statusType: mappedStatus } });
    } else if (result.EntityType === 'Vehicle') {
      this.global.CommonJcActiveStatuses = [];
      this.global.CommonJcActiveTypes = [];
      this.global.CommonJcToggleStatus = 'Open';
      this.global.CommonJcSourceStatus = 'SearchVehicle';
      this.router.navigate(['/commonjclist'], { queryParams: { statusType: 'SearchVehicle', identifier: result.Title } });
    } else if (result.EntityType === 'Technician') {
      this.global.CommonJcActiveStatuses = [];
      this.global.CommonJcActiveTypes = [];
      this.global.CommonJcToggleStatus = 'Open';
      this.global.CommonJcSourceStatus = 'SearchTechnician';
      this.router.navigate(['/commonjclist'], { queryParams: { statusType: 'SearchTechnician', identifier: result.EntityID, identifierName: result.Title } });
    }
  }

  OpenAllJobs() {
    this.global.CommonJcSourceStatus = 'AllOpen';
    this.router.navigate(['/commonjclist'], { queryParams: { statusType: 'AllOpen' } });
  }

  MapStatusNameToConfig(statusName: string) {
    if (!statusName) return 'WIP';
    const firstStatus = statusName.split('-')[0].trim();
    const lowStatus = firstStatus.toLowerCase();
    if (lowStatus.includes('pending for')) return 'Pending';
    if (lowStatus.includes('etd')) return 'ETD';
    if (lowStatus.includes('t5 done')) return 'Completed T5 Done';
    if (lowStatus.includes('t5 pending')) return 'Completed T5 Pending';
    if (lowStatus.includes('rejected')) return 'Rejected';
    if (lowStatus.includes('allocated') || lowStatus.includes('yts')) return 'AllocatedYTS';
    if (lowStatus.includes('progress') || lowStatus.includes('work')) return 'WIP';
    if (lowStatus.includes('hold')) return 'Hold';
    return 'Completed';
  }

  doRefresh(val: any) {
    this.loadDashboardData(val);
  }

  JcBtnClick(value: any) {
    this.global.CommonJcSourceStatus = value;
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
    this.UpdateFilterSections();
    this.isFilterOpen = true;
  }

  UpdateFilterSections() {
    this.filterSections = [{
      title: 'Select Duration',
      type: 'radio',
      items: this.global.FilterList,
      selectedId: this.SelectedFilter
    }];
  }

  // Store the 'Date ranges' that are selected in Filter
  FilterListClick(val: any) {
    this.global.FilterList.forEach((a: any) => a.isSelected = false);
    val.isSelected = true;
    this.SelectedFilter = val.id;

    if (val.id == 6) {
      this.SearchToDate = null;
    }
    this.cdr.markForCheck();
  }

  // Applying the filter to display accurate data based on Date ranges
  FilterApplyClick(event?: any) {
    if (event && event.sections && event.sections.length > 0) {
      this.SelectedFilter = event.sections[0].selectedId;
      this.SearchFromDate = event.dateFrom;
      this.SearchToDate = event.dateTo;
    }

    if (this.SelectedFilter == "6") {
      if (this.SearchFromDate && this.SearchToDate) {
        this.isFilterOpen = false;
        const filter = this.global.FilterList.find((a: any) => a.id == this.SelectedFilter);
        this.SelectedFilterName = filter ? filter.name : '';
        this.loadDashboardData();
      } else {
        this.global.ToastShow("Please select From date and To date");
      }
    } else {
      this.isFilterOpen = false;
      const filter = this.global.FilterList.find((a: any) => a.id == this.SelectedFilter);
      this.SelectedFilterName = filter ? filter.name : '';
      this.loadDashboardData();
    }
    this.cdr.markForCheck();
  }

  // Applying default filter.
  FilterResetClick() {
    this.SelectedFilter = "2";
    this.SelectedFilterName = "Last 7 Days";
    this.SearchFromDate = null;
    this.SearchToDate = null;
    this.UpdateFilterSections();
    this.loadDashboardData();
    this.isFilterOpen = false;
    this.cdr.markForCheck();
  }

  UtilizationClick() {
    this.router.navigate(['/utilization']);
  }

  RealizationClick() {
    this.router.navigate(['/realization']);
  }

  ProductivityClick() {
    this.router.navigate(['/productivity']);
  }

  // Removeing the filter data
  RemoveFilteredata(data: any) {
    //this.FilterList.splice(data, 1);
  }

  NotificationClick() {
    this.router.navigate(['/notifications']);
  }


  async Login_Notification() {
    if (this.global.RealTimeNotificationAlertCount > 0 && this.global.isLoginNotificationShow == true) {
      this.global.IsAlertOpen = true;
      let alertMessage = this.global.AlertMessagesReadingCount > 1 ? 'Alerts' : 'Alert';
      let notificationMessage = this.global.NotificationMessagesReadingCount > 1 ? 'Notifications' : 'Notification';
      let message = `You have ${this.global.AlertMessagesReadingCount} ${alertMessage} and ${this.global.NotificationMessagesReadingCount} ${notificationMessage}`;

      const confirmed = await this.alertService.confirm(message, 'Notification', 'View', 'Cancel');

      this.global.IsAlertOpen = false;
      this.global.isLoginNotificationShow = false;

      if (confirmed) {
        this.router.navigate(['/notifications']);
      }
    }
  }

  ngOnDestroy() {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  trackByEntityId(index: number, item: any) {
    return item.EntityID || index;
  }
}