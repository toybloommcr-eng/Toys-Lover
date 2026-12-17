export const GA_MEASUREMENT_ID = "G-X78KV39492";

export const GOOGLE_SITE_VERIFICATION = "ll7lm7GaGNWdn05PKSmNEYCYZ-ofl1klRNIXIDTlbEI";

export const CONSENT_STORAGE_KEY = "toybloom-analytics-consent";

export type ConsentChoice = "granted" | "denied";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Inline head snippet: Consent Mode v2 defaults to denied, then restores a saved Accept. */
export function consentBootstrapScript(): string {
  const key = JSON.stringify(CONSENT_STORAGE_KEY);
  const id = JSON.stringify(GA_MEASUREMENT_ID);
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied'
});
try {
  if (localStorage.getItem(${key}) === 'granted') {
    gtag('consent', 'update', { analytics_storage: 'granted' });
  }
} catch (e) {}
gtag('js', new Date());
gtag('config', ${id});
(function () {
  var s = document.createElement('script');
  s.async = true;
  s.id = 'gtag-src';
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ${id};
  document.head.appendChild(s);
})();
`.trim();
}

export function readConsentChoice(): ConsentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const value = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (value === "granted" || value === "denied") return value;
  } catch {
    /* private mode or blocked storage */
  }
  return null;
}

function clearAnalyticsCookies() {
  const expiry = "Max-Age=0; path=/";
  const host = window.location.hostname;
  const domains = ["", host, host.includes(".") ? `.${host}` : ""].filter(Boolean);
  document.cookie.split(";").forEach((part) => {
    const name = part.split("=")[0]?.trim();
    if (!name || !name.startsWith("_ga")) return;
    document.cookie = `${name}=; ${expiry}`;
    domains.forEach((domain) => {
      document.cookie = `${name}=; ${expiry}; domain=${domain}`;
    });
  });
}

export function applyConsentChoice(choice: ConsentChoice) {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    /* still update this page view's consent if storage is blocked */
  }
  window.gtag?.("consent", "update", { analytics_storage: choice });
  if (choice === "denied") clearAnalyticsCookies();
  window.dispatchEvent(new CustomEvent("toybloom-consent", { detail: choice }));
}
