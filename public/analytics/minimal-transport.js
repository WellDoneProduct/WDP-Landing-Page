import { preferenceKey, readPreference, siteForHost } from './minimal-config.js';

const match = siteForHost(location.hostname);

if (match && window.parent !== window) {
  const [brand, site] = match;
  const disableKey = 'ga-disable-' + site.ga;
  let enabled = false;
  let loader;
  const canSend = () => enabled && readPreference() === 'allowed';
  const sendBeacon = navigator.sendBeacon?.bind(navigator);
  const fetchRequest = window.fetch.bind(window);
  const xhrSend = XMLHttpRequest.prototype.send;

  // This frame handles analytics requests only. A preference change gates queued vendor work too.
  window.fetch = (...args) => canSend()
    ? fetchRequest(...args)
    : Promise.reject(new DOMException('Analytics disabled', 'AbortError'));
  if (sendBeacon) navigator.sendBeacon = (...args) => canSend() && sendBeacon(...args);
  XMLHttpRequest.prototype.send = function (body) {
    if (canSend()) return xhrSend.call(this, body);
    this.abort();
  };

  function stop() {
    enabled = false;
    window[disableKey] = true;
    loader?.remove();
    if (Array.isArray(window.dataLayer)) window.dataLayer.length = 0;
  }
  window.stopMinimalAnalytics = stop;

  window.addEventListener('storage', event => {
    if ((event.key === preferenceKey || event.key === null) && readPreference() !== 'allowed') stop();
  });
  window.addEventListener('pagehide', stop);

  window.emitMinimalAnalytics = entry => {
    if (entry?.event !== 'minimal_funnel_v3' ||
        entry.minimal?.props?.brand !== brand || readPreference() !== 'allowed') return;

    if (!loader) {
      enabled = true;
      window[disableKey] = false;
      window.dataLayer = [{ 'gtm.start': Date.now(), event: 'gtm.js' }];
      loader = document.createElement('script');
      loader.async = true;
      loader.referrerPolicy = 'no-referrer';
      loader.src = 'https://www.googletagmanager.com/gtm.js?id=' + site.gtm;
      document.head.append(loader);
    }
    if (canSend()) window.dataLayer.push(entry);
  };
  window.parent.postMessage({ type: 'analytics-v32:ready' }, location.origin);
}
