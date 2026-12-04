import { Component, inject, OnInit} from '@angular/core';
import { GlobalProvider} from '../../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule, DatePipe} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../../../components/header/header.component';
import { FooterComponent} from '../../../components/footer/footer.component';
import { SearchComponent} from '../../../components/search/search.component';
import { CommonFilterComponent, FilterSection} from '../../../components/common-filter/common-filter.component';
import { AlertService} from '../../../services/alert.service';
import { PageTitleComponent} from '../../../components/page-title/page-title.component';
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

@Component({
  selector: 'page-strealization',
  templateUrl: 'strealization.page.html',
  styleUrl: './strealization.page.scss',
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
    CommonFilterComponent,
    PageTitleComponent],
  providers: [DatePipe]
})
export class StrealizationPage implements OnInit {
  RealizationData: any = {};
  RealizationList: any = [];
  RealizationListCopy: any = [];
  today: any;
  SrchText: string = '';
  SelectedFilter = "2";
  SelectedFilterName = "Last 7 Days";
  SearchFromDate: any;
  SearchToDate: any;
  TodaysDate: any;
  IsSorted: boolean = false;
  filteredJobCards: any[] = [];
  activeFilter: string[] = ['ALL'];
  totalCount: number = 0;
  filtervalue: boolean = true;

  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  private datePipe = inject(DatePipe);
  public alertService = inject(AlertService);

  // Filter state for common component
  filterSections: FilterSection[] = [];

  constructor() {
    this.global.HeaderTitle = "Realization";
    const date = new Date();
    this.today = this.datePipe.transform(date, 'dd.MM.yyy');
    const date1 = new Date();
    this.TodaysDate = date1.getFullYear() + "-" + ((date1.getMonth() + 1) > 9 ? (date1.getMonth() + 1) : ("0" + (date1.getMonth() + 1))) + "-" + ((date1.getDate() + 1) > 9 ? (date1.getDate()) : ("0" + (date1.getDate())));
  }

  ngOnInit() {
    this.activeFilter = ['ALL'];
    this.fetchDataAndFilter();
  }

  fetchDataAndFilter(refresher?: any) {
    if (this.global.CheckInternetConnection()) {
      this.global.LoadingShow("Please wait...");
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

      this.httpClient.get<any>(this.global.HostedPath + "GetTechRealizationDashboardCounts?Technician_ID=" + this.global.UserDetails[0].Employee_IC + "&Type=" + this.SelectedFilter + "&FromeDate=" + fromDate + "&ToDate=" + toDate, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (jobCards: any) => {
          if (jobCards.StatusCode == 200) {
            this.RealizationData = JSON.parse(jobCards.Output)[0];
            this.calculateTotalCount();

            this.httpClient.get<any>(this.global.HostedPath + "GetTechRealizationDashboardList?Technician_ID=" + this.global.UserDetails[0].Employee_IC + "&Type=" + this.SelectedFilter + "&FromeDate=" + fromDate + "&ToDate=" + toDate, {
              headers: this.global.ApiGetHeaders
            }).subscribe({
              next: (list: any) => {
                this.global.LoadingHide();
                if (list.StatusCode == 200) {
                  const tempList = JSON.parse(list.Output);
                  this.RealizationList = [];
                  tempList.forEach((ele: any) => {
                    this.RealizationList.push({
                      JobCardHeader_IC: ele.JobCardHeader_IC,
                      OrderNo: ele.OrderNo,
                      RealizationPerc: ele.RealizationPerc,
                      RealizationPercVal: ele.RealizationPerc + "%",
                      RealizationDiff: ele.RealizationDiff,
                      JobtypeCode: ele.JobtypeCode,
                      Jobtype: ele.Jobtype,
                      JobtypeVal: this.global.JobTypeFormat(ele.Jobtype),
                      BilledHours: ele.BilledHours,
                      BilledHoursVal: this.global.DisplayTimeFormate(ele.BilledHours) + "hrs",
                      WorkedHours: ele.WorkedHours,
                      WorkedHoursVal: this.global.DisplayTimeFormate(ele.WorkedHours) + "hrs",
                      Ageing: ele.Ageing,
                      JobColor: ele.JobColor
                    });
                  });
                  this.RealizationListCopy = [...this.RealizationList];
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
    let filteredData = this.RealizationListCopy;
    if (this.activeFilter.indexOf('ALL') === -1 && this.activeFilter.length > 0) {
      filteredData = this.RealizationListCopy.filter((item: any) => {
        return this.activeFilter.some((filter: any) => {
          if (filter === '0-25') return item.RealizationPerc >= 0 && item.RealizationPerc <= 25;
          if (filter === '26-50') return item.RealizationPerc > 25 && item.RealizationPerc <= 50;
          if (filter === '51-75') return item.RealizationPerc > 50 && item.RealizationPerc <= 75;
          if (filter === '76-100') return item.RealizationPerc > 75 && item.RealizationPerc <= 100;
          if (filter === '>100') return item.RealizationPerc > 100;
          return false;
        });
      });
    }
    this.filteredJobCards = filteredData;
  }

  calculateTotalCount() {
    this.totalCount = (this.RealizationData?.Lessthan25 || 0) +
      (this.RealizationData?.Between26to50 || 0) +
      (this.RealizationData?.Between51to75 || 0) +
      (this.RealizationData?.Between76to100 || 0) +
      (this.RealizationData?.Morethan100 || 0);
  }

  doRefresh(event: any) {
    this.activeFilter = ['ALL'];
    this.fetchDataAndFilter(event);
  }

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


  SearchInputChange(val: string) {
    this.SrchText = val;
    this.Search();
  }

  Search() {
    const search = this.SrchText?.toLowerCase().trim();
    if (!search) {
      this.filterJobCards();
      return;
    }
    this.filteredJobCards = this.RealizationListCopy.filter((p: any) =>
      (p.JobtypeVal?.toLowerCase().includes(search)) ||
      (p.OrderNo?.toString().includes(search)) ||
      (p.RealizationPercVal?.toString().includes(search)) ||
      (p.RealizationDiff?.toString().includes(search)) ||
      (p.BilledHoursVal?.toString().includes(search)) ||
      (p.WorkedHoursVal?.toString().includes(search))
    );
  }

  SortClick() {
    if (!this.IsSorted) {
      this.filteredJobCards.sort((a: any, b: any) => a.RealizationPerc - b.RealizationPerc);
      this.IsSorted = true;
    } else {
      this.filteredJobCards.sort((a: any, b: any) => b.RealizationPerc - a.RealizationPerc);
      this.IsSorted = false;
    }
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
// End of file
