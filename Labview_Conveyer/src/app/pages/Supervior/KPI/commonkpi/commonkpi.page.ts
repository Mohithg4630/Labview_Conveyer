import { Component, inject, OnInit} from '@angular/core';
import { Router, ActivatedRoute} from '@angular/router';
import {
  IonHeader,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonFooter,
  IonRippleEffect} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../../../../components/header/header.component';
import { FooterComponent} from '../../../../components/footer/footer.component';
import { SearchComponent} from '../../../../components/search/search.component';
import { CommonFilterComponent, FilterSection} from '../../../../components/common-filter/common-filter.component';
import { AlertService} from '../../../../services/alert.service';
import { PageTitleComponent} from '../../../../components/page-title/page-title.component';

// ── KPI type configuration ──
interface FilterBucket {
  key: string;
  label: string;
  color: string;
  textColor?: string;
  min?: number;
  max?: number;
}

interface KpiConfig {
  title: string;
  dashboardApi: string;
  listApi: string;
  percField: string;
  diffField: string;
  summaryLabels: { label: string; valueExpr: string }[];
  filterBuckets: FilterBucket[];
  searchFields: string[];
  sortField: string;
  expandable: boolean;         // utilization only
  expandApi?: string;
  hasStats: boolean;           // realization only
}

const KPI_CONFIGS: { [key: string]: KpiConfig } = {
  productivity: {
    title: 'Productivity',
    dashboardApi: 'GetDashboardProductivity',
    listApi: 'GetProductivityDateList',
    percField: 'ProductivityPerc',
    diffField: 'ProductivityDiff',
    summaryLabels: [
      { label: 'Invoiced JCs', valueExpr: 'InvoicedJCs' },
      { label: 'Billed Hrs', valueExpr: 'BilledHrs' },
      { label: 'Available Hrs', valueExpr: 'AvailableHours' }
    ],
    filterBuckets: [
      { key: '0-25', label: '0-25%', color: '#dc3545', textColor: 'white' },
      { key: '26-50', label: '26-50%', color: '#ffc107', textColor: '#333' },
      { key: '51-75', label: '51-75%', color: '#f8f900', textColor: '#333' },
      { key: '>75', label: '>75%', color: '#46c646', textColor: 'white' }
    ],
    searchFields: ['ProductivityDate', 'ProductivityPerc', 'ProductivityDiff', 'BilledHoursVal', 'AvailableHoursVal'],
    sortField: 'ProductivityPerc',
    expandable: false,
    hasStats: false
  },
  realization: {
    title: 'Realization',
    dashboardApi: 'GetDashboardRealization',
    listApi: 'GetJobCardListRealization',
    percField: 'RealizationPerc',
    diffField: 'RealizationDiff',
    summaryLabels: [
      { label: 'Invoiced JCs', valueExpr: 'InvoicedJCs' },
      { label: 'Billed Hrs', valueExpr: 'BilledHrs' },
      { label: 'Worked Hrs', valueExpr: 'WorkedHours' }
    ],
    filterBuckets: [
      { key: '0-25', label: '0-25%', color: '#dc3545', textColor: 'white' },
      { key: '26-50', label: '26-50%', color: '#ffc107', textColor: '#333' },
      { key: '51-75', label: '51-75%', color: '#f8f900', textColor: '#333' },
      { key: '76-100', label: '76-100%', color: '#46c646', textColor: 'white' },
      { key: '>100', label: '>100%', color: '#2e8b57', textColor: 'white' }
    ],
    searchFields: ['OrderNo', 'RealizationPercVal', 'Jobtype', 'BilledHoursVal', 'WorkedHoursVal'],
    sortField: 'RealizationPerc',
    expandable: false,
    hasStats: true
  },
  utilization: {
    title: 'Utilization',
    dashboardApi: 'GetDashboardUtilization',
    listApi: 'GetEmployeeListUtilization',
    percField: 'UtilizationPerc',
    diffField: 'UtilizationDiff',
    summaryLabels: [
      { label: 'Worked Hrs', valueExpr: 'WorkedHours' },
      { label: 'Available Hrs', valueExpr: 'AvailableHours' }
    ],
    filterBuckets: [
      { key: '0-25', label: '0-25%', color: '#dc3545', textColor: 'white' },
      { key: '26-50', label: '26-50%', color: '#ffc107', textColor: '#333' },
      { key: '51-75', label: '51-75%', color: '#f8f900', textColor: '#333' },
      { key: '>75', label: '76-100%', color: '#46c646', textColor: 'white' }
    ],
    searchFields: ['EmployeeName', 'CompetencyLevel', 'UtilizationPercVal', 'UtilizationDiff', 'JobRole', 'EmployeeCode'],
    sortField: 'UtilizationPerc',
    expandable: true,
    expandApi: 'GetEmployeeDetailsUtilization',
    hasStats: false
  }
};

// bucket count fields per KPI type
const BUCKET_COUNT_FIELDS: { [kpi: string]: string[] } = {
  productivity: ['Lessthan25', 'Between26to50', 'Between51to75', 'Morethan75'],
  realization: ['Lessthan25', 'Between26to50', 'Between51to75', 'Between76to100', 'Morethan100'],
  utilization: ['Lessthan25', 'Between26to50', 'Between51to75', 'Morethan75']
};

@Component({
  selector: 'page-commonkpi',
  templateUrl: 'commonkpi.page.html',
  styleUrls: ['commonkpi.page.scss'],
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
    IonLabel,
    IonRefresher,
    IonRefresherContent,
    IonFooter,
    HeaderComponent,
    FooterComponent,
    SearchComponent,
    CommonFilterComponent,
    IonRippleEffect,
    PageTitleComponent],
})
export class CommonKpiPage implements OnInit {

  // ── Route-driven config ──
  kpiType: string = 'productivity';
  config!: KpiConfig;

  // ── Common state ──
  KpiDetails: any = {};
  ListData: any = [];
  FinalListData: any = [];
  SelectedFilter = "2";
  SelectedFilterName = "Last 7 Days";
  LastDay: any;
  Last6Month: any;
  TodaysDate: any;
  SearchFromDate: any;
  SearchToDate: any;
  IsSorted: boolean = false;
  SrchText: string = "";
  totalCount: number = 0;
  activeFilter: string[] = ['ALL'];
  filteredJobCards: any[] = [];

  // ── Utilization-specific ──
  isExpanded: boolean[] = [];

  // ── Bucket counts (displayed above filter chips) ──
  bucketCounts: number[] = [];

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  public alertService = inject(AlertService);

  // Filter state for common component
  filterSections: FilterSection[] = [];

  constructor() {
    this.LastDay = new Date(new Date().setDate(new Date().getDate() - 1));
    const date = new Date();
    const date1 = new Date();
    const d1 = new Date(date.setMonth(date.getMonth() - 6));
    this.Last6Month = d1.getFullYear() + "-" + ((d1.getMonth() + 1) > 9 ? (d1.getMonth() + 1) : ("0" + (d1.getMonth() + 1))) + "-" + ((d1.getDate() + 1) > 9 ? (d1.getDate()) : ("0" + (d1.getDate())));
    this.TodaysDate = date1.getFullYear() + "-" + ((date1.getMonth() + 1) > 9 ? (date1.getMonth() + 1) : ("0" + (date1.getMonth() + 1))) + "-" + ((date1.getDate() + 1) > 9 ? (date1.getDate()) : ("0" + (date1.getDate())));
  }

  ngOnInit() {
    const data = this.route.snapshot.data;
    this.kpiType = data['kpiType'] || 'productivity';
    this.config = KPI_CONFIGS[this.kpiType];
    this.activeFilter = ['ALL'];
  }

  ionViewWillEnter() {
    const data = this.route.snapshot.data;
    const type = data['kpiType'] || 'productivity';
    this.global.HeaderTitle = KPI_CONFIGS[type].title;
    this.fetchDataAndFilter();
  }

  // ── Helper: format date for API ──
  private formatDate(d: Date): string {
    return d.getFullYear() + "-" + ((d.getMonth() + 1) > 9 ? (d.getMonth() + 1) : ("0" + (d.getMonth() + 1))) + "-" + ((d.getDate() + 1) > 9 ? (d.getDate()) : ("0" + (d.getDate())));
  }

  // ── Data fetching ──
  fetchDataAndFilter(refresher?: any) {
    if (this.global.CheckInternetConnection()) {
      this.global.LoadingShow("Please wait...");
      let fromDate: string;
      let toDate: string;

      if (this.SelectedFilter == "6") {
        fromDate = this.formatDate(new Date(this.SearchFromDate));
        toDate = this.formatDate(new Date(this.SearchToDate));
      } else {
        fromDate = this.TodaysDate;
        toDate = this.TodaysDate;
      }

      const branchParam = "BranchID=" + this.global.UserDetails[0].BranchID;
      const dateParams = "&Type=" + this.SelectedFilter + "&FromeDate=" + fromDate + "&ToDate=" + toDate;

      // 1) Dashboard summary
      this.httpClient.get<any>(this.global.HostedPath + this.config.dashboardApi + "?" + branchParam + dateParams, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (result: any) => {
          if (result.StatusCode == 200) {
            this.KpiDetails = JSON.parse(result.Output)[0];
            this.calculateTotalCount();

            // 2) List data
            this.httpClient.get<any>(this.global.HostedPath + this.config.listApi + "?" + branchParam + dateParams, {
              headers: this.global.ApiGetHeaders
            }).subscribe({
              next: (listResult: any) => {
                this.global.LoadingHide();
                if (listResult.StatusCode == 200) {
                  const tempList = JSON.parse(listResult.Output);
                  this.ListData = [];
                  tempList.forEach((ele: any) => {
                    this.ListData.push(this.mapListItem(ele));
                  });
                  this.FinalListData = [...this.ListData];
                  this.filterJobCards();
                  if (refresher) refresher.target.complete();
                } else {
                  this.global.ToastShow("Something went wrong, Pls try again later");
                  if (refresher) refresher.target.complete();
                }
              },
              error: () => {
                this.global.LoadingHide();
                if (refresher) refresher.target.complete();
              }
            });
          } else {
            this.global.ToastShow("Something went wrong, Pls try again later");
            this.global.LoadingHide();
            if (refresher) refresher.target.complete();
          }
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

  // ── Map raw API item to unified list item ──
  private mapListItem(ele: any): any {
    if (this.kpiType === 'productivity') {
      return {
        ...ele,
        BilledHoursVal: this.global.DisplayTimeFormate(ele.BilledHours) + "hrs",
        AvailableHoursVal: this.global.DisplayTimeFormate(ele.AvailableHours) + "hrs"
      };
    } else if (this.kpiType === 'realization') {
      return {
        ...ele,
        RealizationPercVal: ele.RealizationPerc + "%",
        BilledHoursVal: this.global.DisplayTimeFormate(ele.BilledHours) + "hrs",
        WorkedHoursVal: this.global.DisplayTimeFormate(ele.WorkedHours) + "hrs"
      };
    } else {
      // utilization
      return {
        ...ele,
        UtilizationPercVal: ele.UtilizationPerc + "%",
        Details: {}
      };
    }
  }

  // ── Percentage filter ──
  filterByPercentage(filter: string) {
    if (filter === 'ALL') {
      this.activeFilter = ['ALL'];
    } else {
      const filterIndex = this.activeFilter.indexOf(filter);
      if (filterIndex > -1) {
        this.activeFilter.splice(filterIndex, 1);
      } else {
        const allIndex = this.activeFilter.indexOf('ALL');
        if (allIndex > -1) {
          this.activeFilter.splice(allIndex, 1);
        }
        this.activeFilter.push(filter);
      }
    }
    if (this.activeFilter.length === 0) {
      this.activeFilter = ['ALL'];
    }
    this.filterJobCards();
  }

  filterJobCards() {
    const percField = this.config.percField;
    if (this.activeFilter.indexOf('ALL') !== -1 || this.activeFilter.length === 0) {
      this.filteredJobCards = this.FinalListData;
    } else {
      this.filteredJobCards = this.FinalListData.filter((e: any) => {
        return this.activeFilter.some((filter: string) => {
          const val = e[percField];
          if (filter === '0-25') return val >= 0 && val <= 25;
          if (filter === '26-50') return val > 25 && val <= 50;
          if (filter === '51-75') return val > 50 && val <= 75;
          if (filter === '>75') return val > 75;
          if (filter === '76-100') return val > 75 && val <= 100;
          if (filter === '>100') return val > 100;
          return false;
        });
      });
    }
    this.ListData = [...this.filteredJobCards];
    if (this.config.expandable) {
      this.isExpanded = new Array(this.ListData.length).fill(false);
    }
  }

  calculateTotalCount() {
    const fields = BUCKET_COUNT_FIELDS[this.kpiType] || [];
    this.bucketCounts = fields.map(f => this.KpiDetails?.[f] || 0);
    this.totalCount = this.bucketCounts.reduce((sum, v) => sum + v, 0);
  }

  // ── Refresh ──
  doRefresh(event: any) {
    this.activeFilter = ['ALL'];
    this.fetchDataAndFilter(event);
  }

  // ── Date filter action sheet ──
  FilterClick() {
    this.global.iscardOpen = !this.global.iscardOpen;
    this.UpdateFilterSections();
  }

  UpdateFilterSections() {
    this.filterSections = [{
      title: 'Filter Range',
      type: 'radio',
      items: this.global.FilterList,
      selectedId: this.SelectedFilter
    }];
  }

  FilterListClick(val: any) {
    this.SelectedFilter = val.id;
    if (val.id == 6) {
      this.SearchFromDate = null;
      this.SearchToDate = null;
    }
  }

  FilterApplyClick(event: any) {
    if (event && event.sections) {
      this.SelectedFilter = event.sections[0].selectedId;
      this.SearchFromDate = event.dateFrom;
      this.SearchToDate = event.dateTo;
    }

    this.ListData = [];
    this.filteredJobCards = [];
    if (this.SelectedFilter == "6") {
      if (this.SearchFromDate && this.SearchToDate) {
        this.global.iscardOpen = !this.global.iscardOpen;
        const filter = this.global.FilterList.find((a: any) => a.id == this.SelectedFilter);
        this.SelectedFilterName = filter ? filter.name : '';
        this.fetchDataAndFilter();
      } else {
        this.global.ToastShow("Please select From date and To date");
      }
    } else {
      this.global.iscardOpen = !this.global.iscardOpen;
      const filter = this.global.FilterList.find((a: any) => a.id == this.SelectedFilter);
      this.SelectedFilterName = filter ? filter.name : '';
      this.fetchDataAndFilter();
    }
  }

  FilterResetClick() {
    this.SelectedFilter = "2";
    this.SelectedFilterName = "Last 7 Days";
    this.SearchFromDate = null;
    this.SearchToDate = null;
    this.global.FilterList.forEach((a: any) => a.isSelected = (a.id == "2"));
    this.fetchDataAndFilter();
    this.global.iscardOpen = false;
  }

  // ── Search ──
  SearchInputChange(val: string) {
    this.SrchText = val;
    this.Search();
  }
  Search() {
    const val = this.SrchText?.toLowerCase().trim();
    if (!val) {
      this.filterJobCards();
      return;
    }
    this.filteredJobCards = this.FinalListData.filter((e: any) => {
      return this.config.searchFields.some(field =>
        e[field]?.toString().toLowerCase().includes(val)
      );
    });
    this.ListData = [...this.filteredJobCards];
    if (this.config.expandable) {
      this.isExpanded = new Array(this.ListData.length).fill(false);
    }
  }

  // ── Sort ──
  SortClick() {
    const field = this.config.sortField;
    if (!this.IsSorted) {
      this.ListData.sort((a: any, b: any) => a[field] - b[field]);
      this.IsSorted = true;
    } else {
      this.ListData.sort((a: any, b: any) => b[field] - a[field]);
      this.IsSorted = false;
    }
    if (this.config.expandable) {
      this.isExpanded = new Array(this.ListData.length).fill(false);
    }
  }

  // ── Utilization: expandable cards ──
  toggleDetails(index: number, emp: any) {
    if (this.isExpanded[index]) {
      this.isExpanded[index] = false;
    } else {
      this.isExpanded[index] = true;
      if (!emp.detailsLoaded) {
        this.DownArrowClick(index, emp);
      }
    }
  }

  DownArrowClick(i: number, emp: any) {
    if (this.global.CheckInternetConnection()) {
      this.global.LoadingShow("Please wait...");
      const date = "12-12-2024";
      this.httpClient.get<any>(this.global.HostedPath + "GetEmployeeDetailsUtilization?EmployeeID=" + emp.EmployeeID + "&CurrentDate=" + date, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (result: any) => {
          this.global.LoadingHide();
          if (result.StatusCode == 200) {
            this.ListData[i].Details = JSON.parse(result.Output)[0];
            this.ListData[i].detailsLoaded = true;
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

  // ── Realization: statistics navigation ──
  StatsClick() {
    this.router.navigate(['/statistics'], { queryParams: { data: this.SelectedFilter } });
  }

  // ── Helper for summary values (time formatted) ──
  getSummaryValue(expr: string): string {
    const val = this.KpiDetails?.[expr];
    if (expr === 'InvoicedJCs') return val ?? '';
    return this.global.DisplayTimeFormate(val);
  }

  // ── Helper for dynamic border colors ──
  getKpiColorClass(perc: any): string {
    const val = parseFloat(perc);
    if (isNaN(val)) return '';
    if (val <= 25) return 'perc-0-25';
    if (val <= 50) return 'perc-26-50';
    if (val <= 75) return 'perc-51-75';
    if (val <= 100) return 'perc-76-100';
    return 'perc-gt-100';
  }
}
