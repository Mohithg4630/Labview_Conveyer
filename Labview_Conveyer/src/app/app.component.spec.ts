import { BrowserModule } from '@angular/platform-browser';
import { ErrorHandler, NgModule } from '@angular/core';
import { IonicApp, IonicErrorHandler, IonicModule } from 'ionic-angular';
import { SplashScreen } from '@ionic-native/splash-screen';
import { StatusBar } from '@ionic-native/status-bar';
import { Network } from '@ionic-native/network';
import { Camera } from '@ionic-native/camera';
import { MyApp } from './app.component';
import { GlobalProvider } from '../providers/global/global';
import { HttpClientModule } from '@angular/common/http';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { SecureStorage } from '@ionic-native/secure-storage/ngx';
import { IonicStorageModule } from '@ionic/storage';

import { LoginPage } from '../pages/Shared/login/login';
import { WelcomePage } from '../pages/Shared/welcome/welcome';
import { HeaderPageModule } from '../pages/Shared/header/header.module';
import { DashboardPage } from '../pages/Supervisor/KPI/dashboard/dashboard';
import { UtilizationPage } from '../pages/Supervisor/KPI/utilization/utilization';
import { RealizationPage } from '../pages/Supervisor/KPI/realization/realization';
import { ProductivityPage } from '../pages/Supervisor/KPI/productivity/productivity';
import { SctechavlPage } from '../pages/Supervisor/TechStatus/sctechavl/sctechavl';
import { SctechwiplPage } from '../pages/Supervisor/TechStatus/sctechwipl/sctechwipl';
import { SctechytsPage } from '../pages/Supervisor/TechStatus/sctechyts/sctechyts';
import { SctechpausePage } from '../pages/Supervisor/TechStatus/sctechpause/sctechpause';
import { StatisticsPage } from '../pages/Supervisor/KPI/statistics/statistics';

import { StdashboardPage } from '../pages/Technician/stdashboard/stdashboard';
import { StrealizationPage } from '../pages/Technician/strealization/strealization';
import { StytsPage } from '../pages/Technician/styts/styts';
import { StwipPage } from '../pages/Technician/stwip/stwip';
import { StcompletedPage } from '../pages/Technician/stcompleted/stcompleted';
import { StpausedPage } from '../pages/Technician/stpaused/stpaused';
import { SependingjcPage } from '../pages/Technician/sependingjc/sependingjc';
import { FooterPageModule } from '../pages/Shared/footer/footer.module';
import { NotificationsPage } from '../pages/Shared/notifications/notifications';
import { CommunicationPage } from '../pages/Shared/communication/communication';
import { ProfilePage } from '../pages/Shared/profile/profile';
import { GovernancePage } from '../pages/Shared/governance/governance';
import { StjcdetailsPage } from '../pages/Technician/stjcdetails/stjcdetails';
import { SctechpdetailsPage } from '../pages/Supervisor/TechStatus/sctechpdetails/sctechpdetails';
import { SctechydetailsPage } from '../pages/Supervisor/TechStatus/sctechydetails/sctechydetails';
import { SctechlistPage } from '../pages/Supervisor/TechStatus/sctechlist/sctechlist';
import { ScdashboardPage } from '../pages/Supervisor/KPI/scdashboard/scdashboard';
import { OtpverificationPage } from '../pages/Shared/otpverification/otpverification';
import { ChangepasswordPage } from '../pages/Shared/changepassword/changepassword';

@NgModule({
  declarations: [
    MyApp,

    //Shared
    LoginPage,
    WelcomePage,
    NotificationsPage,
    CommunicationPage,
    ProfilePage,
    GovernancePage,
    OtpverificationPage,
    ChangepasswordPage,

    //Supervisor
    DashboardPage,
    ScdashboardPage,
    UtilizationPage,
    RealizationPage,
    ProductivityPage,
    SctechavlPage,
    SctechwiplPage,
    SctechytsPage,
    SctechydetailsPage,
    SctechpausePage,
    SctechpdetailsPage,
    SctechlistPage,
    StatisticsPage,

    //Technician
    StdashboardPage,
    StrealizationPage,
    SependingjcPage,
    StytsPage,
    StwipPage,
    StpausedPage,
    StcompletedPage,
    StjcdetailsPage
  ],
  imports: [
    BrowserModule,
    IonicModule.forRoot(MyApp),
    HttpClientModule,
    //Deeee
    IonicStorageModule.forRoot(),
    HeaderPageModule,
    FooterPageModule
  ],
  bootstrap: [IonicApp],
  entryComponents: [
    MyApp,

    //Shared
    LoginPage,
    WelcomePage,
    NotificationsPage,
    CommunicationPage,
    ProfilePage,
    GovernancePage,
    OtpverificationPage,
    ChangepasswordPage,

    //Supervisor
    DashboardPage,
    ScdashboardPage,
    UtilizationPage,
    RealizationPage,
    ProductivityPage,
    SctechavlPage,
    SctechwiplPage,
    SctechytsPage,
    SctechydetailsPage,
    SctechpausePage,
    SctechpdetailsPage,
    SctechlistPage,
    StatisticsPage,

    //Technician
    StdashboardPage,
    StrealizationPage,
    SependingjcPage,
    StytsPage,
    StwipPage,
    StpausedPage,
    StcompletedPage,
    StjcdetailsPage
  ],
  providers: [
    StatusBar,
    SplashScreen,
    { provide: ErrorHandler, useClass: IonicErrorHandler },
    GlobalProvider,
    Network,
    Camera,
    InAppBrowser,
    SecureStorage
  ]
})

export class AppModule { }
