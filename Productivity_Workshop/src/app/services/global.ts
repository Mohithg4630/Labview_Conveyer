import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Network, ConnectionStatus } from '@capacitor/network';
import { LoadingController, ToastController } from '@ionic/angular/standalone';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GlobalProvider {
  HeaderTitle: string = "";
  UserDetails: any = [{ Designation: "" }];
  // QA
  // ApplicationVersion: number = 4;    
  // AppVersion = "1.2.1";              
  //Staging
  AppVersion = "1.4";
  ApplicationVersion: number = 27;
  // Live
  // AppVersion = "1.3";                  
  // ApplicationVersion: number = 5;      
  isDevice: boolean = false;
  WelcomeScreentime: number = 5000;
  SelectedJC: any;
  IsManager: boolean = false;
  WelcomeNavigateType: number = 0;
  ProfilePhotoPath: string = "";
  PendingJCData: any;
  SESearchPage: string = "";
  CurrentPage: string = "";
  FromCommonJcList: string | null = null;
  CommonJcIdentifier: any = null;
  CommonJcIdentifierName: string | null = null;
  CommonJcToggleStatus: string = "Open";
  CommonJcActiveStatuses: string[] = [];
  CommonJcActiveTechStatuses: string[] = [];
  CommonJcActiveTypes: string[] = [];
  CommonJcSearchText: string = "";

  // Navigation State (Clean URL)
  navigationData: any = null;
  navigationTechnicians: any[] = [];
  navigationStatusType: string = "";
  IsFromDashboardSearch: boolean = false;
  DashboardSearchText: string = "";
  DashboardSearchResults: any[] = [];
  CommonJcSourceStatus: string = "";
  TechnicianJcSourceStatus: string = "YTS";

  userpasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  RealTimeNotificationAlertCount: number = 0;
  alertMessages: any = [];
  notificationMessage: any = [];
  AlertMessagesReadingCount: number = 0;
  NotificationMessagesReadingCount: number = 0;
  isDeviceLogedIn: boolean = false;
  isLoginNotificationShow: boolean = true;
  iscardOpen: boolean = false;
  FilterList: any = [
    {
      id: "1",
      name: "Last Day",
      isSelected: false
    },
    {
      id: "2",
      name: "Last 7 Days",
      isSelected: false
    },
    {
      id: "3",
      name: "MTD",
      isSelected: false
    },
    {
      id: "4",
      name: "Last Month",
      isSelected: false
    },
    {
      id: "5",
      name: "YTD",
      isSelected: false
    },
    {
      id: "6",
      name: "Date Range",
      isSelected: false
    }];

  HostedPath: string = environment.apiConfig.prod.hostedPath;
  HostedSapData: string = environment.apiConfig.prod.hostedSapData;


  get getBaseHostedPath(): string {
    if (this.HostedPath && this.HostedPath.includes("api")) {
      return this.HostedPath.split("api")[0];
    }
    return window.location.origin + "/";
  }
  IsAlertOpen: boolean = false;
  load: any;
  NetworkMessage: string = "";
  MasterData: any = {};
  AutoUpdateDetails: any = [];
  networkStatus: ConnectionStatus = { connected: true, connectionType: 'wifi' };

  private http = inject(HttpClient);
  private toastCtrl = inject(ToastController);
  private loadingCtrl = inject(LoadingController);

  get ApiGetHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    if (this.UserDetails && this.UserDetails[0] && this.UserDetails[0].Token) {
      headers = headers.set('Authorization', 'Bearer ' + this.UserDetails[0].Token);
    }
    return headers;
  }

  get ApiInsertHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    if (this.UserDetails && this.UserDetails[0] && this.UserDetails[0].Token) {
      headers = headers.set('Authorization', 'Bearer ' + this.UserDetails[0].Token);
    }
    return headers;
  }

  get ApiUpdateHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    if (this.UserDetails && this.UserDetails[0] && this.UserDetails[0].Token) {
      headers = headers.set('Authorization', 'Bearer ' + this.UserDetails[0].Token);
    }
    return headers;
  }

  get ApiDeleteHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    if (this.UserDetails && this.UserDetails[0] && this.UserDetails[0].Token) {
      headers = headers.set('Authorization', 'Bearer ' + this.UserDetails[0].Token);
    }
    return headers;
  }

  private wasOffline: boolean = false;
  private lastConnectionType: string = '';

  constructor() {
    this.initNetwork();
    setInterval(() => {
      if (this.WelcomeNavigateType != 0 && this.networkStatus?.connected) {
        this.RealTimeNotificationAlertCountFunction();
      }
    }, 90000); 
  }

  async initNetwork() {
    this.networkStatus = await Network.getStatus();
    this.wasOffline = !this.networkStatus.connected;
    this.lastConnectionType = this.networkStatus.connectionType;

    Network.addListener('networkStatusChange', status => {
      const prevConnected = this.networkStatus?.connected ?? true;
      const prevType = this.lastConnectionType;
      this.networkStatus = status;
      this.lastConnectionType = status.connectionType;

      if (!status.connected && prevConnected) {
        this.wasOffline = true;
        this.ToastShow('You are offline. Please check your internet connection.');
      } else if (status.connected && this.wasOffline) {
        this.wasOffline = false;
        this.ToastShow('Internet connection restored.');
        if (this.WelcomeNavigateType != 0) {
          this.RealTimeNotificationAlertCountFunction();
        }
      } else if (status.connected && prevType && prevType !== status.connectionType) {
        const label = status.connectionType === 'wifi' ? 'Wi-Fi' : 'Mobile Data';
        this.ToastShow(`Switched to ${label}.`);
        if (this.WelcomeNavigateType != 0) {
          this.RealTimeNotificationAlertCountFunction();
        }
      }
    });
  }

  public async ToastShow(message: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 4000,
      position: 'bottom',
      mode: 'ios'
    });
    await toast.present();
  }

  public isLoading: boolean = false;
  public loadingMessage: string = "Please wait...";

  public async LoadingShow(val: string = "Please wait...") {
    this.isLoading = true;
    this.loadingMessage = val || "Please wait...";
    try {
      const existingLoader = await this.loadingCtrl.getTop();
      if (existingLoader) {
        await existingLoader.dismiss();
      }
    } catch (error) {
    }
  }

  public async LoadingHide() {
    this.isLoading = false;
    try {
      let topLoader = await this.loadingCtrl.getTop();
      while (topLoader) {
        await topLoader.dismiss();
        topLoader = await this.loadingCtrl.getTop();
      }
    } catch (error) {
    }
  }

  public CheckInternetConnection(): boolean {
    if (this.networkStatus && this.networkStatus.connected) {
      return true;
    } else {
      this.NetworkMessage = "App requires connection to Internet";
      return false;
    }
  }

  public DisplayTimeFormate(value: any) {
    let hours = Math.floor(value / 60);
    let minutes = Math.floor(value % 60);
    let h = hours > 9 ? hours : "0" + hours;
    let m = minutes > 9 ? minutes : "0" + minutes;
    return h + ':' + m;
  }

  public DisplayTimeFormate1(value: number): string {
    function pad(number: number): string {
      return number < 10 ? '0' + number : number.toString();
    }
    const days = Math.floor(value / (24 * 60));
    const remainingAfterDays = value % (24 * 60);
    const hours = Math.floor(remainingAfterDays / 60);
    const minutes = Math.round(remainingAfterDays % 60);

    if (minutes === 60) {
      return hours + 1 > 23
        ? `${pad(days + 1)} D 00 H 00 M`
        : `${pad(days)} D ${pad(hours + 1)} H 00 M`;
    }

    const daysStr = pad(days);
    const hoursStr = pad(hours);
    const minutesStr = pad(minutes);

    if (days > 0) {
      return `${daysStr} D ${hoursStr} H ${minutesStr} M`;
    } else if (hours > 0) {
      return `${hoursStr} H ${minutesStr} M`;
    } else {
      return `${minutesStr} M`;
    }
  }

  public IsValid(username: string): boolean {
    return this.userpasswordRegex.test(username);
  }

  public JobTypeFormat(val: any): string {
    if (val != "" && val != null && val != undefined) {
      const text = val.toString().trim().toLowerCase();
      if (text.includes('running') || text === 'run') return 'RR';
      if (text.includes('free service')) return 'FS';
      if (text.includes('preventive') || text.includes('periodic') || text === 'pre') return 'PMS';
      if (text.includes('pre-delivery')) return 'PDI';
      if (text.includes('accident')) return 'ACC';
      return val.toString().substr(0, 3).toUpperCase();
    } else {
      return "";
    }
  }

  public JobTypeColor(val: any, ColorName?: string): string {
    const formatted = this.JobTypeFormat(val);
    switch (formatted) {
      case 'PMS': return 'rgb(255, 140, 140)';
      case 'PDI': return 'rgb(70, 198, 70)';
      case 'ACC': return 'rgb(120, 120, 255)';
      case 'FS': return 'rgb(255, 195, 30)';
      default: return ColorName || '#333';
    }
  }

  public OdoMeterFormat(val: any): string {
    if (val != "" && val != 0 && val != null && val != undefined) {
      let v = val.toString().split("/");
      return v[0] + " km";
    } else {
      return "";
    }
  }

  public AbsoluteValue(val: any) {
    if (val != "" && val != undefined && val != null && val != 0) {
      return Math.abs(val);
    } else {
      return val;
    }
  }

  public RealTimeInsertIntoTrAlert2(JobCardHedIC: any, EmployeIC: any, Description: any, Priority: any) {
    if (this.CheckInternetConnection()) {
      this.http.post(this.HostedPath + "RealTimeInsertIntoTrAlert2?JobCardHedIC=" + JobCardHedIC + "&EmployeIC=" + EmployeIC + "&Description=" + Description + "&Priority=" + Priority, null, {
        headers: this.ApiInsertHeaders
      }).subscribe({
        next: (success) => { },
        error: (error) => { }
      });
    } else {
      this.ToastShow(this.NetworkMessage);
    }
  }

  public RealTimeInsertIntoTrNotification2(JC_Header_ID: any, Employee_ID: any, OrderNo: any, Description: any, Priority: any) {
    if (this.CheckInternetConnection()) {
      this.http.post(this.HostedPath + "RealTimeInsertIntoTrNotification2?JC_Header_ID=" + JC_Header_ID + "&Employee_ID=" + Employee_ID + "&OrderNo=" + OrderNo + "&Description=" + Description + "&Priority=" + Priority, null, {
        headers: this.ApiInsertHeaders
      }).subscribe({
        next: (success) => { },
        error: (error) => { }
      });
    } else {
      this.ToastShow(this.NetworkMessage);
    }
  }

  public RealTimeInsertIntoTrAlert2IfTechFree(JobCardHedIC: any, EmployeIC: any, Description: any, Priority: any) {
    if (this.CheckInternetConnection()) {
      this.http.post(this.HostedPath + "RealTimeInsertIntoTrAlert2IfTechFree?JobCardHedIC=" + JobCardHedIC + "&EmployeIC=" + EmployeIC + "&Description=" + Description + "&Priority=" + Priority, null, {
        headers: this.ApiInsertHeaders
      }).subscribe({
        next: (success) => { },
        error: (error) => { }
      });
    } else {
      this.ToastShow(this.NetworkMessage);
    }
  }

  private isAlertPolling: boolean = false;

  RealTimeNotificationAlertCountFunction() {
    if (!this.UserDetails || !this.UserDetails[0] || !this.UserDetails[0].Employee_IC) {
      return;
    }
    if (this.isAlertPolling) {
      return;
    }
    this.isAlertPolling = true;

    this.http.get<any>(this.HostedPath + "GetAlertDetailsList", {
      headers: this.ApiGetHeaders
    }).subscribe({
      next: (commList) => {
        if (commList && commList.StatusCode == 200 && commList.Output) {
          try {
            this.alertMessages = JSON.parse(commList.Output);
            this.AlertMessagesReadingCount = 0;
            for (let i of this.alertMessages) {
              if (i.IsRead == false) {
                this.AlertMessagesReadingCount++;
              }
            }
          } catch (e) { }
        }

        this.http.get<any>(this.HostedPath + "GetNotificationDetailsList", {
          headers: this.ApiGetHeaders
        }).subscribe({
          next: (nList) => {
            if (nList && nList.StatusCode == 200 && nList.Output) {
              try {
                this.notificationMessage = JSON.parse(nList.Output);
                this.NotificationMessagesReadingCount = 0;
                for (let i of this.notificationMessage) {
                  if (i.IsRead == false) {
                    this.NotificationMessagesReadingCount++;
                  }
                }
              } catch (e) { }
            }
            this.RealTimeNotificationAlertCount = this.AlertMessagesReadingCount + this.NotificationMessagesReadingCount;
            this.isAlertPolling = false;
          },
          error: () => {
            this.isAlertPolling = false;
          }
        });
      },
      error: () => {
        this.isAlertPolling = false;
      }
    });
  }

  GetLableName(activity: any) {
    let name = "";
    switch (activity) {
      case 0:
        name = "Allocated Date and Time:";
        break;
      case 1:
        name = "WIP Date and Time:";
        break;
      case 2:
        name = "Paused Date and Time:";
        break;
      case 4:
      case 5:
        name = "Completed Date and Time:";
        break;
      default:
        name = "Date and Time:";
        break;
    }
    return name;
  }

  GetTechIcon(activity: any) {
    let icon = "";
    switch (activity) {
      case 0:
        icon = "assets/imgs/YTSIcon.png";
        break;
      case 1:
        icon = "assets/imgs/InProgressIcon.png";
        break;
      case 2:
        icon = "assets/imgs/PauseIcon.png";
        break;
      case 4:
      case 5:
        icon = "assets/imgs/CompletedIcon.png";
        break;
      default:
        icon = "assets/imgs/YTSIcon.png";
        break;
    }
    return icon;
  }

  TextellipsisMethod(empname: any, empcode: any) {
    let name;
    if (empname != "") {
      let val = empname + " (1) | " + empcode;
      if (val.length >= 30) {
        name = empname.substr(0, 15) + "...";
      } else {
        name = empname;
      }
    }
    return name;
  }

  GPSLogDetalis(Action_Name: any, Object_ID: any, Record_ID: any) {
    this.http.post<any>(this.HostedPath + "InsertGPSLogDetails?Employee_ID=" + this.UserDetails[0].Employee_IC + "&Action_Name=" + Action_Name + "&IsFromWebOrMobile=true" + "&Object_ID=" + Object_ID + "&Record_ID=" + Record_ID, {}, {
      headers: this.ApiInsertHeaders
    }).subscribe({
      next: (logoutDetails) => {
        if (logoutDetails.StatusCode != 200) {
          this.ToastShow("Something went wrong, Pls try again later");
        }
      },
      error: (error) => {
        this.ToastShow("Something went wrong, please try again later");
      }
    });
  }
}
