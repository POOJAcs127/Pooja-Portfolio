/* resume-viewer.js — renders the resume PDF as canvases (works on every phone; no iframe) */
(function () {
  'use strict';
  const PDF_URL = 'assets/resume/Pooja_Resume.pdf';
  const box = document.getElementById('resumePages');
  if (!box) return;
  let started = false;

  function fail() {
    box.innerHTML = '<p class="pdf-loading">The preview could not load. Use <b>Open in new tab</b> or <b>Download</b> above.</p>';
  }

  async function render() {
    if (started) return;
    started = true;
    if (!window.pdfjsLib) return fail();
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/vendor/pdf.worker.min.js';
      const pdf = await pdfjsLib.getDocument(PDF_URL).promise;
      const width = Math.max(box.clientWidth - 24, 280);
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      box.innerHTML = '';
      for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        const base = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale: (width / base.width) * dpr });
        const cv = document.createElement('canvas');
        cv.width = Math.floor(vp.width);
        cv.height = Math.floor(vp.height);
        cv.setAttribute('role', 'img');
        cv.setAttribute('aria-label', 'Resume page ' + n + ' of ' + pdf.numPages);
        box.appendChild(cv);
        await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      }
    } catch (e) {
      started = false;
      fail();
    }
  }

  document.querySelectorAll('[data-open-resume]').forEach(b =>
    b.addEventListener('click', () => setTimeout(render, 60)));
})();
