import { installMinimalAnalytics } from './minimal-runtime.js';

const pages = {
  '/': { type: 'home' },
  '/services/web-app': { type: 'service' },
  '/services/enterprise-system': { type: 'service' },
  '/services/modernization': { type: 'service' },
  '/services/ai-monitoring': { type: 'service' },
  '/services/ai-system': { type: 'service' },
  '/services/ax-automation': { type: 'service' },
  '/blog': { type: 'blog' }, '/portfolio': { type: 'portfolio' }, '/news': { type: 'news' },
  '/privacy': { type: 'privacy' },
};

function prepare(page) {
  for (const link of document.querySelectorAll('a[href="/#cta"],a[href="#cta"]')) {
    link.dataset.analyticsEvent = 'consultation_cta_click';
    link.dataset.analyticsFormId = 'consultation';
    link.dataset.analyticsCtaLocation = link.closest('header') ? 'header'
      : link.closest('footer') ? 'footer'
      : link.closest('.btn-hero-primary, [data-dark-hero]') ? 'hero'
      : page.type === 'blog_detail' ? 'blog_bottom' : 'service_mid';
  }
}

const routeReady = () => document.documentElement.dataset.analyticsRouteReady === 'true' ||
  document.body.classList.contains('ai-native-page');
const { analytics, showRoute } = installMinimalAnalytics({ brand: 'welldoneproduct', pages, prepare, fetchCatalog: true, routeReady });
window.wdpAnalytics = analytics;
document.addEventListener('wdp:route-committed', () => requestAnimationFrame(showRoute));
