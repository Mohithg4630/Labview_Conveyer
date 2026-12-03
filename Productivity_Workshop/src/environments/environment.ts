// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  apiConfig: {
    qa: {
      hostedPath: 'https://namptest.hcltechswnp.com/Eicher_QA/api/V3/Eicher/',
      hostedSapData: 'https://namptest.hcltechswnp.com/Eicher_QA/api/EicherTeam/EicherSAP/'
    },
    prod: {
        hostedPath: 'https://wps_prod.vecv.net/Workshop_Productivity/api/V3/Eicher/',
        hostedSapData: 'https://wps_prod.vecv.net/Workshop_Productivity/api/EicherTeam/EicherSAP/'
    }
    ,uat: {
      hostedPath: 'https://wps_prod.vecv.net/Workshop_Productivity_stg/api/V3/Eicher/',
      hostedSapData: 'https://wps_prod.vecv.net/Workshop_Productivity_stg//api/EicherTeam/EicherSAP/'
    },
    local: {
      hostedPath: 'http://localhost:64500/api/V3/Eicher/',
      hostedSapData: 'http://localhost:64500/api/EicherTeam/EicherSAP/'
    }
  }
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
