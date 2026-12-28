/**
 * Iuran Infaq Bulanan (admin) - ceklis santri yang sudah/belum membayar.
 * Daftar santri diambil dari API.getSantri (sumber sama dengan tab Data Santri).
 */
(function (root) {
  'use strict';

  const API = root.MDTA_API;
  const UI = root.MDTA_UI;
  let bound = false;
  let santri = [];
  let paid = new Map(); // id_santri -> tanggal_bayar
  let loadSeq = 0;
  const $ = (id) => document.getElementById(id);

  function currentPeriode() {
    const v = $('iuran-periode').value;
    return /^\d{4}-\d{2}$/.test(v) ? v : '';
  }

  function activeSantri() {
    return santri.filter((s) => String(s.status || 'aktif').toLowerCase() === 'aktif');
  }

  function syncKelasOptions() {
    const sel = $('iuran-kelas-filter');
    const prev = sel.value;
    const kelas = Array.from(new Set(activeSantri().map((s) => s.kelas).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, 'id', { numeric: true })
    );
    sel.innerHTML =
      '<option value="">Semua Kelas</option>' +
      kelas.map((k) => `<option value="${UI.esc(k)}">${UI.esc(k)}</option>`).join('');
    sel.value = kelas.includes(prev) ? prev : '';
    if (typeof UI.syncCustomSelect === 'function') UI.syncCustomSelect(sel);
  }

  function render() {
    const kelas = $('iuran-kelas-filter').value;
    const statusF = $('iuran-status-filter').value;
    const q = $('iuran-search').value.trim().toLowerCase();
    const base = activeSantri().filter((s) => !kelas || s.kelas === kelas);
    const lunasCount = base.filter((s) => paid.has(s.id_santri)).length;
    $('iuran-summary').textContent = `Sudah bayar ${lunasCount} · Belum bayar ${base.length - lunasCount} · Total ${base.length} santri`;

    const rows = base
      .filter((s) => !q || String(s.nama_lengkap).toLowerCase().includes(q))
      .filter((s) => !statusF || (statusF === 'lunas') === paid.has(s.id_santri))
      .sort((a, b) => String(a.nama_lengkap).localeCompare(String(b.nama_lengkap), 'id'));

    $('iuran-tbody').innerHTML = rows.length
      ? rows
          .map((s) => {
            const isPaid = paid.has(s.id_santri);
            return `<tr>
              <td><input type="checkbox" class="iuran-check" data-id="${UI.esc(s.id_santri)}" ${isPaid ? 'checked' : ''} aria-label="Sudah bayar ${UI.esc(s.nama_lengkap)}" style="width:20px;height:20px;" /></td>
              <td>${UI.esc(s.nama_lengkap)}</td>
              <td>${UI.esc(s.kelas || '-')}</td>
              <td>${isPaid ? UI.esc(paid.get(s.id_santri) || 'Lunas') : '<span class="text-muted">Belum</span>'}</td>
            </tr>`;
          })
          .join('')
      : '<tr class="table-state-row"><td colspan="4">Tidak ada santri yang cocok.</td></tr>';
  }

  async function load(force) {
    const periode = currentPeriode();
    if (!periode) return;
    const seq = ++loadSeq;
    $('iuran-tbody').innerHTML = '<tr class="table-state-row"><td colspan="4">Memuat...</td></tr>';
    try {
      const [sRes, iRes] = await Promise.all([
        force || santri.length === 0 ? API.getSantri() : Promise.resolve(null),
        API.getIuranInfaq(periode),
      ]);
      if (seq !== loadSeq) return;
      if (sRes) {
        santri = API.extractArray(sRes, ['santri', 'students']).map(API.normalizeSantri);
        syncKelasOptions();
      }
      const d = (iRes && iRes.data) || iRes || {};
      paid = new Map((d.paid || []).map((p) => [String(p.id_santri), p.tanggal_bayar]));
      render();
    } catch (err) {
      if (seq !== loadSeq) return;
      $('iuran-tbody').innerHTML = `<tr class="table-state-row"><td colspan="4">Gagal memuat: ${UI.esc(err.message)}</td></tr>`;
    }
  }

  async function toggle(cb) {
    const id = cb.dataset.id;
    const periode = currentPeriode();
    const lunas = cb.checked;
    cb.disabled = true;
    try {
      await API.saveIuranInfaq(periode, [{ id_santri: id, lunas }]);
      if (lunas) paid.set(id, new Date().toISOString().slice(0, 10));
      else paid.delete(id);
      render();
    } catch (err) {
      cb.checked = !lunas;
      cb.disabled = false;
      UI.toast(`Gagal menyimpan: ${err.message}`, 'error');
    }
  }

  function bind() {
    if (bound) return;
    bound = true;
    const now = new Date();
    $('iuran-periode').value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    $('iuran-periode').addEventListener('change', () => load(false));
    $('iuran-kelas-filter').addEventListener('change', render);
    $('iuran-status-filter').addEventListener('change', render);
    $('iuran-search').addEventListener('input', render);
    $('btn-refresh-iuran').addEventListener('click', () => load(true));
    $('iuran-tbody').addEventListener('change', (e) => {
      if (e.target && e.target.classList.contains('iuran-check')) toggle(e.target);
    });
  }

  function onShow() {
    bind();
    load(false);
  }

  root.MDTA_IURAN = { onShow };
})(window);
