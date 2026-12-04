export const environment = {
  production: true,
  apiConfig: {
    qa: {
      hostedPath: 'https://namptest.hcltechswnp.com/Eicher_QA/api/V3/Eicher/',
      hostedSapData: 'https://namptest.hcltechswnp.com/Eicher_QA/api/EicherTeam/EicherSAP/'
    },
    prod: {
        hostedPath: 'https://wps_prod.vecv.net/Workshop_Productivity/api/V3/Eicher/',
        hostedSapData: 'https://wps_prod.vecv.net/Workshop_Productivity/api/EicherTeam/EicherSAP/'
    },
    uat: {
      hostedPath: 'https://wps_prod.vecv.net/Workshop_Productivity_stg/api/V3/Eicher/',
      hostedSapData: 'https://wps_prod.vecv.net/Workshop_Productivity_stg//api/EicherTeam/EicherSAP/'
    },
    local: {
      hostedPath: 'http://localhost:64500/api/V3/Eicher/',
      hostedSapData: 'http://localhost:64500/api/EicherTeam/EicherSAP/'
    }
  }
};
