// Preserve existing advertised campaign values without collecting arbitrary URL data.
const creativesFor = site => site.domain === 'welldoneproduct.com'
  ? ['web_app', 'system', 'modernization', 'ai_management']
  : [site.creative];

const searchSources = new Map([
  ['google.com', 'google'], ['www.google.com', 'google'], ['www.google.co.kr', 'google'],
  ['bing.com', 'bing'], ['www.bing.com', 'bing'],
  ['search.naver.com', 'naver'], ['m.search.naver.com', 'naver'], ['search.daum.net', 'daum'],
]);
const instagram = new Set(['instagram.com', 'www.instagram.com', 'l.instagram.com']);

export function marketingValues(site, catalog) {
  return {
    page_path: Object.keys(catalog),
    page_type: [...new Set(Object.values(catalog).map(entry => entry.type))],
    content_id: Object.values(catalog).flatMap(entry => entry.contentId ? [entry.contentId] : []),
    origin_content_id: Object.values(catalog).flatMap(entry => entry.type === 'blog_detail' && entry.contentId ? [entry.contentId] : []),
    form_id: [site.formId],
    cta_location: ['header', 'footer', 'hero', 'blog_bottom', 'service_mid', 'body',
      'pricing_start', 'pricing_standard', 'pricing_premium', 'pricing_enterprise'],
    error_code: ['validation', 'server', 'network'],
    st_source: ['direct', 'instagram', 'google', 'bing', 'naver', 'daum', 'newsletter'],
    st_medium: ['none', 'paid_social', 'organic', 'social', 'email'],
    st_campaign: [site.campaign, 'newsletter'],
    st_content: creativesFor(site),
  };
}

export function normalizeLanding({ href, referrer, navigationType, initialPage, site }) {
  const url = new URL(href);
  let refHost = '';
  try { refHost = new URL(referrer).hostname; } catch {}
  const sameSite = refHost === site.domain || refHost === 'www.' + site.domain || refHost === url.hostname;
  const navigation = navigationType === 'navigate' || !navigationType;
  const utm = ['source', 'medium', 'campaign', 'content'].map(key => url.searchParams.get('utm_' + key));
  let attr = { st_source: 'direct', st_medium: 'none' };
  let recognized = false;

  if (!sameSite && utm[0] === 'instagram' && utm[1] === 'paid_social' && utm[2] === site.campaign && creativesFor(site).includes(utm[3])) {
    attr = { st_source: 'instagram', st_medium: 'paid_social', st_campaign: site.campaign, st_content: utm[3] };
    recognized = true;
  } else if (!sameSite && utm[0] === 'newsletter' && utm[1] === 'email' && utm[2] === 'newsletter') {
    attr = { st_source: 'newsletter', st_medium: 'email', st_campaign: 'newsletter' };
    recognized = true;
  } else if (searchSources.has(refHost)) {
    attr = { st_source: searchSources.get(refHost), st_medium: 'organic' };
    recognized = true;
  } else if (instagram.has(refHost)) {
    attr = { st_source: 'instagram', st_medium: 'social' };
    recognized = true;
  }

  if (initialPage?.type === 'blog_detail' && initialPage.contentId) attr.origin_content_id = initialPage.contentId;
  return { ...attr, isExternalEntry: navigation && recognized };
}
