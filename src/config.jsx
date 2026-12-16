// Site-wide settings. Edit these before deploying.
  // Keep false until you have an approved AdSense publisher account and ad code.

const env = import.meta.env;

export const SITE = {
  name: 'ToolSphere',
  contactEmail: env.VITE_CONTACT_EMAIL || 'ehuzaifa16@gmail.com',
  updated: '30 November 2026',
  // Keep false until you have an approved AdSense publisher account and ad code.
  adsEnabled: env.VITE_ADS_ENABLED === 'true',   // env ki value text hoti hai, is liye 'true' se compare
};

export const API = {
  frankfurter: env.VITE_FRANKFURTER_URL || 'https://api.frankfurter.dev/v2',
  timeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 10000,
};