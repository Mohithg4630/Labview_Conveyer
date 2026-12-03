import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then((m) => m.LoginPage),
  },
  {
    path: 'welcome',
    loadComponent: () => import('./components/welcome/welcome.component').then((m) => m.WelcomePage),
  },
  {
    path: 'profile',
    loadComponent: () => import('./components/profile/profile.component').then((m) => m.ProfilePage),
  },
  {
    path: 'notifications',
    loadComponent: () => import('./components/notifications/notifications.component').then((m) => m.NotificationsPage),
  },
  {
    path: 'otpverification',
    loadComponent: () => import('./components/otpverifications/otpverifications.component').then((m) => m.OtpverificationPage),
  },
  {
    path: 'stdashboard',
    loadComponent: () => import('./pages/Technician/stdashboard/stdashboard.page').then((m) => m.StdashboardPage),
    data: { breadcrumb: 'Dashboard' }
  },
  {
    path: 'styts',
    loadComponent: () => import('./pages/Technician/stjclist/stjclist.page').then((m) => m.StJcListPage),
    data: { status: 'YTS', breadcrumb: 'Yet to Start' }
  },
  {
    path: 'stwip',
    loadComponent: () => import('./pages/Technician/stjclist/stjclist.page').then((m) => m.StJcListPage),
    data: { status: 'WIP', breadcrumb: 'Work in Progress' }
  },
  {
    path: 'stpaused',
    loadComponent: () => import('./pages/Technician/stjclist/stjclist.page').then((m) => m.StJcListPage),
    data: { status: 'Paused', breadcrumb: 'Paused' }
  },
  {
    path: 'stcompleted',
    loadComponent: () => import('./pages/Technician/stjclist/stjclist.page').then((m) => m.StJcListPage),
    data: { status: 'Completed', breadcrumb: 'Completed' }
  },
  {
    path: 'strealization',
    loadComponent: () => import('./pages/Technician/strealization/strealization.page').then((m) => m.StrealizationPage),
    data: { breadcrumb: 'Realization' }
  },
  {
    path: 'scdashboard',
    loadComponent: () => import('./pages/Supervior/KPI/scdashboard/scdashboard.page').then((m) => m.ScdashboardPage),
    data: { breadcrumb: 'Dashboard' }
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/Supervior/KPI/dashboard/dashboard.page').then((m) => m.DashboardPage),
    data: { breadcrumb: 'Dashboard' }
  },
  {
      path: 'realization',
      loadComponent: () => import('./pages/Supervior/KPI/commonkpi/commonkpi.page').then(m => m.CommonKpiPage),
      data: { kpiType: 'realization', breadcrumb: 'Realization' }
  },
  {
      path: 'productivity',
      loadComponent: () => import('./pages/Supervior/KPI/commonkpi/commonkpi.page').then(m => m.CommonKpiPage),
      data: { kpiType: 'productivity', breadcrumb: 'Productivity' }
  },
  {
      path: 'statistics',
      loadComponent: () => import('./pages/Supervior/KPI/statistics/statistics.page').then(m => m.StatisticsPage),
      data: { breadcrumb: 'Statistics' }
  },
  {
      path: 'utilization',
      loadComponent: () => import('./pages/Supervior/KPI/commonkpi/commonkpi.page').then(m => m.CommonKpiPage),
      data: { kpiType: 'utilization', breadcrumb: 'Utilization' }
  },
  {
    path: 'commonjclist',
    loadComponent: () => import('./pages/Supervior/JCStatus/commonjclist/commonjclist.page').then(m => m.CommonJcListPage),
    data: { breadcrumb: 'Job Cards' }
  },
  {
    path: 'commonjcdetails',
    loadComponent: () => import('./pages/Supervior/JCStatus/commonjcdetails/commonjcdetails.page').then(m => m.CommonJcDetailsPage),
    data: { breadcrumb: 'JC Details' }
  },
  {
    path: 'sesearch',
    loadComponent: () => import('./pages/Supervior/JCStatus/sesearch/sesearch.page').then(m => m.SesearchPage),
    data: { breadcrumb: 'Search' }
  },
  {
    path: 'sctechlog',
    loadComponent: () => import('./pages/Supervior/JCStatus/sctechlog/sctechlog.page').then(m => m.SctechlogPage),
    data: { breadcrumb: 'Tech Log' }
  },
  {
    path: 'sctechlist',
    loadComponent: () => import('./pages/Supervior/TechStatus/sctechlist/sctechlist.page').then(m => m.SctechlistPage),
    data: { breadcrumb: 'Technicians' }
  },
  {
    path: 'sctechavl',
    loadComponent: () => import('./pages/Supervior/TechStatus/sctechavl/sctechavl.page').then(m => m.SctechavlPage),
    data: { breadcrumb: 'Available' }
  },
  {
    path: 'sctechwipl',
    loadComponent: () => import('./pages/Supervior/TechStatus/sctechwipl/sctechwipl.page').then(m => m.SctechwiplPage),
    data: { breadcrumb: 'WIP' }
  },
  {
    path: 'sctechyts',
    loadComponent: () => import('./pages/Supervior/TechStatus/sctechyts/sctechyts.page').then(m => m.SctechytsPage),
    data: { breadcrumb: 'Yet to Start' }
  },
  {
    path: 'sctechpause',
    loadComponent: () => import('./pages/Supervior/TechStatus/sctechpause/sctechpause.page').then(m => m.SctechpausePage),
    data: { breadcrumb: 'Paused' }
  },
  {
    path: 'sctechpdetails',
    loadComponent: () => import('./pages/Supervior/TechStatus/sctechpdetails/sctechpdetails.page').then(m => m.SctechpdetailsPage),
    data: { breadcrumb: 'Pause Details' }
  },
  {
    path: 'sctechydetails',
    loadComponent: () => import('./pages/Supervior/TechStatus/sctechydetails/sctechydetails.page').then(m => m.SctechydetailsPage),
    data: { breadcrumb: 'YTS Details' }
  },
  {
    path: 'stjcdetails',
    loadComponent: () => import('./pages/Technician/stjcdetails/stjcdetails.page').then((m) => m.StjcdetailsPage),
    data: { breadcrumb: 'JC Details' }
  },
  {
    path: 'sependingjc',
    loadComponent: () => import('./pages/Technician/sependingjc/sependingjc.page').then((m) => m.SependingjcPage),
    data: { breadcrumb: 'Pending JC' }
  },
  {
    path: 'governance',
    loadComponent: () => import('./components/governance/governance.component').then((m) => m.GovernancePage),
    data: { breadcrumb: 'Governance' }
  },
  {
    path: 'changepassword',
    loadComponent: () => import('./components/changepassword/changepassword.component').then((m) => m.ChangepasswordPage),
    data: { breadcrumb: 'Change Password' }
  },
  {
    path: 'communication',
    loadComponent: () => import('./components/communication/communication.component').then((m) => m.CommunicationPage),
    data: { breadcrumb: 'Communication' }
  },
  // Add other routes as needed
];
