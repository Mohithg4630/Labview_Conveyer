import { Component, inject, OnInit} from '@angular/core';
import { Router, ActivatedRoute} from '@angular/router';
import { 
  IonHeader,
  IonContent,
  IonCard,
  IonButton,
  IonRefresher,
  IonRefresherContent,
  IonFooter,
  IonCardHeader,
  IonIcon} from '@ionic/angular/standalone';
import { addIcons} from 'ionicons';
import { 
  play, 
  pause, 
  checkmarkCircle, 
  chevronUpOutline, 
  chevronDownOutline, 
  closeOutline,
  close,
  closeCircle,
  restaurant,
  cafe,
  build,
  construct,
  people,
  medical,
  car,
  alertCircle,
  time,
  briefcase,
  pauseCircle,
  optionsOutline,
  swapVerticalOutline,
  personOutline,
  calendarOutline,
  timerOutline} from 'ionicons/icons';
import { GlobalProvider} from '../../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../../../components/header/header.component';
import { FooterComponent} from '../../../components/footer/footer.component';
import { SearchComponent} from '../../../components/search/search.component';
import { 
  CommonFilterComponent, 
  FilterItem, 
  FilterSection} from '../../../components/common-filter/common-filter.component';
import { AlertService} from '../../../services/alert.service';
import { PageTitleComponent} from '../../../components/page-title/page-title.component';

@Component({
  selector: 'page-stjclist',
  templateUrl: 'stjclist.page.html',
  styleUrls: ['stjclist.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonHeader,
    IonContent,
    IonCard,
    IonButton,
    IonRefresher,
    IonRefresherContent,
    IonFooter,
    IonCardHeader,
    IonIcon,
    HeaderComponent,
    FooterComponent,
    SearchComponent,
    PageTitleComponent,
    CommonFilterComponent],
})
export class StJcListPage implements OnInit {
  JCList: any = [];
  JCListCopy: any = [];
  SrchText: string = '';
  IsSorted: boolean = false;
  status: string = ''; // YTS, WIP, Paused, Completed
  
  // WIP specific
  JobCardHedIC2: number = 0;
  selectedPauseActivity: string = '';
  JobCardHedIC: number = 0;
  PauseActivityList: any = [];
  mappedPauseActivities: FilterItem[] = []; // For CommonFilter
  get currentStatusName(): string {
    return this.statusNames[this.status as keyof typeof this.statusNames] || 'Job Cards';
  }

  isResionForPauseOpen: boolean = false;
  PauseActivityResion: string = "";
  PauseIconPath: string = '';
  YtsListForWip: any = [];

  // Completed specific
  itemDisplayStates: boolean[] = [];

  // Filter state
  isFilterOpen: boolean = false;
  filterSections: FilterSection[] = [];
  FilterTypeList: any[] = [];
  ActiveFilterNames: string = '';

  statusNames = {
    'YTS': 'Yet to Start',
    'WIP': 'In Progress',
    'Paused': 'Paused',
    'Completed': 'Completed'
  };

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  public alertService = inject(AlertService);

  constructor() {
    this.addIcons();
    this.route.data.subscribe(data => {
      this.status = data['status'] || 'YTS';
      this.global.TechnicianJcSourceStatus = this.status;
      this.global.HeaderTitle = this.statusNames[this.status as keyof typeof this.statusNames] || 'Job Cards';
    });
    
    // Robustly construct PauseIconPath
    this.PauseIconPath = this.global.getBaseHostedPath + "UploadedFiles/PauseActivity/";
  }

  ngOnInit() {
  }

  ionViewWillEnter() {
    this.loadData();
  }

  addIcons() {
    addIcons({ 
      play, 
      pause, 
      checkmarkCircle, 
      chevronUpOutline, 
      chevronDownOutline, 
      closeOutline,
      close,
      closeCircle,
      restaurant,
      cafe,
      build,
      construct,
      people,
      medical,
      car,
      alertCircle,
      time,
      briefcase,
      pauseCircle,
      optionsOutline,
      swapVerticalOutline,
      personOutline,
      calendarOutline,
      timerOutline
    });
  }

  setHeaderTitle() {
    this.global.HeaderTitle = this.statusNames[this.status as keyof typeof this.statusNames] || 'Job Cards';
  }

  loadData(refresher?: any) {
    if (this.global.CheckInternetConnection()) {
      this.global.LoadingShow("Please wait...");
      this.CallListData(refresher);
      if (this.status === 'YTS' || this.status === 'WIP') {
        this.Login_Notification();
      }
    } else {
      this.global.ToastShow(this.global.NetworkMessage);
      if (refresher) refresher.target.complete();
    }
  }

  doRefresh(event: any) {
    this.loadData(event);
  }

  CallListData(refresher?: any) {
    let api = "";
    switch (this.status) {
      case 'YTS': api = "GetTechYetToStart"; break;
      case 'WIP': api = "GetTechInProgress"; break;
      case 'Paused': api = "GetTechPaused"; break;
      case 'Completed': api = "GetTechCompleted"; break;
    }

    if (!this.global.UserDetails || !this.global.UserDetails[0] || !this.global.UserDetails[0].Employee_IC) {
      const session = localStorage.getItem("Session");
      if (session) {
        this.global.UserDetails = JSON.parse(session);
      } else {
        this.router.navigate(['/login'], { replaceUrl: true });
        return;
      }
    }

    this.httpClient.get<any>(this.global.HostedPath + api + "?Technician_ID=" + this.global.UserDetails[0].Employee_IC, {
      headers: this.global.ApiGetHeaders
    }).subscribe({
      next: (list: any) => {
        if (list.StatusCode == 200) {
          this.JCList = JSON.parse(list.Output);
          
          if (this.status === 'WIP') {
            this.JCList.sort((a: any, b: any) => b.T1 - a.T1);
            // Also need YTS list for WIP logic (Start another job after complete)
            this.FetchYtsListForWip(refresher);
          } else {
            this.global.LoadingHide();
            if (this.status === 'Completed') {
              this.itemDisplayStates = new Array(this.JCList.length).fill(false);
            }
          }
          this.JCListCopy = [...this.JCList];
          this.ExtractFilters();
          this.ApplyFilter();
        } else {
          this.global.LoadingHide();
          this.global.ToastShow("Something went wrong, Pls try again later");
        }
        if (refresher && this.status !== 'WIP') refresher.target.complete();
      },
      error: () => {
        this.global.LoadingHide();
        if (refresher) refresher.target.complete();
      }
    });
  }

  FetchYtsListForWip(refresher?: any) {
    this.httpClient.get<any>(this.global.HostedPath + "GetTechYetToStart?Technician_ID=" + this.global.UserDetails[0].Employee_IC, {
      headers: this.global.ApiGetHeaders
    }).subscribe({
      next: (listYts: any) => {
        this.global.LoadingHide();
        if (listYts.StatusCode == 200) {
          this.YtsListForWip = JSON.parse(listYts.Output);
          this.YtsListForWip.sort((a: any, b: any) => b.T1 - a.T1);
          if (this.YtsListForWip.length > 0) {
            this.JobCardHedIC2 = this.YtsListForWip[0].JobCardHedIC;
          }
        }
        if (refresher) refresher.target.complete();
      },
      error: () => {
        this.global.LoadingHide();
        if (refresher) refresher.target.complete();
      }
    });
  }

  // --- Search & Sort ---
  SearchInputChange(val: any) {
    this.SrchText = val?.toString() || '';
    this.ApplyFilter();
  }

  ExtractFilters() {
    this.FilterTypeList = [];
    this.JCListCopy.forEach((ele: any) => {
      if (ele.Jobtype && !this.FilterTypeList.find(j => j.name == ele.Jobtype)) {
        this.FilterTypeList.push({ 
          name: ele.Jobtype, 
          isSelected: false, 
          id: ele.Jobtype, 
          ColorName: ele.ColorName || '#333' 
        });
      }
    });
    this.UpdateFilterSections();
  }

  UpdateFilterSections() {
    this.filterSections = [
      {
        title: 'Job Card Type',
        type: 'checkbox',
        items: this.FilterTypeList
      }
    ];
  }

  ApplyFilter() {
    let filtered = [...this.JCListCopy];

    // Search Filter
    if (this.SrchText?.trim()) {
      const search = this.SrchText.toLowerCase().trim();
      filtered = filtered.filter((p: any) => 
        (p.Jobtype?.toLowerCase().includes(search)) ||
        (p.OrderNo?.toString().includes(search)) ||
        (p.VehicleNo?.toLowerCase().includes(search)) ||
        (p.CustomerName?.toLowerCase().includes(search)) ||
        (p.ServiceAdvisorName?.toLowerCase().includes(search)) ||
        (p.Ageing?.toString().includes(search)) ||
        (p.T1?.toString().includes(search)) ||
        (p.EDD?.toString().includes(search)) ||
        (p.ETD?.toString().includes(search)) ||
        (p.PauseReason?.toLowerCase().includes(search)) ||
        (p.StartDateTime?.toString().includes(search)) ||
        (p.EndDateTime?.toString().includes(search))
      );
    }

    // Job Type Filter
    const activeTypes = this.FilterTypeList.filter(s => s.isSelected).map(s => s.name);
    if (activeTypes.length > 0) {
      filtered = filtered.filter(p => activeTypes.includes(p.Jobtype));
    }

    // Sort
    if (this.IsSorted) {
      filtered.sort((a: any, b: any) => new Date(a.T1).valueOf() - new Date(b.T1).valueOf());
    } else {
      filtered.sort((a: any, b: any) => new Date(b.T1).valueOf() - new Date(a.T1).valueOf());
    }

    // Update active filter display names
    this.ActiveFilterNames = activeTypes.join(', ');

    this.JCList = filtered;
    this.isFilterOpen = false;
  }

  FilterClick() {
    this.isFilterOpen = !this.isFilterOpen;
  }

  FilterApplyClick(event: any) {
    if (event && event.sections) {
      this.filterSections = event.sections;
      const typeSection = this.filterSections.find(s => s.title === 'Job Card Type');
      if (typeSection) this.FilterTypeList = typeSection.items;
    }
    this.ApplyFilter();
  }

  FilterResetClick() {
    this.FilterTypeList.forEach(e => e.isSelected = false);
    this.SrchText = "";
    this.ActiveFilterNames = "";
    this.UpdateFilterSections();
    this.ApplyFilter();
  }

  RemoveFilter(item: any) {
    item.isSelected = false;
    this.ApplyFilter();
  }

  SelectCheck(item: any) {
    return item.isSelected;
  }

  SortClick() {
    this.IsSorted = !this.IsSorted;
    this.ApplyFilter();
  }

  // --- Component Actions ---
  JCClick(jc: any) {
    this.global.CurrentPage = "StJcListPage";
    this.global.navigationData = jc;
    this.router.navigate(['/stjcdetails']);
  }

  ViewToggle(ind: number) {
    this.itemDisplayStates[ind] = !this.itemDisplayStates[ind];
  }

  // --- API Actions ---
  async StartClick(e: any) {
    const confirmed = await this.alertService.confirm('Do you want to Start the job ?', 'Confirm Start');
    
    if (confirmed) {
      if (this.global.CheckInternetConnection()) {
        this.httpClient.post<any>(this.global.HostedPath + "UpdateOnStart?TechnicianID=" + this.global.UserDetails[0].Employee_IC + "&JobCardHeaderIC=" + e.JobCardHedIC, {}, {
          headers: this.global.ApiInsertHeaders
        }).subscribe({
          next: (result: any) => {
            if (result.StatusCode == 200) {
              this.global.ToastShow("Job Started");
              this.CallListData();
            } else if (result.StatusCode == 0) {
              this.global.ToastShow("Please close Previous job to start new JC");
            } else {
              this.global.ToastShow("Something went wrong, Pls try again later");
            }
          }
        });
      } else {
        this.global.ToastShow(this.global.NetworkMessage);
      }
    }
  }

  async PauseClick(e: any) {
    this.PauseActivityList = this.global.MasterData?.PauseActivity || [];
    this.mappedPauseActivities = this.PauseActivityList.map((a: any) => {
      let iconName = 'pause-circle';
      const name = a.PauseReason.toLowerCase();
      if (name.includes('lunch')) iconName = 'restaurant';
      else if (name.includes('tea') || name.includes('coffee') || name.includes('bio')) iconName = 'cafe';
      else if (name.includes('part')) iconName = 'build';
      else if (name.includes('tool')) iconName = 'construct';
      else if (name.includes('supervisor')) iconName = 'people';
      else if (name.includes('personal') || name.includes('health')) iconName = 'medical';
      else if (name.includes('vehicle')) iconName = 'car';
      else if (name.includes('diagnosis')) iconName = 'alert-circle';
      else if (name.includes('shift')) iconName = 'time';
      else if (name.includes('ancillary') || name.includes('outside')) iconName = 'briefcase';
      else if (name.includes('other')) iconName = 'pause-circle'; // Explicit default for "Other"

      return {
        id: a.ShortName,
        name: a.PauseReason,
        iconName: iconName
      };
    });
    
    const confirmed = await this.alertService.confirm('Do you want to Pause the job ?', 'Confirm Pause');
    if (confirmed) {
      this.JobCardHedIC = e.JobCardHedIC;
      this.isResionForPauseOpen = true;
    }
  }

  onPauseFilterChange(item: any) {
    this.selectedPauseActivity = item.id;
  }

  ClosePauseContainer() {
    this.isResionForPauseOpen = false;
  }

  ConfirmResionForPause(result?: any) {
    if (this.selectedPauseActivity != "") {
      if (this.selectedPauseActivity == "OT" || this.selectedPauseActivity == "Others") {
        if (this.PauseActivityResion == "") {
          this.global.ToastShow("Please Enter Other reason");
          return false;
        } else {
          this.UpdatePause(this.JobCardHedIC, this.selectedPauseActivity, this.PauseActivityResion);
          this.isResionForPauseOpen = false;
        }
      } else {
        let Description = "";
        if (this.selectedPauseActivity == 'WOV') {
          Description = "Tech " + this.global.UserDetails[0].Name + " working on another vehicle";
        } else if (this.selectedPauseActivity == 'SC') {
          Description = "Shift Change alert for Tech " + this.global.UserDetails[0].Name;
        }
        
        if (Description) {
          this.global.RealTimeInsertIntoTrNotification2(this.JCListCopy[0].JobCardHedIC, this.JCListCopy[0].AssignedBy, this.JCListCopy[0].OrderNo, Description, 'Medium');
        }

        let activity = this.global.MasterData.PauseActivity.find((a: any) => a.ShortName == this.selectedPauseActivity);
        let res = activity ? activity.PauseReason : '';
        this.UpdatePause(this.JobCardHedIC, this.selectedPauseActivity, res);
        this.isResionForPauseOpen = false;
      }
    } else {
      this.global.ToastShow("Please select the Pause Reason");
    }
    return true;
  }

  UpdatePause(JC: number, ShortName: string, reason: string) {
    if (this.global.CheckInternetConnection()) {
      this.httpClient.post<any>(this.global.HostedPath + "UpdateOnPause?TechnicianID=" + this.global.UserDetails[0].Employee_IC + "&JobCardHeaderIC=" + JC + "&ShortName=" + ShortName + "&Reason=" + reason, {}, {
        headers: this.global.ApiUpdateHeaders
      }).subscribe({
        next: (result: any) => {
          if (result.StatusCode == 200) {
            this.global.ToastShow("Job Paused");
            this.CallListData();
          } else {
            this.global.ToastShow("Something went wrong, Pls try again later");
          }
        }
      });
    } else {
      this.global.ToastShow(this.global.NetworkMessage);
    }
  }

  async CompleteClick(e: any) {
    const confirmed = await this.alertService.confirm('Do you want to Complete the job ?', 'Confirm Complete');
    
    if (confirmed) {
      if (this.global.CheckInternetConnection()) {
        this.httpClient.post<any>(this.global.HostedPath + "UpdateOnComplete?TechnicianID=" + this.global.UserDetails[0].Employee_IC + "&JobCardHeaderIC=" + e.JobCardHedIC, {}, {
          headers: this.global.ApiUpdateHeaders
        }).subscribe({
          next: (result: any) => {
            if (result.StatusCode == 200) {
              const today = new Date().toISOString().split('T')[0];
              this.httpClient.get<any>(this.global.HostedPath + "GetTechDashboardCounts?Technician_ID=" + this.global.UserDetails[0].Employee_IC + "&Type=2&FromeDate=" + today + "&ToDate=" + today, {
                headers: this.global.ApiGetHeaders
              }).subscribe({
                next: (tecjCount: any) => {
                  if (tecjCount.StatusCode == 200) {
                    const counts = JSON.parse(tecjCount.Output)[0];
                    if (counts.WIP > 0) {
                      this.alertService.showThumbsUp('Great Job!!!<br/> Keep up the good work!!!', () => {
                        this.CallListData();
                      }, 'assets/imgs/ThumbsUp1.png');
                    } else if (counts.WIP == 0 && counts.YTS > 0) {
                      this.alertService.showThumbsUp('Great Job!!!<br/> Keep up the good work!!!', () => {
                        if (counts.YTS >= 1) {
                          let Description = encodeURIComponent("JC " + this.YtsListForWip[0].OrderNo + " has been allocated");
                          this.global.RealTimeInsertIntoTrAlert2(this.JobCardHedIC2, this.global.UserDetails[0].Employee_IC, Description, 'High');
                        }
                        this.status = 'YTS';
                        this.setHeaderTitle();
                        this.CallListData();
                      }, 'assets/imgs/ThumbsUp1.png');
                    } else if (counts.WIP == 0 && counts.YTS == 0) {
                      this.alertService.showThumbsUp('Great Job!!<br />Keep Going!!!', () => {
                        this.router.navigate(['/stdashboard']);
                      }, 'assets/imgs/ThumbsUp.png');
                    }
                  } else {
                    this.global.ToastShow("Something went wrong, Pls try again later");
                  }
                }
              });
            } else {
              this.global.ToastShow("Something went wrong, Pls try again later");
            }
          }
        });
      } else {
        this.global.ToastShow(this.global.NetworkMessage);
      }
    }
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

  PauseActivityListClick(val: any) {
    this.selectedPauseActivity = val.ShortName;
    setTimeout(() => {
      if (val.ShortName == "OT" || val.ShortName == "Others") {
        const container = document.getElementById("ResionForPauseListContainer");
        if (container) container.scrollTop = 200;
      }
    }, 10);
  }
}
