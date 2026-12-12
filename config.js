/* ==========================================================================
   Northwind Systems — site configuration
   Replace the strings here to rebrand the site for another company.
   ========================================================================== */

window.SITE = {
  name: 'R E V E R L Y',
  shortName: 'Northwind',
  tagline: 'Build Imagination, engineered to last',
  founded: 1998,
  email: 'hello@northwindsystems.com',
  salesEmail: 'sales@northwindsystems.com',
  supportEmail: 'support@northwindsystems.com',
  phone: '+1 (503) 555-0142',
  address: {
    line1: '1400 NW Rivergate Way',
    city: 'Portland',
    region: 'OR',
    postal: '97209',
    country: 'United States',
  },
  hours: 'Mon–Fri, 08:00–18:00 Pacific',
};

/* --------------------------------------------------------------------------
   Cloud backend configuration.

   Fill these in from the values the cloud-service tool returns as
   `publicConfig` after the environment is activated, then reload the site:

     endpoint:        publicConfig.endpoint
     publishableKey:  publicConfig.publishableKey

   Until both are present the site runs in a clearly-labelled demo mode:
   accounts, inquiries and uploads are kept in this browser only. The login
   and contact pages display a banner saying so — nothing pretends to be
   saved to a server.
   -------------------------------------------------------------------------- */
window.CLOUD_CONFIG = {
  endpoint: '',
  publishableKey: '',
  oauthRelayBaseUrl: '',
};

/* Business rules enforced by both the UI and the database policies. */
window.APP_LIMITS = {
  uploadBytes: 10 * 1024 * 1024,
  uploadTypes: [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
  ],
  minPasswordLength: 8,
};
