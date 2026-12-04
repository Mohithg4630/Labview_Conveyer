import { Component, ViewChild, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  MenuController,
  NavController,
  IonHeader,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonFooter,
  IonIcon
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { trendingUpOutline, trendingDownOutline } from 'ionicons/icons';
import { HttpClient } from '@angular/common/http';
import { GlobalProvider } from '../../../services/global';
import { HeaderComponent } from '../../../components/header/header.component';
import { FooterComponent } from '../../../components/footer/footer.component';
import { CommonFilterComponent, FilterSection } from '../../../components/common-filter/common-filter.component';
import { AlertService } from '../../../services/alert.service';
import { PageTitleComponent } from '../../../components/page-title/page-title.component';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

declare var google: any;

@Component({
  selector: 'page-stdashboard',
  templateUrl: 'stdashboard.page.html',
  styleUrls: ['stdashboard.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonFooter,
    IonIcon,
    HeaderComponent,
    FooterComponent,
    CommonFilterComponent,
    PageTitleComponent
  ],
  providers: [DatePipe]
})
export class StdashboardPage implements OnInit {

  @ViewChild('halfPieChart') halfPieChart: any;
  @ViewChild('LineChart') LineChart: any;

  DashboardCount: any = {};
  TechnicianDashboard: any = [];
  WorkStatus: any = [];
  OverallJobcard: any = {};
  jchrs: any;
  nonjchrs: any;
  Graphdata: any = [];
  maxDate: string = '';
  minDate: string = '';
  SearchFromDate: any;
  SearchToDate: any;
  TodaysDate: any;
  SelectedFilter = "2";
  SelectedFilterName = "Last 7 Days";
  isHalfGraphDisplay: boolean = true;
  activeSlide: number = 0;

  private router = inject(Router);
  private menuCtrl = inject(MenuController);
  private httpClient = inject(HttpClient);
  public global = inject(GlobalProvider);
  public alertService = inject(AlertService);

  // Filter state for common component
  filterSections: FilterSection[] = [];

  constructor() {
    this.menuCtrl.enable(true);

    const currentDate = new Date();
    this.maxDate = currentDate.toISOString().substring(0, 10); //YYYY-MM-DD
    const sixMonthsAgo = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, currentDate.getDate());
    this.minDate = sixMonthsAgo.toISOString().substring(0, 10); //YYYY-MM-DD

    let date1 = new Date();
    this.TodaysDate = date1.getFullYear() + "-" + ((date1.getMonth() + 1) > 9 ? (date1.getMonth() + 1) : ("0" + (date1.getMonth() + 1))) + "-" + ((date1.getDate() + 1) > 9 ? (date1.getDate()) : ("0" + (date1.getDate())));
  }

  //For Initialization
  ngOnInit() {
    addIcons({
      'trending-up': trendingUpOutline,
      'trending-down': trendingDownOutline,
    });
  }

  ionViewWillEnter() {
    this.refreshDashboard(undefined);
  }

  refreshDashboard(refresher: any) {
    let fromDate;
    let toDate;

    if (this.SelectedFilter == "6") {
      let d1 = new Date(this.SearchFromDate);
      fromDate = d1.getFullYear() + "-" + ((d1.getMonth() + 1) > 9 ? (d1.getMonth() + 1) : ("0" + (d1.getMonth() + 1))) + "-" + (d1.getDate() > 9 ? d1.getDate() : ("0" + d1.getDate()));
      let d2 = new Date(this.SearchToDate);
      toDate = d2.getFullYear() + "-" + ((d2.getMonth() + 1) > 9 ? (d2.getMonth() + 1) : ("0" + (d2.getMonth() + 1))) + "-" + (d2.getDate() > 9 ? d2.getDate() : ("0" + d2.getDate()));
    }
    else {
      fromDate = this.TodaysDate;
      toDate = this.TodaysDate;
    }

    if (this.global.CheckInternetConnection()) {
      if (!this.global.UserDetails || !this.global.UserDetails[0] || !this.global.UserDetails[0].Employee_IC) {
        const session = localStorage.getItem("Session");
        if (session) {
          this.global.UserDetails = JSON.parse(session);
        } else {
          this.router.navigate(['/login'], { replaceUrl: true });
          return;
        }
      }
      this.global.LoadingShow("Please wait...");

      this.httpClient.get<any>(this.global.HostedPath + "GetTechDashboardCounts?Technician_ID=" + this.global.UserDetails[0].Employee_IC + "&Type=" + this.SelectedFilter + "&FromeDate=" + fromDate + "&ToDate=" + toDate, {
        headers: this.global.ApiGetHeaders
      }).subscribe({
        next: (jobCards: any) => {
          try {
            if (jobCards.StatusCode == 200) {
              const output = JSON.parse(jobCards.Output);
              if (output && output.length > 0) {
                this.DashboardCount = output[0];
                this.DashboardCount.RealizationPercValue = (this.DashboardCount.RealizationPerc || 0) / 100;
                this.jchrs = this.DashboardCount.JCHours || 0;
                this.nonjchrs = this.DashboardCount.NonJCHours || 0;
              }

              this.httpClient.get<any>(this.global.HostedPath + "GetTechDashboardGraphCount?Employee_ID=" + this.global.UserDetails[0].Employee_IC, {
                headers: this.global.ApiGetHeaders
              }).subscribe({
                next: (graphRes: any) => {
                  try {
                    if (graphRes.StatusCode == 200) {
                      let val = JSON.parse(graphRes.Output);
                      this.Graphdata = [];
                      if (val && val.length > 0) {
                        for (let i = 1; i <= 4; i++) {
                          this.Graphdata.push({
                            FromDate: val[0][`FromDate${i}`],
                            ToDate: val[0][`ToDate${i}`],
                            RealizationPerc: val[0][`RealizationPref${i}`],
                            BilledHours: val[0][`BilledHours${i}`],
                            WorkedHours: val[0][`WorkedHours${i}`]
                          });
                        }
                      }

                      // Delayed chart drawing to ensure DOM is updated after filter change
                      setTimeout(() => {
                        if (typeof google !== 'undefined' && google.visualization) {
                          try { this.drawLineChart(); } catch (e) { }
                          try { this.drawColumnChart(); } catch (e) { }
                        } else if (typeof google !== 'undefined' && google.charts) {
                          google.charts.setOnLoadCallback(() => {
                            try { this.drawLineChart(); } catch (e) { }
                            try { this.drawColumnChart(); } catch (e) { }
                          });
                        }

                        try { this.createHalfPieChart(); } catch (e) { }
                      }, 300);

                      this.Login_Notification();
                    } else {
                      this.global.ToastShow("Something went wrong, Pls try again later");
                    }
                  } catch (e) {
                  } finally {
                    this.global.LoadingHide();
                    if (refresher) refresher.target.complete();
                  }
                },
                error: (error) => {
                  this.global.LoadingHide();
                  if (refresher) refresher.target.complete();
                }
              });
            } else {
              this.global.ToastShow("Something went wrong, Pls try again later");
              this.global.LoadingHide();
              if (refresher) refresher.target.complete();
            }
          } catch (e) {
            this.global.LoadingHide();
            if (refresher) refresher.target.complete();
          }
        },
        error: (error) => {
          this.global.LoadingHide();
          if (refresher) refresher.target.complete();
        }
      });
    } else {
      this.global.ToastShow(this.global.NetworkMessage);
    }
  }


  //Refreshing the Current page
  doRefresh(val: any) {
    this.refreshDashboard(val);
  }

  //Displaying Line Chart
  drawLineChart() {

    const chartWidth = window.innerWidth * 0.9;
    const chartHeight = window.innerHeight * 0.4; // Updated from 0.5 to match ColumnChart

    var data = new google.visualization.DataTable();
    data.addColumn('string', 'Week');
    data.addColumn('number', 'Realization');
    data.addColumn({ type: 'string', role: 'annotation' });

    var LineChartData: any[] = [];
    let maxValue = 0;

    this.Graphdata.forEach((ele: any, index: number) => {

      let weekLabel = 'W' + (index + 1); //W1, W2, W3, W4
      let realizationPerc = Math.round(ele.RealizationPerc);

      if (realizationPerc > maxValue) {
        maxValue = realizationPerc;
      }

      let annotationText: string;

      if (realizationPerc > 100) {
        annotationText = '⭐' + realizationPerc + '%'; //Add colored icon for realization percentage greater than 0
      } else {
        annotationText = realizationPerc + '%';
      }

      LineChartData.push([weekLabel, realizationPerc, annotationText]);

    });

    data.addRows(LineChartData);

    var options = {
      //title: 'My Activity',
      //titleTextStyle: {
      //  fontSize: 18
      //},
      curveType: 'function',
      width: chartWidth,
      height: chartHeight,
      legend: 'none',
      pointSize: 5,
      series: {
        0: {
          color: '#3E3E3E',
          lineWidth: 2,
          pointSize: 1
        }
      },
      annotations: {
        textStyle: {
          fontSize: 10,
          color: 'black',
          bold: true,
          auraColor: 'white',
          opacity: 1.0,
        },
        boxStyle: {
          stroke: 'lightgrey',
          strokeWidth: 1,
          rx: 3,
          ry: 3,
          gradient: {
            color1: 'white',
            color2: 'white',
            x1: '0%',
            y1: '0%',
            x2: '100%',
            y2: '100%',
            useObjectBoundingBoxUnits: true
          }
        },
        stem: {
          length: 0,
          color: 'none'
        },
        alwaysOutside: true,
        annotationTextPosition: 'right',
      },
      vAxis: {
        title: "% Realization",
        titleTextStyle: {
          bold: true,
          fontSize: 11,
          italic: false
        },
        gridlines: {
          color: 'transparent',
          minSpacing: 10
        },
        textPosition: 'none',
        viewWindow: {
          min: 0,
          max: maxValue > 0 ? maxValue * 1.2 : 10
        }
      },
      hAxis: {
        textStyle: {
          bold: true,
          color: '#3E3E3E',
        },
        titleTextStyle: {
          bold: true,
          fontSize: 11,
          italic: false
        }
      }
    };

    var chart = new google.visualization.LineChart(document.getElementById('linechart_div'));
    chart.draw(data, options);

    function formatDate(date: any) {
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      let day = date.getDate().toString().padStart(2, '0');
      let month = monthNames[date.getMonth()];
      return `${month} ${day}`;
    }

    //Generating HTML content for the grid
    let gridContent = '';
    for (let i = 0; i < this.Graphdata.length; i += 2) {
      let firstDateRange = '';
      let secondDateRange = '';

      if (i < this.Graphdata.length) {
        let weekLabel = 'W' + (i + 1);
        let fromDate = new Date(this.Graphdata[i].FromDate);
        let toDate = new Date(this.Graphdata[i].ToDate);
        firstDateRange = `<span class="week-label">${weekLabel}:</span> ${formatDate(fromDate)} - ${formatDate(toDate)}`;
      }

      if (i + 1 < this.Graphdata.length) {
        let weekLabel = 'W' + (i + 2);
        let fromDate = new Date(this.Graphdata[i + 1].FromDate);
        let toDate = new Date(this.Graphdata[i + 1].ToDate);
        secondDateRange = `<span class="week-label">${weekLabel}:</span> ${formatDate(fromDate)} - ${formatDate(toDate)}`;
      }

      gridContent += `
      <ion-row class="LineRow">
        <ion-col size="6" class="LineCol">${firstDateRange}</ion-col>
        <ion-col size="6" class="LineCol">${secondDateRange}</ion-col>
      </ion-row>
    `;
    }

    //Set the innerHTML of the grid container
    const gridContainer = document.getElementById('grid_container');
    if (gridContainer) {
      gridContainer.innerHTML = gridContent;
    }

    var style = document.createElement('style');
    style.innerHTML = `
    .LineCol {
      white-space: nowrap; /* Prevent wrapping */
      display: inline-block;
      text-align: left;
      padding: 8px; /* Add some padding for better readability */
  }
  .LineRow {
      display: flex;
      align-items: center;
  }
      .week-label {
          font-weight: bold;
          min-width: 40px; /* Ensure consistent width for all week labels */
          display: inline-block;
          text-align: right; /* Align week labels to the right */
          padding-right: 10px; /* Add spacing between the week label and the date range */}
          `;

    //document.head.appendChild(style);

  }

  onSlideScroll(event: any) {
    const scrollLeft = event.target.scrollLeft;
    const width = event.target.clientWidth;
    this.activeSlide = Math.round(scrollLeft / width);
  }

  //Displaying Column Chart
  drawColumnChart() {
    const chartWidth = window.innerWidth * 0.9; // 90% of window width to fit slide
    const chartHeight = window.innerHeight * 0.4; // 40% of window height

    var data = new google.visualization.DataTable();
    data.addColumn('string', 'Week');
    data.addColumn('number', 'Worked');
    data.addColumn({ type: 'string', role: 'style' });
    //data.addColumn({ type: 'number', role: 'annotation' });
    data.addColumn({ type: 'string', role: 'annotation' }); //Changed to string to prevent comma formatting
    data.addColumn('number', 'Billed');
    data.addColumn({ type: 'string', role: 'style' });
    //data.addColumn({ type: 'number', role: 'annotation' });
    data.addColumn({ type: 'string', role: 'annotation' }); //Changed to string to prevent comma formatting


    var ColumnChartData: any[] = [];

    this.Graphdata.forEach((ele: any, index: number) => {
      let weekLabel = 'W' + (index + 1);
      let workedHours = Math.round(ele.WorkedHours);
      let billedHours = Math.round(ele.BilledHours);

      // let workedHours = 1234;
      // let billedHours = 5678;
      ColumnChartData.push([weekLabel, workedHours, 'color: #294785;', workedHours.toString(), billedHours, 'color: #e33239;', billedHours.toString()]);
    });

    data.addRows(ColumnChartData);

    var options = {
      'width': chartWidth,
      'height': chartHeight,
      legend: {
        position: 'top', alignment: 'end', textStyle: {
          bold: true,
          fontSize: 12,
          color: '#3E3E3E'
        }
      },
      //legend: { position: 'none' }, //Remove legends
      annotations: {
        textStyle: {
          color: 'white',
          fontSize: 10,
          bold: true
        },
        stem: {
          length: 0
        },
      },
      series: {
        0: {
          color: '#294785',
          annotations: {
            textStyle: { color: '#294785' }
          }
        },
        1: {
          color: '#e33239',
          annotations: {
            textStyle: { color: '#e33239' }
          }
        }
      },
      vAxis: {
        title: "Realization",
        titleTextStyle: {
          bold: true,
          fontSize: 11,
          italic: false
        },
        gridlines: {
          color: 'transparent'
        },
        textPosition: 'none',
        viewWindow: {
          min: 0,
          max: this.getMaxValue(), //Use a function to calculate the max value
        }
      },
      hAxis: {
        gridlines: {
          color: 'transparent'
        },
        textStyle: {
          bold: true,
        }
      },
    };

    var modelchart = new google.visualization.ColumnChart(document.getElementById('columnchart_div'));
    modelchart.draw(data, options);

    //Update date references in a grid format
    //var dateReferencesDiv = document.getElementById('grid_container1');
    //dateReferencesDiv.innerHTML = '';

    function formatDate(date: any) {
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      let day = date.getDate().toString().padStart(2, '0');
      let month = monthNames[date.getMonth()];
      return `${month} ${day}`;
    }

    let gridContent = '';
    for (let i = 0; i < this.Graphdata.length; i += 2) {
      let firstDateRange = '';
      let secondDateRange = '';

      if (i < this.Graphdata.length) {
        let weekLabel = 'W' + (i + 1);
        let fromDate = new Date(this.Graphdata[i].FromDate);
        let toDate = new Date(this.Graphdata[i].ToDate);
        firstDateRange = `<span class="week-label">${weekLabel}:</span> ${formatDate(fromDate)} - ${formatDate(toDate)}`;
      }

      if (i + 1 < this.Graphdata.length) {
        let weekLabel = 'W' + (i + 2);
        let fromDate = new Date(this.Graphdata[i + 1].FromDate);
        let toDate = new Date(this.Graphdata[i + 1].ToDate);
        secondDateRange = `<span class="week-label">${weekLabel}:</span> ${formatDate(fromDate)} - ${formatDate(toDate)}`;
      }

      gridContent += `
            <ion-row class="CustomRow">
                <ion-col size="6" class="CustomCol">${firstDateRange}</ion-col>
                <ion-col size="6" class="CustomCol">${secondDateRange}</ion-col>
            </ion-row>
        `;
    }

    //Set the innerHTML of the grid container
    //dateReferencesDiv.innerHTML = gridContent;

    var style = document.createElement('style');
    style.innerHTML = `
      .CustomCol {
            white-space: nowrap; /* Prevent wrapping */
            display: inline-block;
            text-align: left;
            padding: 8px; /* Add some padding for better readability */
        }
        .CustomRow {
            display: flex;
            align-items: center;
        }

        .week-label {
            font-weight: bold;
            min-width: 40px; /* Ensure consistent width for all week labels */
            display: inline-block;
            text-align: right; /* Align week labels to the right */
            padding-right: 10px; /* Add spacing between the week label and the date range */
        }
    `;

    //document.head.appendChild(style);
  }

  //To get Max Value to viewWindow of Charts
  getMaxValue() {
    const maxValue = Math.max(...this.Graphdata.map((ele: any) => Math.round(ele.WorkedHours)), ...this.Graphdata.map((ele: any) => Math.round(ele.BilledHours)));
    return maxValue > 0 ? maxValue + (maxValue * 0.2) : 10;
  }

  //Creating HalfPieChart
  createHalfPieChart() {

    let GraphData: any;
    let GraphLabels: any;
    let GraphColor: any;

    if (this.DashboardCount.JCHours == 0 && this.DashboardCount.NonJCHours == 0) {
      GraphData = [this.DashboardCount.JCHours, this.DashboardCount.NonJCHours];
      GraphLabels = ['JC Hours', 'Non-JC Hours'];
      GraphColor = ['#9BDD3D', '#FB6F75'];
      this.isHalfGraphDisplay = false;
    }
    else if (this.DashboardCount.JCHours > 0 && this.DashboardCount.NonJCHours > 0) {
      GraphData = [this.DashboardCount.JCHours, this.DashboardCount.NonJCHours];
      GraphLabels = ['JC Hours', 'Non-JC Hours'];
      GraphColor = ['#9BDD3D', '#FB6F75'];
      this.isHalfGraphDisplay = true;
      setTimeout(() => {
        this.JcNonJCGraph(GraphLabels, GraphData, GraphColor);
      }, 100);
    }
    else if (this.DashboardCount.JCHours > 0 && this.DashboardCount.NonJCHours == 0) {
      GraphData = [this.DashboardCount.JCHours];
      GraphLabels = ['JC Hours'];
      GraphColor = ['#9BDD3D'];
      this.isHalfGraphDisplay = true;
      setTimeout(() => {
        this.JcNonJCGraph(GraphLabels, GraphData, GraphColor);
      }, 100);
    }
    else if (this.DashboardCount.JCHours == 0 && this.DashboardCount.NonJCHours > 0) {
      GraphData = [this.DashboardCount.NonJCHours];
      GraphLabels = ['Non-JC Hours'];
      GraphColor = ['#FB6F75'];
      this.isHalfGraphDisplay = true;
      setTimeout(() => {
        this.JcNonJCGraph(GraphLabels, GraphData, GraphColor);
      }, 100);
    }
    else if (this.DashboardCount.JCHours < 0 || this.DashboardCount.NonJCHours < 0) {
      GraphData = [this.DashboardCount.JCHours, this.DashboardCount.NonJCHours];
      GraphLabels = ['JC Hours', 'Non-JC Hours'];
      GraphColor = ['#9BDD3D', '#FB6F75'];
      this.isHalfGraphDisplay = false;
    }

  }

  //JC and NonJc Graph
  JcNonJCGraph(GraphLabels: any, GraphData: any, GraphColor: any) {

    const canvas = this.halfPieChart.nativeElement;
    const ctx = canvas.getContext('2d');

    const totalValue = GraphData.reduce((acc: any, val: any) => acc + val, 0);

    //Determine if minimum segment size percentage should be applied
    const shouldApplyMinSegmentSize = GraphData.some((value: any) => value < totalValue * 0.05);

    //Adjust data to enforce minimum segment size if necessary
    const adjustedData = GraphData.map((value: any) => {
      if (shouldApplyMinSegmentSize && value < totalValue * 0.05) {
        const minSegmentSize = (10 / 100) * totalValue; //Minimum segment value as a percentage (5%)
        return value < minSegmentSize ? minSegmentSize : value;
      }
      return value;
    });

    const adjustedTotal = adjustedData.reduce((acc: any, val: any) => acc + val, 0);
    const finalData = adjustedData.map((value: any) => (value / adjustedTotal) * totalValue);

    //Create the Chart
    const existingChart = Chart.getChart(canvas);
    if (existingChart) {
      existingChart.destroy();
    }

    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: GraphLabels,
        datasets: [{
          data: finalData,
          backgroundColor: GraphColor,
          borderWidth: 0
        }]
      },
      options: {
        cutout: '50%',
        rotation: 270,
        circumference: 180,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1a1a1a',
            titleColor: '#fff',
            bodyColor: '#fff',
            padding: 10,
            cornerRadius: 6,
            displayColors: true,
            callbacks: {
              label: function (context: any) {
                const index = context.dataIndex;
                const originalValue = GraphData[index];
                const label = context.chart.data.labels[index];
                return ` ${label}: ${originalValue}%`;
              }
            }
          }
        }
      },
      plugins: [{
        id: 'datalabels-custom',
        afterDatasetsDraw: (chartInstance: any) => {
          const ctx = chartInstance.ctx;
          chartInstance.data.datasets.forEach((dataset: any, i: number) => {
            const meta = chartInstance.getDatasetMeta(i);
            if (!meta.hidden) {
              meta.data.forEach((element: any, index: number) => {
                const originalValue = GraphData[index];
                if (typeof originalValue === 'number' && originalValue > 0) {
                  // In Chart.js 4, use element.getProps for coordinates
                  const { x, y, startAngle, endAngle, outerRadius } = element.getProps(['x', 'y', 'startAngle', 'endAngle', 'outerRadius'], true);
                  const midAngle = startAngle + (endAngle - startAngle) / 2;

                  const textRadius = outerRadius * 0.75;
                  const labelX = x + textRadius * Math.cos(midAngle);
                  const labelY = y + textRadius * Math.sin(midAngle);

                  ctx.save();
                  ctx.fillStyle = '#083a81';
                  ctx.font = 'bold 12px HermesFB, sans-serif';
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.fillText(originalValue + '%', labelX, labelY);
                  ctx.restore();
                }
              });
            }
          });
        }
      }]
    });
  }

  //Creating LineChart
  createLineChart() {

    const canvas = this.LineChart.nativeElement;
    const ctx = canvas.getContext('2d');
    //const divElement = canvas.parentElement; //Get the parent <div> element

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ["A", "B", "C", "D", "E", "F"],
        datasets: [{
          label: 'My Activity',
          data: [65, 59, 80, 81, 56, 55, 40],
          fill: false,
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1
        }]
      },

    });

  }

  //Navigating to particular Work Status
  WorkStatusClick(val: string) {
    if (val == 'YTS') {
      this.router.navigate(['/styts']);
    } else if (val == 'WIP') {
      this.router.navigate(['/stwip']);
    } else if (val == 'Paused') {
      this.router.navigate(['/stpaused']);
    } else if (val == 'Completed') {
      this.router.navigate(['/stcompleted']);
    }
  }

  //For Displaying Filter - 'Action Sheet'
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
        this.refreshDashboard(undefined); // Assuming GetDashboardCount and GetDashboardGraph are part of refreshDashboard
      } else {
        this.global.ToastShow("Please select From date and To date");
      }
    } else {
      this.global.iscardOpen = !this.global.iscardOpen;
      const filter = this.global.FilterList.find((a: any) => a.id == this.SelectedFilter);
      this.SelectedFilterName = filter ? filter.name : '';
      this.refreshDashboard(undefined); // Assuming GetDashboardCount and GetDashboardGraph are part of refreshDashboard
    }
  }

  FilterResetClick() {
    this.SelectedFilter = "2";
    this.SelectedFilterName = "Last 7 Days";
    this.SearchFromDate = null;
    this.SearchToDate = null;
    this.global.FilterList.forEach((a: any) => a.isSelected = (a.id == "2"));
    this.refreshDashboard(undefined);
    this.global.iscardOpen = false;
  }


  //Navigating to  Realization Page
  RealizationClick() {
    this.router.navigate(['/strealization']);
  }

  //Navigating to NotificationPage
  NotificationClick() {
    this.router.navigate(['/notifications']);
  }
  async Login_Notification() {
    if (this.global.RealTimeNotificationAlertCount > 0 && this.global.isLoginNotificationShow == true) {
      this.global.IsAlertOpen = true;
      let alertMsg = this.global.AlertMessagesReadingCount > 1 ? 'Alerts' : 'Alert';
      let notifyMsg = this.global.NotificationMessagesReadingCount > 1 ? 'Notifications' : 'Notification';
      let message = `You have ${this.global.AlertMessagesReadingCount} ${alertMsg} and ${this.global.NotificationMessagesReadingCount} ${notifyMsg}`;

      const view = await this.alertService.confirm(message, 'Notification', 'View', 'Cancel');

      this.global.IsAlertOpen = false;
      this.global.isLoginNotificationShow = false;

      if (view) {
        this.router.navigate(['/notifications']);
      }
    }
  }


}
// End of file
