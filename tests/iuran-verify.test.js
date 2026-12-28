'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const codeGs = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8');
const startIdx = codeGs.indexOf('const IURAN_INFAQ_HEADERS =');
assert(startIdx > 0, 'Blok Iuran Infaq di Code.gs tidak ditemukan');
const iuranBlock = codeGs.slice(startIdx);

// Mock minimal Apps Script environment
const props = {};
const sheets = {};

function makeSheet(name, headers) {
  const rows = [headers.slice()];
  return {
    name,
    rows,
    getLastRow: () => rows.length,
    getRange(r, c, numR, numC) {
      return {
        setValues(matrix) {
          for (let i = 0; i < numR; i++) {
            const ri = r - 1 + i;
            if (!rows[ri]) rows[ri] = [];
            for (let j = 0; j < numC; j++) {
              rows[ri][c - 1 + j] = matrix[i][j];
            }
          }
        },
      };
    },
    deleteRows(start, count) {
      rows.splice(start - 1, count);
    },
  };
}

const sandbox = {
  Date,
  Math,
  Number,
  String,
  Boolean,
  Array,
  Object,
  JSON,
  Error,
  RegExp,
  isNaN,
  PropertiesService: {
    getScriptProperties: () => ({
      getProperty: (k) => (Object.prototype.hasOwnProperty.call(props, k) ? props[k] : null),
      setProperty: (k, v) => { props[k] = String(v); },
    }),
  },
  Utilities: {
    formatDate(d, _tz, fmt) {
      const wib = new Date(d.getTime() + 7 * 3600 * 1000);
      const y = wib.getUTCFullYear();
      const m = String(wib.getUTCMonth() + 1).padStart(2, '0');
      const day = String(wib.getUTCDate()).padStart(2, '0');
      if (fmt === 'yyyy-MM') return `${y}-${m}`;
      return `${y}-${m}-${day}`;
    },
  },
  formatDateOnlyWIB(val) {
    if (!val) return '';
    if (val instanceof Date) return sandbox.Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd');
    return String(val).replace(/^'+/, '').trim();
  },
  ensureSheet(name, headers) {
    if (!sheets[name]) sheets[name] = makeSheet(name, headers);
    return sheets[name];
  },
  getSheetData(name) {
    const sh = sheets[name];
    if (!sh) return [];
    const hdr = sh.rows[0];
    return sh.rows.slice(1).map((r, i) => {
      const obj = { _rowIndex: i + 2 };
      hdr.forEach((h, c) => { obj[h] = r[c]; });
      return obj;
    });
  },
  batchAppendRows(sh, matrix) {
    matrix.forEach((r) => sh.rows.push(r.slice()));
  },
  deleteSheetRowIndices(sh, idxs) {
    const uniq = Array.from(new Set(idxs)).sort((a, b) => b - a);
    uniq.forEach((ri) => sh.rows.splice(ri - 1, 1));
  },
};

vm.runInNewContext(iuranBlock, sandbox, { filename: 'Code.gs#iuran' });

// 1. normalizeIuranPeriode handles plain string, prefixed string, and Date object
assert.strictEqual(sandbox.normalizeIuranPeriode('2026-12'), '2026-12');
assert.strictEqual(sandbox.normalizeIuranPeriode("'2026-11"), '2026-11');
assert.strictEqual(sandbox.normalizeIuranPeriode(new Date('2026-12-01T00:00:00+07:00')), '2026-12');
assert.throws(() => sandbox.normalizeIuranPeriode('bukan-tanggal'));

// 2. Legacy Date row + duplicate row handling
const iurSheet = sandbox.ensureSheet('Iuran_Infaq', ['id_iuran', 'periode', 'id_santri', 'status', 'tanggal_bayar', 'dicatat_oleh', 'nominal', 'catatan']);
iurSheet.rows.push(['IUR-old', new Date('2026-11-01T00:00:00+07:00'), 'S1', 'lunas', '2026-11-05', 'admin', '', '']);
iurSheet.rows.push(['IUR-dup1', new Date('2026-11-01T00:00:00+07:00'), 'S2', 'lunas', '2026-11-06', 'admin', 50000, '']);
iurSheet.rows.push(['IUR-dup2', "'2026-11", 'S2', 'lunas', '2026-11-07', 'admin', 50000, '']);

let res = sandbox.handleGetIuranInfaq({ periode: '2026-11' });
assert.strictEqual(res.paid.length, 2, 'Harus membaca Date row dan dedupe duplikat');
assert.strictEqual(res.summary.total_pemasukan_semua, 100000, 'Legacy lunas pakai default target 50000');

// 3. Partial payment (cicil) + full payment (lunas) + update without duplicating
res = sandbox.handleSaveIuranInfaq({
  periode: '2026-12',
  items: [
    { id_santri: 'S1', nominal: 20000, lunas: false, catatan: 'Cicil 1' },
    { id_santri: 'S2', nominal: 50000, lunas: true, catatan: 'Tunai' },
  ],
}, { username: 'kepsek' });
assert.strictEqual(res.summary.total_pemasukan_semua, 170000);
assert.strictEqual(res.paid.find((p) => p.id_santri === 'S1').status, 'cicil');
assert.strictEqual(res.paid.find((p) => p.id_santri === 'S2').status, 'lunas');
assert(String(iurSheet.rows[iurSheet.rows.length - 1][1]).startsWith("'"), 'periode harus disimpan sebagai plain text');

// Update S1 to lunas (no duplicate row)
res = sandbox.handleSaveIuranInfaq({
  periode: '2026-12',
  items: [{ id_santri: 'S1', nominal: 50000, lunas: true, catatan: 'Pelunasan' }],
}, { username: 'kepsek' });
assert.strictEqual(res.paid.filter((p) => p.id_santri === 'S1').length, 1);
assert.strictEqual(res.summary.total_pemasukan_semua, 200000);
assert.strictEqual(res.summary.saldo_tersedia, 200000);

// 4. Withdrawal validation & global balance deduction
assert.throws(() => sandbox.handleSaveIuranPenarikan({ nominal: 0, keterangan: 'Tes' }, { username: 'kepsek' }));
assert.throws(() => sandbox.handleSaveIuranPenarikan({ nominal: 10000, keterangan: '' }, { username: 'kepsek' }));
assert.throws(() => sandbox.handleSaveIuranPenarikan({ nominal: 250000, keterangan: 'Kelebihan' }, { username: 'kepsek' }));

res = sandbox.handleSaveIuranPenarikan({ nominal: 75000, keterangan: 'Beli ATK', tanggal: '2026-12-28', periode: '2026-12' }, { username: 'kepsek' });
assert.strictEqual(res.summary.total_penarikan_semua, 75000);
assert.strictEqual(res.summary.saldo_tersedia, 125000);
assert.strictEqual(res.penarikan.length, 1);

// 5. Delete withdrawal restores balance
const wdId = res.penarikan[0].id_penarikan;
res = sandbox.handleDeleteIuranPenarikan({ id_penarikan: wdId, periode: '2026-12' });
assert.strictEqual(res.summary.saldo_tersedia, 200000);
assert.strictEqual(res.penarikan.length, 0);

// 6. Cancel payment deletes row cleanly
res = sandbox.handleSaveIuranInfaq({
  periode: '2026-12',
  items: [{ id_santri: 'S2', nominal: 0, lunas: false }],
}, { username: 'kepsek' });
assert.strictEqual(res.summary.saldo_tersedia, 150000);

// 7. Config & period deletion guard
assert.throws(() => sandbox.handleSaveIuranConfig({ mode: 'delete_period', periode: '2026-12' }));
sandbox.handleSaveIuranConfig({ mode: 'save_period', periode: '2027-01', label: 'Januari 2027', target: 60000 });
sandbox.handleSaveIuranConfig({ mode: 'delete_period', periode: '2027-01' });

sandbox.handleSaveIuranConfig({ mode: 'set_target', periode: '2026-12', nominal: 75000, scope: 'active_only' });
const cfg = sandbox.loadIuranConfig();
assert.strictEqual(cfg.default_target, 50000);
assert.strictEqual(cfg.periods['2026-12'].target, 75000);

console.log('ALL IURAN INFAQ CHECKS PASSED');
