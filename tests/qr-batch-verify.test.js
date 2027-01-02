'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const exportSrc = fs.readFileSync(path.join(ROOT, 'js', 'export-utils.js'), 'utf8');

function makeSandbox(opts = {}) {
  const createdCanvases = [];
  const savedFiles = [];
  const pdfInstances = [];
  const ensureCalls = [];
  let popupDocHtml = '';
  let popupNodes = null;
  let throwOnToken = opts.throwOnToken || null;

  let throwOnCall = opts.throwOnToDataUrlCall || 0;
  let toDataUrlCount = 0;

  function makeCanvas() {
    const c = {
      width: 0,
      height: 0,
      getContext() {
        return {
          imageSmoothingEnabled: true,
          font: '',
          fillStyle: '',
          textAlign: 'left',
          textBaseline: 'top',
          globalAlpha: 1,
          clearRect() {},
          fillRect() {},
          drawImage() {},
          save() {},
          restore() {},
          beginPath() {},
          rect() {},
          clip() {},
          moveTo() {},
          lineTo() {},
          arc() {},
          closePath() {},
          fill() {},
          fillText() {},
          createLinearGradient() {
            return { addColorStop() {} };
          },
          measureText(txt) {
            return { width: String(txt || '').length * 8 };
          },
          getImageData(_x, _y, w, h) {
            return { data: new Uint8ClampedArray(Math.max(1, w * h * 4)) };
          },
          putImageData() {},
        };
      },
      toDataURL(mime) {
        toDataUrlCount += 1;
        if (throwOnCall && toDataUrlCount === throwOnCall) {
          throw new Error('Simulasi gagal encode kartu');
        }
        return `data:${mime || 'image/png'};base64,MOCK_${c.width}x${c.height}`;
      },
    };
    createdCanvases.push(c);
    return c;
  }

  function makeElement(tag) {
    const el = {
      tagName: String(tag || 'div').toUpperCase(),
      children: [],
      className: '',
      id: '',
      textContent: '',
      disabled: false,
      src: '',
      alt: '',
      width: 0,
      height: 0,
      loading: '',
      decoding: '',
      classList: {
        _set: new Set(),
        add(k) { this._set.add(k); },
        contains(k) { return this._set.has(k); },
      },
      listeners: {},
      appendChild(ch) { this.children.push(ch); return ch; },
      addEventListener(ev, fn) { this.listeners[ev] = fn; },
      decode() { return Promise.resolve(); },
      querySelector(sel) {
        if (sel === 'canvas') return el._qrCanvas || null;
        return null;
      },
    };
    return el;
  }

  class MockImage {
    constructor() {
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      this._src = '';
    }
    set src(val) {
      this._src = val;
      this.naturalWidth = 720;
      this.naturalHeight = 900;
      if (typeof this.onload === 'function') {
        queueMicrotask(() => this.onload());
      }
    }
    get src() {
      return this._src;
    }
  }

  class MockJsPDF {
    constructor() {
      this.pages = 1;
      this.images = [];
      pdfInstances.push(this);
    }
    addPage() {
      this.pages += 1;
    }
    addImage(url, fmt, x, y, w, h, _alias, comp) {
      this.images.push({ url, fmt, x, y, w, h, comp });
    }
    save(name) {
      savedFiles.push(name);
    }
  }

  class MockQRCode {
    constructor(holder, cfg) {
      if (throwOnToken && cfg && cfg.text === throwOnToken) {
        throw new Error('Simulasi gagal QR');
      }
      const qrCanvas = makeCanvas();
      qrCanvas.width = cfg.width || 360;
      qrCanvas.height = cfg.height || 360;
      holder._qrCanvas = qrCanvas;
    }
  }
  MockQRCode.CorrectLevel = { H: 2 };

  const sandbox = {
    URL,
    Promise,
    Date,
    Math,
    Map,
    Set,
    Error,
    Uint8ClampedArray,
    setTimeout,
    clearTimeout,
    Image: MockImage,
    document: {
      createElement(tag) {
        if (tag === 'canvas') return makeCanvas();
        return makeElement(tag);
      },
    },
    MDTA_UI: {
      ensureLib: async (key) => {
        ensureCalls.push(key);
        if (key === 'qrcode') sandbox.window.QRCode = MockQRCode;
        if (key === 'jspdf') sandbox.window.jspdf = { jsPDF: MockJsPDF };
        return true;
      },
    },
    open() {
      const printBtn = makeElement('button');
      printBtn.disabled = true;
      const pdfBtn = makeElement('button');
      pdfBtn.disabled = true;
      popupNodes = {
        'qr-batch-grid': makeElement('div'),
        'qr-batch-status': makeElement('span'),
        'btn-batch-print': printBtn,
        'btn-batch-pdf': pdfBtn,
      };
      return {
        closed: false,
        document: {
          open() {},
          write(html) { popupDocHtml += html; },
          close() {},
          getElementById(id) { return popupNodes[id] || null; },
          createElement(tag) { return makeElement(tag); },
        },
        print() {},
      };
    },
  };
  if (!opts.lazyLibs) {
    sandbox.QRCode = MockQRCode;
    sandbox.jspdf = { jsPDF: MockJsPDF };
  }
  sandbox.window = sandbox;
  vm.runInNewContext(exportSrc, sandbox, { filename: 'js/export-utils.js' });

  return {
    sandbox,
    createdCanvases,
    savedFiles,
    pdfInstances,
    ensureCalls,
    getPopupHtml: () => popupDocHtml,
    getPopupNodes: () => popupNodes,
  };
}

function makeStudents(count, kelas = 'Diniyyah 1') {
  return Array.from({ length: count }, (_, i) => ({
    id_santri: `S-${String(i + 1).padStart(3, '0')}`,
    nama_lengkap: `Santri Uji ${i + 1}`,
    kelas,
    qr_token: `QR-MDTA-S${i + 1}`,
  }));
}

(async () => {
  // 1. Streaming 120 santri -> 14 A4 pages, constant canvas reuse, zeroed scratch canvases
  {
    const env = makeSandbox();
    const progressEvents = [];
    const res = await env.sandbox.MDTA_EXPORT.downloadAllSantriQRPdf(
      makeStudents(120),
      'Semua Kelas',
      { onProgress: (p) => progressEvents.push(p) }
    );
    assert.equal(res.cancelled, false);
    assert.equal(res.rendered, 120);
    assert.equal(res.total, 120);
    assert.equal(res.failed.length, 0);
    assert.equal(res.fileName, 'Kartu-QR-Santri-semua-kelas.pdf');
    assert.deepEqual(env.savedFiles, ['Kartu-QR-Santri-semua-kelas.pdf']);
    assert.equal(env.pdfInstances[0].pages, 14, '120 kartu (9/hal) harus menghasilkan 14 halaman A4');
    assert.equal(env.pdfInstances[0].images.length, 120);
    assert.ok(
      env.pdfInstances[0].images.every((im) => im.fmt === 'JPEG' && im.comp === 'FAST'),
      'Semua gambar PDF harus JPEG FAST agar hemat memori'
    );
    assert.equal(progressEvents[progressEvents.length - 1].completed, 120);
    assert.ok(
      env.createdCanvases.length <= 130,
      `Kanvas tidak boleh membengkak (dapat ${env.createdCanvases.length})`
    );
    assert.ok(
      env.createdCanvases.every((c) => c.width === 0 && c.height === 0),
      'Semua work/scratch/QR canvas harus di-reset ke 0x0 setelah selesai'
    );
  }

  // 2. Per-class slug filename
  {
    const env = makeSandbox();
    const res = await env.sandbox.MDTA_EXPORT.downloadAllSantriQRPdf(
      makeStudents(10, 'Diniyyah 1'),
      'Diniyyah 1'
    );
    assert.equal(res.fileName, 'Kartu-QR-Santri-diniyyah-1.pdf');
    assert.equal(env.pdfInstances[0].pages, 2);
  }

  // 3. Cancellation aborts cleanly without saving and resets canvases
  {
    const env = makeSandbox();
    const signal = { aborted: false };
    const res = await env.sandbox.MDTA_EXPORT.downloadAllSantriQRPdf(
      makeStudents(20),
      'Semua Kelas',
      {
        signal,
        onProgress: (p) => {
          if (p.completed === 3) signal.aborted = true;
        },
      }
    );
    assert.equal(res.cancelled, true);
    assert.equal(res.rendered, 3);
    assert.equal(env.savedFiles.length, 0);
    assert.ok(env.createdCanvases.every((c) => c.width === 0 && c.height === 0));
  }

  // 4. Single card error does not abort remaining cards and reports failed entry
  {
    const env = makeSandbox({ throwOnToDataUrlCall: 2 });
    const list = makeStudents(5);
    const res = await env.sandbox.MDTA_EXPORT.downloadAllSantriQRPdf(list, 'Semua Kelas');
    assert.equal(res.rendered, 4);
    assert.equal(res.failed.length, 1);
    assert.equal(res.failed[0].id_santri, 'S-002');
    assert.equal(env.pdfInstances[0].images.length, 4);
  }

  // 5. Lazy-loads qrcode & jspdf via MDTA_UI.ensureLib when missing
  {
    const env = makeSandbox({ lazyLibs: true });
    const res = await env.sandbox.MDTA_EXPORT.downloadAllSantriQRPdf(makeStudents(4), 'Iqro 1');
    assert.equal(res.rendered, 4);
    assert.ok(env.ensureCalls.includes('qrcode'));
    assert.ok(env.ensureCalls.includes('jspdf'));
  }

  // 6. printAllSantriQRCards popup markup: no em-dash, accessible status, all cards rendered
  {
    const env = makeSandbox();
    env.sandbox.MDTA_EXPORT.printAllSantriQRCards(makeStudents(15, 'Diniyyah 2'), 'Diniyyah 2');
    const nodes = env.getPopupNodes();
    const deadline = Date.now() + 2000;
    while (nodes['btn-batch-print'].disabled && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 20));
    }
    const html = env.getPopupHtml();
    assert.equal(html.includes('&mdash;') || html.includes('—'), false, 'Popup cetak tidak boleh memakai em dash');
    assert.ok(html.includes('role="status" aria-live="polite"'));
    assert.equal(nodes['qr-batch-grid'].children.length, 15, 'Semua 15 kartu harus ter-render ke grid');
    assert.equal(nodes['btn-batch-print'].disabled, false);
    assert.equal(nodes['btn-batch-pdf'].disabled, false);
    assert.ok(env.createdCanvases.every((c) => c.width === 0 && c.height === 0));
  }

  console.log('ALL QR BATCH CHECKS PASSED');
})();
