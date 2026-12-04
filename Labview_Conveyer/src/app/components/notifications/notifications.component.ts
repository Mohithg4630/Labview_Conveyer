import { Component, inject, OnInit} from '@angular/core';
import { Router} from '@angular/router';
import { forkJoin} from 'rxjs';
import { 
  ToastController,
  IonHeader,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonFooter,
  IonCheckbox,
  IonRefresher,
  IonRefresherContent} from '@ionic/angular/standalone';
import { addIcons} from 'ionicons';
import { 
  search, 
  warning, 
  notifications, 
  calendar, 
  time, 
  trash, 
  searchOutline, 
  warningOutline, 
  notificationsOutline, 
  calendarOutline, 
  timeOutline, 
  trashOutline, 
  closeCircle, 
  chevronDownCircleOutline, 
  chevronDownOutline, 
  chevronUpOutline, 
  notificationsOffOutline} from 'ionicons/icons';
import { GlobalProvider} from '../../services/global'; // Fixed path
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../header/header.component';
import { FooterComponent} from '../footer/footer.component';
import { CommonFilterComponent, FilterSection} from '../common-filter/common-filter.component';
import { AlertService} from '../../services/alert.service';
import { PageTitleComponent} from '../page-title/page-title.component';
import { SearchComponent} from '../search/search.component';

@Component({
  selector: 'page-notifications',
  templateUrl: 'notifications.component.html',
  styleUrls: ['notifications.component.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonHeader,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonFooter,
    IonCheckbox,
    IonRefresher,
    IonRefresherContent,
    HeaderComponent,
    FooterComponent,
    CommonFilterComponent,
    PageTitleComponent,
    SearchComponent],
})
export class NotificationsPage implements OnInit {
  isAlertOpen: boolean = true;
  isNotificationOpen: boolean = false;
  segmentValue: string = 'Alerts';
  segmentOptions: any[] = [
    { label: 'Alerts', value: 'Alerts' },
    { label: 'Notifications', value: 'Notifications' }
  ];
  isOverflow: boolean = false;
  AlertSelectedMessageIDs: number[] = [];
  NotificationSelectedMessageIDs: number[] = [];
  isSelectAllAlertChecked: boolean = false;
  isSelectAllNotificationChecked: boolean = false;
  maxLengthOfMessage: number = 40;
  searchText: string = '';
  filteredAlertMessages: any[] = [];
  filteredNotificationMessages: any[] = [];
  matchingItems: string[] = ['High', 'Medium', 'Low'];
  checkedItems: { [key: string]: boolean } = {};
  previousCheckedItems: { [key: string]: boolean } = {};
  finalCheckedItems: { [key: string]: boolean } = {};
  checkedItemsCount: number = 0;
  AlertMessagesReadingCount: number = 0;
  NotificationMessagesReadingCount: number = 0;
  alertMessages: any = [];
  notificationMessage: any = [];
  isSorted: boolean = false;

  SeverityFilterList: any = [
    { name: "High", isSelected: false, id: "High" },
    { name: "Medium", isSelected: false, id: "Medium" },
    { name: "Low", isSelected: false, id: "Low" }
  ];
  iscardOpen: boolean = false;
  filterSections: FilterSection[] = [];

  private router = inject(Router);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  private toastCtrl = inject(ToastController);
  public alertService = inject(AlertService);

  constructor() {
    addIcons({ 
      search, 
      warning, 
      notifications, 
      calendar, 
      time, 
      trash, 
      searchOutline,
      warningOutline, 
      notificationsOutline, 
      calendarOutline, 
      timeOutline, 
      trashOutline,
      closeCircle,
      chevronDownCircleOutline,
      chevronDownOutline,
      chevronUpOutline,
      notificationsOffOutline
    });
  }

  ionViewWillEnter() {
    this.global.HeaderTitle = "Notification";
    this.iscardOpen = false; // Auto-close popup on entry
    this.global.LoadingHide(); // Defensive hide
  }

  ngOnInit() {
    this.loadNotifications();
  }
  onSearchTextChange(val: string) {
    this.searchText = val;
    if (this.isAlertOpen) {
      this.filterAlertMessages();
    } else {
      this.filterNotificationMessages();
    }
  }
  async loadNotifications(event?: any) {
    if (this.global.CheckInternetConnection()) {
      await this.global.LoadingShow("Please wait...");
      this.iscardOpen = false; // Close filter popup on data refresh
      const alertObs = this.httpClient.get<any>(this.global.HostedPath + "GetAlertDetailsList", {
        headers: this.global.ApiGetHeaders
      });

      const notificationObs = this.httpClient.get<any>(this.global.HostedPath + "GetNotificationDetailsList", {
        headers: this.global.ApiGetHeaders
      });

      forkJoin([alertObs, notificationObs]).subscribe({
        next: ([alertRes, notificationRes]: [any, any]) => {
          if (alertRes.StatusCode == 200) {
            this.alertMessages = JSON.parse(alertRes.Output);
            this.filteredAlertMessages = [...this.alertMessages];
            this.ReadingCountAlertMessages();
          }

          if (notificationRes.StatusCode == 200) {
            this.notificationMessage = JSON.parse(notificationRes.Output);
            this.filteredNotificationMessages = [...this.notificationMessage];
            this.ReadingCountNotificationMessages();
          }

          this.applyAllFilters();
          if (event) event.target.complete();
          this.global.LoadingHide();
        },
        error: () => {
          if (event) event.target.complete();
          this.global.LoadingHide();
          this.global.ToastShow("Something went wrong, Pls try again later");
        }
      });
    } else {
      this.global.ToastShow(this.global.NetworkMessage);
      if (event) event.target.complete();
    }
  }

  openAlertMessages() {
    this.isAlertOpen = true;
    this.isNotificationOpen = false;
    this.segmentValue = 'Alerts';
    this.isSelectAllAlertChecked = false;
    this.isSelectAllNotificationChecked = false;
    this.AlertSelectedMessageIDs = []; // Clear other tab selections
  }

  openNotificationMessages() {
    this.isAlertOpen = false;
    this.isNotificationOpen = true;
    this.segmentValue = 'Notifications';
    this.isSelectAllAlertChecked = false;
    this.isSelectAllNotificationChecked = false;
    this.NotificationSelectedMessageIDs = []; // Clear other tab selections
  }

  onSegmentChange(value: string) {
    if (value === 'Alerts') {
      this.openAlertMessages();
    } else {
      this.openNotificationMessages();
    }
  }

  AlertSelectedMessage(id: number) {
    let index = this.AlertSelectedMessageIDs.indexOf(id);
    if (index > -1) {
      this.AlertSelectedMessageIDs.splice(index, 1);
    } else {
      this.AlertSelectedMessageIDs.push(id);
    }

    // Synchronize Select All state
    this.isSelectAllAlertChecked = (this.AlertSelectedMessageIDs.length === this.alertMessages.length && this.alertMessages.length > 0);
  }

  SelectAllAlertMessages() {
    if (!this.isSelectAllAlertChecked) {
      this.AlertSelectedMessageIDs = this.alertMessages.map((item: any) => item.Alert_IC);
      this.isSelectAllAlertChecked = true;
    } else {
      this.AlertSelectedMessageIDs = [];
      this.isSelectAllAlertChecked = false;
    }
  }

  async deleteAlerts() {
    if (this.AlertSelectedMessageIDs.length != 0) {
      const confirmed = await this.alertService.confirm('Are you sure you want to delete selected Messages?', 'Confirm Delete');
      
      if (confirmed) {
        this.httpClient.post(this.global.HostedPath + "DeleteAlertMessage?AlertSelectedAlert_ICs=" + this.AlertSelectedMessageIDs, null, {
          headers: this.global.ApiDeleteHeaders
        }).subscribe({
          next: () => {
            this.loadNotifications();
            this.AlertSelectedMessageIDs = [];
          }
        });
      }
    } else {
      this.ShowToastMessage("Please select message to delete!", "bottom");
    }
  }

  async ShowToastMessage(message: string, position: 'top' | 'bottom' | 'middle') {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 2000,
      position: position,
      mode: 'ios'
    });
    await toast.present();
  }

  NotificationSelectedMessage(id: number) {
    let index = this.NotificationSelectedMessageIDs.indexOf(id);
    if (index > -1) {
      this.NotificationSelectedMessageIDs.splice(index, 1);
    } else {
      this.NotificationSelectedMessageIDs.push(id);
    }

    // Synchronize Select All state
    this.isSelectAllNotificationChecked = (this.NotificationSelectedMessageIDs.length === this.notificationMessage.length && this.notificationMessage.length > 0);
  }

  SelectAllNotificationMessages() {
    if (!this.isSelectAllNotificationChecked) {
      this.NotificationSelectedMessageIDs = this.notificationMessage.map((item: any) => item.Notification_IC);
      this.isSelectAllNotificationChecked = true;
    } else {
      this.NotificationSelectedMessageIDs = [];
      this.isSelectAllNotificationChecked = false;
    }
  }

  async deleteNotifications() {
    if (this.NotificationSelectedMessageIDs.length != 0) {
      const confirmed = await this.alertService.confirm('Are you sure you want to delete selected Notification?', 'Confirm Delete');
      
      if (confirmed) {
        this.httpClient.post(this.global.HostedPath + "DeleteNotificationMessage?NotificationSelectedNotification_ICs=" + this.NotificationSelectedMessageIDs, null, {
          headers: this.global.ApiDeleteHeaders
        }).subscribe({
          next: () => {
            this.loadNotifications();
            this.NotificationSelectedMessageIDs = [];
          }
        });
      }
    } else {
      this.ShowToastMessage("Please select Notification to delete!", "bottom");
    }
  }

  isAlertMessageSelected(id: number): boolean {
    return this.AlertSelectedMessageIDs.indexOf(id) !== -1;
  }

  isNotificationMessageSelected(id: number): boolean {
    return this.NotificationSelectedMessageIDs.indexOf(id) !== -1;
  }

  filterAlertMessages() {
    this.applyAllFilters();
  }

  filterNotificationMessages() {
    this.applyAllFilters();
  }

  sortMessages(event?: any) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (this.isAlertOpen) {
      if (!this.isSorted) {
        this.filteredAlertMessages.sort((a, b) => (a.JobcardNumber || '').localeCompare(b.JobcardNumber || ''));
        this.isSorted = true;
      } else {
        this.filteredAlertMessages.sort((a, b) => (b.JobcardNumber || '').localeCompare(a.JobcardNumber || ''));
        this.isSorted = false;
      }
      this.filteredAlertMessages = [...this.filteredAlertMessages];
    } else if (this.isNotificationOpen) {
      if (!this.isSorted) {
        this.filteredNotificationMessages.sort((a, b) => (a.JC_Number || '').localeCompare(b.JC_Number || ''));
        this.isSorted = true;
      } else {
        this.filteredNotificationMessages.sort((a, b) => (b.JC_Number || '').localeCompare(a.JC_Number || ''));
        this.isSorted = false;
      }
      this.filteredNotificationMessages = [...this.filteredNotificationMessages];
    }
  }

  ReadingCountAlertMessages() {
    this.global.AlertMessagesReadingCount = this.alertMessages.filter((i: any) => !i.IsRead).length;
    this.AlertMessagesReadingCount = this.global.AlertMessagesReadingCount;
  }

  ReadingCountNotificationMessages() {
    this.global.NotificationMessagesReadingCount = this.notificationMessage.filter((i: any) => !i.IsRead).length;
    this.NotificationMessagesReadingCount = this.global.NotificationMessagesReadingCount;
  }

  alertReadMessage(item: any) {
    item.IsRead = true;
    this.httpClient.post(this.global.HostedPath + "UpdateAlertReadMessage?Alert_IC=" + item.Alert_IC, null, {
      headers: this.global.ApiUpdateHeaders
    }).subscribe({
      next: () => {
        let JC = { JobCardHedIC: item.JobcardHeader_IC };
        if (item.Description.includes('Diagnosis Issue')) {
          if (!this.global.IsManager) {
            this.router.navigate(['/commonjcdetails'], { queryParams: { data: JSON.stringify(JC), statusType: 'Hold' } });
          }
        } else if (item.Description.includes('Pending for Allocation')) {
          if (this.global.IsManager) {
            this.router.navigate(['/commonjclist'], { queryParams: { statusType: 'Pending' } });
          }
        } else if (item.Description.includes('YTS')) {
          if (!this.global.IsManager) {
            this.router.navigate(['/commonjcdetails'], { queryParams: { data: JSON.stringify(JC), statusType: 'AllocatedYTS' } });
          }
        } else if (item.Description.includes('has been allocated')) {
          this.router.navigate(['/styts']);
        }
      }
    });
  }

  notificationReadMessage(item: any) {
    item.IsRead = true;
    this.httpClient.post<any>(this.global.HostedPath + "UpdateNotificationReadMessage?Notification_IC=" + item.Notification_IC, null, {
      headers: this.global.ApiUpdateHeaders
    }).subscribe({
      next: () => {
        let JC = { JobCardHedIC: item.JC_Header_ID };
        if (item.Description.includes('No Job is assigned')) {
          if (!this.global.IsManager) {
             this.router.navigate(['/commonjclist'], { queryParams: { statusType: 'Pending' } });
          }
        } else if (item.Description.includes('Ancillary') || item.Description.includes('working on another vehicle') || item.Description.includes('Shift Change alert') || item.Description.includes('Tea break') || item.Description.includes('Bio break') || item.Description.includes('Lunch break')) {
          if (!this.global.IsManager) {
            this.router.navigate(['/commonjcdetails'], { queryParams: { data: JSON.stringify(JC), statusType: 'Hold' } });
          }
        }
      }
    });
  }

  backToDashBoard() {
    if (this.global.UserDetails && this.global.UserDetails[0].Designation === 'Supervisor') {
      this.router.navigate(['/scdashboard']);
    } else {
      this.router.navigate(['/stdashboard']);
    }
  }

  CommunicationClick() {
    this.router.navigate(['/communication']);
  }

  AlertshowFullMessage(item: any) {
    this.httpClient.post<any>(this.global.HostedPath + "UpdateAlertisClickOnViewMore?Alert_IC=" + item.Alert_IC + "&isClickOnViewMore=" + !item.isClickOnViewMore, null, {
      headers: this.global.ApiUpdateHeaders
    }).subscribe({
      next: () => this.loadNotifications()
    });
  }

  NotificationshowFullMessage(item: any) {
    this.httpClient.post<any>(this.global.HostedPath + "UpdateNotificationisClickOnViewMore?Notification_IC=" + item.Notification_IC + "&isClickOnViewMore=" + !item.isClickOnViewMore, null, {
      headers: this.global.ApiUpdateHeaders
    }).subscribe({
      next: () => this.loadNotifications()
    });
  }

  FilterClick() {
    this.UpdateFilterSections();
    this.iscardOpen = !this.iscardOpen;
  }

  UpdateFilterSections() {
    this.filterSections = [{
      title: 'Filter Severity',
      type: 'checkbox',
      items: this.SeverityFilterList
    }];
  }

  FilterApplyClick(event?: any) {
    if (event && event.sections && event.sections.length > 0) {
      this.filterSections = event.sections;
      const items = this.filterSections[0].items;
      items.forEach((item: any) => {
        const found = this.SeverityFilterList.find((s: any) => s.id === item.id);
        if (found) found.isSelected = item.isSelected;
        this.checkedItems[item.id] = item.isSelected;
      });
    }

    this.previousCheckedItems = { ...this.checkedItems };
    this.finalCheckedItems = { ...this.checkedItems };
    
    this.applyAllFilters();
    this.iscardOpen = false;
  }

  FilterResetClick() {
    this.SeverityFilterList.forEach((e: any) => e.isSelected = false);
    this.finalCheckedItems = {};
    this.checkedItems = {};
    this.searchText = '';
    this.UpdateFilterSections();
    this.applyAllFilters();
    this.iscardOpen = false;
  }

  FilterCloseClick() {
    this.checkedItems = { ...this.previousCheckedItems };
    this.finalCheckedItems = { ...this.checkedItems };
    this.iscardOpen = false;
  }

  removeItem(item: string) {
    const found = this.SeverityFilterList.find((s: any) => s.id === item);
    if (found) found.isSelected = false;
    delete this.checkedItems[item];
    this.finalCheckedItems = { ...this.checkedItems };
    this.applyAllFilters();
  }

  applyAllFilters() {
    const searchVal = this.searchText.toLowerCase().trim();
    const activeSeverities = Object.keys(this.finalCheckedItems).filter(k => this.finalCheckedItems[k]);

    // Filter Alerts
    this.filteredAlertMessages = this.alertMessages.filter((item: any) => {
      const matchesSearch = searchVal === '' || 
        (item.JobcardNumber && item.JobcardNumber.toLowerCase().includes(searchVal)) ||
        (item.Description && item.Description.toLowerCase().includes(searchVal)) ||
        (item.LicensePlateNumber && item.LicensePlateNumber.toLowerCase().includes(searchVal));
      
      const matchesSeverity = activeSeverities.length === 0 || activeSeverities.includes(item.Priority);
      return matchesSearch && matchesSeverity;
    });

    // Filter Notifications
    this.filteredNotificationMessages = this.notificationMessage.filter((item: any) => {
      const matchesSearch = searchVal === '' || 
        (item.JC_Number && item.JC_Number.toLowerCase().includes(searchVal)) ||
        (item.Description && item.Description.toLowerCase().includes(searchVal)) ||
        (item.Vehicle_No && item.Vehicle_No.toLowerCase().includes(searchVal));
      
      const matchesSeverity = activeSeverities.length === 0 || activeSeverities.includes(item.Priority);
      return matchesSearch && matchesSeverity;
    });

    this.isSorted = false;
  }

  get currentCount(): number {
    return this.isAlertOpen ? this.filteredAlertMessages.length : this.filteredNotificationMessages.length;
  }
}
