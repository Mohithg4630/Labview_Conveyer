import { Component, inject, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { 
  IonHeader,
  IonContent,
  IonFooter,
  IonIcon,
  IonRefresher,
  IonRefresherContent
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { statsChartOutline, barChartOutline, pieChartOutline, alertCircleOutline } from 'ionicons/icons';
import { GlobalProvider } from '../../../../services/global';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../../../components/header/header.component';
import { FooterComponent } from '../../../../components/footer/footer.component';

declare var google: any;

@Component({
  selector: 'page-statistics',
  templateUrl: 'statistics.page.html',
  styleUrl: './statistics.page.scss',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonHeader,
    IonContent,
    IonFooter,
    IonIcon,
    IonRefresher,
    IonRefresherContent,
    HeaderComponent,
    FooterComponent
  ],
})
export class StatisticsPage implements OnInit {
  TodaysDate: any;
  GraphDetials: any;
  JCTypeDetials: any;
  ModelTypeDetials: any;
  SelectedFilter: string = "2";
  MaxValue: any;
  IsDataAvailable: boolean = false;
  
  // Summary Metrics
  AvgJCRealization: number = 0;
  TopJCType: string = '';
  AvgModelRealization: number = 0;
  TopModelType: string = '';

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  public global = inject(GlobalProvider);
  private httpClient = inject(HttpClient);
  private resizeListener: any;

  constructor() {
    addIcons({ statsChartOutline, barChartOutline, pieChartOutline, alertCircleOutline });
    this.route.queryParams.subscribe(params => {
      this.SelectedFilter = params['data'] || "2";
    });
  }

  ionViewWillEnter() {
    this.global.HeaderTitle = "Statistics";
    this.resizeListener = () => {
      if (this.IsDataAvailable && this.GraphDetials) {
        this.reDrawCharts();
      }
    };
    window.addEventListener('resize', this.resizeListener);
  }

  ionViewWillLeave() {
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
    }
  }

  ngOnInit() {
    this.fetchStatistics();
  }

  doRefresh(event: any) {
    this.fetchStatistics();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  fetchStatistics() {
    if (this.global.CheckInternetConnection()) {
      this.global.LoadingShow("Please wait...");
      const date = new Date();
      this.TodaysDate = date.getFullYear() + "-" + ((date.getMonth() + 1) > 9 ? (date.getMonth() + 1) : ("0" + (date.getMonth() + 1))) + "-" + ((date.getDate() + 1) > 9 ? (date.getDate()) : ("0" + (date.getDate())));

      this.httpClient.get<any>(this.global.HostedPath + "GetRealizationStatisticsGraph?BranchID=" + this.global.UserDetails[0].BranchID + "&Type=" + this.SelectedFilter + "&FromeDate=" + this.TodaysDate + "&ToDate=" + this.TodaysDate, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (result: any) => {
          this.global.LoadingHide();
          if (result.StatusCode == 200) {
            this.GraphDetials = JSON.parse(result.Output);
            if (this.GraphDetials.JCType != null && this.GraphDetials.ModelType != null && this.GraphDetials.JCType.length > 0) {
              this.IsDataAvailable = true;
              
              // Calculate JC Type Summaries
              const jcPercs = this.GraphDetials.JCType.map((j: any) => j.RealizationPerc || 0);
              this.AvgJCRealization = Math.round(jcPercs.reduce((a: number, b: number) => a + b, 0) / jcPercs.length);
              const topJc = [...this.GraphDetials.JCType].sort((a: any, b: any) => b.RealizationPerc - a.RealizationPerc)[0];
              this.TopJCType = topJc?.Jobtype || '--';

              const JCDetails = [['Status', 'Realization', { role: 'style' }, { role: 'annotation' }]];
              this.GraphDetials.JCType.forEach((ele: any) => {
                const formattedType = this.global.JobTypeFormat(ele.Jobtype);
                JCDetails.push([formattedType, ele.RealizationPerc, 'color:' + ele.ColorName, (ele.RealizationPerc + '%')]);
              });

              // Calculate Model Type Summaries
              const modelPercs = this.GraphDetials.ModelType.map((m: any) => m.RealizationPerc || 0);
              this.AvgModelRealization = Math.round(modelPercs.reduce((a: number, b: number) => a + b, 0) / (modelPercs.length || 1));
              const topModel = [...this.GraphDetials.ModelType].sort((a: any, b: any) => b.RealizationPerc - a.RealizationPerc)[0];
              this.TopModelType = topModel?.ModelType || '--';

              const ModelDetails = [['Model', 'Count', { role: 'style' }, { role: 'annotation' }]];
              this.GraphDetials.ModelType.forEach((ele: any) => {
                let color = "blue";
                switch (ele.ModelType) {
                  case "HD": color = "#37CA8B"; break;
                  case "LMD": color = "#2EA3DF"; break;
                  case "BUS": color = "#F18A2D"; break;
                  case "SUBST": color = "#FFC31E"; break;
                  default: color = "#294785"; break;
                }
                ModelDetails.push([ele.ModelType, Math.round(ele.RealizationPerc), 'color:' + color, ele.RealizationPerc]);
              });

              const maxVal = Math.max.apply(Math, this.GraphDetials.ModelType.map((o: any) => o.RealizationPerc)) || 100;
              this.MaxValue = Math.round(maxVal) + (200 - (Math.round(maxVal) % 200));

              setTimeout(() => {
                if (typeof google !== 'undefined' && google.charts) {
                  google.charts.setOnLoadCallback(() => this.reDrawCharts());
                }
              }, 200);
            } else {
              this.IsDataAvailable = false;
            }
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

  BackClick() {
    this.router.navigate(['/realization']);
  }

  reDrawCharts() {
    if (!this.GraphDetials || !this.IsDataAvailable) return;

    const JCDetails = [['Status', 'Realization', { role: 'style' }, { role: 'annotation' }]];
    this.GraphDetials.JCType.forEach((ele: any) => {
      const formattedType = this.global.JobTypeFormat(ele.Jobtype);
      JCDetails.push([formattedType, ele.RealizationPerc, 'color:' + ele.ColorName, (ele.RealizationPerc + '%')]);
    });

    const ModelDetails = [['Model', 'Count', { role: 'style' }, { role: 'annotation' }]];
    this.GraphDetials.ModelType.forEach((ele: any) => {
      let color = "#2EA3DF"; // Default LMD color
      switch (ele.ModelType) {
        case "HD": color = "#37CA8B"; break;
        case "LMD": color = "#2EA3DF"; break;
        case "BUS": color = "#F18A2D"; break;
        case "SUBST": color = "#FFC31E"; break;
        default: color = "#294785"; break;
      }
      ModelDetails.push([ele.ModelType, Math.round(ele.RealizationPerc), 'color:' + color, ele.RealizationPerc]);
    });

    this.drawChart(JCDetails, ModelDetails);
  }

  drawChart(JCDetails: any[], ModelDetails: any[]) {
    if (typeof google === 'undefined' || !google.visualization) return;

    const container = document.querySelector('.chart-wrapper');
    const containerWidth = container?.clientWidth || window.innerWidth - 64;

    const jcData = google.visualization.arrayToDataTable(JCDetails);
    const jcOptions = {
      chartArea: { 
        left: 55, // Increased from default to prevent label clipping
        top: 20,
        width: '78%', 
        height: '75%' 
      },
      annotations: {
        textStyle: { fontSize: 10, color: '#444', bold: true },
        alwaysOutside: true,
        stem: { length: 0 },
      },
      width: containerWidth,
      height: 250,
      legend: 'none',
      backgroundColor: 'transparent',
      bar: { groupWidth: '65%' },
      vAxis: {
        gridlines: { color: 'transparent' },
        textStyle: { color: '#666', fontSize: 11, fontWeight: 'bold' }
      },
      hAxis: {
        title: "Realization %",
        titleTextStyle: { fontSize: 11, color: '#999', italic: false, bold: true },
        gridlines: { color: '#f5f5f5' },
        baselineColor: '#eee',
        textStyle: { fontSize: 10, color: '#999' }
      }
    };

    const jcChart = new google.visualization.BarChart(document.getElementById('chart_jc'));
    jcChart.draw(jcData, jcOptions);

    const modelData = google.visualization.arrayToDataTable(ModelDetails);
    const modelOptions = {
      chartArea: { 
        left: 50,
        top: 20,
        width: '85%', 
        height: '65%' 
      },
      backgroundColor: 'transparent',
      width: containerWidth,
      height: 250,
      legend: 'none',
      bar: { groupWidth: '55%' },
      annotations: {
        textStyle: { color: '#444', fontSize: 10, bold: true },
        stem: { length: 0 },
        alwaysOutside: true
      },
      vAxis: {
        title: "Realization %",
        titleTextStyle: { fontSize: 11, color: '#999', italic: false, bold: true },
        gridlines: { color: '#f5f5f5' },
        baselineColor: '#eee',
        viewWindow: { min: 0, max: Math.max(this.MaxValue, 100) },
        textStyle: { fontSize: 10, color: '#999' }
      },
      hAxis: {
        gridlines: { color: 'transparent' },
        textStyle: { color: '#666', fontSize: 11, fontWeight: 'bold' }
      },
    };

    const modelChart = new google.visualization.ColumnChart(document.getElementById('chart_model'));
    modelChart.draw(modelData, modelOptions);
  }
}
