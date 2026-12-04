import { Component, inject, OnInit, ViewChild} from '@angular/core';
import { Router, ActivatedRoute} from '@angular/router';
import {
  IonHeader,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonFooter} from '@ionic/angular/standalone';
import { addIcons} from 'ionicons';
import { search, close, personOutline, buildOutline} from 'ionicons/icons';
import { GlobalProvider} from '../../../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../../../../components/header/header.component';
import { FooterComponent} from '../../../../components/footer/footer.component';
import { SearchComponent} from '../../../../components/search/search.component';
import { CommonFilterComponent, FilterSection} from '../../../../components/common-filter/common-filter.component';
import { PageTitleComponent} from '../../../../components/page-title/page-title.component';

@Component({
  selector: 'page-common-jc-list',
  templateUrl: 'commonjclist.page.html',
  styleUrl: './commonjclist.page.scss',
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
    IonRefresher,
    IonRefresherContent,
    IonFooter,
    HeaderComponent,
    FooterComponent,
    SearchComponent,
    CommonFilterComponent,
    PageTitleComponent],
})
export class CommonJcListPage implements OnInit {
  @ViewChild(IonContent) content!: IonContent;

  JCList: any[] = [];
  FinalJCList: any[] = [];
  FilterList: any[] = [];
  FilterStatusList: any[] = [];
  IsSorted: boolean = false;
  iscardOpen: boolean = false;
  checkedItems: { [key: string]: boolean } = {};
  SearchText: string = '';
  statusType: string = '';
  config: any = {};
  ToggleStatus: string = "Open";
  AllFetchedList: any[] = [];
  FilterTypeList: any[] = [];
  FilterTechnicianStatusList: any[] = [];

  // Filter state for the common component
  filterSections: FilterSection[] = [];

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);

  constructor() {
    this.route.queryParams.subscribe(params => {
      this.statusType = params['statusType'] || this.global.FromCommonJcList || 'AllOpen';

      // Fixed initialization logic
      this.ToggleStatus = params['ToggleStatus'] || this.global.CommonJcToggleStatus;
      if (!this.ToggleStatus) {
        if (this.statusType === 'AllOpen' || !this.statusType.includes('Completed') && this.statusType !== 'Rejected') {
          this.ToggleStatus = 'Open';
        } else {
          this.ToggleStatus = 'Closed';
        }
      }
      this.global.CommonJcToggleStatus = this.ToggleStatus;
      this.SearchText = this.global.CommonJcSearchText || '';
      this.setConfig(params);
    });
  }

  setConfig(params: any) {
    if (!this.statusType) {
      this.statusType = this.global.FromCommonJcList || 'AllOpen';
    }

    if (this.statusType !== 'SearchVehicle' && this.statusType !== 'SearchTechnician') {
      this.global.CommonJcIdentifier = null;
      this.global.CommonJcIdentifierName = null;
    }

    const branchID = this.global.UserDetails[0].BranchID;

    switch (this.statusType) {
      case 'Pending':
        this.config = {
          title: 'Pending Allocation',
          api: 'GetPendingForAllocationJobCardList?BranchID=' + branchID,
          detailsPage: 'ScpfadetailsPage'
        };
        break;
      case 'ETD':
        this.config = {
          title: 'ETD Exceeded',
          api: 'GetETDExceededJobCardList?BranchID=' + branchID + '&JobCardType=T2PFA',
          detailsPage: 'ScetdedetailsPage'
        };
        break;
      case 'AllocatedYTS':
        this.config = {
          title: 'Allocated YTS',
          api: 'GetAllocatedYTSJobCardList?BranchID=' + branchID,
          detailsPage: 'ScallocatedytsdetailsPage'
        };
        break;
      case 'WIP':
        this.config = {
          title: 'Work in Progress',
          api: 'GetWorkInProgressJobCardList?BranchID=' + branchID,
          detailsPage: 'ScwipdetailsPage'
        };
        break;
      case 'Hold':
        this.config = {
          title: 'On Hold',
          api: 'GetOnHoldJobCardList?BranchID=' + branchID,
          detailsPage: 'SconholddetailsPage'
        };
        break;
      case 'Completed':
        this.config = {
          title: 'Pending WFI Confirmation',
          api: 'GetCompletedJobCardList?BranchID=' + branchID,
          detailsPage: 'SccmpteddetailsPage'
        };
        break;
      case 'Completed T5 Pending':
        this.config = {
          title: 'T5 Pending',
          api: 'GetCompletedT5PendingJobCardList?BranchID=' + branchID,
          detailsPage: 'Sccmptedt5pdetailsPage'
        };
        break;
      case 'Completed T5 Done':
        this.config = {
          title: 'T5 Done',
          api: 'GetCompletedT5DoneJobCardList?BranchID=' + branchID,
          detailsPage: 'Sccmptedt5ddetailsPage'
        };
        break;
      case 'Rejected':
        this.config = {
          title: 'Rejected',
          api: 'GetRejectedJobCardList?BranchID=' + branchID,
          detailsPage: 'ScRejecteddetailsPage'
        };
        break;
      case 'AllOpen':
        this.config = {
          title: 'Open Job Cards',
          api: 'GetCommonJobCardList?BranchID=' + branchID + '&Mode=ALL_OPEN',
          detailsPage: 'CommonJcDetailsPage'
        };
        break;
      case 'SearchVehicle':
        let vehicleId = params['identifier'] || this.global.CommonJcIdentifier || '';
        this.global.CommonJcIdentifier = vehicleId;
        this.config = {
          title: 'Vehicle: ' + vehicleId,
          api: 'GetCommonJobCardList?BranchID=' + branchID + '&Mode=SearchVehicle' + (vehicleId ? '&Identifier=' + vehicleId : ''),
          detailsPage: 'CommonJcDetailsPage'
        };
        break;
      case 'SearchTechnician':
        let techId = params['identifier'] || this.global.CommonJcIdentifier || '';
        let techName = params['identifierName'] || this.global.CommonJcIdentifierName || '';
        this.global.CommonJcIdentifier = techId;
        this.global.CommonJcIdentifierName = techName;
        this.config = {
          title: 'Tech: ' + techName,
          api: 'GetCommonJobCardList?BranchID=' + branchID + '&Mode=SearchTechnician' + (techId ? '&Identifier=' + techId : ''),
          detailsPage: 'CommonJcDetailsPage'
        };
        break;
      default:
        this.config = { title: 'Job Cards', api: '', detailsPage: '' };
    }
    this.global.HeaderTitle = this.config.title;
  }

  ngOnInit() {
    addIcons({ search, close, 'person-outline': personOutline, 'build-outline': buildOutline });
  }

  ionViewWillEnter() {
    this.fetchData();
  }

  async fetchData(refresher?: any) {
    if (this.global.CheckInternetConnection()) {
      if (!this.config?.api) return;
      await this.global.LoadingShow("Please wait...");
      this.httpClient.get<any>(this.global.HostedPath + this.config.api, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (result: any) => {
          this.global.LoadingHide();
          if (result.StatusCode == 200) {
            this.JCList = JSON.parse(result.Output);
            this.AllFetchedList = [...this.JCList];
            this.ExtractFilters();
            this.ApplyFilter();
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

  ExtractFilters() {
    this.FilterTypeList = [];
    this.FilterStatusList = [];
    this.FilterTechnicianStatusList = [];

    let listToExtractFrom = this.AllFetchedList;

    if (this.statusType === 'SearchVehicle' || this.statusType === 'SearchTechnician') {
      const isOpenReq = (this.ToggleStatus === 'Open');
      listToExtractFrom = listToExtractFrom.filter(p => {
        let actualIsOpen = false;
        if (p.IsOpen !== undefined && p.IsOpen !== null) {
          actualIsOpen = (p.IsOpen == true || p.IsOpen == 1 || p.IsOpen == '1' || p.IsOpen == 'true');
        } else if (p.StatusName) {
          const sPart = p.StatusName.split('-')[0].toLowerCase();
          actualIsOpen = !sPart.includes('completed') && !sPart.includes('rejected');
        } else {
          actualIsOpen = true;
        }
        return actualIsOpen === isOpenReq;
      });
    }

    listToExtractFrom.forEach(ele => {
      if (ele.JobType && !this.FilterTypeList.find(j => j.name == ele.JobType)) {
        const isSel = this.global.CommonJcActiveTypes.includes(ele.JobType);
        this.FilterTypeList.push({ name: ele.JobType, isSelected: isSel, ColorName: ele.ColorName });
      }
      if (ele.StatusName) {
        let jcStatusName = ele.StatusName;
        if (this.statusType === 'SearchTechnician' && ele.StatusName.includes(' - ')) {
          jcStatusName = ele.StatusName.split(' - ')[0].trim();
        }

        if (!this.FilterStatusList.find(j => j.name == jcStatusName)) {
          const isSel = this.global.CommonJcActiveStatuses.includes(jcStatusName);
          this.FilterStatusList.push({ name: jcStatusName, isSelected: isSel });
        }
      }

      // Technician Status (Split Part)
      if (this.statusType === 'SearchTechnician' && ele.StatusName?.includes(' - ')) {
        const techStatus = ele.StatusName.split(' - ')[1].trim();
        if (!this.FilterTechnicianStatusList.find(j => j.name == techStatus)) {
          const isSel = this.global.CommonJcActiveTechStatuses.includes(techStatus);
          this.FilterTechnicianStatusList.push({ name: techStatus, isSelected: isSel });
        }
      }
    });

    this.UpdateFilterSections();
  }

  UpdateFilterSections() {
    this.filterSections = [];

    if (this.statusType === 'AllOpen' || this.statusType === 'SearchVehicle' || this.statusType === 'SearchTechnician') {
      this.filterSections.push({
        title: 'Job Card Status',
        type: 'checkbox',
        items: this.FilterStatusList
      });

      if (this.statusType === 'SearchTechnician' && (this.FilterTechnicianStatusList?.length ?? 0) > 0) {
        this.filterSections.push({
          title: 'Technician Status',
          type: 'checkbox',
          items: this.FilterTechnicianStatusList
        });
      }
    }

    this.filterSections.push({
      title: 'Job Card Type',
      type: 'checkbox',
      items: this.FilterTypeList
    });
  }

  ApplyFilter(val?: any) {
    // If val is provided (from segmentChange), update ToggleStatus first
    if (val !== undefined && val !== null && typeof val === 'string') {
      this.ToggleStatus = val;
      this.ExtractFilters(); // Recompute available filters for the new segment
    }

    let filtered = [...this.AllFetchedList];
    this.global.CommonJcToggleStatus = this.ToggleStatus;
    this.global.CommonJcActiveStatuses = this.FilterStatusList.filter(s => s.isSelected).map(s => s.name);
    this.global.CommonJcActiveTechStatuses = this.FilterTechnicianStatusList.filter(s => s.isSelected).map(s => s.name);
    this.global.CommonJcActiveTypes = this.FilterTypeList.filter(t => t.isSelected).map(t => t.name);
    this.global.CommonJcSearchText = this.SearchText;

    if (this.statusType === 'SearchVehicle' || this.statusType === 'SearchTechnician') {
      const isOpenReq = (this.ToggleStatus === 'Open');
      filtered = filtered.filter(p => {
        let actualIsOpen = false;
        if (p.IsOpen !== undefined && p.IsOpen !== null) {
          actualIsOpen = (p.IsOpen == true || p.IsOpen == 1 || p.IsOpen == '1' || p.IsOpen == 'true');
        } else if (p.StatusName) {
          const sPart = p.StatusName.split('-')[0].toLowerCase();
          actualIsOpen = !sPart.includes('completed') && !sPart.includes('rejected');
        } else {
          actualIsOpen = true;
        }
        return actualIsOpen === isOpenReq;
      });
    }

    const activeStatuses = this.FilterStatusList.filter(s => s.isSelected).map(s => s.name);
    if (activeStatuses.length > 0) {
      filtered = filtered.filter(p => {
        let jcStatus = p.StatusName;
        if (this.statusType === 'SearchTechnician' && p.StatusName?.includes(' - ')) {
          jcStatus = p.StatusName.split(' - ')[0].trim();
        }
        return activeStatuses.includes(jcStatus);
      });
    }

    const activeTechStatuses = this.FilterTechnicianStatusList.filter(s => s.isSelected).map(s => s.name);
    if (activeTechStatuses.length > 0) {
      filtered = filtered.filter(p => {
        if (p.StatusName?.includes(' - ')) {
          const techStatus = p.StatusName.split(' - ')[1].trim();
          return activeTechStatuses.includes(techStatus);
        }
        return false;
      });
    }

    const activeTypes = this.FilterTypeList.filter(s => s.isSelected).map(s => s.name);
    if (activeTypes.length > 0) {
      filtered = filtered.filter(p => activeTypes.includes(p.JobType));
    }

    if (this.SearchText?.trim()) {
      const searchVal = this.SearchText.toLowerCase().trim();
      filtered = filtered.filter(p =>
        (p.OrderNo?.toString().toLowerCase().includes(searchVal)) ||
        (p.VehicleNo?.toLowerCase().includes(searchVal)) ||
        (p.CustomerName?.toLowerCase().includes(searchVal)) ||
        (p.TechnicianName?.toLowerCase().includes(searchVal)) ||
        (p.StatusName?.toLowerCase().includes(searchVal))
      );
    }

    this.FinalJCList = filtered;
    this.iscardOpen = false;
  }

  SearchInputChange(val: string) {
    this.SearchText = val;
    this.ApplyFilter();
  }

  getSelectedCount(list: any[]) {
    const count = list.filter(item => item.isSelected).length;
    return count > 0 ? `(${count})` : '';
  }

  doRefresh(event: any) {
    this.fetchData(event);
  }

  JCListClick(jc: any) {
    let targetStatusType = this.statusType;
    if (this.statusType === 'AllOpen' || this.statusType === 'SearchVehicle' || this.statusType === 'SearchTechnician') {
      targetStatusType = this.MapStatusNameToConfig(jc.StatusName);
      this.global.CommonJcToggleStatus = jc.IsOpen ? 'Open' : 'Closed';
    }
    this.global.navigationStatusType = targetStatusType;
    this.global.FromCommonJcList = this.statusType;
    this.global.CommonJcSourceStatus = this.statusType; // Store originating bucket
    this.global.IsFromDashboardSearch = false;
    this.router.navigate(['/commonjcdetails'], { 
      queryParams: { 
        data: JSON.stringify(jc), 
        statusType: targetStatusType 
      } 
    });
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

  JCSortClick(event?: any) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    this.IsSorted = !this.IsSorted;

    this.FinalJCList.sort((a, b) => {
      let aAgeing = Number(a.AgeingHours || a.Ageing) || 0;
      let bAgeing = Number(b.AgeingHours || b.Ageing) || 0;

      if (aAgeing !== bAgeing) {
        // IsSorted true = descending ageing (oldest first)
        // IsSorted false = ascending ageing (newest first)
        return this.IsSorted ? (bAgeing - aAgeing) : (aAgeing - bAgeing);
      }

      // Fallback to OrderNo
      let aOrder = (a.OrderNo || '').toString();
      let bOrder = (b.OrderNo || '').toString();
      return this.IsSorted 
        ? bOrder.localeCompare(aOrder) 
        : aOrder.localeCompare(bOrder);
    });

    this.FinalJCList = [...this.FinalJCList];
  }

  FilterClick() {
    this.iscardOpen = !this.iscardOpen;
  }

  FilterCancelClick() {
    this.iscardOpen = false;
  }

  FilterApplyClick(event: any) {
    if (event && event.sections) {
      this.filterSections = event.sections;
      const statusSection = this.filterSections.find(s => s.title === 'Job Card Status');
      if (statusSection) this.FilterStatusList = statusSection.items;

      const techStatusSection = this.filterSections.find(s => s.title === 'Technician Status');
      if (techStatusSection) this.FilterTechnicianStatusList = techStatusSection.items;

      const typeSection = this.filterSections.find(s => s.title === 'Job Card Type');
      if (typeSection) this.FilterTypeList = typeSection.items;
    }
    this.ApplyFilter();
  }

  RemoveFilter(item: any) {
    item.isSelected = false;
    this.ApplyFilter();
  }

  FilterResetClick() {
    this.FilterStatusList.forEach(e => e.isSelected = false);
    this.FilterTechnicianStatusList.forEach(e => e.isSelected = false);
    this.FilterTypeList.forEach(e => e.isSelected = false);
    this.SearchText = "";
    this.global.CommonJcSearchText = "";
    this.UpdateFilterSections();
    this.ApplyFilter();
  }
}
