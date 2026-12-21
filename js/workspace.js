/* =========================================================
   workspace.js — QA Testing Workspace (sample data)
   Test cases run REAL JavaScript checks against the sample app
   below. The app contains two intentionally seeded bugs, so
   some tests genuinely fail. Nothing is randomly generated.
   ========================================================= */
(function () {
  'use strict';
  const { reduce, $, $$, enhanceButtons } = window.PJ;
  const ws = $('#ws');
  if (!ws) return;

  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sleep = (ms) => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const ymd = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* ---------- data ---------- */
  const SCEN = [
    { id: 'S1', name: 'Login functionality' }, { id: 'S2', name: 'Contact form' }, { id: 'S3', name: 'Appointment booking' },
    { id: 'S4', name: 'Website navigation & search' }, { id: 'S5', name: 'Responsive layout' }
  ];
  const T = (id, s, module, title, priority, type, pre, data, steps, expected) => ({ id, s, module, title, priority, type, pre, data, steps, expected, status: 'Pending', actual: '' });
  const tests = [
    T('TC_LOGIN_001', 'S1', 'Login', 'Valid credentials log the user in', 'High', 'Positive', 'Sample app is open', 'demo / Demo@123', ['Enter username', 'Enter password', 'Click Login'], 'Login successful'),
    T('TC_LOGIN_002', 'S1', 'Login', 'Wrong password is rejected', 'High', 'Negative', 'Sample app is open', 'demo / Wrong@123', ['Enter username', 'Enter wrong password', 'Click Login'], 'Invalid credentials'),
    T('TC_LOGIN_003', 'S1', 'Login', 'Empty fields show a required message', 'Medium', 'Negative', 'Sample app is open', '(empty) / (empty)', ['Leave both fields empty', 'Click Login'], 'Username is required'),
    T('TC_LOGIN_004', 'S1', 'Login', 'Password one character below minimum length', 'Medium', 'Boundary', 'Minimum password length is 8', 'demo / Demo@12 (7 chars)', ['Enter username', 'Enter 7-character password', 'Click Login'], 'Password must be at least 8 characters'),
    T('TC_CONT_001', 'S2', 'Contact', 'Valid contact message is accepted', 'High', 'Positive', 'Sample app is open', 'Anita Kumar · anita@example.com · short message', ['Fill all fields', 'Click Send'], 'Message validated'),
    T('TC_CONT_002', 'S2', 'Contact', 'Invalid email is rejected', 'Medium', 'Negative', 'Sample app is open', 'Email: anita@', ['Enter name', 'Enter invalid email', 'Enter message', 'Click Send'], 'Enter a valid email'),
    T('TC_CONT_003', 'S2', 'Contact', 'Message of exactly 200 characters is accepted', 'Medium', 'Boundary', 'Maximum message length is 200', '200-character message', ['Fill valid name and email', 'Enter 200 characters', 'Click Send'], 'Message validated'),
    T('TC_CONT_004', 'S2', 'Contact', 'Message of 201 characters is rejected', 'Medium', 'Boundary', 'Maximum message length is 200', '201-character message', ['Fill valid name and email', 'Enter 201 characters', 'Click Send'], 'Message must be 200 characters or fewer'),
    T('TC_BOOK_001', 'S3', 'Booking', 'Booking dialog opens', 'High', 'Positive', 'Sample app is open', '—', ['Click “Book appointment”'], 'Dialog visible'),
    T('TC_BOOK_002', 'S3', 'Booking', 'Appointment with a future date is confirmed', 'High', 'Positive', 'Booking dialog is open', 'Cardiology · tomorrow', ['Choose department', 'Choose tomorrow’s date', 'Click Confirm'], 'Appointment confirmed'),
    T('TC_BOOK_003', 'S3', 'Booking', 'Past date is rejected', 'High', 'Negative', 'Booking dialog is open', 'Cardiology · yesterday', ['Choose department', 'Choose yesterday’s date', 'Click Confirm'], 'Date cannot be in the past'),
    T('TC_BOOK_004', 'S3', 'Booking', 'Dialog closes when Esc is pressed', 'Medium', 'Positive', 'Booking dialog is open', 'Keyboard: Esc', ['Open the dialog', 'Press the Esc key'], 'Dialog closed'),
    T('TC_NAV_001', 'S4', 'Navigation', 'Services link opens the Services page', 'Medium', 'Positive', 'Home page is shown', '—', ['Click “Services”'], 'Services page shown'),
    T('TC_NAV_002', 'S4', 'Navigation', 'Back to Home link returns to Home', 'Low', 'Positive', 'Services page is shown', '—', ['Open Services', 'Click “Back to Home”'], 'Home page shown'),
    T('TC_SRCH_001', 'S4', 'Search', 'Search “cardio” finds one department', 'Medium', 'Positive', 'Sample app is open', 'cardio', ['Type “cardio”', 'Click Search'], '1 result'),
    T('TC_SRCH_002', 'S4', 'Search', 'Unknown term shows “No results found”', 'Low', 'Negative', 'Sample app is open', 'zzz', ['Type “zzz”', 'Click Search'], 'No results found'),
    T('TC_SRCH_003', 'S4', 'Search', 'Search is not case-sensitive (“CARDIO”)', 'Medium', 'Positive', 'Sample app is open', 'CARDIO', ['Type “CARDIO”', 'Click Search'], '1 result'),
    T('TC_RESP_001', 'S5', 'Responsive', 'No horizontal overflow at 390px', 'High', 'Positive', 'Sample site (correct layout)', 'Viewport 390px', ['Open sample site at 390px', 'Measure page width'], 'No horizontal overflow'),
    T('TC_RESP_002', 'S5', 'Responsive', 'Touch targets are at least 44px at 390px', 'Medium', 'Positive', 'Sample site (correct layout)', 'Viewport 390px', ['Open sample site at 390px', 'Measure interactive elements'], 'All targets at least 44px')
  ];
  const STATUSES = ['New', 'Assigned', 'In Progress', 'Fixed', 'Retest', 'Verified', 'Closed', 'Reopened'];
  const D = (id, title, module, severity, priority, status, desc, pre, steps, expected, actual, browser, device, bad) => ({ id, title, module, severity, priority, status, desc, pre, steps, expected, actual, browser, device, bad });
  const defects = [
    D('BUG_DEMO_001', 'Dialog does not close when Esc is pressed', 'Booking', 'Minor', 'Medium', 'New', 'Keyboard users cannot dismiss the booking dialog with Esc.', 'Booking dialog is open', ['Click “Book appointment”', 'Press Esc'], 'Dialog closes', 'Dialog stays open', 'Chrome', 'Desktop', 1),
    D('BUG_DEMO_002', 'Search is case-sensitive', 'Search', 'Major', 'Medium', 'Assigned', 'Searching in capital letters returns no results.', 'Sample app is open', ['Type “CARDIO”', 'Click Search'], 'Cardiology is listed', '“No results found”', 'Firefox', 'Desktop', 2),
    D('BUG_DEMO_003', 'Mobile menu stays open after choosing a link', 'Navigation', 'Major', 'High', 'In Progress', 'Menu overlays the page after navigation on small screens.', 'Viewport 390px', ['Open the menu', 'Tap “Services”'], 'Menu closes', 'Menu remains open', 'Edge', 'Mobile', 1),
    D('BUG_DEMO_004', 'Footer links overlap at 320px width', 'Responsive', 'Minor', 'Low', 'Fixed', 'Footer text wraps over the next row.', 'Viewport 320px', ['Open page at 320px', 'Scroll to footer'], 'Links wrap cleanly', 'Text overlaps', 'Chrome', 'Mobile', 2),
    D('BUG_DEMO_005', 'Phone field accepts letters', 'Contact', 'Major', 'High', 'Retest', 'Non-numeric characters are accepted in the phone field.', 'Contact form is open', ['Type “abc” in phone', 'Submit'], 'Validation error shown', 'Form submits', 'Chrome', 'Tablet', 0),
    D('BUG_DEMO_006', 'Email error not shown on blur', 'Contact', 'Minor', 'Medium', 'Verified', 'Error appears only after submit.', 'Contact form is open', ['Enter invalid email', 'Tab to next field'], 'Error appears on blur', 'No message', 'Firefox', 'Desktop', 1),
    D('BUG_DEMO_007', 'Browser tab title shows placeholder text', 'Navigation', 'Minor', 'Low', 'Closed', 'Title reads “Untitled”.', 'Home page is open', ['Open the page', 'Read the tab title'], 'Title shows site name', '“Untitled”', 'Edge', 'Desktop', 0)
  ];

  /* ---------- sample application (real DOM + real handlers) ---------- */
  const ITEMS = ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology'];
  function buildApp() {
    $('#saMount').innerHTML = `<div class="sa" id="sa">
      <div class="sa-top"><h5>Sample Clinic · demo app</h5><nav class="sa-nav" aria-label="Sample app"><a href="#" role="link" data-page="home" aria-current="page">Home</a><a href="#" role="link" data-page="services">Services</a></nav></div>
      <div class="sa-page" data-page="home">
        <form data-f="login" novalidate><h5>Login</h5><label>Username<input type="text" data-i="user" autocomplete="off"></label><label>Password<input type="password" data-i="pass" autocomplete="off"></label><button class="sa-btn" type="submit">Login</button><p class="msg" data-m="login" role="status"></p></form>
        <form data-f="contact" novalidate><h5>Contact</h5><label>Name<input type="text" data-i="cname" autocomplete="off"></label><label>Email<input type="text" data-i="cemail" autocomplete="off"></label><label>Message (max 200)<textarea data-i="cmsg" rows="2"></textarea></label><button class="sa-btn" type="submit">Send</button><p class="msg" data-m="contact" role="status"></p></form>
        <form data-f="search" novalidate><h5>Search departments</h5><label>Search<input type="search" data-i="q" autocomplete="off"></label><button class="sa-btn" type="submit">Search</button><ul class="res" data-m="results"></ul><p class="msg" data-m="search" role="status"></p></form>
        <div><button class="sa-btn" type="button" data-open>Book appointment</button>
          <div class="sa-modal" data-modal hidden role="dialog" aria-label="Book appointment"><h5>Book appointment</h5><label>Department<select data-i="dept"><option value="">Select…</option>${ITEMS.map(i => `<option>${i}</option>`).join('')}</select></label><label>Date<input type="date" data-i="date"></label><button class="sa-btn" type="button" data-confirm>Confirm</button> <button class="sa-btn" type="button" data-closeapp>Close</button><p class="msg" data-m="booking" role="status"></p></div></div>
      </div>
      <div class="sa-page" data-page="services" hidden><h5>Services</h5><p>${ITEMS.join(' · ')}</p><a href="#" role="link" data-page="home" class="back">Back to Home</a></div></div>`;
    const app = $('#sa');
    const q = (s) => app.querySelector(s);
    const msg = (n, t, ok) => { const e = q(`[data-m="${n}"]`); e.textContent = t; e.className = 'msg ' + (ok ? 'ok' : 'bad'); };
    q('[data-f="login"]').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = q('[data-i="user"]').value.trim(), p = q('[data-i="pass"]').value;
      const r = !u ? 'Username is required' : !p ? 'Password is required' : p.length < 8 ? 'Password must be at least 8 characters' : (u === 'demo' && p === 'Demo@123') ? 'Login successful' : 'Invalid credentials';
      msg('login', r, r === 'Login successful');
    });
    q('[data-f="contact"]').addEventListener('submit', (e) => {
      e.preventDefault();
      const n = q('[data-i="cname"]').value.trim(), em = q('[data-i="cemail"]').value.trim(), m = q('[data-i="cmsg"]').value;
      const r = !n ? 'Name is required' : !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(em) ? 'Enter a valid email' : !m.trim() ? 'Message is required' : m.length > 200 ? 'Message must be 200 characters or fewer' : 'Message validated';
      msg('contact', r, r === 'Message validated');
    });
    q('[data-f="search"]').addEventListener('submit', (e) => {
      e.preventDefault();
      const term = q('[data-i="q"]').value.trim();
      const hits = term === '' ? ITEMS : ITEMS.filter(i => i.toLowerCase().includes(term)); // SEEDED BUG: term is not lower-cased
      q('[data-m="results"]').innerHTML = hits.map(h => `<li>${h}</li>`).join('');
      msg('search', hits.length ? hits.length + (hits.length === 1 ? ' result' : ' results') : 'No results found', hits.length > 0);
    });
    const modal = q('[data-modal]');
    q('[data-open]').addEventListener('click', () => { modal.hidden = false; });
    q('[data-closeapp]').addEventListener('click', () => { modal.hidden = true; });
    // SEEDED BUG: no keydown handler closes the dialog on Esc
    q('[data-confirm]').addEventListener('click', () => {
      const dept = q('[data-i="dept"]').value, date = q('[data-i="date"]').value;
      const r = !dept ? 'Select a department' : !date ? 'Select a date' : date < ymd(0) ? 'Date cannot be in the past' : 'Appointment confirmed';
      msg('booking', r, r === 'Appointment confirmed');
    });
    $$('a[data-page]', app).forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); showPage(a.dataset.page); }));
    function showPage(p) {
      $$('.sa-page', app).forEach(pg => { pg.hidden = pg.dataset.page !== p; });
      $$('.sa-nav a', app).forEach(a => { if (a.dataset.page === p) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    }
    app.showPage = showPage;
  }
  function resetApp() {
    const app = $('#sa'); if (!app) return;
    $$('input,textarea', app).forEach(i => { i.value = ''; }); $$('select', app).forEach(s => { s.value = ''; });
    $$('.msg', app).forEach(m => { m.textContent = ''; m.className = 'msg'; });
    $('[data-m="results"]', app).innerHTML = ''; $('[data-modal]', app).hidden = true; app.showPage('home');
  }

  /* ---------- test runners: perform the steps on the real sample app ---------- */
  const ap = () => $('#sa');
  const val = (sel, v) => { ap().querySelector(sel).value = v; };
  const text = (n) => ap().querySelector(`[data-m="${n}"]`).textContent;
  const submit = (f) => ap().querySelector(`[data-f="${f}"]`).requestSubmit();
  const login = (u, p) => { resetApp(); val('[data-i="user"]', u); val('[data-i="pass"]', p); submit('login'); return text('login'); };
  const contact = (n, e, m) => { resetApp(); val('[data-i="cname"]', n); val('[data-i="cemail"]', e); val('[data-i="cmsg"]', m); submit('contact'); return text('contact'); };
  const search = (t) => { resetApp(); val('[data-i="q"]', t); submit('search'); return text('search'); };
  const book = (dept, date) => { resetApp(); ap().querySelector('[data-open]').click(); val('[data-i="dept"]', dept); val('[data-i="date"]', date); ap().querySelector('[data-confirm]').click(); return text('booking'); };
  const RUN = {
    TC_LOGIN_001: () => login('demo', 'Demo@123'), TC_LOGIN_002: () => login('demo', 'Wrong@123'), TC_LOGIN_003: () => login('', ''), TC_LOGIN_004: () => login('demo', 'Demo@12'),
    TC_CONT_001: () => contact('Anita Kumar', 'anita@example.com', 'Hello, I need an appointment.'), TC_CONT_002: () => contact('Anita Kumar', 'anita@', 'Hello'),
    TC_CONT_003: () => contact('Anita Kumar', 'anita@example.com', 'x'.repeat(200)), TC_CONT_004: () => contact('Anita Kumar', 'anita@example.com', 'x'.repeat(201)),
    TC_BOOK_001: () => { resetApp(); ap().querySelector('[data-open]').click(); return ap().querySelector('[data-modal]').hidden ? 'Dialog hidden' : 'Dialog visible'; },
    TC_BOOK_002: () => book('Cardiology', ymd(1)), TC_BOOK_003: () => book('Cardiology', ymd(-1)),
    TC_BOOK_004: () => { resetApp(); ap().querySelector('[data-open]').click(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); ap().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return ap().querySelector('[data-modal]').hidden ? 'Dialog closed' : 'Dialog still open'; },
    TC_NAV_001: () => { resetApp(); ap().querySelector('.sa-nav [data-page="services"]').click(); return ap().querySelector('[data-page="services"].sa-page').hidden ? 'Services page hidden' : 'Services page shown'; },
    TC_NAV_002: () => { resetApp(); ap().querySelector('.sa-nav [data-page="services"]').click(); ap().querySelector('.back').click(); return ap().querySelector('.sa-page[data-page="home"]').hidden ? 'Home page hidden' : 'Home page shown'; },
    TC_SRCH_001: () => search('cardio'), TC_SRCH_002: () => search('zzz'), TC_SRCH_003: () => search('CARDIO'),
    TC_RESP_001: async () => { const r = (await window.PJLab.measure(390, 'correct')).find(c => c.id === 'overflow'); return r.status === 'pass' ? 'No horizontal overflow' : r.detail; },
    TC_RESP_002: async () => { const r = (await window.PJLab.measure(390, 'correct')).find(c => c.id === 'touch'); return r.status === 'pass' ? 'All targets at least 44px' : r.detail; }
  };

  const log = [];
  async function runTest(t) {
    let actual;
    try { actual = await RUN[t.id](); } catch (err) { actual = 'Runner error: ' + err.message; }
    t.actual = actual; t.status = actual === t.expected ? 'Pass' : 'Fail';
    log.unshift({ id: t.id, title: t.title, status: t.status, expected: t.expected, actual });
    return t;
  }
  let running = false;
  async function runMany(list) {
    if (running) return; running = true; refresh();
    for (const t of list) { await runTest(t); refresh(); await sleep(120); }
    running = false; refresh(); resetApp();
  }
  function resetAll() {
    tests.forEach(t => { t.status = 'Pending'; t.actual = ''; }); log.length = 0; resetApp(); refresh();
  }

  /* ---------- derived numbers ---------- */
  const stats = () => {
    const pass = tests.filter(t => t.status === 'Pass').length, fail = tests.filter(t => t.status === 'Fail').length;
    const open = defects.filter(d => !['Verified', 'Closed'].includes(d.status)).length;
    return { total: tests.length, pass, fail, pend: tests.length - pass - fail, exec: pass + fail, open, closed: defects.length - open };
  };
  const chip = (s) => `<span class="chip ${s === 'Pass' ? 'pass' : s === 'Fail' ? 'fail' : 'pending'}">${s === 'Pending' ? 'PENDING' : s.toUpperCase()}</span>`;

  /* ---------- rendering ---------- */
  const view = { q: '', status: '', priority: '', open: new Set(), openScen: new Set(['S1']), defect: null };
  const panels = { overview: $('#wp-overview'), scenarios: $('#wp-scenarios'), cases: $('#wp-cases'), exec: $('#wp-exec'), defects: $('#wp-defects'), summary: $('#wp-summary') };

  function renderOverview() {
    const s = stats();
    panels.overview.innerHTML = `<p class="ws-note">Sample statistics calculated from the workspace data — <strong>not professional achievements</strong>. Run tests in the other tabs and watch these numbers change.</p>
      <div class="kpis"><div class="kpi"><b>${s.total}</b><span>Total test cases</span></div><div class="kpi"><b>${s.exec}</b><span>Executed</span></div><div class="kpi pass"><b>${s.pass}</b><span>Passed</span></div><div class="kpi fail"><b>${s.fail}</b><span>Failed</span></div><div class="kpi pend"><b>${s.pend}</b><span>Pending</span></div><div class="kpi"><b>${s.open}</b><span>Open defects</span></div><div class="kpi"><b>${s.closed}</b><span>Closed defects</span></div></div>
      <p class="ws-note" style="margin-top:1rem">Closed defects count both <em>Verified</em> and <em>Closed</em>. The sample app has two seeded bugs, so a full run ends with two real failures.</p>
      <div class="btn-row"><button class="btn btn-primary btn-sm" data-act="runall" type="button"${running ? ' disabled' : ''}><svg class="ic"><use href="#i-play"/></svg>Run all tests</button><button class="btn btn-ghost btn-sm" data-act="resetall" type="button"><svg class="ic"><use href="#i-refresh"/></svg>Reset</button></div>`;
  }
  function renderScenarios() {
    panels.scenarios.innerHTML = '<div class="acc">' + SCEN.map(sc => {
      const list = tests.filter(t => t.s === sc.id), open = view.openScen.has(sc.id);
      return `<div class="acc-item"><button class="acc-btn" type="button" data-act="scen" data-id="${sc.id}" aria-expanded="${open}"><span>${sc.name}</span><span class="cnt">${list.length} test cases</span><svg class="ic"><use href="#i-chevron"/></svg></button>
        ${open ? `<ul class="acc-body">${list.map(t => `<li><span class="id">${t.id}</span>${esc(t.title)}<span class="pr ${t.priority}">${t.priority}</span>${chip(t.status)}</li>`).join('')}</ul>` : ''}</div>`;
    }).join('') + '</div>';
  }
  function renderCases() {
    const keep = document.activeElement && document.activeElement.id;
    const rows = tests.filter(t => (!view.q || (t.id + t.title + t.module).toLowerCase().includes(view.q.toLowerCase())) && (!view.status || t.status === view.status) && (!view.priority || t.priority === view.priority));
    panels.cases.innerHTML = `<div class="tc-filters"><input class="ctl-input" id="tcSearch" type="search" placeholder="Search test cases…" aria-label="Search test cases" value="${esc(view.q)}">
      <select class="ctl-input" id="tcStatus" aria-label="Filter by status"><option value="">All statuses</option>${['Pass', 'Fail', 'Pending'].map(s => `<option${view.status === s ? ' selected' : ''}>${s}</option>`).join('')}</select>
      <select class="ctl-input" id="tcPrio" aria-label="Filter by priority"><option value="">All priorities</option>${['High', 'Medium', 'Low'].map(s => `<option${view.priority === s ? ' selected' : ''}>${s}</option>`).join('')}</select>
      <button class="btn btn-ghost btn-sm" type="button" data-act="resetall">Reset</button></div>
      <p class="ws-note">${rows.length} of ${tests.length} test cases shown.</p>
      <div class="tc-wrap"><table class="tc-table"><thead><tr><th>ID</th><th>Module</th><th>Test scenario</th><th>Priority</th><th>Status</th><th></th></tr></thead><tbody>
      ${rows.map(t => { const o = view.open.has(t.id); return `<tr><td class="id">${t.id}</td><td>${t.module}</td><td>${esc(t.title)}</td><td><span class="pr ${t.priority}">${t.priority}</span></td><td>${chip(t.status)}</td>
        <td><div class="row-btns"><button class="mini-btn" type="button" data-act="toggle" data-id="${t.id}" aria-expanded="${o}">${o ? 'Hide' : 'Details'}</button><button class="mini-btn run" type="button" data-act="run" data-id="${t.id}"${running ? ' disabled' : ''}>Run</button></div></td></tr>
        ${o ? `<tr class="detail"><td colspan="6"><div class="tc-det"><div><h5>Type</h5><p>${t.type}</p></div><div><h5>Preconditions</h5><p>${esc(t.pre)}</p></div><div><h5>Test data</h5><p>${esc(t.data)}</p></div><div><h5>Expected result</h5><p>${esc(t.expected)}</p></div><div><h5>Test steps</h5><ol>${t.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div><div><h5>Actual result</h5><p>${t.actual ? esc(t.actual) : '— not executed —'}</p></div></div></td></tr>` : ''}`; }).join('') || '<tr><td colspan="6" class="res-empty">No test cases match the filters.</td></tr>'}
      </tbody></table></div>`;
    if (keep) { const el = document.getElementById(keep); if (el && el.focus) { el.focus(); if (el.setSelectionRange && el.type === 'search') { const l = el.value.length; el.setSelectionRange(l, l); } } }
  }
  function renderLog() {
    const el = $('#execLog'); if (!el) return;
    el.innerHTML = log.length ? log.map(l => `<li><b>${chip(l.status)}</b>${l.id} — ${esc(l.title)}<span class="exp">Expected: ${esc(l.expected)} · Actual: ${esc(l.actual)}</span></li>`).join('') : '<li class="muted-p">Run a test to see the comparison of expected and actual results.</li>';
    const list = $('#execList'); if (list) list.innerHTML = tests.map(t => `<li><span class="id">${t.id}</span><span class="t">${esc(t.title)} <small class="muted-p">(${t.type})</small></span>${chip(t.status)}<button class="mini-btn run" type="button" data-act="run" data-id="${t.id}"${running ? ' disabled' : ''}>Run</button></li>`).join('');
  }
  function renderExecShell() {
    panels.exec.innerHTML = `<p class="ws-note">Tests below operate the sample application on the left with real JavaScript — typing into fields, clicking buttons and reading the resulting messages. Positive, negative and boundary-value cases are included.</p>
      <div class="exec-grid"><div id="saMount"></div><div><div class="btn-row" style="margin-bottom:1rem"><button class="btn btn-primary btn-sm" data-act="runall" type="button"><svg class="ic"><use href="#i-play"/></svg>Run all tests</button><button class="btn btn-ghost btn-sm" data-act="resetall" type="button"><svg class="ic"><use href="#i-refresh"/></svg>Reset</button></div>
      <ul class="acc-body" id="execList" style="padding:0;margin-bottom:1rem;max-height:240px;overflow:auto"></ul><h4 style="font-size:.95rem">Execution log</h4><ul class="exec-log" id="execLog" aria-live="polite"></ul></div></div>`;
    buildApp();
  }
  function renderDefects() {
    panels.defects.innerHTML = `<p class="ws-note">Move defects through their life cycle with the status selector (works with keyboard and touch), or open a card for the full report. Failed retests move a defect to <em>Reopened</em>.</p>
      <div class="board">${STATUSES.map(st => { const list = defects.filter(d => d.status === st); return `<section class="col ${st.replace(' ', '')}" aria-label="${st}"><h4><span>${st}</span><span>${list.length}</span></h4>${list.map(d => `<article class="dcard"><span class="id">${d.id}</span><h5>${esc(d.title)}</h5><div class="meta"><span class="sev ${d.severity}">${d.severity}</span><span class="pr ${d.priority}">${d.priority}</span><span class="muted-p">${d.module}</span></div>
        <label class="sr-only" for="st-${d.id}">Status of ${d.id}</label><select id="st-${d.id}" data-act="status" data-id="${d.id}">${STATUSES.map(s => `<option${s === d.status ? ' selected' : ''}>${s}</option>`).join('')}</select>
        <button class="mini-btn" type="button" data-act="detail" data-id="${d.id}">Open report</button></article>`).join('')}</section>`; }).join('')}</div>`;
  }
  function renderSummary() {
    const s = stats(), pct = (n) => (s.total ? n / s.total * 100 : 0);
    const maxd = Math.max(1, ...STATUSES.map(st => defects.filter(d => d.status === st).length));
    panels.summary.innerHTML = `<div class="sum-grid"><div><h4>Test execution</h4>
      <div class="bar stack" role="img" aria-label="${s.pass} passed, ${s.fail} failed, ${s.pend} pending"><span class="p" style="width:${pct(s.pass)}%"></span><span class="f" style="width:${pct(s.fail)}%"></span><span class="n" style="width:${pct(s.pend)}%"></span></div>
      <p class="ws-note" style="margin-top:.6rem">Executed ${s.exec} of ${s.total} · Passed ${s.pass} · Failed ${s.fail} · Pending ${s.pend}</p>
      <h4 style="margin-top:1rem">Execution progress</h4><div class="bar big"><span style="width:${pct(s.exec)}%"></span></div><p class="ws-note" style="margin-top:.4rem">${Math.round(pct(s.exec))}% executed</p></div>
      <div><h4>Defect status breakdown</h4>${STATUSES.map(st => { const n = defects.filter(d => d.status === st).length; return `<div class="bar-row"><span>${st}</span><div class="bar"><span style="width:${n / maxd * 100}%"></span></div><b>${n}</b></div>`; }).join('')}</div></div>`;
  }
  function renderDefectModal() {
    const d = defects.find(x => x.id === view.defect); if (!d) return;
    $('#dmBox').innerHTML = `<button class="icon-btn modal-close" type="button" data-close aria-label="Close defect report"><svg class="ic"><use href="#i-x"/></svg></button>
      <p class="eyebrow">Sample defect report</p><h3 id="dmTitle">${esc(d.id)} — ${esc(d.title)}</h3>
      <div class="dgrid"><div class="full"><h5>Description</h5><p>${esc(d.desc)}</p></div><div><h5>Module</h5><p>${d.module}</p></div><div><h5>Current status</h5><p>${d.status}</p></div><div><h5>Severity</h5><p>${d.severity}</p></div><div><h5>Priority</h5><p>${d.priority}</p></div><div><h5>Browser</h5><p>${d.browser}</p></div><div><h5>Device</h5><p>${d.device}</p></div>
      <div class="full"><h5>Preconditions</h5><p>${esc(d.pre)}</p></div><div class="full"><h5>Steps to reproduce</h5><ol>${d.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div><div><h5>Expected result</h5><p>${esc(d.expected)}</p></div><div><h5>Actual result</h5><p>${esc(d.actual)}</p></div>
      <div class="full"><h5>Sample visual evidence (illustrative)</h5><div class="evidence"><div class="evi"><b></b><i class="${d.bad === 0 ? 'bad' : ''}"></i><i class="${d.bad === 1 ? 'bad' : ''}"></i><i class="${d.bad === 2 ? 'bad' : ''}"></i></div><p class="muted-p" style="margin:0">Red outline marks where the problem would be highlighted in a screenshot.</p></div></div></div>
      <div class="field" style="margin-top:1rem"><label for="dmStatus">Update status</label><select id="dmStatus" data-act="dm-status">${STATUSES.map(s => `<option${s === d.status ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
      ${d.status === 'Retest' ? '<div class="btn-row"><button class="btn btn-primary btn-sm" type="button" data-act="retest-pass">Retest passed → Verified</button><button class="btn btn-ghost btn-sm" type="button" data-act="retest-fail">Retest failed → Reopened</button></div>' : ''}`;
    enhanceButtons($('#dmBox'));
  }

  function refresh() {
    renderOverview(); renderScenarios(); renderCases(); renderLog(); renderDefects(); renderSummary();
    enhanceButtons(ws);
  }

  /* ---------- events (delegated) ---------- */
  ws.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'SELECT') return;
    const act = b.dataset.act, id = b.dataset.id;
    if (act === 'runall') runMany(tests);
    else if (act === 'resetall') resetAll();
    else if (act === 'run') runMany([tests.find(t => t.id === id)]);
    else if (act === 'toggle') { view.open.has(id) ? view.open.delete(id) : view.open.add(id); renderCases(); }
    else if (act === 'scen') { view.openScen.has(id) ? view.openScen.delete(id) : view.openScen.add(id); renderScenarios(); }
    else if (act === 'detail') { view.defect = id; renderDefectModal(); window.PJ.openModal($('#defectModal'), b); }
  });
  ws.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'tcStatus') { view.status = t.value; renderCases(); } else if (t.id === 'tcPrio') { view.priority = t.value; renderCases(); }
    else if (t.dataset.act === 'status') { defects.find(d => d.id === t.dataset.id).status = t.value; refresh(); const n = document.getElementById('st-' + t.dataset.id); if (n) n.focus(); }
  });
  ws.addEventListener('input', (e) => { if (e.target.id === 'tcSearch') { view.q = e.target.value; renderCases(); } });
  $('#defectModal').addEventListener('change', (e) => { if (e.target.dataset.act === 'dm-status') { defects.find(d => d.id === view.defect).status = e.target.value; refresh(); renderDefectModal(); $('#dmStatus').focus(); } });
  $('#defectModal').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const d = defects.find(x => x.id === view.defect);
    if (b.dataset.act === 'retest-pass') d.status = 'Verified'; else if (b.dataset.act === 'retest-fail') d.status = 'Reopened'; else return;
    refresh(); renderDefectModal();
  });

  /* tabs (arrow keys) */
  const tabs = $$('#wsTabs [role="tab"]');
  const select = (tab, focus) => {
    tabs.forEach(t => { const on = t === tab; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; const p = document.getElementById(t.getAttribute('aria-controls')); p.hidden = !on; p.classList.toggle('active', on); });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const n = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i + tabs.length - 1) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
      if (n !== null) { e.preventDefault(); select(tabs[n], true); }
    });
  });

  renderExecShell();
  refresh();
})();
