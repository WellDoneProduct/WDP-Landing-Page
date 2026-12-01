import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { createMinimalAnalytics } from '../public/analytics/minimal-core.mjs';
import { marketingValues, normalizeLanding } from '../public/analytics/minimal-attribution.js';
import { sites } from '../public/analytics/minimal-config.js';

const site = sites.welldoneproduct;
const pages = { '/': {type:'home'}, '/blog/erp': {type:'blog_detail',contentId:'official-post'} };
const meta = 'https://www.welldoneproduct.com/?utm_source=instagram&utm_medium=paid_social&utm_campaign=wd_traffic&utm_content=web_app';
const home = { page_path: '/', page_type: 'home' };

function fixture() {
  let blocked = false;
  let time = 1_700_000_000_000;
  const data = new Map(), messages = [];
  const storage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  return {
    data, messages, storage, block: () => { blocked = true; }, advance: ms => { time += ms; },
    init: (landing, enabled = true) => createMinimalAnalytics({
      brand:'welldoneproduct', storage, uuid:randomUUID, now:()=>time, approved:marketingValues(site,pages),
      isOptedOut:()=>blocked, emit:message=>messages.push(message), enabled, landing,
    }),
  };
}

test('registered Meta attribution survives navigation and form success uses no receipt ID', () => {
  const f = fixture();
  const source = normalizeLanding({href:meta,referrer:'',navigationType:'navigate',site});
  const first = f.init(source);
  assert(first.track('page_view', home));
  assert(!f.init({st_source:'direct',st_medium:'none'}).track('page_view', home));
  assert(!first.track('generate_lead', {...home, form_id:site.formId, persisted:false}));
  assert(first.track('generate_lead', {...home, form_id:site.formId, persisted:true, event_id:'private-receipt', email:'lead@example.invalid'}));
  assert(!f.init().track('generate_lead', {...home, form_id:site.formId, persisted:true}));
  const [page,lead] = f.messages.map(message=>message.minimal);
  assert.equal(page.ga_client_id,lead.ga_client_id);
  assert.notEqual(lead.ga_client_id,lead.mp_distinct_id);
  assert.equal(lead.props.st_campaign,'wd_traffic');
  assert.equal(lead.props.st_content,'web_app');
  assert.doesNotMatch(JSON.stringify(lead),/private-receipt|example\.invalid|event_id|qa_run_id/);
});

test('unregistered query, referrer and path never become analytics data', () => {
  const f = fixture();
  const source = normalizeLanding({
    href:'https://www.welldoneproduct.com/?utm_source=one&email=lead@example.invalid&gclid=private-id',
    referrer:'https://example.invalid/lead@example.invalid',navigationType:'navigate',site,
  });
  const a = f.init(source);
  assert(!a.track('page_view',{...home,page_path:'/lead@example.invalid'}));
  assert(a.track('page_view',{...home,content_id:'privateuser'}));
  assert.deepEqual(source,{st_source:'direct',st_medium:'none',isExternalEntry:false});
  assert.doesNotMatch(JSON.stringify([...f.data.values(),...f.messages]),/example\.invalid|privateuser|gclid|private-id/);
});

test('refusal, a disabled release and inaccessible storage cannot publish', () => {
  const f = fixture();
  assert(!f.init({},false).track('page_view',home));
  f.storage.setItem = () => { throw new Error('storage blocked'); };
  assert(!f.init().track('page_view',home));
  f.block();
  assert(!f.init().track('page_view',home));
  assert.equal(f.messages.length,0);
});

test('visit expires after inactivity and does not retain the old attribution', () => {
  const f = fixture();
  const first = f.init(normalizeLanding({href:meta,referrer:'',navigationType:'navigate',site}));
  assert(first.track('page_view',home));
  f.advance(30*60*1000);
  assert(first.track('page_view',home));
  assert.notEqual(f.messages[0].minimal.ga_client_id,f.messages[1].minimal.ga_client_id);
  assert.equal(f.messages[1].minimal.props.st_source,'direct');
});

test('blog attribution uses the published CMS ID and does not consume an external content value', () => {
  const f = fixture();
  const page = pages['/blog/erp'];
  const first = f.init(normalizeLanding({
    href:'https://www.welldoneproduct.com/blog/erp?utm_content=private',
    referrer:'https://www.google.com/search?q=private',navigationType:'navigate',initialPage:page,site,
  }));
  assert(first.track('page_view',{page_path:'/blog/erp',page_type:page.type,content_id:page.contentId}));
  assert(f.init().track('consultation_form_view',{...home,form_id:site.formId}));
  assert.equal(f.messages[1].minimal.props.origin_content_id,'official-post');
  assert.equal(f.messages[1].minimal.props.st_medium,'organic');
  assert.doesNotMatch(JSON.stringify(f.messages),/private|google\.com/);
});
