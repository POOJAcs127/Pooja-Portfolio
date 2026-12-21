/* =========================================================
   animations.js — intro, scroll reveal, counters, button
   sweep enhancer, scroll progress & timeline
   ========================================================= */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  root.classList.add('js-ready');

  /* ---------- Buttons: wrap content in 3 layers for the synchronized sweep ---------- */
  function enhanceButtons(scope = document) {
    $$('.btn:not(.enhanced)', scope).forEach(btn => {
      if (btn.classList.contains('btn-plain')) return;
      const layer = (cls, hidden) => {
        const s = document.createElement('span');
        s.className = cls;
        if (hidden) s.setAttribute('aria-hidden', 'true');
        return s;
      };
      const base = layer('btn-base'), sizer = layer('btn-sizer', true), over = layer('btn-over', true);
      Array.from(btn.childNodes).forEach(n => {
        sizer.appendChild(n.cloneNode(true));
        over.appendChild(n.cloneNode(true));
        base.appendChild(n);
      });
      btn.append(sizer, base, over);
      btn.classList.add('enhanced');
    });
  }

  /* ---------- Profile introduction ---------- */
  function initIntro() {
    const intro = $('#intro');
    const seen = root.classList.contains('intro-seen');
    if (!intro || seen) { if (intro) intro.remove(); root.classList.add('ready'); return; }

    let finished = false, timer = 0;
    // The intro is a fixed full-screen layer, so page scrolling is never locked (a stuck lock = unscrollable page).
    if (!location.hash) { try { history.scrollRestoration = 'manual'; } catch (e) {} window.scrollTo(0, 0); }
    const end = (instant) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      try { sessionStorage.setItem('pj-intro-seen', '1'); } catch (e) { /* storage unavailable */ }
      root.classList.add('ready');            // nav + hero reveal while the intro fades out
      if (instant || reduce) { intro.remove(); return; }
      intro.classList.add('leaving');
      setTimeout(() => intro.remove(), 750);
    };
    $('#introSkip').addEventListener('click', () => end(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') end(false); });
    // 0–2100ms: photo + details reveal (CSS), 2300–3000ms: fade into the portfolio
    timer = setTimeout(() => end(false), reduce ? 1200 : 2300);
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => io.observe(el));
  }

  /* ---------- Counters ---------- */
  function initCounters() {
    const counters = $$('.count');
    const run = (el) => {
      const target = parseFloat(el.dataset.target) || 0;
      const suffix = el.dataset.suffix || '';
      if (reduce) { el.textContent = target + suffix; return; }
      const start = performance.now(), dur = 1500;
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!('IntersectionObserver' in window)) { counters.forEach(run); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(c => io.observe(c));
  }

  /* ---------- Scroll-linked: progress, to-top, timeline ---------- */
  function initScroll() {
    const bar = $('#scrollBar'), toTop = $('#toTop'), fill = $('#tlFill'), timeline = $('#timeline');
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = root.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      if (toTop) toTop.classList.toggle('show', y > 600);
      if (fill && timeline && !reduce) {
        const r = timeline.getBoundingClientRect();
        fill.style.transform = 'scaleY(' + Math.max(0, Math.min((window.innerHeight * 0.6 - r.top) / r.height, 1)) + ')';
      }
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  window.PJ = { reduce, enhanceButtons, $, $$ };

  enhanceButtons();
  initIntro();
  initReveal();
  initCounters();
  initScroll();
})();
