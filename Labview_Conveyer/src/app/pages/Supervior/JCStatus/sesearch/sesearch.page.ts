import { Component, OnInit, inject } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'; // IMPORT ActivatedRoute
import { ModalController, IonicModule } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GlobalProvider } from '../../../../services/global'; 
import { addIcons } from 'ionicons';
import { 
  peopleOutline, 
  checkmarkCircleOutline, 
  trashOutline, 
  saveOutline,
  personOutline,
  buildOutline
} from 'ionicons/icons';

// IMPORT YOUR CUSTOM COMPONENTS HERE
import { HeaderComponent } from '../../../../components/header/header.component';
import { FooterComponent } from '../../../../components/footer/footer.component';
import { SearchComponent } from '../../../../components/search/search.component';
import { AlertService } from '../../../../services/alert.service';

@Component({
  selector: 'app-sesearch',
  templateUrl: './sesearch.page.html',
  styleUrls: ['./sesearch.page.scss'],
  standalone: true, 
  imports: [
    IonicModule, 
    CommonModule, 
    FormsModule,
    HeaderComponent, 
    FooterComponent,
    SearchComponent
  ] 
})
export class SesearchPage implements OnInit {
  SEList: any[] = [];
  FinalSEList: any[] = [];
  SelectedSEList: any[] = [];
  SelectedJC: any = {};
  TempSEList: any[] = [];
  FreeTechnician: any[] = [];
  SearchText: string = '';

  public router = inject(Router);
  public route = inject(ActivatedRoute);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  public alertService = inject(AlertService);
  public modalCtrl = inject(ModalController);

  constructor(
  ) {
    this.global.HeaderTitle = "Add Technician";

    // FETCH FROM QUERY PARAMS INSTEAD OF STATE
    this.route.queryParams.subscribe(params => {
      if (params['data']) {
        this.SelectedJC = JSON.parse(params['data']);
      } else if (this.global.navigationData) {
        this.SelectedJC = this.global.navigationData;
      }

      if (params['technicians']) {
        this.SelectedSEList = JSON.parse(params['technicians']);
      } else if (this.global.navigationTechnicians && this.global.navigationTechnicians.length > 0) {
        this.SelectedSEList = this.global.navigationTechnicians;
      }
    });
  }

  async ngOnInit() {
    addIcons({
      'people-outline': peopleOutline,
      'checkmark-circle-outline': checkmarkCircleOutline,
      'trash-outline': trashOutline,
      'save-outline': saveOutline,
      'person-outline': personOutline,
      'build-outline': buildOutline
    });

    try {
      if (this.global.CheckInternetConnection()) {
        await this.global.LoadingShow("Please wait...");

        this.httpClient.get<any>(this.global.HostedPath + "GetBranchTechnicians?BranchID=" + this.global.UserDetails[0]?.BranchID, {
          headers: this.global.ApiGetHeaders
        }).subscribe({
          next: (technicians) => {
            if (technicians.StatusCode == 200) {
              let employees = JSON.parse(technicians.Output);

              employees.forEach((ele: any) => {
                let emp = (this.SelectedSEList || []).filter((a: any) => a.Employee_IC == ele.Employee_IC);

                if (emp.length > 0) {
                  ele.IsSelected = true;
                  ele.LastActivity = emp[0].LastActivity;
                  ele.PauseActivity_ID = emp[0].PauseActivity_ID;
                  ele.DetailerPauseReason = emp[0].DetailerPauseReason;
                  ele.AssignedDate = emp[0].AssignedDate;
                  ele.ModifiedDate = (emp[0].ModifiedDate == "0001-01-01T00:00:00") ? "01-10-2000" : emp[0].ModifiedDate;
                  ele.OnHoldTimeinMins = emp[0].OnHoldTimeinMins;
                  ele.StartDateTime = (emp[0].StartDateTime == "0001-01-01T00:00:00") ? "01-10-2000" : emp[0].StartDateTime;
                  ele.EndDateTime = (emp[0].EndDateTime == "0001-01-01T00:00:00") ? "01-10-2000" : emp[0].EndDateTime;
                  ele.IsDisabled = true;
                  ele.IsReallocation = false;
                } else {
                  ele.IsSelected = false;
                  ele.LastActivity = 0;
                  ele.PauseActivity_ID = 0;
                  ele.DetailerPauseReason = "";
                  ele.AssignedDate = "02-10-2000";
                  ele.ModifiedDate = "01-10-2000";
                  ele.OnHoldTimeinMins = 0;
                  ele.StartDateTime = "01-10-2000";
                  ele.EndDateTime = "01-10-2000";
                  ele.IsDisabled = false;
                  ele.IsReallocation = false;
                }
              });

              this.SEList = employees;
              this.FinalSEList = Object.assign([], employees);

              this.httpClient.get<any>(this.global.HostedPath + "GetAvailableTechnicianList?BranchID=" + this.global.UserDetails[0]?.BranchID, {
                headers: this.global.ApiGetHeaders
              }).subscribe({
                next: (result) => {
                  if (result.StatusCode == 200) {
                    let TechnicianList = JSON.parse(result.Output);
                    TechnicianList.forEach((ele: any) => {
                      this.FreeTechnician.push(ele.EmployeeID);
                    });
                  } else {
                    this.global.ToastShow("Something went wrong, Pls try again later");
                  }
                },
                error: () => { }
              });
            } else {
              this.global.ToastShow("Something went wrong, Pls try again later");
            }

            this.global.LoadingHide();
          },
          error: (error) => {
            this.global.LoadingHide();
          }
        });

      } else {
        this.global.ToastShow(this.global.NetworkMessage);
      }
    } catch (e) {
      this.global.LoadingHide();
    }
  }

  SEListClick(val: any) {
    if (val.IsDisabled) {
      return; 
    }
    
    if (val.IsSelected) {
      this.SEDeleteClick(val);
    } else {
      val.IsSelected = true; 
      this.UpdateSelectedList(); 
    }
  }

  SearchInputChange(val: string) {
    this.SearchText = val;
    this.SESearch(val);
  }

  SESearch(val: string) {
    const lowerTerm = val.toLowerCase().trim();
    this.FinalSEList = this.SEList.filter((p: any) => p.Name.toLowerCase().trim().includes(lowerTerm)
      || p.Code.toLowerCase().trim().includes(lowerTerm)
      || p.IsSelected); 
  }

  async SaveClick() {
    let JCEmployees: any[] = [];
    
    this.FinalSEList.forEach((ele: any) => {
      if (ele.IsSelected) {
        JCEmployees.push({
          // THIS WILL NOW HAVE THE CORRECT VALUE
          JobCardHeader_IC: this.SelectedJC.JobCardHedIC || this.SelectedJC.JobCardID || this.SelectedJC.EntityID, 
          AssignedBy: this.global.UserDetails[0].Employee_IC,
          AssignedTechnicianID: ele.Employee_IC,
          LastActivity: ele.LastActivity,
          PauseActivity_ID: ele.PauseActivity_ID,
          DetailerPauseReason: ele.DetailerPauseReason,
          AssignedDate: ele.AssignedDate,
          ModifiedDate: ele.ModifiedDate,
          OnHoldTimeinMins: ele.OnHoldTimeinMins,
          StartDateTime: ele.StartDateTime,
          EndDateTime: ele.EndDateTime,
          IsReallocation: ele.IsReallocation
        });
      }
    });

    if (JCEmployees.length > 0) {
      if (this.global.CheckInternetConnection()) {
        await this.global.LoadingShow("Please wait...");

        this.httpClient.post<any>(this.global.HostedPath + "UpdateJC", JCEmployees, {
          headers: this.global.ApiUpdateHeaders
        }).subscribe(async (result: any) => {
          this.global.LoadingHide();
          this.global.ToastShow("Submitted Succesfully");

          if (result.StatusCode == 200) {
            await this.alertService.alert(
              `This Jobcard has been moved to ${result.Output} Status`,
              'JC Status'
            );

            let Description = "JC " + this.SelectedJC.OrderNo + " has been allocated";
            for (let i = 0; i < JCEmployees.length; i++) {
              this.global.RealTimeInsertIntoTrAlert2IfTechFree(JCEmployees[i].JobCardHeader_IC, JCEmployees[i].AssignedTechnicianID, Description, 'High');
            }
            
            // The original code had a switch statement for navigation based on this.global.SESearchPage
            // The instruction's provided snippet simplifies this to a single navigation.
            // Following the instruction's snippet for navigation.
            this.router.navigate(['/commonjcdetails'], {
              queryParams: { data: JSON.stringify(this.SelectedJC) },
              replaceUrl: true
            });

          }

        }, (error: any) => {
          this.global.LoadingHide();
        });

      } else {
        this.global.ToastShow(this.global.NetworkMessage);
      }
    } else {
      this.global.ToastShow("Please select atleast one Technician");
    }
  }

  GetTechnicianCount() {
    return this.FinalSEList.filter((t: any) => t.IsSelected).length;
  }

  async SEDeleteClick(Employee: any) {
    if (this.global.CheckInternetConnection()) {
      const confirmed = await this.alertService.confirm(
        `Are you sure you want to delete ${Employee.Name} from this Jobcard?`,
        'Confirm Delete'
      );

      if (confirmed) {
        this.deleteTechnician(Employee);
      }
    } else {
      this.global.ToastShow(this.global.NetworkMessage);
    }
  }

  async deleteTechnician(Employee: any) {
    Employee.IsDisabled = true;
    await this.global.LoadingShow("Please wait...");

    // Use fallback IDs just in case JobCardHedIC is missing
    const jobCardId = this.SelectedJC.JobCardHedIC || this.SelectedJC.JobCardID || this.SelectedJC.EntityID;

    this.httpClient.get<any>(this.global.HostedPath + "DeleteTechnicians?JobCardHeaderIC=" + jobCardId + "&TechnicianIC=" + Employee.Employee_IC, {
      headers: this.global.ApiDeleteHeaders
    }).subscribe({
      next: (result: any) => {
        if (result.StatusCode == 200) {
          if (result.Output == 0) {
            Employee.IsSelected = !Employee.IsSelected;
            Employee.IsDisabled = false;
            this.UpdateSelectedList();
          } else if (result.Output == 2) {
            Employee.IsDisabled = true;
            this.global.ToastShow(Employee.Name + " is reallocated to this Jobcard");
          } else {
            Employee.IsDisabled = true;
            this.global.ToastShow(Employee.Name + " has already started this Jobcard");
          }
        } else {
          this.global.ToastShow("Something went wrong, Please try again later");
          Employee.IsDisabled = true;
        }
        this.global.LoadingHide();
      },
      error: () => {
        this.global.LoadingHide();
      }
    });
  }

  IsEmployeeSelected(emp: any): boolean {
    let v = this.SelectedSEList.filter((e: any) => e.Employee_IC == emp.Employee_IC);
    return v.length > 0;
  }

  UpdateSelectedList() {
    this.SelectedSEList = this.FinalSEList.filter((employee: any) => employee.IsSelected);
  }
}