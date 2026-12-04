import { Component, inject, OnInit} from '@angular/core';
import { Router} from '@angular/router';
import { addIcons} from 'ionicons';
import { 
  chevronUpOutline, 
  chevronDownOutline, 
  calendarOutline, 
  chevronForwardOutline,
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
  pauseCircle} from 'ionicons/icons';
import { 
  MenuController, 
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonButton,
  IonDatetime,
  IonInput,
  IonModal,
  IonButtons} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../../services/global';
import { HttpClient} from '@angular/common/http';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { AlertService} from '../../../services/alert.service';
import { CommonFilterComponent, FilterItem, FilterSection} from '../../../components/common-filter/common-filter.component';

@Component({
  selector: 'page-sependingjc',
  templateUrl: 'sependingjc.page.html',
  styleUrls: ['sependingjc.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonButton,
    IonDatetime,
    IonInput,
    IonModal,
    IonButtons,
    CommonFilterComponent],
})
export class SependingjcPage implements OnInit {
  JCList: any = [];
  PausDatetime: any;
  PauseReason: string = "";
  showInput: boolean = true;
  selectedPauseActivity: string = '';
  JobCardHedIC: number = 0;
  PauseActivityList: any = [];
  isResionForPauseOpen: boolean = false;
  PauseActivityResion: string = "";
  PauseIconPath: string = '';
  mappedPauseActivities: FilterItem[] = [];
  isNavigationAllowed: boolean = false;
  tempHH: number = 12;
  tempMM: number = 0;
  tempAmPm: string = 'AM';
  hourArray: number[] = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1]; // Buffer for smooth scroll
  minuteArray: number[] = Array.from({length: 60}, (_, i) => i);
  minDatetime: string = '';
  maxDatetime: string = '';

  private router = inject(Router);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  public alertService = inject(AlertService);
  private menuCtrl = inject(MenuController);

  constructor() {
    addIcons({ 
      'chevron-up-outline': chevronUpOutline, 
      'chevron-down-outline': chevronDownOutline, 
      'calendar-outline': calendarOutline,
      'chevron-forward-outline': chevronForwardOutline,
      'restaurant': restaurant,
      'cafe': cafe,
      'build': build,
      'construct': construct,
      'people': people,
      'medical': medical,
      'car': car,
      'alert-circle': alertCircle,
      'time': time,
      'briefcase': briefcase,
      'pause-circle': pauseCircle
    });

    this.global.HeaderTitle = "Pending Job Card";

    // Robustly construct PauseIconPath
    this.PauseIconPath = this.global.getBaseHostedPath + "UploadedFiles/PauseActivity/";
    
    this.PausDatetime = this.getLocalISOString(new Date());
    this.initCustomTime();
    
    const pendingData = localStorage.getItem("PendingJCData");
    if (pendingData) {
      this.JCList = JSON.parse(pendingData);
      if (this.JCList && this.JCList.length > 0) {
        const status = this.global.MasterData.JobCardStatus.find((s: any) => s.JobCardStatus_IC == this.JCList[0].Status);
        this.JCList[0].StatusName = status ? status.Status : '';
        
        // Set minimum allowed datetime for selection
        if (this.JCList[0].JobCardProgressResumeDatetime) {
          const minDate = new Date(this.JCList[0].JobCardProgressResumeDatetime);
          this.minDatetime = this.getLocalISOString(minDate);
          
          // Set max date to 10 years in the future
          const maxDate = new Date();
          maxDate.setFullYear(maxDate.getFullYear() + 10);
          this.maxDatetime = this.getLocalISOString(maxDate);
        }
      }
    }
  }

  setToday() {
    let now = new Date();
    const min = this.minDatetime ? new Date(this.minDatetime) : null;
    
    // If current time is before min, use min time
    if (min && now < min) {
      now = new Date(min.getTime());
    }
    
    this.PausDatetime = this.getLocalISOString(now);
    this.initCustomTime();
    this.enforceMinDatetime();
  }

  initCustomTime() {
    if (this.PausDatetime) {
      const date = new Date(this.PausDatetime);
      let hours = date.getHours();
      this.tempMM = date.getMinutes();
      this.tempAmPm = hours >= 12 ? 'PM' : 'AM';
      this.tempHH = hours % 12;
      this.tempHH = this.tempHH ? this.tempHH : 12;
    }
  }

  adjustHours(delta: number) {
    const oldHH = this.tempHH;
    this.tempHH += delta;
    
    if (this.tempHH > 12) {
      this.tempHH = 1;
    } else if (this.tempHH < 1) {
      this.tempHH = 12;
    }

    // Flip AM/PM when crossing between 11 and 12
    if ((oldHH === 11 && this.tempHH === 12) || (oldHH === 12 && this.tempHH === 11)) {
      this.tempAmPm = this.tempAmPm === 'AM' ? 'PM' : 'AM';
    }
    this.updatePausDatetimeFromCustom();
  }

  enforceMinDatetime() {
    if (!this.minDatetime) return;
    
    const current = new Date(this.PausDatetime);
    // Setting hours/minutes from current custom state before comparison
    let hours = this.tempHH;
    if (this.tempAmPm === 'PM' && hours < 12) hours += 12;
    if (this.tempAmPm === 'AM' && hours === 12) hours = 0;
    current.setHours(hours, this.tempMM, 0, 0);

    const min = new Date(this.minDatetime);
    
    if (current < min) {
      // If selected time is before min, snap to min time
      this.tempMM = min.getMinutes();
      this.tempAmPm = min.getHours() >= 12 ? 'PM' : 'AM';
      this.tempHH = min.getHours() % 12;
      this.tempHH = this.tempHH ? this.tempHH : 12;
      this.global.ToastShow("Cannot select time before " + this.formatAMPM(min));
    }
  }

  adjustMinutes(delta: number) {
    this.tempMM += delta;
    if (this.tempMM >= 60) {
      this.tempMM = 0;
      this.adjustHours(1); // Auto-increment hours
    } else if (this.tempMM < 0) {
      this.tempMM = 59;
      this.adjustHours(-1); // Auto-decrement hours
    } else {
      this.updatePausDatetimeFromCustom();
    }
  }

  toggleAmPm() {
    this.tempAmPm = this.tempAmPm === 'AM' ? 'PM' : 'AM';
    this.updatePausDatetimeFromCustom();
  }

  onHoursInput(event: any) {
    let val = event.target.value;
    if (val !== null && val !== undefined && val !== "") {
      let num = parseInt(val);
      if (!isNaN(num)) {
        if (num > 12) {
          num = 12;
          event.target.value = 12; // Force visual snap
        }
        if (num < 1) num = 1;
        this.tempHH = num;
        this.updatePausDatetimeFromCustom();
      }
    }
  }

  onHoursBlur(event: any) {
    if (this.tempHH > 12) this.tempHH = 12;
    if (this.tempHH < 1) this.tempHH = 1;
    event.target.value = this.tempHH;
    this.updatePausDatetimeFromCustom();
  }

  onMinutesInput(event: any) {
    let val = event.target.value;
    if (val !== null && val !== undefined && val !== "") {
      let num = parseInt(val);
      if (!isNaN(num)) {
        if (num > 59) {
          num = 59;
          event.target.value = 59; // Force visual snap
        }
        if (num < 0) num = 0;
        this.tempMM = num;
        this.updatePausDatetimeFromCustom();
      }
    }
  }

  onMinutesBlur(event: any) {
    if (this.tempMM > 59) this.tempMM = 59;
    if (this.tempMM < 0) this.tempMM = 0;
    event.target.value = this.tempMM;
    this.updatePausDatetimeFromCustom();
  }

  updatePausDatetimeFromCustom() {
    this.enforceMinDatetime();
    
    const date = new Date(this.PausDatetime);
    let hours = this.tempHH;
    if (this.tempAmPm === 'PM' && hours < 12) hours += 12;
    if (this.tempAmPm === 'AM' && hours === 12) hours = 0;
    
    date.setHours(hours);
    date.setMinutes(this.tempMM);
    date.setSeconds(0);
    date.setMilliseconds(0);
    
    this.PausDatetime = this.getLocalISOString(date);
  }

  getLocalISOString(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  ngOnInit() {
    this.menuCtrl.enable(true);
  }

  PauseClick(e: any) {
    if (!this.PausDatetime) {
      this.global.ToastShow("Please enter Pause time");
    } else {
      const d2 = new Date(this.PausDatetime);

      if (this.DateCompareValidation(this.JCList[0].JobCardProgressResumeDatetime, this.JCList[0].DateTimeComparison, d2)) {
        this.PauseActivityList = this.global.MasterData?.PauseActivity || [];
        this.mappedPauseActivities = this.PauseActivityList.map((a: any) => {
          let iconName = 'pause-circle';
          const name = (a.PauseReason || '').toLowerCase();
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
          else if (name.includes('other')) iconName = 'pause-circle';

          return {
            id: a.ShortName,
            name: a.PauseReason,
            iconName: iconName
          };
        });
        
        this.JobCardHedIC = e.JobCardHeader_IC;
        this.isResionForPauseOpen = true;
      } else {
        this.global.ToastShow("Date must be between " + this.GetDatetimeFormat(this.JCList[0].JobCardProgressResumeDatetime) + " and " + this.GetDatetimeFormat(this.JCList[0].DateTimeComparison));
      }
    }
  }

  ClosePauseContainer() {
    this.isResionForPauseOpen = false;
  }

  ConfirmResionForPause() {
    if (this.selectedPauseActivity != "") {
      if (this.selectedPauseActivity == "OT" || this.selectedPauseActivity == "Others") {
        if (this.PauseActivityResion == "") {
          this.global.ToastShow("Please Enter Other reason");
          return false;
        } else {
          this.UpdatePuase(this.selectedPauseActivity, this.PauseActivityResion);
          this.isResionForPauseOpen = false;
        }
      } else {
        const activity = this.global.MasterData.PauseActivity.find((a: any) => a.ShortName == this.selectedPauseActivity);
        const res = activity ? activity.PauseReason : '';
        this.UpdatePuase(this.selectedPauseActivity, res);
        this.isResionForPauseOpen = false;
      }
    } else {
      this.global.ToastShow("Please select the Pause Reason");
    }
    return true;
  }

  onPauseFilterChange(item: any) {
    this.selectedPauseActivity = item.id;
  }

  PauseActivityListClick(val: any) {
    setTimeout(() => {
      if (val.ShortName == "OT") {
        const container = document.getElementById("ResionForPauseListContainer");
        if (container) container.scrollTop = 200;
      }
    }, 10);
  }

  UpdatePuase(ShortName: string, reason: string) {
    const jcDetails = {
      TechnicianID: this.global.UserDetails[0].Employee_IC,
      JobCardHeader_IC: this.JCList[0].JobCardHeader_IC,
      PauseDatetime: this.PausDatetime,
      Reason: reason,
      JobCardProgressDetailer_IC: this.JCList[0].JobCardProgressDetailer_IC,
      ShortName: ShortName
    };

    this.httpClient.post<any>(this.global.HostedPath + "UpdateTechnicianPendingJC", jcDetails, {
      headers: this.global.ApiUpdateHeaders
    }).subscribe({
      next: (jobCardsUpdate: any) => {
        if (jobCardsUpdate.StatusCode == 200) {
          localStorage.removeItem("PendingJCData");
          this.global.PendingJCData = [];
          this.global.WelcomeNavigateType = 0;
          this.global.ToastShow("Updated Successfully, you can continue working now");
          const now = new Date();
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(now.getDate() - 30);
          const formatDate = (date: Date) => {
            const d = date.getDate().toString().padStart(2, '0');
            const m = (date.getMonth() + 1).toString().padStart(2, '0');
            const y = date.getFullYear();
            return `${m}/${d}/${y}`;
          };
          const fromDate = formatDate(thirtyDaysAgo);
          const toDate = formatDate(now);

          this.httpClient.get<any>(this.global.HostedPath + "GetTechDashboardCounts?Technician_ID=" + this.global.UserDetails[0].Employee_IC + "&Type=1&FromeDate=" + fromDate + "&ToDate=" + toDate, {
            headers: this.global.ApiGetHeaders
          }).subscribe({
            next: (jobCards: any) => {
              if (jobCards.StatusCode == 200) {
                const dashboard = JSON.parse(jobCards.Output)[0];
                this.isNavigationAllowed = true;
                if (dashboard.YTS > 0) {
                  this.router.navigate(['/styts'], { replaceUrl: true });
                } else {
                  this.router.navigate(['/stdashboard'], { replaceUrl: true });
                }
              } else {
                this.isNavigationAllowed = true;
                this.router.navigate(['/stdashboard'], { replaceUrl: true });
              }
            },
            error: () => {
              this.isNavigationAllowed = true;
              this.router.navigate(['/stdashboard'], { replaceUrl: true });
            }
          });
        } else {
          this.global.ToastShow("Something went wrong, Pls try again later");
        }
      }
    });
  }

  onDateTimeChange() {
    if (this.PausDatetime) {
      this.showInput = false;
      const selectedDate = new Date(this.PausDatetime);
      let hours = this.tempHH;
      if (this.tempAmPm === 'PM' && hours < 12) hours += 12;
      if (this.tempAmPm === 'AM' && hours === 12) hours = 0;
      selectedDate.setHours(hours, this.tempMM, 0, 0);
      this.PausDatetime = this.getLocalISOString(selectedDate);
    }
  }

  CompleteClick(e: any) {
    if (!this.PausDatetime) {
      this.global.ToastShow("Please enter Completed time");
    } else {
      const d2 = new Date(this.PausDatetime);

      if (this.DateCompareValidation(this.JCList[0].JobCardProgressResumeDatetime, this.JCList[0].DateTimeComparison, d2)) {
        this.JobCardHedIC = e.JobCardHeader_IC;
        this.UpdateComplete(e);
      } else {
        this.global.ToastShow("Date must be between " + this.GetDatetimeFormat(this.JCList[0].JobCardProgressResumeDatetime) + " and " + this.GetDatetimeFormat(this.JCList[0].DateTimeComparison));
      }
    }
  }

  async UpdateComplete(e: any) {
    const confirmed = await this.alertService.confirm('Do you want to Complete the job ?', 'Confirm Complete');
    
    if (confirmed) {
      const jcDetails = {
        TechnicianID: this.global.UserDetails[0].Employee_IC,
        JobCardHeader_IC: this.JCList[0].JobCardHeader_IC,
        StopDatetime: this.PausDatetime,
      };

      if (this.global.CheckInternetConnection()) {
        this.httpClient.post<any>(this.global.HostedPath + "UpdateOnCompletePendingJC", jcDetails, {
          headers: this.global.ApiUpdateHeaders
        }).subscribe({
          next: (result: any) => {
            if (result.StatusCode == 200) {
              localStorage.removeItem("PendingJCData");
              this.global.PendingJCData = [];
              this.global.WelcomeNavigateType = 0;
              const now = new Date();
                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(now.getDate() - 30);
                    const formatDate = (date: Date) => {
                      const d = date.getDate().toString().padStart(2, '0');
                      const m = (date.getMonth() + 1).toString().padStart(2, '0');
                      const y = date.getFullYear();
                      return `${m}/${d}/${y}`;
                    };
                    const fromDate = formatDate(thirtyDaysAgo);
                    const toDate = formatDate(now);

                    this.httpClient.get<any>(this.global.HostedPath + "GetTechDashboardCounts?Technician_ID=" + this.global.UserDetails[0].Employee_IC + "&Type=2&FromeDate=" + fromDate + "&ToDate=" + toDate, {
                      headers: this.global.ApiGetHeaders
                    }).subscribe({
                      next: (tecjCount: any) => {
                        if (tecjCount.StatusCode == 200) {
                          const counts = JSON.parse(tecjCount.Output)[0];
                          if (counts.WIP > 0) {
                            this.alertService.showThumbsUp('Great Job!!!<br/> Keep up the good work!!!', () => {
                              this.isNavigationAllowed = true;
                              this.handleNavigation(counts);
                            }, 'assets/imgs/ThumbsUp1.png');
                          } else if (counts.WIP == 0 && counts.YTS > 0) {
                            this.handleNoWipPendingYts(counts);
                          } else if (counts.WIP == 0 && counts.YTS == 0) {
                            this.alertService.showThumbsUp('Great Job!!<br />Keep Going!!!', () => {
                              this.isNavigationAllowed = true;
                              this.handleNavigation(counts);
                            }, 'assets/imgs/ThumbsUp.png');
                          }
                        } else {
                          this.isNavigationAllowed = true;
                          this.router.navigate(['/stdashboard'], { replaceUrl: true });
                        }
                      },
                      error: () => {
                        this.isNavigationAllowed = true;
                        this.router.navigate(['/stdashboard'], { replaceUrl: true });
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

  handleNavigation(counts: any) {
    this.isNavigationAllowed = true;
    if (counts.YTS > 0) {
      this.router.navigate(['/styts'], { replaceUrl: true });
    } else {
      this.router.navigate(['/stdashboard'], { replaceUrl: true });
    }
  }


  async handleNoWipPendingYts(counts: any) {
    await this.alertService.showThumbsUp('Great Job!!!<br/> Keep up the good work!!!', () => {
      this.isNavigationAllowed = true;
      if (counts.YTS >= 1 && counts.WIP == 0) {
        this.httpClient.get<any>(this.global.HostedPath + "GetTechYetToStart?Technician_ID=" + this.global.UserDetails[0].Employee_IC, {
          headers: this.global.ApiGetHeaders
        }).subscribe({
          next: (list: any) => {
            if (list.StatusCode == 200) {
              const tempYTS = JSON.parse(list.Output);
              const Description = encodeURIComponent("JC " + tempYTS[0].OrderNo + " has been allocated");
              this.global.RealTimeInsertIntoTrAlert2(this.JobCardHedIC, this.global.UserDetails[0].Employee_IC, Description, 'High');
              this.router.navigate(['/styts'], { replaceUrl: true });
            } else {
              this.router.navigate(['/styts'], { replaceUrl: true });
            }
          },
          error: () => {
            this.router.navigate(['/styts'], { replaceUrl: true });
          }
        });
      }
    }, 'assets/imgs/ThumbsUp1.png');
  }

  DateCompareValidation(StartDatetime: any, CompareDatetime: any, InputDatetime: any) {
    const sdt = new Date(StartDatetime);
    const cdt = new Date(CompareDatetime);
    const idt = new Date(InputDatetime);
    return (idt >= sdt && idt <= cdt);
  }

  GetDatetimeFormat(val: any) {
    const dsplit = new Date(val).toString().split(" ");
    return dsplit[2] + "-" + dsplit[1] + "-" + dsplit[3] + " " + this.formatAMPM(val);
  }

  formatAMPM(val: any) {
    const date = new Date(val);
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const finalminutes = minutes < 10 ? '0' + minutes : minutes;
    return hours + ':' + finalminutes + ' ' + ampm;
  }

  async canDeactivate(): Promise<boolean> {
    if (this.isNavigationAllowed) {
      return true;
    }

    if (!this.global.IsAlertOpen) {
      this.global.IsAlertOpen = true;
      await this.alertService.alert("Punch in your stopped time or else app cannot be used", "Confirm", "OK");
      this.global.IsAlertOpen = false;
    }
    return false;
  }
}
