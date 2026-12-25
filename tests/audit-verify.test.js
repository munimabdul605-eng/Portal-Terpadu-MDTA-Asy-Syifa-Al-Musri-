'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function runFrontendChecks() {
  const configSrc = fs.readFileSync(path.join(ROOT, 'js', 'config.js'), 'utf8');
  const apiSrc = fs.readFileSync(path.join(ROOT, 'js', 'api.js'), 'utf8');
  const exportSrc = fs.readFileSync(path.join(ROOT, 'js', 'export-utils.js'), 'utf8');

  // 1. No UTC toISOString date slice in export-utils
  assert.equal(exportSrc.includes('new Date().toISOString().slice(0, 10)'), false, 'export-utils must use WIB date, not UTC');

  // 2. Load config.js + api.js in isolated sandbox
  const storage = new Map();
  const fetched = [];
  const win = {
    URL,
    Promise,
    Date,
    Math,
    Intl,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
    sessionStorage: {
      length: 0,
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      key: () => null,
    },
    fetch: async (url, opts) => {
      fetched.push({ url: String(url), opts });
      return {
        ok: true,
        status: 200,
        url: String(url),
        text: async () => JSON.stringify({ status: true, data: {} }),
      };
    },
  };
  win.window = win;
  const ctx = vm.createContext(win);
  vm.runInContext(configSrc, ctx);
  vm.runInContext(apiSrc, ctx);

  // Check polling interval >= 30s
  assert.ok(win.MDTA_CONFIG.SYNC_POLL_INTERVAL_MS >= 30000, 'SYNC_POLL_INTERVAL_MS must be >= 30000ms');

  // Check esc() preserves em-dash while escaping HTML
  assert.equal(win.MDTA_UI.esc('Kelas 1 — <script>"&\''), 'Kelas 1 — &lt;script&gt;&quot;&amp;&#39;');
  assert.equal(typeof win.MDTA_UI.ensureLib, 'function');

  // Seed session token and verify GET/POST attach token
  storage.set(
    win.MDTA_CONFIG.SESSION_KEY,
    JSON.stringify({
      token: 'abc.sig123',
      user: { id_user: 'USR-01', username: 'admin', role: 'admin' },
      expiresAt: Date.now() + 60000,
    })
  );

  return Promise.all([
    win.MDTA_API.ping(),
    win.MDTA_API.getDashboard({ _force: true }),
    win.MDTA_API._rawPost('saveKelas', { data: { nama_kelas: 'Kelas 1' } }),
  ]).then(() => {
    const pingCall = fetched.find((f) => f.url.includes('action=ping'));
    const dashCall = fetched.find((f) => f.url.includes('action=getDashboard'));
    const postCall = fetched.find((f) => f.opts && f.opts.method === 'POST');
    assert.ok(pingCall && !pingCall.url.includes('token='), 'ping should not send token');
    assert.ok(dashCall && dashCall.url.includes('token=abc.sig123'), 'GET requests must attach session token');
    const postBody = JSON.parse(postCall.opts.body);
    assert.equal(postBody.token, 'abc.sig123', 'POST requests must attach session token');
  });
}

function runCodeGsSecurityChecks() {
  const codeGsPath = path.join(ROOT, 'Code.gs');
  if (!fs.existsSync(codeGsPath)) return;

  const src = fs.readFileSync(codeGsPath, 'utf8');
  const scriptProps = new Map();
  const sheets = {
    Users: [
      ['id_user', 'username', 'password', 'nama_lengkap', 'role', 'status_aktif', 'kelas_ampu', 'no_wa', 'alamat', 'pendidikan_terakhir', 'bidang_ajar', 'bio', 'foto_url', 'created_at'],
      ['USR-001', 'admin', 'rahasia123', 'Kepala Madrasah', 'admin', 'aktif', '', '', '', '', '', '', '', '2026-01-01'],
      ['USR-002', 'guru1', 'guru1234', 'Ustadz Budi', 'guru', 'aktif', 'Kelas 1 MDTA', '', '', '', '', '', '', '2026-01-01'],
    ],
    Dokumen_Arsip: [
      ['id_dokumen', 'judul', 'kategori', 'drive_id', 'drive_url', 'diunggah_oleh', 'tanggal'],
      ['DOK-001', 'Doc 1', 'Arsip', 'id1', 'https://drive/1', 'Admin', '2026-01-01'],
      ['DOK-003', 'Doc 3', 'Arsip', 'id3', 'https://drive/3', 'Admin', '2026-01-02'],
    ],
    Kelas: [
      ['id_kelas', 'nama_kelas', 'kategori_program', 'tingkat', 'keterangan', 'status', 'created_at'],
      ['KLS-01', 'Kelas 1 TPA', 'TPA', '1', '', 'aktif', '2026-01-01'],
    ],
    Presensi: [
      ['id_presensi', 'tanggal', 'id_santri', 'nama_santri', 'kelas', 'kategori_program', 'status'],
      ['PR-1', '2026-12-25', 'S-1', 'Ahmad', 'Kelas 1 TPA', 'TPA', 'Hadir'],
      ['PR-2', '2026-11-20', 'S-1', 'Ahmad', 'Kelas 1 TPA', 'TPA', 'Hadir'],
    ],
    Log_Setoran: [
      ['id_setoran', 'tanggal', 'jenis_laporan', 'kelas', 'periode', 'id_guru', 'nama_guru', 'ringkasan', 'waktu_submit'],
      ['LS-1', '2026-12-25', 'Presensi Santri', 'Kelas 1 TPA', '', 'U-1', 'Guru', 'ok', '08:00'],
    ],
  };

  function makeSheet(name) {
    return {
      getName: () => name,
      getLastRow: () => sheets[name].length,
      getLastColumn: () => (sheets[name][0] || []).length,
      getDataRange: () => ({ getValues: () => sheets[name].map((r) => r.slice()) }),
      getRange: (r, c, numR = 1, numC = 1) => {
        const range = {
          getValues: () => sheets[name].slice(r - 1, r - 1 + numR).map((row) => row.slice(c - 1, c - 1 + numC)),
          setValues: (vals) => {
            for (let i = 0; i < vals.length; i++) {
              const targetRow = sheets[name][r - 1 + i] || [];
              for (let j = 0; j < vals[i].length; j++) targetRow[c - 1 + j] = vals[i][j];
              sheets[name][r - 1 + i] = targetRow;
            }
            return range;
          },
          setValue: (v) => {
            sheets[name][r - 1][c - 1] = v;
            return range;
          },
          setFontWeight: () => range,
          setBackground: () => range,
        };
        return range;
      },
      appendRow: (arr) => sheets[name].push(arr.slice()),
      deleteRow: (rowIdx) => sheets[name].splice(rowIdx - 1, 1),
      deleteRows: (rowIdx, howMany) => sheets[name].splice(rowIdx - 1, howMany),
      setFrozenRows: () => {},
    };
  }

  const sandbox = {
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Set,
    Map,
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (scriptProps.has(k) ? scriptProps.get(k) : null),
        setProperty: (k, v) => scriptProps.set(k, String(v)),
      }),
    },
    CacheService: {
      getScriptCache: () => ({ get: () => null, put: () => {}, remove: () => {} }),
    },
    LockService: {
      getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }),
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (txt) => ({
        _txt: txt,
        setMimeType() { return this; },
        getContent() { return this._txt; },
      }),
    },
    SpreadsheetApp: {
      openById: () => ({
        getSheetByName: (n) => (sheets[n] ? makeSheet(n) : null),
        insertSheet: (n) => {
          sheets[n] = [];
          return makeSheet(n);
        },
      }),
    },
    DriveApp: {
      getFolderById: () => ({
        createFile: () => ({ getId: () => 'drv-99', getUrl: () => 'https://drive/99' }),
      }),
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' },
      getUuid: () => crypto.randomUUID(),
      base64EncodeWebSafe: (input) => {
        const buf = Buffer.isBuffer(input) ? input : Array.isArray(input) ? Buffer.from(input.map((b) => (b < 0 ? b + 256 : b))) : Buffer.from(String(input), 'utf8');
        return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_');
      },
      base64DecodeWebSafe: (str) => {
        const norm = str.replace(/-/g, '+').replace(/_/g, '/');
        return Array.from(Buffer.from(norm, 'base64'));
      },
      newBlob: (bytes) => ({
        getDataAsString: () => Buffer.from(bytes.map((b) => (b < 0 ? b + 256 : b))).toString('utf8'),
      }),
      base64Decode: (s) => Array.from(Buffer.from(s, 'base64')),
      computeDigest: (_alg, str) => Array.from(crypto.createHash('sha256').update(String(str), 'utf8').digest()),
      computeHmacSha256Signature: (msg, key) => Array.from(crypto.createHmac('sha256', String(key)).update(String(msg), 'utf8').digest()),
      formatDate: () => '2026-12-25',
    },
  };

  const ctx = vm.createContext(sandbox);
  vm.runInContext(src, ctx);

  const parseOut = (out) => JSON.parse(out.getContent());

  const isOk = (obj) => Boolean(obj && (obj.success === true || obj.status === true));

  // 1. Public ping allowed
  assert.equal(isOk(parseOut(ctx.doGet({ parameter: { action: 'ping' } }))), true);

  // 2. Unauthenticated GET & POST rejected
  assert.equal(isOk(parseOut(ctx.doGet({ parameter: { action: 'getUsers' } }))), false);
  assert.equal(isOk(parseOut(ctx.doPost({ postData: { contents: JSON.stringify({ action: 'deleteSantri', id_santri: 'S-1' }) } }))), false);

  // 3. Login with legacy plaintext password succeeds & upgrades sheet cell to sha256$
  const adminLogin = parseOut(ctx.doPost({ postData: { contents: JSON.stringify({ action: 'login', username: 'admin', password: 'rahasia123' }) } }));
  assert.equal(isOk(adminLogin), true);
  assert.ok(adminLogin.data.token.includes('.'), 'token must be signed body.sig');
  assert.ok(String(sheets.Users[1][2]).startsWith('sha256$'), 'legacy plaintext password must be upgraded to sha256$ on login');

  // 4. Subsequent login with upgraded hashed password succeeds; wrong password fails
  assert.equal(isOk(parseOut(ctx.doPost({ postData: { contents: JSON.stringify({ action: 'login', username: 'admin', password: 'rahasia123' }) } }))), true);
  assert.equal(isOk(parseOut(ctx.doPost({ postData: { contents: JSON.stringify({ action: 'login', username: 'admin', password: 'wrong' }) } }))), false);

  // 5. Tampered token rejected
  const tampered = adminLogin.data.token.slice(0, -4) + 'XXXX';
  assert.equal(isOk(parseOut(ctx.doGet({ parameter: { action: 'getUsers', token: tampered } }))), false);

  // 6. Guru token cannot access admin endpoints (even if spoofing role=admin!)
  const guruLogin = parseOut(ctx.doPost({ postData: { contents: JSON.stringify({ action: 'login', username: 'guru1', password: 'guru1234' }) } }));
  assert.equal(isOk(guruLogin), true);
  assert.equal(isOk(parseOut(ctx.doGet({ parameter: { action: 'getUsers', role: 'admin', token: guruLogin.data.token } }))), false);
  assert.equal(isOk(parseOut(ctx.doPost({ postData: { contents: JSON.stringify({ action: 'deleteSantri', role: 'admin', token: guruLogin.data.token, id_santri: 'S-1' }) } }))), false);

  // 7. Admin creating user without password (<6 chars) fails (no '123456' default)
  const weakUser = parseOut(ctx.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'saveUser',
        token: adminLogin.data.token,
        data: { username: 'guru2', nama_lengkap: 'Guru Baru', role: 'guru' },
      }),
    },
  }));
  assert.equal(isOk(weakUser), false);

  // 8. Admin creating user with strong password stores sha256$ hash
  const goodUser = parseOut(ctx.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'saveUser',
        token: adminLogin.data.token,
        data: { username: 'guru2', nama_lengkap: 'Guru Baru', role: 'guru', password: 'PasswordKuat99!' },
      }),
    },
  }));
  assert.equal(isOk(goodUser), true);
  assert.ok(String(sheets.Users[3][2]).startsWith('sha256$'), 'new user password must be stored hashed');

  // 9. Document upload ID avoids collision after delete (DOK-001, DOK-003 -> DOK-004, not DOK-003!)
  const dok = parseOut(ctx.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'uploadDokumenDrive',
        token: adminLogin.data.token,
        data: { filename: 'test.pdf', mimeType: 'application/pdf', base64Content: Buffer.from('pdf').toString('base64') },
      }),
    },
  }));
  assert.equal(isOk(dok), true);
  assert.equal(dok.data.id_dokumen, 'DOK-004', 'DOK ID must skip existing DOK-003');

  // 10. Dynamic program categories: Guru cannot save, Admin can save custom programs, custom names preserved
  const guruProg = parseOut(ctx.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'saveProgramCategories',
        token: guruLogin.data.token,
        data: { program_categories: ['TPA', 'Iqro'] },
      }),
    },
  }));
  assert.equal(isOk(guruProg), false, 'Guru must not modify program categories');

  const adminProg = parseOut(ctx.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'saveProgramCategories',
        token: adminLogin.data.token,
        data: { program_categories: ['TPA', 'Iqro', 'Tahsin'] },
      }),
    },
  }));
  assert.equal(isOk(adminProg), true);
  assert.deepEqual(adminProg.data.program_categories, ['TPA', 'Iqro', 'Tahsin']);
  assert.equal(ctx.normalizeKategoriProgram('Iqro', ''), 'Iqro', 'custom program must not be coerced to Diniyyah');
  assert.equal(ctx.normalizeKategoriProgram('Pratama', ''), 'Pratama', 'unlisted custom program must be preserved');
  assert.equal(ctx.normalizeKategoriProgram('', ''), 'TPA', 'empty program falls back to first configured program');

  // 11. Reset Rekap Data: Guru rejected, Admin deletes only matching period/class rows and preserves other months
  const guruReset = parseOut(ctx.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'resetRekapData',
        token: guruLogin.data.token,
        data: { mode: 'santri', bulan: 12, tahun: 2026 },
      }),
    },
  }));
  assert.equal(isOk(guruReset), false, 'Guru must not reset rekap data');

  const adminReset = parseOut(ctx.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'resetRekapData',
        token: adminLogin.data.token,
        data: { mode: 'santri', bulan: 12, tahun: 2026, kelas: 'Kelas 1 TPA' },
      }),
    },
  }));
  assert.equal(isOk(adminReset), true);
  assert.equal(adminReset.data.deleted_count, 1, 'should delete only Dec 2026 row');
  assert.equal(sheets.Presensi.length, 2, 'header + Nov 2026 row must remain intact');
  assert.equal(sheets.Log_Setoran.length, 1, 'matching Dec 2026 Log_Setoran row should also be cleaned');
}

(async () => {
  await runFrontendChecks();
  runCodeGsSecurityChecks();
  console.log(`ALL CHECKS PASSED (${path.basename(ROOT)})`);
})();
