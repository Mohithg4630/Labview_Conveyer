import { Component, inject, OnInit} from '@angular/core';
import { Router, ActivatedRoute} from '@angular/router';
import {
  IonHeader,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonIcon,
  IonButton,
  IonFooter,
  ModalController} from '@ionic/angular/standalone';
import { GlobalProvider} from '../../../../services/global';
import { HttpClient, HttpHeaders} from '@angular/common/http';
import { finalize} from 'rxjs/operators';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { HeaderComponent} from '../../../../components/header/header.component';
import { FooterComponent} from '../../../../components/footer/footer.component';
import { addIcons} from 'ionicons';
import {
  clipboardOutline,
  timeOutline,
  calendarOutline,
  timerOutline,
  carOutline,
  speedometerOutline,
  calendarClearOutline,
  flagOutline,
  personCircleOutline,
  listOutline,
  constructOutline,
  peopleOutline,
  documentTextOutline,
  personAddOutline,
  createOutline,
  swapHorizontalOutline,
  arrowForwardOutline,
  closeCircleOutline,
  checkmarkCircleOutline} from 'ionicons/icons';

@Component({
  selector: 'page-common-jc-details',
  templateUrl: 'commonjcdetails.page.html',
  styleUrls: ['./commonjcdetails.page.scss'],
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
    IonButton,
    IonFooter,
    HeaderComponent,
    FooterComponent],
})
export class CommonJcDetailsPage implements OnInit {
  SelectedJC: any = {};
  SelectedSEList: any[] = [];
  JobDetails: any = {};
  JobsList: any[] = [];
  statusType: string = '';
  config: any = {};

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  private modalCtrl = inject(ModalController);

  constructor() {
    this.route.queryParams.subscribe(params => {
      if (params['data']) {
        this.SelectedJC = JSON.parse(params['data']);
        this.global.navigationData = this.SelectedJC; // Sync to global for back-nav
        this.global.HeaderTitle = this.SelectedJC.OrderNo ? 'JC ' + this.SelectedJC.OrderNo : 'JC Details';
      } else if (this.global.navigationData) {
        this.SelectedJC = this.global.navigationData;
        this.global.HeaderTitle = this.SelectedJC.OrderNo ? 'JC ' + this.SelectedJC.OrderNo : 'JC Details';
      }
      this.statusType = params['statusType'] || this.global.navigationStatusType || '';
      this.global.navigationStatusType = this.statusType; // Sync to global
      this.setConfig();
    });
  }

  setConfig() {
    switch (this.statusType) {
      case 'Pending':
        this.config = { seSearchPage: 'PFA' };
        break;
      case 'ETD':
        this.config = { seSearchPage: 'ETDExceeded' };
        break;
      case 'AllocatedYTS':
        this.config = { seSearchPage: 'AllocatedYTS' };
        break;
      case 'WIP':
        this.config = { seSearchPage: 'WIP' };
        break;
      case 'Hold':
        this.config = { seSearchPage: 'OnHold' };
        break;
      case 'Completed':
        this.config = { seSearchPage: 'Completed' };
        break;
      case 'Completed T5 Pending':
        this.config = { seSearchPage: 'CompletedT5Pend' };
        break;
      case 'Completed T5 Done':
        this.config = { seSearchPage: 'CompletedT5Done' };
        break;
      case 'Rejected':
        this.config = { seSearchPage: 'Rejected' };
        break;
      default:
        this.config = { seSearchPage: '' };
    }
    this.global.SESearchPage = this.config.seSearchPage;
  }

  get isSimpleAdd(): boolean {
    return this.statusType === 'Pending' || this.statusType === 'PFA';
  }

  get isAddModify(): boolean {
    return ['ETD', 'AllocatedYTS', 'WIP', 'Hold', 'Rejected', 'ETDExceeded', 'OnHold'].includes(this.statusType);
  }

  get isCompletedWFI(): boolean {
    return this.statusType === 'Completed';
  }

  get isT5Pending(): boolean {
    return this.statusType === 'Completed T5 Pending' || this.statusType === 'CompletedT5Pend';
  }

  get isT5Done(): boolean {
    return this.statusType === 'Completed T5 Done' || this.statusType === 'CompletedT5Done';
  }

  ionViewWillEnter() {
    this.global.HeaderTitle = this.SelectedJC.OrderNo ? 'JC ' + this.SelectedJC.OrderNo : 'JC Details';
    this.fetchDetails();
  }

  ngOnInit() {
    this.global.HeaderTitle = this.SelectedJC.OrderNo ? 'JC ' + this.SelectedJC.OrderNo : 'JC Details';
    addIcons({
      'clipboard-outline': clipboardOutline,
      'time-outline': timeOutline,
      'calendar-outline': calendarOutline,
      'timer-outline': timerOutline,
      'car-outline': carOutline,
      'speedometer-outline': speedometerOutline,
      'calendar-clear-outline': calendarClearOutline,
      'flag-outline': flagOutline,
      'person-circle-outline': personCircleOutline,
      'list-outline': listOutline,
      'construct-outline': constructOutline,
      'people-outline': peopleOutline,
      'document-text-outline': documentTextOutline,
      'person-add-outline': personAddOutline,
      'create-outline': createOutline,
      'swap-horizontal-outline': swapHorizontalOutline,
      'arrow-forward-outline': arrowForwardOutline,
      'close-circle-outline': closeCircleOutline,
      'checkmark-circle-outline': checkmarkCircleOutline
    });
  }

  async fetchDetails() {
    if (this.global.CheckInternetConnection()) {
      const jobCardId = this.SelectedJC.JobCardHedIC || this.SelectedJC.JobCardID || this.SelectedJC.EntityID;
      if (!jobCardId) {
        this.global.ToastShow('Job Card details not found');
        return;
      }

      await this.global.LoadingShow('Please wait...');

      this.httpClient.get<any>(this.global.HostedPath + 'GetJobCardDetails?JobCardID=' + jobCardId, {
        headers: this.global.ApiGetHeaders
      })
        .pipe(
          // finalize ensures the loader hides whether the API succeeds, fails, or crashes
          finalize(async () => {
            await this.global.LoadingHide();
          })
        )
        .subscribe({
          next: (result: any) => {
            if (result.StatusCode == 200) {
              try {
                // Wrapped in try/catch to prevent silent failures if JSON is invalid
                const parsed = JSON.parse(result.Output);
                this.JobDetails = parsed.JobCardOrderDetails;
                this.JobsList = parsed.GetJCJobDetails;
                this.SelectedSEList = parsed.GetJobCardTechnicianList;

                this.SelectedSEList.forEach((ele: any) => {
                  ele.DisplayDate = (ele.ModifiedDate == '0001-01-01T00:00:00') ? ele.AssignedDate : ele.ModifiedDate;
                });

                // Stable sort by AssignedDate to prevent shifting order on re-fetch
                this.SelectedSEList.sort((a, b) => {
                  const dateA = new Date(a.AssignedDate).getTime();
                  const dateB = new Date(b.AssignedDate).getTime();
                  if (dateA !== dateB) return dateA - dateB;
                  // Fallback to EmployeeCode for absolute uniqueness
                  return (a.EmployeeCode || '').localeCompare(b.EmployeeCode || '');
                });

                if (this.statusType === 'SearchVehicle' || this.statusType === 'SearchTechnician' || this.statusType === 'AllOpen' || this.statusType === 'All' || !this.statusType || this.statusType === 'Pending' || this.statusType === 'PFA') {
                  const resolvedStatus = this.MapStatusNameToConfig(this.JobDetails.StatusName);
                  if (resolvedStatus) {
                    this.statusType = resolvedStatus;
                    this.global.navigationStatusType = this.statusType; // Sync resolved status to global
                    this.setConfig();
                  }
                }
              } catch (error) {
              }
            } else {
              this.global.ToastShow('Something went wrong, Pls try again later');
            }
          },
          error: (err) => {
          }
        });
    } else {
      this.global.ToastShow(this.global.NetworkMessage);
    }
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
    if (lowStatus.includes('progress') || lowStatus.includes('work') || lowStatus.includes('paused')) return 'WIP';
    if (lowStatus.includes('hold')) return 'Hold';
    return 'Completed';
  }

  SimpleTechnicianClick() {
    this.global.SelectedJC = this.SelectedJC;
    this.global.navigationData = this.SelectedJC;
    this.global.navigationTechnicians = this.SelectedSEList;
    this.router.navigate(['/sesearch']);
  }

  async SelectTechnicianClick() {

    const JCNumber = this.SelectedJC.OrderNo;
    const BranchCode = this.global.UserDetails[0].BranchCode;
    const BtnType = 'Reallocate';

    const ProceedData = this.SelectedSEList.map(technician => ({
      Vbeln: JCNumber,
      Werks: BranchCode,
      T4flag: '',
      Manpwrhrs: technician.JobCardWorkedTimeInMinutes,
      Userid: technician.EmployeeCode,
      Username: technician.Name,
      BtnType: BtnType,
    }));
    const jsonProceedDataReallocate = JSON.stringify(ProceedData);

    if (this.global.CheckInternetConnection()) {
      await this.global.LoadingShow('Please wait...');

      this.httpClient.get<any>(`${this.global.HostedSapData}GetSAPData?vbeln=${encodeURIComponent(JCNumber)}`).subscribe({
        next: (response: any) => {
          if (response.Zmessage === 'Data Unavailable') {
            this.httpClient.post<any>(
              this.global.HostedSapData + 'PostDataAsync?btnvalue=' + BtnType,
              jsonProceedDataReallocate,
              { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
            ).subscribe({
              next: () => {
                this.httpClient.post<any>(
                  `${this.global.HostedSapData}PostDataJC?orderId=${encodeURIComponent(JCNumber)}`,
                  {},
                  { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
                ).subscribe({
                  next: async () => {
                    await this.global.LoadingHide();
                    this.global.SelectedJC = this.SelectedJC;
                    this.global.navigationData = this.SelectedJC;
                    this.global.navigationTechnicians = this.SelectedSEList;
                    this.router.navigate(['/sesearch']);
                    this.global.ToastShow('Proceed for Reallocating Technician');
                  },
                  error: () => {
                    this.global.ToastShow('Failed to hit PostDataJC API');
                    this.global.LoadingHide();
                  }
                });
              },
              error: () => {
                this.global.LoadingHide();
              }
            });
          } else if (response.Zmessage === 'Unauthorized access. Please check your credentials.') {
            this.global.ToastShow('Unauthorized access. Please check your Credentials.');
            this.global.LoadingHide();
          } else {
            this.global.ToastShow('Please reverse TECO in DBM');
            this.global.LoadingHide();
          }
        },
        error: (error: any) => {
          this.global.ToastShow(error.status === 401 ? 'Unauthorized: Please check your credentials.' : 'GET API failed');
          this.global.LoadingHide();
        }
      });
    } else {
      this.global.ToastShow(this.global.NetworkMessage);
    }
  }

  async ProceedforT4Click() {
   
    if (this.global.CheckInternetConnection()) {
      const JCNumber = this.SelectedJC.OrderNo;
      const BranchCode = this.global.UserDetails[0].BranchCode;
      const BtnType = 'Proceedt4';

      const ProceedData = this.SelectedSEList.map(technician => ({
        Vbeln: JCNumber,
        Werks: BranchCode,
        T4flag: 'X',
        Manpwrhrs: technician.JobCardWorkedTimeInMinutes,
        Userid: technician.EmployeeCode,
        Username: technician.Name,
        BtnType: BtnType,
      }));
      const jsonProceedData = JSON.stringify(ProceedData);

      await this.global.LoadingShow('Please wait...');
      this.httpClient.get<any>(`${this.global.HostedSapData}GetSAPData?vbeln=${encodeURIComponent(JCNumber)}`).subscribe({
        next: (response: any) => {
          if (response.Zmessage == 'Data Unavailable') {
            this.httpClient.post<any>(this.global.HostedSapData + 'PostDataAsync?btnvalue=' + BtnType, jsonProceedData, {
              headers: new HttpHeaders({ 'Content-Type': 'application/json' })
            }).subscribe({
              next: () => {
                this.httpClient.post<any>(
                  `${this.global.HostedSapData}PostDataJC?orderId=${encodeURIComponent(JCNumber)}`,
                  {},
                  { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
                ).subscribe({
                  next: () => {
                    this.global.LoadingHide();
                    this.global.ToastShow('T4 details posted to DBM');
                    this.router.navigate(['/commonjclist'], { queryParams: { statusType: 'Completed' } });
                  },
                  error: () => {
                    this.global.LoadingHide();
                    this.global.ToastShow('Failed to hit PostDataJC API');
                  }
                });
              },
              error: () => {
                this.global.LoadingHide();
              }
            });
          } else if (response.Zmessage == 'Unauthorized access. Please check your credentials.') {
            this.global.ToastShow('Unauthorized access. Please check your Credentials.');
            this.global.LoadingHide();
          } else {
            this.global.ToastShow('Please reverse TECO in DBM');
            this.global.LoadingHide();
          }
        },
        error: (error: any) => {
          this.global.LoadingHide();
          this.global.ToastShow(error.status === 401 ? 'Unauthorized: Please check your credentials.' : 'GET API failed');
        }
      });
    } else {
      this.global.ToastShow(this.global.NetworkMessage);
    }
  }

  ActivityLogClick(val: any) {
    this.global.SelectedJC = this.SelectedJC;
    this.global.navigationData = this.SelectedJC; // Sync for back-nav from log
    this.router.navigate(['/sctechlog'], {
      queryParams: {
        data: JSON.stringify(this.SelectedJC),
        technician: JSON.stringify(val)
      }
    });
  }
}
