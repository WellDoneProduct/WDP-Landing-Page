// These listeners use registered attributes only. Field values and link URLs never enter an event.
export function bindAnalyticsDom(analytics) {
  const observed = new Map();

  const click = event => {
    const link = event.target.closest?.('[data-analytics-event="consultation_cta_click"]');
    if (link) analytics.track('consultation_cta_click', {
      form_id: link.dataset.analyticsFormId,
      cta_location: link.dataset.analyticsCtaLocation,
    });
  };
  const input = event => {
    const form = event.target.closest?.('[data-analytics-form]');
    if (form && event.isTrusted) analytics.track('consultation_form_start', { form_id: form.dataset.analyticsForm });
  };
  document.addEventListener('click', click);
  document.addEventListener('input', input);
  document.addEventListener('change', input);

  function clearTimers() {
    for (const timer of observed.values()) clearTimeout(timer);
    observed.clear();
  }
  const targets = [...document.querySelectorAll('[data-analytics-form-view]')];
  const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      clearTimeout(observed.get(target));
      observed.delete(target);
      if (!isIntersecting || intersectionRatio < 0.5 || document.visibilityState !== 'visible') continue;
      observed.set(target, setTimeout(() => {
        observed.delete(target);
        if (document.visibilityState === 'visible') analytics.track('consultation_form_view', {
          form_id: target.dataset.analyticsFormView,
        });
      }, 1000));
    }
  }, { threshold: [0, 0.5] }) : undefined;
  for (const target of targets) observer?.observe(target);
  const refresh = () => {
    clearTimers();
    if (document.visibilityState === 'visible') {
      for (const target of targets) {
        observer?.unobserve(target);
        observer?.observe(target);
      }
    }
  };
  document.addEventListener('visibilitychange', refresh);
  return () => {
    document.removeEventListener('click', click);
    document.removeEventListener('input', input);
    document.removeEventListener('change', input);
    document.removeEventListener('visibilitychange', refresh);
    observer?.disconnect();
    clearTimers();
  };
}
