(() => {
  const arrow = document.querySelector('.hero-arrow');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!arrow || reducedMotion.matches) return;

  function playArrow() {
    const animation = window.lottie.loadAnimation({
      container: arrow,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: '/home/scroll-down.json',
    });
    animation.addEventListener('DOMLoaded', () => arrow.classList.add('ready'));
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) animation.goToAndStop(0, true);
      else animation.play();
    });
  }

  // The splash may already be loading the player on the first visit.
  const src = '/vendor/lottie-light-5.13.0.min.js';
  const player = document.querySelector('script[src="' + src + '"]');
  if (window.lottie) playArrow();
  else if (player) player.addEventListener('load', playArrow, { once: true });
  else {
    const script = document.createElement('script');
    script.src = src;
    script.onload = playArrow;
    document.head.appendChild(script);
  }
})();

(() => {
  const list = document.getElementById('worklist');
  const button = document.getElementById('expandWork');
  const mobile = matchMedia('(max-width: 767px)');
  let expanded = false;
  function update() {
    const limit = mobile.matches ? 3 : 6;
    const remaining = list.children.length - limit;
    Array.from(list.children).forEach((card, index) => {
      card.hidden = !expanded && index >= limit;
    });
    button.hidden = remaining <= 0;
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? '프로젝트 접기' : '더보기';
  }
  button.addEventListener('click', () => {
    expanded = !expanded;
    update();
    const target = expanded ? list.children[mobile.matches ? 3 : 6] : button;
    if (!target.matches('a,button')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: expanded ? 'start' : 'center' });
  });
  mobile.addEventListener('change', update);
  update();
})();

(() => {
  const dock = document.querySelector('.consult-dock');
  const hero = document.getElementById('hero');
  const explore = document.querySelector('.hero-explore');
  const viewport = document.querySelector('.hero-viewport');
  const exploreBottom = parseFloat(getComputedStyle(explore).bottom);
  const contact = document.getElementById('cta');
  const mobile = matchMedia('(max-width: 767px)');
  function syncDock() {
    explore.hidden = viewport.getBoundingClientRect().bottom < innerHeight - exploreBottom;
    dock.hidden =
      !mobile.matches ||
      hero.getBoundingClientRect().bottom > 0 ||
      contact.getBoundingClientRect().top <= innerHeight;
  }
  window.addEventListener('scroll', syncDock, { passive: true });
  window.addEventListener('resize', syncDock);
  new ResizeObserver(syncDock).observe(document.querySelector('main'));
  syncDock();
})();

(() => {
  const strip = document.querySelector('.client-strip');
  const track = strip.querySelector('.client-track');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // One repeated row keeps the loop seamless. Only the original is announced.
  const repeat = track.firstElementChild.cloneNode(true);
  repeat.setAttribute('aria-hidden', 'true');
  function syncMotion() {
    if (reduced.matches) repeat.remove();
    else track.append(repeat);
    strip.classList.toggle('rolling', !reduced.matches);
  }
  reduced.addEventListener('change', syncMotion);
  syncMotion();
})();

// Follow native scrolling. The marker trails a fast wheel or touch gesture,
// while the text and the next stage stay anchored to the document.
(() => {
  const flow = document.querySelector('.process-flow');
  const marker = flow.querySelector('.process-marker');
  const stages = [...flow.querySelectorAll('.steps li')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const twoColumns = matchMedia('(min-width: 960px)');
  let frame = 0;
  let previousY = scrollY;
  let lastTime = 0;
  let lag = 0;
  let visible = false;

  function paint(now) {
    frame = 0;
    const mid = innerHeight / 2;
    const elapsed = Math.min(64, now - lastTime);
    const distance = scrollY - previousY;
    previousY = scrollY;
    lastTime = now;
    const limit = twoColumns.matches ? Math.min(86, mid * 0.23) : 0;
    lag = Math.max(-limit, Math.min(limit, lag + distance * 0.36)) * Math.exp(-elapsed / 110);
    if (Math.abs(lag) < 0.25) lag = 0;
    marker.style.setProperty('--lag', lag + 'px');
    marker.style.setProperty('--trail', String(lag));

    const positions = stages.map((stage) => stage.getBoundingClientRect());
    const trigger = innerHeight * 0.62;
    stages.forEach((stage, i) => {
      const { top, bottom } = positions[i];
      if (top <= trigger) stage.classList.add('is-open');
      stage.classList.toggle('is-current', top <= mid && bottom >= mid);
    });
    if (lag) queuePaint();
  }
  function queuePaint() {
    if (visible && !reduced.matches && !frame) frame = requestAnimationFrame(paint);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    lag = 0;
    previousY = scrollY;
    flow.classList.toggle('in-motion', !reduced.matches);
    if (visible && !reduced.matches) {
      window.addEventListener('scroll', queuePaint, { passive: true });
      queuePaint();
    } else {
      window.removeEventListener('scroll', queuePaint);
    }
  }
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      sync();
    },
    { rootMargin: '160px 0px' },
  ).observe(flow);
  window.addEventListener('resize', queuePaint);
  reduced.addEventListener('change', sync);
  sync();
})();

// Keep native details semantics, including keyboard activation and the no-JS fallback.
(() => {
  const items = [...document.querySelectorAll('#questions details')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const running = new WeakMap();

  function toggle(item, expand) {
    const answer = item.querySelector('.faq-answer');
    const start = item.open ? answer.getBoundingClientRect().height : 0;
    const opacity = item.open ? getComputedStyle(answer).opacity : 0;
    running.get(item)?.cancel();
    running.delete(item);
    item.classList.toggle('closing', !expand);
    item.open = true;
    const end = expand ? answer.getBoundingClientRect().height : 0;
    const finish = () => {
      item.open = expand;
      item.classList.remove('closing');
      running.delete(item);
    };
    if (reduced.matches || !answer.animate || start === end) {
      finish();
      return;
    }
    const motion = answer.animate(
      [
        { height: start + 'px', opacity },
        { height: end + 'px', opacity: expand ? 1 : 0 },
      ],
      {
        duration: expand ? 380 : 280,
        easing: expand ? 'cubic-bezier(.22,.7,.25,1)' : 'cubic-bezier(.4,0,.2,1)',
      },
    );
    running.set(item, motion);
    motion.onfinish = () => {
      if (running.get(item) === motion) finish();
    };
  }

  items.forEach((item) => {
    item.querySelector('summary').addEventListener('click', (event) => {
      event.preventDefault();
      const expand = !item.open || item.classList.contains('closing');
      if (expand) {
        for (const other of items) {
          if (other !== item && other.open && !other.classList.contains('closing')) toggle(other, false);
        }
      }
      toggle(item, expand);
    });
  });
})();
