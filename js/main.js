/* =========================================================
   main.js — navigation, scrollspy, typing, modals, contact form
   ========================================================= */

(function () {
  'use strict';

  const { reduce, $, $$ } = window.PJ;

  /* ---------- EmailJS Configuration ---------- */

  const EMAILJS_CONFIG = {
    serviceId: 'service_ah81qdb',
    templateId: 'template_s05v3cy',
    publicKey: 'aGn5mawJI2EbQIjmG'
  };

  /* ---------- toast ---------- */

  let toastTimer;

  function toast(msg) {
    const t = $('#toast');

    if (!t) return;

    t.textContent = msg;
    t.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      t.classList.remove('show');
    }, 2600);
  }

  /* ---------- modals ---------- */

  let lastFocus = null;

  function openModal(dlg, trigger) {
    if (!dlg) return;

    lastFocus = trigger || document.activeElement;

    if (!dlg.open) {
      dlg.showModal
        ? dlg.showModal()
        : dlg.setAttribute('open', '');
    }

    requestAnimationFrame(() => {
      dlg.classList.add('show');
    });

    document.documentElement.classList.add('modal-open');
  }

  function closeModal(dlg) {
    if (!dlg || !dlg.open) return;

    dlg.classList.remove('show');

    const done = () => {
      if (dlg.close) {
        dlg.close();
      } else {
        dlg.removeAttribute('open');
      }

      document.documentElement.classList.remove('modal-open');

      if (lastFocus && lastFocus.focus) {
        lastFocus.focus();
      }
    };

    reduce ? done() : setTimeout(done, 220);
  }

  function wireModal(dlg) {
    dlg.addEventListener('click', (e) => {
      if (
        e.target === dlg ||
        e.target.closest('[data-close]') ||
        e.target.closest('[data-close-link]')
      ) {
        closeModal(dlg);
      }
    });

    dlg.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeModal(dlg);
    });
  }

  $$('dialog.modal').forEach(wireModal);

  window.PJ.openModal = openModal;
  window.PJ.closeModal = closeModal;
  window.PJ.toast = toast;

  /* ---------- projects ---------- */

  const GENERAL =
    'Detailed per-site test records are not listed in the resume. The activities below describe the general testing work Pooja performs across the 20+ websites she has tested.';

  const COMMON = [
    'Functional testing of pages, forms and navigation',
    'Responsive checks across desktop, tablet and mobile',
    'Cross-browser checks on Chrome, Edge and Firefox',
    'Identifying, documenting and re-testing defects'
  ];

  const PROJECTS = {
    smf: {
      no: 'Project 01',
      title: 'SMF',
      url: '',   /* paste the website link here, e.g. 'https://example.com' */
      cat: 'Healthcare Website Testing',
      intro: 'Manual testing of a healthcare website.',
      note: GENERAL,
      list: COMMON,
      lt: 'General testing activities'
    },

    kkcth: {
      no: 'Project 02',
      title: 'KKCTH',
      url: '',   /* paste the website link here, e.g. 'https://example.com' */
      cat: 'Healthcare Website Testing',
      intro: 'Manual testing of a healthcare website.',
      note: GENERAL,
      list: COMMON,
      lt: 'General testing activities'
    },

    smmch: {
      no: 'Project 03',
      title: 'Sri Muthukumaran Medical College & Hospital',
      url: '',   /* paste the website link here, e.g. 'https://example.com' */
      cat: 'Medical and Education Website Testing',
      intro: 'Manual testing of a medical college and hospital website.',
      note: GENERAL,
      list: COMMON,
      lt: 'General testing activities'
    },

    admin: {
      no: 'Project 04',
      title: 'Healthcare Admin Panel Testing',
      url: '',   /* paste the website link here, e.g. 'https://example.com' */
      cat: 'Admin Workflow Validation',
      intro: 'Validation of admin-side workflows for a healthcare web application, as listed in the resume.',
      note: '',
      list: [
        'Admin workflow validation',
        'Functional and form validation',
        'Defect identification and reporting'
      ],
      lt: 'Testing focus'
    },

    framer: {
      no: 'Project 05',
      title: 'Framer Landing Pages',
      url: '',   /* paste the website link here, e.g. 'https://example.com' */
      cat: 'UI and Website Validation',
      intro: 'UI and website validation of landing pages built with Framer, as listed in the resume.',
      note: '',
      list: [
        'UI and layout validation',
        'Responsive checks across devices',
        'Content and link verification'
      ],
      lt: 'Testing focus'
    }
  };

  $$('[data-project]').forEach(b => {
    b.addEventListener('click', () => {
      const p = PROJECTS[b.dataset.project];

      if (!p) return;

      $('#pmNo').textContent = p.no;
      $('#pmTitle').textContent = p.title;
      $('#pmCat').textContent = p.cat;
      $('#pmIntro').textContent = p.intro;

      const linkWrap = $('#pmLinkWrap');
      if (p.url) {
        linkWrap.href = p.url;
        $('#pmLink').textContent = p.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
        linkWrap.hidden = false;
      } else {
        linkWrap.hidden = true;
      }
      $('#pmNote').textContent = p.note;
      $('#pmNoteWrap').hidden = !p.note;
      $('#pmListTitle').textContent = p.lt;

      $('#pmList').innerHTML = p.list.map(i => `
        <li>
          <svg class="ic">
            <use href="#i-check-circle"/>
          </svg>
          ${i}
        </li>
      `).join('');

      openModal($('#projectModal'), b);
    });
  });

  /* ---------- resume ---------- */

  $$('[data-open-resume]').forEach(b => {
    b.addEventListener('click', () => {
      const f = $('#resumeFrame');

      if (f && !f.getAttribute('src')) {
        f.setAttribute('src', f.dataset.src);
      }

      openModal($('#resumeModal'), b);
    });
  });

  /* ---------- scrolling ---------- */

  const root = document.documentElement;
  const header = $('#siteHeader');

  try {
    history.scrollRestoration = 'manual';
  } catch (e) {
    /* ignore */
  }

  if (!location.hash) {
    scrollTo(0, 0);
  }

  let anim = 0;
  let navLock = false;
  let lockTimer = 0;

  const stopAnim = () => {
    if (anim) {
      cancelAnimationFrame(anim);
      anim = 0;
    }
  };

  ['wheel', 'touchstart', 'keydown', 'mousedown']
    .forEach(ev => {
      addEventListener(ev, () => {
        if (anim) {
          stopAnim();
          navLock = false;
        }
      }, { passive: true });
    });

  function scrollToY(y, done) {
    stopAnim();

    const max =
      document.documentElement.scrollHeight - innerHeight;

    y = Math.max(0, Math.min(y, max));

    const from = scrollY;
    const dist = y - from;

    if (reduce || Math.abs(dist) < 2) {
      scrollTo(0, y);
      done && done();
      return;
    }

    const dur = Math.min(
      1100,
      380 + Math.abs(dist) * 0.12
    );

    const t0 = performance.now();

    const ease = (t) =>
      t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);

      scrollTo(0, from + dist * ease(t));

      if (t < 1) {
        anim = requestAnimationFrame(tick);
      } else {
        anim = 0;
        scrollTo(0, y);
        done && done();
      }
    };

    anim = requestAnimationFrame(tick);
  }

  function goTo(id) {
    const el = document.getElementById(id);

    if (!el) return;

    const y = id === 'home'
      ? 0
      : el.getBoundingClientRect().top +
        scrollY -
        header.offsetHeight +
        1;

    navLock = true;

    setActive(OWNER[id] || id);

    clearTimeout(lockTimer);

    scrollToY(y, () => {
      lockTimer = setTimeout(() => {
        navLock = false;
        spy();
      }, 120);
    });
  }

  /* ---------- mobile navigation ---------- */

  const drawer = $('#navDrawer');
  const overlay = $('#navOverlay');
  const toggle = $('#navToggle');
  const closeBtn = $('#navClose');

  let lockY = 0;

  const isOpen = () =>
    root.classList.contains('nav-open');

  function openDrawer() {
    if (isOpen()) return;

    lockY = scrollY;

    root.style.setProperty(
      '--lock-top',
      -lockY + 'px'
    );

    root.classList.add('nav-open');

    drawer.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');

    setTimeout(() => {
      const a =
        $('#drawerLinks a.active') ||
        $('#drawerLinks a');

      a && a.focus();
    }, 60);
  }

  function closeDrawer(restoreFocus = true) {
    if (!isOpen()) return;

    root.classList.remove('nav-open');
    root.style.removeProperty('--lock-top');

    scrollTo(0, lockY);

    drawer.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');

    if (restoreFocus) {
      toggle.focus({ preventScroll: true });
    }
  }

  toggle.addEventListener('click', () => {
    isOpen() ? closeDrawer() : openDrawer();
  });

  closeBtn.addEventListener('click', () => {
    closeDrawer();
  });

  overlay.addEventListener('click', () => {
    closeDrawer();
  });

  addEventListener('resize', () => {
    if (innerWidth >= 1024) {
      closeDrawer(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer();
      return;
    }

    if (e.key !== 'Tab') return;

    const f = $$('a[href], button', drawer)
      .filter(n => n.offsetParent !== null);

    const first = f[0];
    const last = f[f.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (
      !e.shiftKey &&
      document.activeElement === last
    ) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ---------- navigation links ---------- */

  $$('[data-nav], [data-nav-home]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id =
        (a.getAttribute('href') || '').slice(1);

      if (!id) return;

      e.preventDefault();

      if (isOpen()) {
        closeDrawer(false);
      }

      goTo(id);
    });
  });

  /* ---------- active navigation ---------- */

  const links = $$('a[data-nav]');

  let current = '';

  function setActive(id) {
    if (id === current) return;

    current = id;

    links.forEach(a => {
      const on =
        a.getAttribute('href') === '#' + id;

      a.classList.toggle('active', on);

      if (on) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  const OWNER = {
    stats: 'home',
    tools: 'lab',
    'responsive-lab': 'lab',
    workspace: 'lab'
  };

  const ids = [
    'home',
    'stats',
    'about',
    'expertise',
    'process',
    'lab',
    'tools',
    'responsive-lab',
    'workspace',
    'experience',
    'projects',
    'contact'
  ];

  const secs = ids
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const atBottom = () =>
    innerHeight + scrollY >=
    document.documentElement.scrollHeight - 6;

  function spy() {
    if (navLock || isOpen()) return;

    if (atBottom()) {
      setActive('contact');
      return;
    }

    const line =
      header.offsetHeight + innerHeight * 0.3;

    let cur = secs[0].id;

    secs.forEach(s => {
      if (s.getBoundingClientRect().top <= line) {
        cur = s.id;
      }
    });

    setActive(OWNER[cur] || cur);
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (navLock || isOpen()) return;

      entries.forEach(en => {
        if (en.isIntersecting && !atBottom()) {
          setActive(
            OWNER[en.target.id] || en.target.id
          );
        }
      });
    }, {
      rootMargin: '-35% 0px -60% 0px',
      threshold: 0
    });

    secs.forEach(s => io.observe(s));
  }

  let tick = false;

  addEventListener('scroll', () => {
    if (!tick) {
      tick = true;

      requestAnimationFrame(() => {
        tick = false;

        if (!navLock && !isOpen()) {
          if (atBottom()) {
            setActive('contact');
          } else if (scrollY < 40) {
            setActive('home');
          }
        }
      });
    }
  }, { passive: true });

  spy();

  /* ---------- other in-page anchors ---------- */

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');

    if (
      !a ||
      a.matches(
        '[data-nav], [data-nav-home], .f-links a, .skip-link'
      )
    ) return;

    const id = a.getAttribute('href').slice(1);

    if (!id || !document.getElementById(id)) return;

    e.preventDefault();

    a.hasAttribute('data-close-link')
      ? setTimeout(() => goTo(id), 280)
      : goTo(id);
  });

  /* ---------- back to top and footer ---------- */

  const toTop = (e) => {
    e.preventDefault();
    goTo('home');
  };

  $('#toTop').addEventListener('click', toTop);
  $('#footerTop').addEventListener('click', toTop);

  $$('.f-links a').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);

      if (document.getElementById(id)) {
        e.preventDefault();
        goTo(id);
      }
    });
  });

  $('#year').textContent = new Date().getFullYear();

  /* ---------- typing animation ---------- */

  const typed = $('#typed');

  if (typed && !reduce) {
    const words = [
      'Manual QA Tester',
      'Software Test Engineer',
      'Web Application Tester',
      'Quality Assurance Professional',
      'Playwright & SQL Skilled Tester'
    ];

    let w = 0;
    let c = words[0].length;
    let del = true;

    const step = () => {
      const word = words[w];

      if (del) {
        c--;

        typed.textContent = word.slice(0, c);

        if (c === 0) {
          del = false;
          w = (w + 1) % words.length;
        }

        setTimeout(step, 40);

      } else {
        c++;

        typed.textContent = words[w].slice(0, c);

        if (c === words[w].length) {
          del = true;
          setTimeout(step, 1700);
        } else {
          setTimeout(step, 75);
        }
      }
    };

    setTimeout(step, 2200);
  }

  /* =========================================================
     CONTACT FORM — EMAILJS INTEGRATION
     ========================================================= */

  const EMAIL = 'poojajayachandran1@gmail.com';

  const form = $('#contactForm');

  /* ---------- form validation ---------- */

  const rules = {
    cName: (v) =>
      v.trim().length >= 2
        ? ''
        : 'Please enter your name (at least 2 characters).',

    cEmail: (v) =>
      /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v.trim())
        ? ''
        : 'Please enter a valid email address.',

    cSubject: (v) =>
      v.trim().length >= 3
        ? ''
        : 'Please enter a subject (at least 3 characters).',

    cMessage: (v) =>
      v.trim().length >= 10
        ? ''
        : 'Please write a message (at least 10 characters).'
  };

  function check(id) {
    const el = document.getElementById(id);

    const msg = rules[id](el.value);

    $('#' + id + 'Err').textContent = msg;

    el.closest('.field').classList.toggle(
      'invalid',
      !!msg
    );

    el.setAttribute('aria-invalid', !!msg);

    return !msg;
  }

  Object.keys(rules).forEach(id => {
    const el = document.getElementById(id);

    el.addEventListener('blur', () => {
      check(id);
    });

    el.addEventListener('input', () => {
      if (
        el.closest('.field').classList.contains('invalid')
      ) {
        check(id);
      }
    });
  });

  /* ---------- send email ---------- */

  let sending = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (sending) return;

    const st = $('#contactStatus');

    // Validate all fields
    const bad = Object.keys(rules)
      .filter(id => !check(id));

    if (bad.length) {
      st.textContent =
        'Please fix the highlighted fields.';

      st.className = 'form-status bad';

      document.getElementById(bad[0]).focus();

      return;
    }

    const submitBtn =
      form.querySelector('button[type="submit"]');

    const originalContent = submitBtn.innerHTML;

    // Collect visitor details
    const formData = {
      name: $('#cName').value.trim(),
      email: $('#cEmail').value.trim(),
      subject: $('#cSubject').value.trim(),
      message: $('#cMessage').value.trim()
    };

    try {
      sending = true;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      st.textContent = 'Sending your message...';
      st.className = 'form-status';

      // Check EmailJS configuration
      if (
        !window.emailjs ||
        Object.values(EMAILJS_CONFIG)
          .some(v => v.startsWith('YOUR_'))
      ) {
        throw new Error(
          'Email service is not configured.'
        );
      }

      // Send email using EmailJS
      await window.emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        formData,
        {
          publicKey: EMAILJS_CONFIG.publicKey
        }
      );

      // Success message
      st.textContent =
        'Message sent successfully! Thank you for reaching out.';

      st.className = 'form-status ok';

      // Clear form after successful submission
      form.reset();

      toast('Message sent successfully!');

    } catch (error) {
      console.error('EmailJS error:', error);

      st.textContent =
        'Unable to send your message. Please try again or contact me directly by email.';

      st.className = 'form-status bad';

    } finally {
      sending = false;

      submitBtn.disabled = false;
      submitBtn.innerHTML = originalContent;
    }
  });

  /* ---------- copy email ---------- */

  $('#copyEmail').addEventListener('click', async () => {
    const s = $('#copyStatus');

    try {
      await navigator.clipboard.writeText(EMAIL);

    } catch (_) {
      const t = document.createElement('textarea');

      t.value = EMAIL;
      t.style.position = 'fixed';
      t.style.opacity = '0';

      document.body.appendChild(t);

      t.select();

      let ok = false;

      try {
        ok = document.execCommand('copy');
      } catch (__) {
        /* ignore */
      }

      t.remove();

      if (!ok) {
        s.textContent =
          'Copy not available — please select the address manually.';

        return;
      }
    }

    s.textContent = 'Email address copied.';

    toast('Email address copied');

    setTimeout(() => {
      s.textContent = '';
    }, 2500);
  });

})();
