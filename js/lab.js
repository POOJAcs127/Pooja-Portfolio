/* =========================================================
   lab.js — Responsive Testing Lab
   A sample website runs in an isolated iframe. Layout checks
   are measured with JavaScript against the real rendered DOM.
   The "broken" defects live only inside this demo iframe.
   ========================================================= */
(function () {
  'use strict';
  const { reduce, $, $$, enhanceButtons } = window.PJ;
  if (!$('#labStage')) return;

  const PIC = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#D4D4D8"/><circle cx="400" cy="260" r="90" fill="#A1A1AA"/><rect x="250" y="380" width="300" height="40" rx="8" fill="#A1A1AA"/></svg>');
  const SITE = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{box-sizing:border-box}body{margin:0;font:16px/1.5 Arial,sans-serif;color:#18181B;background:#fff}
.wrap{max-width:1100px;margin:0 auto;padding:0 20px}
nav{border-bottom:1px solid #E4E4E7}nav .wrap{display:flex;align-items:center;justify-content:space-between;height:60px}
.logo{font-weight:700}.links a{margin-left:14px;color:#3F3F46;text-decoration:none;padding:12px 4px;display:inline-block;min-height:44px}
.burger{display:none;width:44px;height:44px;border:1px solid #A1A1AA;background:#fff;border-radius:6px;font-size:20px}
@media(max-width:700px){.links{display:none}.burger{display:block}}
.hero{display:grid;grid-template-columns:1.1fr 1fr;gap:30px;align-items:center;padding:36px 0}
.hero h1{font-size:40px;line-height:1.15;margin:0 0 12px}.hero p{margin:0 0 16px}
.pic{width:100%;display:block;border-radius:10px}
@media(max-width:800px){.hero{grid-template-columns:1fr}.hero h1{font-size:28px}}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding-bottom:28px}
.card{border:1px solid #E4E4E7;border-radius:10px;padding:16px;font-size:15px}
@media(max-width:900px){.cards{grid-template-columns:repeat(2,1fr)}}@media(max-width:560px){.cards{grid-template-columns:1fr}}
form{border-top:1px solid #E4E4E7;padding:24px 0;display:grid;grid-template-columns:1fr 1fr auto;gap:12px}
@media(max-width:700px){form{grid-template-columns:1fr}}
input{height:44px;padding:0 12px;border:1px solid #A1A1AA;border-radius:6px;font-size:16px;width:100%}
button.cta{height:44px;padding:0 22px;background:#E11D48;color:#fff;border:0;border-radius:6px;font-weight:700;font-size:16px}
footer{padding:20px;background:#18181B;color:#D4D4D8;font-size:14px}
/* controlled sample defects (only when body.broken) */
body.broken .wrap{width:980px;max-width:none}
body.broken .links{display:flex!important;white-space:nowrap}body.broken .burger{display:none!important}
body.broken .links a{padding:0 2px;min-height:0;font-size:11px}
body.broken .pic{width:1200px;max-width:none}
body.broken .hero{grid-template-columns:1.1fr 1fr!important}
body.broken .hero h1{font-size:40px!important;margin-bottom:-34px}
body.broken button.cta{height:24px;font-size:11px;padding:0 8px}body.broken input{height:24px}
body.broken .cards{grid-template-columns:repeat(3,260px)!important}
.qa-hl .qa-issue{outline:3px solid #EF4444!important;outline-offset:-3px;background-color:rgba(239,68,68,.15)!important}
</style></head><body><nav><div class="wrap"><span class="logo">Sample Clinic</span><div class="links"><a href="javascript:void(0)">Home</a><a href="javascript:void(0)">Doctors</a><a href="javascript:void(0)">Departments</a><a href="javascript:void(0)">Contact</a></div><button class="burger" aria-label="Menu">☰</button></div></nav>
<div class="wrap"><section class="hero"><div><h1>Book your appointment online</h1><p>Illustrative sample website used for responsive testing practice.</p><button class="cta">Book now</button></div><img class="pic" alt="" src="${PIC}"></section>
<section class="cards"><div class="card"><b>Cardiology</b><br>Sample card</div><div class="card"><b>Neurology</b><br>Sample card</div><div class="card"><b>Pediatrics</b><br>Sample card</div></section>
<form onsubmit="return false"><input placeholder="Name" aria-label="Name"><input placeholder="Email" aria-label="Email"><button class="cta">Send</button></form></div><footer>© Sample Clinic — demo page</footer></body></html>`;

  const H = 700; // virtual viewport height of the preview
  const state = { w: 1440, mode: 'correct', compare: false, hl: true };
  const stage = $('#labStage'), results = $('#labResults'), readout = $('#labReadout');
  let frames = []; // { w, label, iframe, clip, ready }

  /* ---------- checks (measured on the rendered sample DOM) ---------- */
  const visible = (win, el) => { if (!el) return false; const cs = win.getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  function runChecks(doc, vw) {
    const win = doc.defaultView, out = [];
    const all = Array.from(doc.body.querySelectorAll('*'));
    const add = (id, label, status, detail, els) => out.push({ id, label, status, detail, els: els || [] });

    const sw = doc.documentElement.scrollWidth;
    const off = all.filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > vw + 1 || r.left < -1); }).slice(0, 8);
    add('overflow', 'Horizontal overflow', sw > vw + 1 ? 'fail' : 'pass', `Expected: page width ≤ ${vw}px · Actual: ${sw}px`, sw > vw + 1 ? off : []);

    const links = doc.querySelector('.links'), burger = doc.querySelector('.burger');
    const lv = visible(win, links), bv = visible(win, burger);
    const small = vw <= 700;
    const navOk = small ? (bv && !lv) : lv;
    add('nav', 'Navigation visibility', navOk ? 'pass' : 'fail',
      small ? `Expected: menu button visible, links collapsed · Actual: menu button ${bv ? 'visible' : 'hidden'}, links ${lv ? 'visible' : 'hidden'}` : `Expected: links visible · Actual: links ${lv ? 'visible' : 'hidden'}`,
      navOk ? [] : [links, burger].filter(Boolean));

    const texts = all.filter(e => visible(win, e) && Array.from(e.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()));
    let min = Infinity; texts.forEach(e => { min = Math.min(min, parseFloat(win.getComputedStyle(e).fontSize)); });
    const tiny = texts.filter(e => parseFloat(win.getComputedStyle(e).fontSize) < 12);
    add('text', 'Text readability', tiny.length ? 'fail' : 'manual', tiny.length ? `Expected: text ≥ 12px · Actual: smallest ${min}px` : `Smallest font measured: ${min}px. Contrast and overall readability need human review.`, tiny);

    add('align', 'Content alignment', 'manual', 'Visual alignment needs a human to review the preview.', []);

    const imgs = Array.from(doc.querySelectorAll('img')).filter(i => i.getBoundingClientRect().right > vw + 1);
    add('img', 'Image scaling', imgs.length ? 'fail' : 'pass', imgs.length ? `Expected: image fits ${vw}px · Actual: image is ${Math.round(imgs[0].getBoundingClientRect().width)}px wide` : 'Images fit inside the viewport.', imgs);

    const btns = Array.from(doc.querySelectorAll('button')).filter(b => visible(win, b));
    const badBtn = btns.filter(b => { const r = b.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; });
    add('btn', 'Button visibility', badBtn.length ? 'fail' : 'pass', badBtn.length ? `${badBtn.length} button(s) extend beyond the ${vw}px viewport` : `${btns.length} visible button(s) inside the viewport.`, badBtn);

    const inputs = Array.from(doc.querySelectorAll('input'));
    const badIn = inputs.filter(i => { const r = i.getBoundingClientRect(); return r.right > vw + 1 || r.width < 120; });
    add('form', 'Form layout', badIn.length ? 'fail' : 'pass', badIn.length ? 'Form fields overflow the viewport or are too narrow.' : 'Form fields fit the viewport.', badIn);

    if (vw <= 1024) {
      const targets = Array.from(doc.querySelectorAll('a,button,input')).filter(e => visible(win, e));
      const bad = targets.filter(e => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height) < 44; });
      add('touch', 'Touch target size', bad.length ? 'fail' : 'pass', bad.length ? `Expected: ≥ 44px · Actual: smallest ${Math.round(Math.min(...bad.map(e => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height))))}px (${bad.length} target(s))` : 'All interactive targets are at least 44px.', bad);
    } else add('touch', 'Touch target size', 'na', 'Only evaluated for touch-size viewports (≤ 1024px).', []);

    const h1 = doc.querySelector('.hero h1'), p = doc.querySelector('.hero p');
    let overlap = false;
    if (h1 && p) { const a = h1.getBoundingClientRect(), b = p.getBoundingClientRect(); overlap = a.bottom > b.top + 1 && a.top < b.bottom && a.left < b.right && a.right > b.left; }
    add('overlap', 'Content overlap', overlap ? 'fail' : 'pass', overlap ? 'Heading overlaps the paragraph below it.' : 'No overlapping text blocks detected.', overlap ? [h1, p] : []);
    return out;
  }

  function applyDocState(doc) {
    doc.body.classList.toggle('broken', state.mode === 'broken');
    doc.body.classList.toggle('qa-hl', state.hl);
  }
  const clearIssues = () => frames.forEach(f => { const d = f.iframe.contentDocument; if (d) d.querySelectorAll('.qa-issue').forEach(e => e.classList.remove('qa-issue')); });

  /* ---------- layout of the preview ---------- */
  function devices() { return state.compare ? [{ w: 390, label: 'Mobile · 390' }, { w: 768, label: 'Tablet · 768' }, { w: 1440, label: 'Desktop · 1440' }] : [{ w: state.w, label: state.w + 'px' }]; }
  function layout() {
    const avail = Math.max(240, stage.clientWidth - 32);
    const list = devices();
    const total = list.reduce((s, d) => s + d.w, 0) + (list.length - 1) * 16 / 1; // gap approx in virtual px
    const scale = Math.min(1, (avail - (list.length - 1) * 16) / list.reduce((s, d) => s + d.w, 0), 1);
    frames.forEach(f => {
      f.clip.style.width = Math.round(f.w * scale) + 'px';
      f.clip.style.height = Math.round(H * scale) + 'px';
      f.iframe.style.width = f.w + 'px';
      f.iframe.style.height = H + 'px';
      f.iframe.style.transform = 'scale(' + scale + ')';
    });
    readout.textContent = state.compare
      ? `Comparing 390 / 768 / 1440px viewports · preview scale ${scale.toFixed(2)}`
      : `Viewport ${state.w} × ${H}px · preview scale ${scale.toFixed(2)} (the preview is scaled to fit; the internal viewport stays ${state.w}px)`;
    void total;
  }

  function build() {
    stage.innerHTML = '';
    frames = devices().map(d => {
      const fig = document.createElement('figure'); fig.className = 'lab-dev'; fig.style.margin = '0';
      const clip = document.createElement('div'); clip.className = 'lab-clip';
      const iframe = document.createElement('iframe'); iframe.className = 'lab-frame'; iframe.title = 'Sample website preview at ' + d.w + 'px'; iframe.setAttribute('sandbox', 'allow-same-origin');
      iframe.srcdoc = SITE;
      const cap = document.createElement('figcaption'); cap.textContent = d.label; cap.className = 'cap';
      clip.appendChild(iframe); fig.append(clip, cap); stage.appendChild(fig);
      const f = { w: d.w, label: d.label, iframe, clip, cap, ready: new Promise(res => iframe.addEventListener('load', () => { applyDocState(iframe.contentDocument); res(); }, { once: true })) };
      return f;
    });
    layout();
  }

  function setWidth(w) {
    state.w = w;
    $('#labRange').value = w; $('#labOut').textContent = w + 'px';
    $$('#labDevices .seg-btn').forEach(b => { const on = +b.dataset.w === w; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    if (!state.compare && frames[0]) { frames[0].w = w; frames[0].cap.textContent = w + 'px'; layout(); }
  }

  /* ---------- results ---------- */
  const CHIP = { pass: ['pass', 'PASS'], fail: ['fail', 'FAIL'], manual: ['manual', 'Manual Review Required'], na: ['pending', 'N/A'] };
  function renderResults(perDevice) {
    const head = perDevice.map(r => `<th>${r.label}</th>`).join('');
    const rows = perDevice[0].list.map((c, i) => `<tr><td><b>${c.label}</b></td>${perDevice.map(r => { const x = r.list[i]; const [cls, txt] = CHIP[x.status]; return `<td><span class="chip ${cls}">${txt}</span><small>${x.detail}</small></td>`; }).join('')}</tr>`).join('');
    const fails = perDevice.reduce((n, r) => n + r.list.filter(x => x.status === 'fail').length, 0);
    results.innerHTML = `<table class="res-table"><thead><tr><th>Check</th>${head}</tr></thead><tbody>${rows}</tbody></table><p class="muted-p" style="margin-top:.8rem">${fails ? fails + ' failing check(s) found — affected elements are outlined in red when “Highlight issues” is on.' : 'No automatic failures. Items marked “Manual Review Required” still need a human judgement.'}</p>`;
  }
  async function run() {
    const btn = $('#labRun'); btn.disabled = true;
    results.innerHTML = '<p class="res-empty">Running checks…</p>';
    await Promise.all(frames.map(f => f.ready));
    if (!reduce) await new Promise(r => setTimeout(r, 650)); // let the width transition finish before measuring
    clearIssues();
    const per = frames.map(f => {
      const doc = f.iframe.contentDocument; applyDocState(doc);
      const list = runChecks(doc, f.w);
      list.forEach(c => c.els.forEach(e => e && e.classList.add('qa-issue')));
      return { label: f.label, list };
    });
    renderResults(per);
    btn.disabled = false;
  }

  function reset() {
    state.w = 1440; state.mode = 'correct'; state.hl = true; state.compare = false;
    $('#labHighlight').checked = true; $('#labCompare').checked = false;
    $$('#labModes .seg-btn').forEach(b => { const on = b.dataset.mode === 'correct'; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    build(); setWidth(1440);
    results.innerHTML = '<p class="res-empty">Press “Run checks” to measure the sample layout.</p>';
  }

  /* ---------- wiring ---------- */
  $$('#labDevices .seg-btn').forEach(b => b.addEventListener('click', () => setWidth(+b.dataset.w)));
  $('#labRange').addEventListener('input', (e) => setWidth(+e.target.value));
  $$('#labModes .seg-btn').forEach(b => b.addEventListener('click', () => {
    state.mode = b.dataset.mode;
    $$('#labModes .seg-btn').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    frames.forEach(f => f.ready.then(() => applyDocState(f.iframe.contentDocument)));
    results.innerHTML = '<p class="res-empty">Layout changed — press “Run checks” to measure it.</p>';
    clearIssues();
  }));
  $('#labHighlight').addEventListener('change', (e) => { state.hl = e.target.checked; frames.forEach(f => f.ready.then(() => applyDocState(f.iframe.contentDocument))); });
  $('#labCompare').addEventListener('change', (e) => { state.compare = e.target.checked; build(); results.innerHTML = '<p class="res-empty">Press “Run checks” to measure the sample layout.</p>'; });
  $('#labRun').addEventListener('click', run);
  $('#labReset').addEventListener('click', reset);
  let rt = 0; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); });

  /* headless measurement for the workspace (hidden iframe, correct layout) */
  window.PJLab = {
    measure(vw, mode) {
      return new Promise(resolve => {
        const f = document.createElement('iframe');
        f.setAttribute('sandbox', 'allow-same-origin'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
        f.style.cssText = `position:absolute;left:-9999px;top:0;width:${vw}px;height:${H}px;border:0;visibility:hidden`;
        f.srcdoc = SITE;
        f.addEventListener('load', () => {
          const d = f.contentDocument; d.body.classList.toggle('broken', mode === 'broken');
          const list = runChecks(d, vw); f.remove(); resolve(list);
        }, { once: true });
        document.body.appendChild(f);
      });
    }
  };

  enhanceButtons($('#labPanel'));
  reset();
})();
