// v3.2. This module never loads a vendor or reads a form.
const events = new Set([
  'page_view', 'content_view', 'consultation_cta_click', 'consultation_form_view',
  'consultation_form_start', 'consultation_form_error', 'generate_lead',
]);
export const visitKey = brand => 'minimal_visit_v3_' + brand;
const idle = 30 * 60 * 1000;
const lifetime = 24 * 60 * 60 * 1000;
const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const attributionKeys = ['st_source', 'st_medium', 'st_campaign', 'st_content', 'origin_content_id'];
const eventKeys = ['page_path', 'page_type', 'content_id', 'form_id', 'cta_location', 'error_code'];

export function storedVisit(storage, brand, now = Date.now()) {
  const raw = storage.getItem(visitKey(brand));
  if (!raw) return null;
  let state;
  try { state = JSON.parse(raw); } catch { return null; }
  return state?.v === 3 && uuidPattern.test(state.gaId) && uuidPattern.test(state.mpId) &&
    state.gaId !== state.mpId && Number.isFinite(state.started) && Number.isFinite(state.last) &&
    state.started <= state.last && state.last <= now && now - state.last < idle &&
    now - state.started < lifetime && state.attr && state.seen ? state : null;
}

export function createMinimalAnalytics({ brand, storage, emit, uuid, now = Date.now,
  enabled = false, isOptedOut = () => false, approved = {}, landing = {} }) {
  if (!['welldoneproduct', 'ontie'].includes(brand)) throw new Error('Unknown brand');
  const key = visitKey(brand);
  const clean = (field, value) => typeof value === 'string' && approved[field]?.includes(value) ? value : undefined;
  function allowed(source, keys) {
    return Object.fromEntries(keys.map(field => [field, clean(field, source[field])]).filter(([, value]) => value !== undefined));
  }
  let first = true;

  function track(name, input = {}) {
    if (!enabled || !events.has(name) || isOptedOut()) return false;
    try {
      const props = allowed(input, eventKeys);
      if (!props.page_path || !props.page_type || (name === 'content_view' && !props.content_id)) return false;
      if ((name.startsWith('consultation_') || name === 'generate_lead') && !props.form_id) return false;
      if (name === 'consultation_cta_click' && !props.cta_location) return false;
      if (name === 'consultation_form_error' && !props.error_code) return false;
      if (name === 'generate_lead' && input.persisted !== true) return false;

      const time = now();
      let visit = storedVisit(storage, brand, time);
      const hadVisit = storage.getItem(key) !== null;
      const incoming = allowed(landing, attributionKeys);
      const newExternalEntry = first && landing.isExternalEntry && JSON.stringify(visit?.attr) !== JSON.stringify(incoming);
      if (!visit || newExternalEntry) {
        const attr = (first && !hadVisit) || newExternalEntry ? incoming : { st_source: 'direct', st_medium: 'none' };
        visit = { v: 3, started: time, last: time, gaId: uuid(), mpId: uuid(), attr, seen: {} };
      }
      first = false;
      const once = name === 'generate_lead'
        ? JSON.stringify([name, props.form_id])
        : JSON.stringify([name, props.page_path, props.form_id, props.content_id, props.cta_location, props.error_code]);
      if (visit.seen[once]) {
        visit.last = time;
        storage.setItem(key, JSON.stringify(visit));
        return false;
      }
      visit.last = time;
      visit.seen[once] = true;
      const value = JSON.stringify(visit);
      storage.setItem(key, value);
      if (storage.getItem(key) !== value || isOptedOut()) return false;
      emit({
        event: 'minimal_funnel_v3',
        minimal: {
          allowed: true,
          name,
          props: { schema_version: '3.0', brand, site_area: 'marketing', ...allowed(visit.attr, attributionKeys), ...props },
          ga_client_id: visit.gaId,
          mp_distinct_id: visit.mpId,
          session_started: Math.floor(visit.started / 1000),
        },
      });
      return true;
    } catch {
      return false;
    }
  }

  return { track, clear() { try { storage.removeItem(key); } catch {} }, storageKey: key };
}
