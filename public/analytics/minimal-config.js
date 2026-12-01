export const preferenceKey = 'analytics_opt_out_v3';
const legacyPreference = 'site_analytics_consent_v2';
const migrationKey = 'minimal_analytics_migrated_v3';
export const sites = {
  welldoneproduct: {
    domain: 'welldoneproduct.com', gtm: 'GTM-KBPB7VQS', ga: 'G-0NEL155BYK',
    legacyMixpanelCookie: 'mp_d1a2e99cf7a1e9c1a0a8dcaeb81ce33e_mixpanel',
    formId: 'consultation', campaign: 'wd_traffic', creative: 'web_app',
  },
  ontie: {
    domain: 'ontie.ai', gtm: 'GTM-PJVDRCFC', ga: 'G-QV16X8XBL8',
    legacyMixpanelCookie: 'mp_41e48e7de3546f918697008f682df89b_mixpanel',
    formId: 'ontie_contact', campaign: 'ontie_traffic', creative: 'company_knowledge',
  },
};

export function siteForHost(host) {
  return Object.entries(sites).find(([, site]) => host === site.domain || host === 'www.' + site.domain);
}

function cookies(name) {
  return document.cookie.split(';').map(pair => pair.trim())
    .filter(pair => pair.startsWith(name + '=')).map(pair => pair.slice(name.length + 1));
}

export function readPreference() {
  try {
    const stored = localStorage.getItem(preferenceKey);
    const values = cookies(preferenceKey);
    if (stored === 'true' || values.includes('true')) return 'denied';
    if (stored === 'false' || values.includes('false')) return 'allowed';
    return cookies(legacyPreference).includes('denied') ? 'denied' : 'allowed';
  } catch {
    return 'unavailable';
  }
}

export function savePreference(denied, site) {
  const value = String(denied);
  // The two marketing sites never share their preference. Keep the old cookie for app callers.
  try {
    if (site) {
      const options = '; Path=/; SameSite=Lax; Secure';
      document.cookie = preferenceKey + '=; Max-Age=0' + options;
      document.cookie = preferenceKey + '=' + value + '; Max-Age=31536000; Domain=' + site.domain + options;
    }
    localStorage.setItem(preferenceKey, value);
    return localStorage.getItem(preferenceKey) === value && (!site || cookies(preferenceKey).includes(value));
  } catch {
    return false;
  }
}

export function migrateDenial(site) {
  try {
    if (readPreference() === 'denied' && localStorage.getItem(preferenceKey) !== 'true') {
      savePreference(true, site);
    }
  } catch {
    // A blocked browser stays disabled through readPreference.
  }
}

export function clearVendors(site) {
  const names = ['_ga', '_ga_' + site.ga.slice(2).replaceAll('-', '_'), site.legacyMixpanelCookie];
  for (const key of names) {
    document.cookie = key + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
    if (siteForHost(location.hostname)) {
      document.cookie = key + '=; Max-Age=0; Path=/; SameSite=Lax; Secure; Domain=' + site.domain;
    }
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
  }
}

export function clearLegacy(brand, site) {
  try {
    if (localStorage.getItem(migrationKey) === 'true') return true;
    const attribution = 'wdp_attr_v1_' + brand;
    const qa = 'wdp_qa_v1_' + brand;
    for (const store of [localStorage, sessionStorage]) {
      const keys = Array.from({ length: store.length }, (_, index) => store.key(index));
      for (const key of keys) {
        if (key === qa || key === attribution || key === attribution + '_sent' ||
            key === attribution + '_origin_v2' ||
            (key && key.startsWith(attribution + '_qa_'))) {
          store.removeItem(key);
        }
      }
    }
    document.cookie = attribution + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
    if (siteForHost(location.hostname)) {
      document.cookie = attribution + '=; Max-Age=0; Path=/; SameSite=Lax; Secure; Domain=' + site.domain;
    }
    clearVendors(site);
    localStorage.setItem(migrationKey, 'true');
    return localStorage.getItem(migrationKey) === 'true';
  } catch {
    return false;
  }
}
