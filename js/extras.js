/* extras.js — single LinkedIn setting + subtle hero tilt */
(function () {
  'use strict';
  /* >>> PUT POOJA'S REAL LINKEDIN URL HERE <<< */
  const LINKEDIN_URL = 'https://www.linkedin.com/in/pooja-j-6609252ab';
  document.querySelectorAll('[data-linkedin]').forEach(a => { a.href = LINKEDIN_URL; });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const photo = document.querySelector('.hero-photo .pj-photo');
  if (photo && !reduce && window.matchMedia('(hover: hover)').matches) {
    const box = photo.parentElement;
    box.addEventListener('mousemove', e => {
      const r = box.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      photo.style.transform = 'rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 7) + 'deg)';
    });
    box.addEventListener('mouseleave', () => { photo.style.transform = ''; });
  }
  /* pulse the timeline node currently in view */
  const nodes = document.querySelectorAll('.tl-node.sm');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('pulse', e.isIntersecting && e.intersectionRatio > .9)), { threshold: [0, .95], rootMargin: '-40% 0px -40% 0px' });
    nodes.forEach(n => io.observe(n));
  }
})();
