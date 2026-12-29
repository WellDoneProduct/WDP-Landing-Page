import { createMinimalAnalytics, storedVisit, visitKey } from './minimal-core.mjs';
import { clearLegacy, clearVendors, migrateDenial, preferenceKey, readPreference, savePreference, siteForHost, sites } from './minimal-config.js';
import { marketingValues, normalizeLanding } from './minimal-attribution.js';
import { bindAnalyticsDom } from './analytics-dom.js';

const statusChanged = 'analytics-v32:preference';
const framePath = '/analytics/minimal-transport.html';
const allowedValue = /^[a-zA-Z0-9_./-]{1,100}$/;
const control = '[data-analytics-privacy]';

export function installMinimalAnalytics({ brand, pages, prepare, fetchCatalog = false, routeReady }) {
  const site = sites[brand];
  const publicSite = siteForHost(location.hostname)?.[0] === brand ? site : undefined;
  const firstUrl = location.href;
  const firstReferrer = document.referrer;
  const navigationType = performance.getEntriesByType('navigation')[0]?.type;
  let catalog = pages;
  let core;
  let frame;
  let frameReady = false;
  let queue = [];
  let frameTimer;
  let release = false;
  let lockId;
  let releaseLock = () => {};
  let nextClaim = Promise.resolve();
  let suspended = false;
  let localDenied = false;
  let storageFailed = false;
  let epoch = 0;
  let boundPath;
  let cleanup = () => {};

  const currentPreference = () => localDenied ? 'denied' : readPreference();
  const readyToSend = () => release && !suspended && !storageFailed && currentPreference() === 'allowed';

  function status() {
    if (storageFailed) return '현재 페이지에서는 수집을 중단했습니다. 브라우저 설정 때문에 선택을 저장하지 못했습니다.';
    if (currentPreference() === 'unavailable') return '브라우저 저장 설정을 확인할 수 없어 현재 페이지에서는 수집하지 않습니다.';
    if (currentPreference() === 'denied') return '이 브라우저의 분석 수집: 거부됨';
    if (release) return '이 브라우저의 분석 수집: 사용 중';
    return '현재 이 사이트의 분석 수집은 비활성 상태입니다.';
  }

  function renderControls() {
    for (const section of document.querySelectorAll(control)) {
      const label = section.querySelector('[role="status"]');
      const button = section.querySelector('button');
      if (!label || !button) continue;
      const denied = currentPreference() === 'denied';
      label.textContent = status();
      button.textContent = denied && !storageFailed ? '분석 수집 다시 허용' : '분석 수집 거부';
      button.disabled = false;
    }
  }

  function closeFrame() {
    clearTimeout(frameTimer);
    frameReady = false;
    queue = [];
    if (!frame) return;
    // The loader and its queued vendor work live in this frame only.
    try { frame.contentWindow?.stopMinimalAnalytics?.(); } catch {}
    frame.remove();
    frame = undefined;
  }

  function reset(clearVisit) {
    epoch++;
    cleanup();
    cleanup = () => {};
    boundPath = undefined;
    closeFrame();
    releaseLock();
    releaseLock = () => {};
    lockId = undefined;
    if (clearVisit) {
      core?.clear();
      try { sessionStorage.removeItem(visitKey(brand)); clearVendors(site); } catch {}
      core = undefined;
    }
  }

  function claim(id) {
    if (lockId === id) return Promise.resolve(true);
    const claimedEpoch = epoch;
    releaseLock();
    lockId = undefined;
    return new Promise(resolve => {
      if (!navigator.locks?.request) {
        resolve(false);
        return;
      }
      navigator.locks.request('minimal-analytics:' + id, { ifAvailable: true }, lock => {
        if (!lock || claimedEpoch !== epoch || !readyToSend()) {
          resolve(false);
          return;
        }
        lockId = id;
        return new Promise(done => {
          releaseLock = done;
          resolve(true);
        });
      }).catch(() => resolve(false));
    });
  }

  function send(payload) {
    if (!readyToSend()) return;
    if (!frame) {
      frame = document.createElement('iframe');
      frame.hidden = true;
      frame.title = '웹사이트 이용 분석';
      frame.referrerPolicy = 'no-referrer';
      frame.src = framePath;
      document.body.append(frame);
      frameTimer = setTimeout(closeFrame, 5000);
    }
    if (frameReady) frame.contentWindow?.emitMinimalAnalytics?.(payload);
    else if (queue.length < 20) queue.push(payload);
  }

  window.addEventListener('message', event => {
    if (!frame || event.source !== frame.contentWindow || event.origin !== location.origin ||
        event.data?.type !== 'analytics-v32:ready' || !readyToSend()) return;
    clearTimeout(frameTimer);
    frameReady = true;
    for (const payload of queue.splice(0)) send(payload);
  });

  function buildCore(landing) {
    return createMinimalAnalytics({
      brand, storage: sessionStorage, uuid: () => crypto.randomUUID(), enabled: true,
      isOptedOut: () => !readyToSend(), approved: marketingValues(site, catalog), landing,
      emit(payload) {
        if (lockId === payload.minimal.ga_client_id) {
          send(payload);
          return;
        }
        const queuedEpoch = epoch;
        nextClaim = nextClaim.then(async () => {
          if (queuedEpoch !== epoch || !readyToSend()) return;
          if (await claim(payload.minimal.ga_client_id) && queuedEpoch === epoch) send(payload);
        }).catch(closeFrame);
      },
    });
  }

  function page() {
    const path = location.pathname;
    return Object.hasOwn(catalog, path) ? { path, ...catalog[path] } : undefined;
  }

  const analytics = {
    track(name, values = {}) {
      const current = page();
      if (!readyToSend() || !current) return false;
      return core?.track(name, {
        page_path: current.path, page_type: current.type, content_id: current.contentId,
        form_id: values.form_id, cta_location: values.cta_location, error_code: values.error_code,
      }) ?? false;
    },
    // The Sheets writer accepts only its existing v3 fields. Use a tagged
    // last_blog path for the editorial context of the CTA, never a raw URL.
    salesContext() {
      try {
        if (!readyToSend() || !core || !page() || brand !== 'welldoneproduct') return null;
        const visit = storedVisit(sessionStorage, brand);
        if (!visit || visit.gaId !== lockId) return null;
        const { st_source, st_medium } = visit.attr;
        const values = marketingValues(site, catalog);
        if (!values.st_source.includes(st_source) || !values.st_medium.includes(st_medium)) return null;
        const blog = path => typeof path === 'string' && /^\/blog\/[a-zA-Z0-9_.-]{1,80}$/.test(path) &&
          catalog[path]?.type === 'blog_detail' ? path : null;
        const first = blog(visit.firstBlog);
        const last = blog(visit.lastBlog);
        const qa = !!visit.readQA || visit.salesQA === true;
        return {
          brand, form_id: site.formId, st_source, st_medium,
          origin_content_id: first, origin_cta_location: last && 'last_blog:' + last,
          is_test: qa, qa_run_id: qa ? 'qa_wdp_20261208_final' : null,
        };
      } catch { return null; }
    },
    beginConsultation() {
      if (!readyToSend() || !core || !page()) return undefined;
      const startedEpoch = epoch;
      return receipt => {
        if (receipt?.saved !== true || startedEpoch !== epoch || !readyToSend()) return false;
        const current = page();
        if (!current) return false;
        return core.track('generate_lead', {
          page_path: current.path, page_type: current.type, form_id: site.formId, persisted: true,
        });
      };
    },
  };

  function showRoute() {
    renderControls();
    if (!routeReady() || !readyToSend() || !core) return;
    const current = page();
    if (current?.path === boundPath) return;
    boundPath = current?.path;
    cleanup();
    cleanup = () => {};
    if (!current) return;
    prepare(current);
    analytics.track('page_view');
    // Remember actual article visits, including A → B → A despite event deduplication.
    // These fields expire with the existing visit and are never forwarded to vendors.
    try {
      const visit = storedVisit(sessionStorage, brand);
      const qa = new URL(location.href).searchParams.get('qa_run_id') === 'wdp_20261208_final';
      if (visit && (qa || current.type === 'blog_detail')) {
        if (qa) visit.salesQA = true;
        if (current.type === 'blog_detail') {
          visit.firstBlog ||= current.path;
          visit.lastBlog = current.path;
        }
        sessionStorage.setItem(visitKey(brand), JSON.stringify(visit));
      }
    } catch { /* Storage restrictions must not block the form. */ }
    if (current.contentId) analytics.track('content_view');
    cleanup = bindAnalyticsDom(analytics);
  }

  async function activate(fresh = false) {
    if (!readyToSend() || core) return;
    const previousEpoch = epoch;
    try {
      // A cloned tab copies sessionStorage. Only the tab owning this visit may resume it.
      const existing = storedVisit(sessionStorage, brand);
      if (existing && !await claim(existing.gaId)) sessionStorage.removeItem(visitKey(brand));
      if (previousEpoch !== epoch || !readyToSend()) return;
      const initialUrl = new URL(fresh ? location.href : firstUrl);
      const initialPage = Object.hasOwn(catalog, initialUrl.pathname) ? catalog[initialUrl.pathname] : null;
      const landing = fresh ? { st_source: 'direct', st_medium: 'none' } :
        normalizeLanding({ href: initialUrl.href, referrer: firstReferrer, navigationType, initialPage, site });
      core = buildCore(landing);
      showRoute();
    } catch {
      release = false;
      reset(true);
      renderControls();
    }
  }

  function sync() {
    if (readPreference() !== 'allowed' || localDenied || storageFailed) reset(true);
    else if (!suspended) void activate(true);
    renderControls();
  }

  document.addEventListener('click', event => {
    if (!event.target.closest?.(control + ' button')) return;
    const denied = currentPreference() !== 'denied' || storageFailed;
    // Stop synchronously, including a submission that is currently in flight.
    localDenied = true;
    reset(true);
    storageFailed = !savePreference(denied, publicSite);
    localDenied = storageFailed;
    document.dispatchEvent(new Event(statusChanged));
  });
  document.addEventListener(statusChanged, sync);
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey || event.key === null) sync();
  });
  window.addEventListener('pagehide', () => { suspended = true; reset(false); core = undefined; });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    suspended = false;
    sync();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && currentPreference() !== 'allowed') sync();
  });

  async function initialize() {
    try {
      migrateDenial(publicSite);
      const migrated = clearLegacy(brand, site);
      if (currentPreference() !== 'allowed') reset(true);
      const response = await fetch('/api/analytics/status', { cache: 'no-store', credentials: 'same-origin', referrerPolicy: 'no-referrer' });
      if (!response.ok || (await response.json()).enabled !== true || !publicSite || !migrated ||
          !navigator.locks?.request) return;
      if (fetchCatalog) {
        const registry = await fetch('/analytics/catalog.json', { credentials: 'same-origin', referrerPolicy: 'no-referrer' });
        if (!registry.ok) return;
        const entries = Object.entries(await registry.json()).filter(([path, value]) =>
          path.startsWith('/') && !path.includes('//') && allowedValue.test(path) && allowedValue.test(value?.type) &&
          (!value.contentId || allowedValue.test(value.contentId)));
        catalog = { ...pages, ...Object.fromEntries(entries) };
      }
      release = true;
      await activate();
    } catch {
      // A deployment flag, storage or network failure must not affect consultation.
    } finally {
      renderControls();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else void initialize();
  return { analytics, showRoute };
}
