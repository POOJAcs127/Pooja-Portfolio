/* =========================================================
   qa-demo.js — expertise cards, testing process workflow,
   browser previews, DevTools-inspired demo, AI-assisted flow.
   All data is sample content created for this portfolio.
   ========================================================= */
(function () {
  'use strict';
  const { reduce, $, $$ } = window.PJ;

  /* ---------- Expertise cards: tap / keyboard expand ---------- */
  function initExpertise() {
    $$('.xcard').forEach(card => {
      const btn = $('.xc-toggle', card);
      btn.addEventListener('click', () => {
        const open = card.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(open));
        $('span', btn).textContent = open ? 'Hide Details' : 'View Details';
      });
    });
  }

  /* ---------- Testing process ---------- */
  const k = (i) => `style="--k:${i}"`;
  const STAGES = [
    { t: 'Requirement Analysis', b: ['Understanding business requirements.', 'Reviewing expected application behavior.', 'Identifying testing scope.', 'Clarifying unclear requirements.'],
      v: () => `<div class="sv-doc"><p class="sv-title sv-item" ${k(0)}>REQ-12 · Appointment booking form</p><div class="sv-line sv-item" ${k(1)}></div><div class="sv-line sv-item" ${k(1)} style="width:80%;--k:1"></div>
        <p class="sv-title sv-item" ${k(2)} style="margin-top:.5rem;--k:2">Acceptance criteria</p>
        <div class="sv-ac" ${k(3)}>User can select a department</div><div class="sv-ac" ${k(4)}>Date cannot be in the past</div><div class="sv-ac" ${k(5)}>Email must be a valid address</div><div class="sv-ac" ${k(6)}>Confirmation is shown after submit</div></div>` },
    { t: 'Test Planning', b: ['Identifying features to test.', 'Selecting testing techniques.', 'Identifying browsers and devices.', 'Prioritizing important functionality.', 'General QA methodology — shown as an example, not a claim about an employer process.'],
      v: () => `<div class="sv-plan"><div class="sv-item" ${k(0)}><h5>Features</h5><span>Booking form</span><span>Navigation</span><span>Contact form</span></div>
        <div class="sv-item" ${k(1)}><h5>Techniques</h5><span>Functional</span><span>Regression</span><span>Responsive</span></div>
        <div class="sv-item" ${k(2)}><h5>Browsers &amp; devices</h5><span>Chrome</span><span>Firefox</span><span>Edge</span><span>Desktop</span><span>Tablet</span><span>Mobile</span></div>
        <div class="sv-item" ${k(3)}><h5>Priority</h5><span>High · Booking form</span><span>Medium · Navigation</span><span>Low · Footer links</span></div></div>` },
    { t: 'Test Scenario Creation', b: ['Identifying user journeys.', 'Preparing positive scenarios.', 'Preparing negative scenarios.', 'Identifying edge cases.'],
      v: () => `<div class="sv-tree"><span class="sv-root sv-item" ${k(0)}>Appointment booking form</span><div class="sv-branches">
        <div class="sv-branch pos sv-item" ${k(1)}><h5>Positive</h5><div class="sv-leaf sv-item" ${k(2)}>Valid details submit</div><div class="sv-leaf sv-item" ${k(3)}>Tomorrow's date accepted</div></div>
        <div class="sv-branch neg sv-item" ${k(2)}><h5>Negative</h5><div class="sv-leaf sv-item" ${k(3)}>Empty email rejected</div><div class="sv-leaf sv-item" ${k(4)}>Past date rejected</div></div>
        <div class="sv-branch edge sv-item" ${k(3)}><h5>Edge cases</h5><div class="sv-leaf sv-item" ${k(4)}>50-character name</div><div class="sv-leaf sv-item" ${k(5)}>Today's date</div></div></div></div>` },
    { t: 'Test Case Design', b: ['Creating test case IDs.', 'Defining preconditions.', 'Preparing test data.', 'Writing test steps.', 'Defining expected results.'],
      v: () => `<dl class="sv-tc"><div class="sv-item" ${k(0)}><dt>Test Case ID</dt><dd>TC_BOOK_001</dd></div><div class="sv-item" ${k(1)}><dt>Precondition</dt><dd>Booking page is open</dd></div>
        <div class="sv-item" ${k(2)}><dt>Test data</dt><dd>Department: Cardiology · Date: tomorrow</dd></div><div class="sv-item" ${k(3)}><dt>Steps</dt><dd>1. Select department 2. Pick date 3. Enter details 4. Submit</dd></div>
        <div class="sv-item" ${k(4)}><dt>Expected</dt><dd>Confirmation message is displayed</dd></div></dl>` },
    { t: 'Test Execution', b: ['Executing test cases manually.', 'Comparing expected and actual behavior.', 'Recording PASS and FAIL results.', 'Collecting relevant evidence.'],
      v: () => `<div class="sv-exec"><div class="hd"><span>Step</span><span>Expected</span><span>Actual</span><span>Result</span></div>
        <div class="sv-item" ${k(0)}><span>Open page</span><span>Page loads</span><span>Page loads</span><span class="chip pass">PASS</span></div>
        <div class="sv-item" ${k(1)}><span>Select department</span><span>Selected</span><span>Selected</span><span class="chip pass">PASS</span></div>
        <div class="sv-item" ${k(2)}><span>Enter past date</span><span>Error shown</span><span>No error</span><span class="chip fail">FAIL</span></div>
        <div class="sv-item" ${k(3)}><span>Submit valid form</span><span>Confirmation</span><span>Confirmation</span><span class="chip pass">PASS</span></div>
        <p class="sv-item muted-p" ${k(4)}>Evidence for the failed step would be attached to the defect.</p></div>` },
    { t: 'Defect Reporting', b: ['Identifying defects.', 'Writing clear descriptions.', 'Documenting reproduction steps.', 'Recording severity and priority.', 'Sharing relevant evidence with developers.'],
      v: () => `<div class="sv-bug"><div class="sv-item" ${k(0)}><b>Bug ID</b><span>BUG_DEMO_101 (sample)</span></div><div class="sv-item" ${k(1)}><b>Title</b><span>Past date accepted in booking form</span></div>
        <div class="sv-item" ${k(2)}><b>Severity</b><span><span class="chip warn">Major</span> &nbsp;Priority <span class="chip fail">High</span></span></div>
        <div class="sv-item" ${k(3)}><b>Steps</b><span>1. Open booking page 2. Choose yesterday's date 3. Submit</span></div>
        <div class="sv-item" ${k(4)}><b>Expected</b><span>Validation error is displayed</span></div><div class="sv-item" ${k(5)}><b>Actual</b><span>Form submits with no error</span></div></div>` },
    { t: 'Retesting', b: ['Verifying whether reported defects have been corrected.', 'Repeating the original reproduction steps.', 'Updating defect status.'],
      v: () => `<div class="sv-retest"><div class="sv-pills"><span class="sv-pill" style="--k:0">Fixed</span><span>→</span><span class="sv-pill" style="--k:1">Retest</span><span>→</span><span class="sv-pill" style="--k:2">Verified</span></div>
        <div class="sv-bug"><div class="sv-item" ${k(1)}><b>Repeat steps</b><span>Choose yesterday's date → Submit</span></div><div class="sv-item" ${k(2)}><b>Result</b><span><span class="chip pass">PASS</span> Validation error is now shown</span></div></div></div>` },
    { t: 'Regression Testing', b: ['Checking related functionality after bug fixes.', 'Ensuring existing features continue to work.'],
      v: () => `<div class="sv-reg">${['Booking form', 'Contact form', 'Navigation links', 'Search', 'Responsive layout', 'Footer links'].map((n, i) => `<div class="sv-item" ${k(i)}><svg class="ic"><use href="#i-check"/></svg>${n}</div>`).join('')}</div>` },
    { t: 'Test Summary and Closure', b: ['Reviewing testing results.', 'Summarizing executed test cases.', 'Identifying remaining defects.', 'Communicating testing status.'],
      v: () => { const n = { e: 24, p: 21, f: 2, x: 1 }; return `<div class="sv-sum"><div class="nums sv-item" ${k(0)}><div><b>${n.e}</b><span>Executed</span></div><div><b>${n.p}</b><span>Passed</span></div><div><b>${n.f}</b><span>Failed</span></div><div><b>${n.x}</b><span>Pending</span></div></div>
        <div class="sv-item" ${k(1)}><h5>Execution progress (sample)</h5><div class="bar big"><span style="--w:${Math.round(n.p / n.e * 100)}%"></span></div></div>
        <div class="sv-item" ${k(2)}><h5>Remaining defects</h5><p class="muted-p" style="margin:0">1 open · 4 closed — status communicated to the team.</p></div></div>`; } }
  ];

  function initProcess() {
    const stepsEl = $('#procSteps');
    if (!stepsEl) return;
    const info = { no: $('#procNo'), title: $('#procTitleStage'), list: $('#procList'), visual: $('#procVisual') };
    let idx = 0;
    stepsEl.innerHTML = '<li class="ps-trk" aria-hidden="true"><span class="ps-track"><span class="ps-fill"></span></span></li>' + STAGES.map((s, i) =>
      `<li><button class="ps" type="button" data-i="${i}"><span class="ps-n">${i + 1}</span><span class="ps-l">${s.t}</span></button></li>`).join('');
    const btns = $$('.ps', stepsEl);

    function show(i, replayOnly) {
      idx = Math.max(0, Math.min(STAGES.length - 1, i));
      const s = STAGES[idx];
      btns.forEach((b, n) => {
        b.classList.toggle('active', n === idx);
        b.classList.toggle('done', n < idx);
        if (n === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      stepsEl.style.setProperty('--p', (idx / (STAGES.length - 1) * 100) + '%');
      if (!replayOnly) {
        info.no.textContent = 'Stage ' + String(idx + 1).padStart(2, '0') + ' of 09';
        info.title.textContent = s.t;
        info.list.innerHTML = s.b.map(t => `<li>${t}</li>`).join('');
      }
      info.visual.innerHTML = '';
      void info.visual.offsetWidth;
      info.visual.innerHTML = s.v();
      if (reduce) info.visual.querySelectorAll('*').forEach(e => { e.style.animation = 'none'; });
      $('#procPrev').disabled = idx === 0;
      $('#procNext').disabled = idx === STAGES.length - 1;
    }
    btns.forEach(b => b.addEventListener('click', () => show(+b.dataset.i)));
    $('#procPrev').addEventListener('click', () => show(idx - 1));
    $('#procNext').addEventListener('click', () => show(idx + 1));
    const replay = $('#procReplay'); // optional button: a missing one must not stop the script
    if (replay) replay.addEventListener('click', () => show(idx, true));
    show(0);
  }

  /* ---------- Browser previews (illustrative) ---------- */
  function initBrowsers() {
    const tabs = $$('#bTabs [role="tab"]');
    if (!tabs.length) return;
    const checks = $('#bChecks');
    $$('li', checks).forEach((li, i) => li.style.setProperty('--i', i));
    const run = () => { checks.classList.remove('go'); void checks.offsetWidth; checks.classList.add('go'); };
    const select = (tab, focus) => {
      tabs.forEach(t => { const on = t === tab; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      $('#bName').textContent = tab.dataset.b;
      $('#bPanel').setAttribute('aria-labelledby', tab.id);
      if (focus) tab.focus();
      run();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const n = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i + tabs.length - 1) % tabs.length : null;
        if (n !== null) { e.preventDefault(); select(tabs[n], true); }
      });
    });
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((en) => { if (en[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: .4 }) : null;
    if (io) io.observe(checks); else run();
  }

  /* ---------- DevTools-inspired demo ---------- */
  const DT = [
    { key: 'header', tag: 'header', attrs: '' },
    { key: 'h1', tag: 'h4', attrs: ' class="title"' },
    { key: 'p', tag: 'p', attrs: '' },
    { key: 'button', tag: 'a', attrs: ' class="btn"' }
  ];
  function initDevTools() {
    const page = $('#dtPage');
    if (!page) return;
    const tree = $('#dtTree');
    tree.innerHTML = '<li class="static">&lt;<span class="tg">div</span> <span class="at">class</span>=<span class="vl">"page"</span>&gt;</li>' + DT.map(d =>
      `<li role="option" data-el="${d.key}" tabindex="0" style="margin-left:14px" aria-selected="false">&lt;<span class="tg">${d.tag}</span>${d.attrs.replace(/(\w+)="([^"]*)"/, '<span class="at">$1</span>=<span class="vl">"$2"</span>')}&gt;</li>`).join('');
    let current = null;
    const px = (v) => Math.round(parseFloat(v) || 0);

    function inspect(key) {
      current = key;
      const el = page.querySelector(`[data-el="${key}"]`), cs = getComputedStyle(el), r = el.getBoundingClientRect();
      $$('[data-el]', page).forEach(n => n.classList.toggle('selected', n === el));
      $$('li[data-el]', tree).forEach(n => n.setAttribute('aria-selected', String(n.dataset.el === key)));
      const d = DT.find(x => x.key === key);
      $('#dtSel').textContent = d.tag + (d.attrs ? d.attrs.replace(/ class="([^"]*)"/, '.$1') : '');
      $('#dtCss').textContent = `display: ${cs.display};\nfont-size: ${cs.fontSize};\ncolor: ${cs.color};\nbackground-color: ${cs.backgroundColor};\nwidth: ${Math.round(r.width)}px;\nheight: ${Math.round(r.height)}px;`;
      const s = (p) => ['Top', 'Right', 'Bottom', 'Left'].map(sd => px(cs[p + sd + (p === 'border' ? 'Width' : '')])).join(' ');
      $('#dtBox').innerHTML = `<div class="bm"><div class="m"><span>margin ${s('margin')}</span><div class="b"><span>border ${s('border')}</span><div class="p"><span>padding ${s('padding')}</span><div class="c">${Math.round(r.width)} × ${Math.round(r.height)}</div></div></div></div></div>`;
    }
    const names = { 100: 'Desktop', 768: 'Tablet', 390: 'Mobile' };
    function setViewport(v) {
      const pct = { 100: '100%', 768: '72%', 390: '40%' }[v];
      page.style.setProperty('--w', pct);
      setTimeout(() => {
        $('#dtDim').textContent = `${names[v]} preset · sample page ${Math.round(page.getBoundingClientRect().width)}px wide (scaled preview)`;
        if (current) inspect(current);
      }, reduce ? 0 : 480);
    }
    $$('[data-el]', page).forEach(n => {
      n.addEventListener('click', (e) => { e.preventDefault(); inspect(n.dataset.el); });
      n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inspect(n.dataset.el); } });
    });
    $$('li[data-el]', tree).forEach(n => {
      n.addEventListener('click', () => inspect(n.dataset.el));
      n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inspect(n.dataset.el); } });
    });
    $('#dtDevice').addEventListener('change', (e) => setViewport(e.target.value));
    inspect('h1'); setViewport('100');
  }

  /* Elements / Styles / Computed tabs of the DevTools demo */
  function initDtTabs() {
    const bar = $('.dt-tabbar');
    if (!bar) return;
    const tabs = $$('span', bar);
    const panes = [$('#dtTree'), $('.dt-styles'), $('#dtBox')]; // tree, styles, box model
    const shows = [[0, 1, 2], [1], [2]];                       // panes visible for each tab
    bar.setAttribute('role', 'tablist');
    const select = (n, focus) => {
      tabs.forEach((t, i) => {
        t.classList.toggle('on', i === n);
        t.setAttribute('aria-selected', String(i === n));
        t.tabIndex = i === n ? 0 : -1;
      });
      panes.forEach((p, i) => { if (p) p.style.display = shows[n].includes(i) ? '' : 'none'; });
      if (focus) tabs[n].focus();
    };
    tabs.forEach((t, i) => {
      t.setAttribute('role', 'tab');
      t.style.cursor = 'pointer';
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); return; }
        const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? tabs.length - 1 : 0;
        if (step) { e.preventDefault(); select((i + step) % tabs.length, true); }
      });
    });
    select(0);
  }

  /* ---------- AI-assisted flow ---------- */
  function initAI() {
    const items = $$('#aiFlow li'), note = $('#aiNote'), btn = $('#aiPlay');
    if (!btn) return;
    const notes = [
      'AI analysis scans the page and suggests places that might be wrong.',
      'Possible issues are listed — these are only suggestions at this point.',
      'I reproduce each suggestion by hand. Unconfirmed items are dropped.',
      'Only issues that reproduce manually become confirmed defects.',
      'The confirmed defect is documented with steps, expected and actual results.'
    ];
    let timer = 0;
    const set = (n) => { items.forEach((li, i) => li.classList.toggle('on', i <= n)); note.textContent = notes[n]; };
    btn.addEventListener('click', () => {
      clearInterval(timer);
      if (reduce) { set(items.length - 1); return; }
      let n = 0; items.forEach(li => li.classList.remove('on')); set(0);
      timer = setInterval(() => { n++; if (n >= items.length) { clearInterval(timer); return; } set(n); }, 1300);
    });
  }

  // run each section on its own, so an error in one cannot disable the others
  [initExpertise, initProcess, initBrowsers, initDevTools, initDtTabs, initAI].forEach(init => {
    try { init(); } catch (err) { console.error(init.name + ' failed:', err); }
  });
})();
