/**
 * Iuran Infaq Bulanan (Admin)
 * Mengikuti skema & tampilan Iuran Makan Santri, disesuaikan per bulan:
 * - Data santri diambil langsung dari Data Santri MDTA (API.getSantri)
 * - Pembayaran nominal / cicil / lunas per bulan + filter kumplit
 * - Penarikan saldo global (mengurangi total saldo dari seluruh bulan)
 * - Ekspor PDF, Excel (.xlsx 3 sheet), dan Salin Rekap WA
 */
(function (root) {
  'use strict';

  const API = root.MDTA_API;
  const UI = root.MDTA_UI;
  const MONTH_NAMES = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  const $ = (id) => document.getElementById(id);

  let bound = false;
  let loadSeq = 0;
  let activePeriode = '';
  let lastSessionKey = '';
  let santri = [];
  let config = { default_target: 50000, periods: {} };
  let paid = new Map(); // id_santri -> { status, nominal, tanggal_bayar, catatan, dicatat_oleh }
  let allPayments = [];
  let penarikan = [];
  let summary = { total_pemasukan_semua: 0, total_penarikan_semua: 0, saldo_tersedia: 0, period_totals: {} };
  const savingIds = new Set(); // id_santri yang sedang disimpan di background
  let saveQueue = Promise.resolve();
  let inFlightSaves = 0;

  function todayWib() {
    if (UI && typeof UI.todayISO === 'function') return UI.todayISO();
    const wib = new Date(Date.now() + 7 * 3600 * 1000);
    return `${wib.getUTCFullYear()}-${String(wib.getUTCMonth() + 1).padStart(2, '0')}-${String(wib.getUTCDate()).padStart(2, '0')}`;
  }

  function currentMonthWib() {
    return todayWib().slice(0, 7);
  }

  function formatRp(val) {
    return 'Rp ' + (Math.round(Number(val) || 0)).toLocaleString('id-ID');
  }

  function periodeLabel(periode) {
    const cfgP = config.periods && config.periods[periode];
    if (cfgP && cfgP.label) return cfgP.label;
    const m = String(periode || '').match(/^(\d{4})-(0[1-9]|1[0-2])$/);
    if (!m) return String(periode || '');
    return `${MONTH_NAMES[Number(m[2]) - 1]} ${m[1]}`;
  }

  function periodeTarget(periode) {
    const cfgP = config.periods && config.periods[periode];
    if (cfgP && cfgP.target !== undefined && cfgP.target !== null && cfgP.target !== '') {
      return Math.max(0, Number(cfgP.target) || 0);
    }
    return Math.max(0, Number(config.default_target) || 0);
  }

  function periodeDateRange(periode) {
    const cfgP = config.periods && config.periods[periode];
    return (cfgP && cfgP.dateRange) ? String(cfgP.dateRange) : '';
  }

  function getOrgName() {
    const ls = root.MDTA_LEMBAGA && typeof root.MDTA_LEMBAGA.get === 'function' ? root.MDTA_LEMBAGA.get() : null;
    if (ls && ls.nama_lembaga) return String(ls.nama_lembaga);
    return (root.MDTA_CONFIG && root.MDTA_CONFIG.APP_SUBTITLE) || "MDTA Asy-Syifa Al-Musri'";
  }

  function getKnownPeriods() {
    const set = new Set([currentMonthWib()]);
    if (activePeriode) set.add(activePeriode);
    Object.keys((config && config.periods) || {}).forEach((p) => {
      if (/^\d{4}-(0[1-9]|1[0-2])$/.test(p)) set.add(p);
    });
    allPayments.forEach((r) => {
      if (/^\d{4}-(0[1-9]|1[0-2])$/.test(r.periode)) set.add(r.periode);
    });
    return Array.from(set).sort();
  }

  function getPaymentStatus(santriId, mapOverride, targetOverride) {
    const target = targetOverride !== undefined ? targetOverride : periodeTarget(activePeriode);
    const map = mapOverride || paid;
    const rec = map.get(String(santriId)) || null;
    const nominal = rec ? Math.max(0, Number(rec.nominal) || 0) : 0;
    const isLunas = Boolean(rec && (rec.status === 'lunas' || (target > 0 && nominal >= target)));
    const isCicil = !isLunas && nominal > 0;
    const kurang = isLunas ? 0 : Math.max(0, target - nominal);
    return {
      paid: nominal,
      target,
      isLunas,
      isCicil,
      kurang,
      statusLabel: isLunas ? 'Lunas' : (isCicil ? 'Cicil' : 'Belum'),
      tanggal_bayar: rec ? (rec.tanggal_bayar || '') : '',
      catatan: rec ? (rec.catatan || '') : '',
    };
  }

  function getBaseSantri() {
    const statusSantri = $('iuran-santri-status-filter') ? $('iuran-santri-status-filter').value : 'aktif';
    return santri.filter((s) => {
      if (!statusSantri) return true;
      const st = String(s.status || 'aktif').toLowerCase();
      return statusSantri === 'aktif' ? st === 'aktif' : st !== 'aktif';
    });
  }

  function applyFilters(base) {
    const kelas = $('iuran-kelas-filter').value;
    const jk = $('iuran-jk-filter').value;
    const statusF = $('iuran-status-filter').value;
    const sortBy = $('iuran-sort').value;
    const q = $('iuran-search').value.trim().toLowerCase();

    const list = base.filter((s) => {
      if (kelas && s.kelas !== kelas) return false;
      if (jk && String(s.jenis_kelamin || '') !== jk) return false;
      const st = getPaymentStatus(s.id_santri);
      if (statusF === 'lunas' && !st.isLunas) return false;
      if (statusF === 'belum' && st.isLunas) return false;
      if (statusF === 'cicil' && !st.isCicil) return false;
      if (statusF === 'belum_murni' && (st.isLunas || st.isCicil)) return false;
      if (q) {
        const hay = `${s.nama_lengkap} ${s.nis || ''} ${s.kelas || ''} ${s.nama_ayah_kandung || ''} ${st.catatan || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'nama_desc') return String(b.nama_lengkap).localeCompare(String(a.nama_lengkap), 'id');
      if (sortBy === 'kelas') {
        const kc = String(a.kelas || '').localeCompare(String(b.kelas || ''), 'id', { numeric: true });
        return kc !== 0 ? kc : String(a.nama_lengkap).localeCompare(String(b.nama_lengkap), 'id');
      }
      if (sortBy === 'paid_desc') {
        const diff = getPaymentStatus(b.id_santri).paid - getPaymentStatus(a.id_santri).paid;
        return diff !== 0 ? diff : String(a.nama_lengkap).localeCompare(String(b.nama_lengkap), 'id');
      }
      if (sortBy === 'kurang_desc') {
        const diff = getPaymentStatus(b.id_santri).kurang - getPaymentStatus(a.id_santri).kurang;
        return diff !== 0 ? diff : String(a.nama_lengkap).localeCompare(String(b.nama_lengkap), 'id');
      }
      return String(a.nama_lengkap).localeCompare(String(b.nama_lengkap), 'id');
    });

    return list;
  }

  function computeStats(list) {
    const targetPerPerson = periodeTarget(activePeriode);
    const totalMembers = list.length;
    const totalTarget = totalMembers * targetPerPerson;
    let totalCollected = 0;
    let lunasCount = 0;
    let cicilCount = 0;
    let belumCount = 0;
    list.forEach((s) => {
      const st = getPaymentStatus(s.id_santri);
      totalCollected += st.paid;
      if (st.isLunas) lunasCount++;
      else if (st.isCicil) cicilCount++;
      else belumCount++;
    });
    const pct = totalMembers > 0 ? Math.round((lunasCount / totalMembers) * 100) : 0;
    const kekurangan = Math.max(0, totalTarget - totalCollected);
    return { totalMembers, targetPerPerson, totalTarget, totalCollected, lunasCount, cicilCount, belumCount, pct, kekurangan };
  }

  function syncKelasOptions() {
    const sel = $('iuran-kelas-filter');
    const prev = sel.value;
    const kelas = Array.from(new Set(santri.map((s) => s.kelas).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, 'id', { numeric: true })
    );
    sel.innerHTML =
      '<option value="">Semua Kelas</option>' +
      kelas.map((k) => `<option value="${UI.esc(k)}">${UI.esc(k)}</option>`).join('');
    sel.value = kelas.includes(prev) ? prev : '';
    if (typeof UI.syncCustomSelect === 'function') UI.syncCustomSelect(sel);
  }

  function syncStatusPills() {
    const statusF = $('iuran-status-filter').value;
    document.querySelectorAll('[data-iuran-status]').forEach((btn) => {
      const key = btn.dataset.iuranStatus;
      const isMatch =
        (key === 'semua' && statusF === 'semua') ||
        (key === 'lunas' && statusF === 'lunas') ||
        (key === 'belum' && (statusF === 'belum' || statusF === 'cicil' || statusF === 'belum_murni'));
      btn.classList.toggle('active', isMatch);
    });
  }

  function buildWaText(list, stats) {
    const label = periodeLabel(activePeriode);
    const range = periodeDateRange(activePeriode);
    const belumList = list.filter((s) => !getPaymentStatus(s.id_santri).isLunas);
    const kelas = $('iuran-kelas-filter').value;

    const lines = [
      `*Rekap Iuran Infaq — ${label}*`,
      getOrgName() + (kelas ? ` · Kelas ${kelas}` : ''),
      range ? `Periode: ${range}` : null,
      `Terkumpul: ${formatRp(stats.totalCollected)} / ${formatRp(stats.totalTarget)}`,
      `Lunas: ${stats.lunasCount}/${stats.totalMembers} (${stats.pct}%) · Cicil: ${stats.cicilCount} · Belum: ${stats.belumCount}`,
      `Saldo Kas Total: ${formatRp(summary.saldo_tersedia)}`,
    ].filter(Boolean);

    if (belumList.length > 0) {
      lines.push('', 'Belum Lunas:');
      belumList.slice(0, 20).forEach((s) => {
        const st = getPaymentStatus(s.id_santri);
        lines.push(st.isCicil ? `- ${s.nama_lengkap} (baru ${formatRp(st.paid)})` : `- ${s.nama_lengkap}`);
      });
      if (belumList.length > 20) lines.push(`...dan ${belumList.length - 20} santri lainnya`);
    } else if (stats.totalMembers > 0) {
      lines.push('', 'Alhamdulillah semua santri sudah lunas!');
    }
    return lines.join('\n');
  }

  function applyServerPayload(payload) {
    const d = (payload && payload.data) || payload || {};
    if (d.config && typeof d.config === 'object') {
      config = {
        default_target: Math.max(0, Number(d.config.default_target) || 50000),
        periods: d.config.periods && typeof d.config.periods === 'object' ? d.config.periods : {},
      };
    }
    paid = new Map();
    (Array.isArray(d.paid) ? d.paid : []).forEach((p) => {
      const id = String(p.id_santri || '').trim();
      if (!id) return;
      paid.set(id, {
        status: String(p.status || 'lunas').toLowerCase(),
        nominal: Math.max(0, Number(p.nominal) || 0),
        tanggal_bayar: p.tanggal_bayar || '',
        catatan: p.catatan || '',
        dicatat_oleh: p.dicatat_oleh || '',
      });
    });
    allPayments = Array.isArray(d.all_payments) ? d.all_payments : [];
    penarikan = Array.isArray(d.penarikan) ? d.penarikan : [];
    if (d.summary && typeof d.summary === 'object') {
      summary = {
        total_pemasukan_semua: Number(d.summary.total_pemasukan_semua) || 0,
        total_penarikan_semua: Number(d.summary.total_penarikan_semua) || 0,
        saldo_tersedia: Number(d.summary.saldo_tersedia) || 0,
        period_totals: d.summary.period_totals || {},
      };
    }
    const dashMetric = $('admin-card-metric-iuran');
    if (dashMetric) dashMetric.textContent = formatRp(summary.saldo_tersedia);
  }

  function renderPeriodPills() {
    const periods = getKnownPeriods();
    const wrap = $('iuran-period-pills');
    wrap.innerHTML = periods
      .map((p) => {
        const cls = p === activePeriode ? 'iuran-dark-pill' : 'iuran-pill-btn';
        return `<button type="button" data-iuran-period="${UI.esc(p)}" class="${cls} iuran-btn-sm">${UI.esc(periodeLabel(p))}</button>`;
      })
      .join('');
    if ($('iuran-periode').value !== activePeriode) $('iuran-periode').value = activePeriode;
  }

  function renderWithdrawals() {
    const wdList = $('iuran-wd-list');
    const wdSub = $('iuran-wd-sub');
    wdSub.textContent = penarikan.length
      ? `${penarikan.length} transaksi · Total ditarik ${formatRp(summary.total_penarikan_semua)}`
      : 'Setiap penarikan langsung mengurangi Total Saldo Kas seluruh bulan.';

    if (penarikan.length === 0) {
      wdList.innerHTML = '<div class="iuran-empty">Belum ada riwayat penarikan saldo.</div>';
      return;
    }

    wdList.innerHTML = penarikan
      .map((w) => `
        <div class="iuran-wd-row">
          <div style="min-width:0;flex:1;">
            <div class="iuran-card-name">${UI.esc(w.keterangan || 'Penarikan saldo')}</div>
            <div class="iuran-card-meta">
              <span>${UI.esc(w.tanggal || '-')}</span>
              ${w.dicatat_oleh ? `<span>· oleh ${UI.esc(w.dicatat_oleh)}</span>` : ''}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
            <div class="iuran-bal-val is-out">-${UI.esc(formatRp(w.nominal))}</div>
            <button type="button" class="iuran-wd-del no-print" data-iuran-del-wd="${UI.esc(w.id_penarikan)}" title="Hapus penarikan" aria-label="Hapus penarikan ${UI.esc(w.keterangan)}">
              <i data-lucide="trash-2" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      `)
      .join('');
    UI.refreshIcons(wdList);
  }

  function render() {
    const base = getBaseSantri();
    const kelas = $('iuran-kelas-filter').value;
    const jk = $('iuran-jk-filter').value;
    const scopeList = base.filter((s) => (!kelas || s.kelas === kelas) && (!jk || String(s.jenis_kelamin || '') === jk));
    const scopeStats = computeStats(scopeList);
    const filtered = applyFilters(base);
    const label = periodeLabel(activePeriode);
    const range = periodeDateRange(activePeriode);

    $('iuran-org-name').textContent = getOrgName();
    $('iuran-target-label').textContent = `${formatRp(scopeStats.targetPerPerson)}/bulan`;

    // Hero Aura
    $('iuran-hero-period').textContent = `${label}${range ? ' (' + range + ')' : ''} · Live`;
    $('iuran-hero-ratio').textContent = `${scopeStats.lunasCount}/${scopeStats.totalMembers} Lunas`;
    $('iuran-hero-total').textContent = formatRp(scopeStats.totalCollected);
    $('iuran-hero-sub').textContent = `Target ${formatRp(scopeStats.totalTarget)} · Kurang ${formatRp(scopeStats.kekurangan)}`;
    $('iuran-hero-pct').textContent = `${scopeStats.pct}%`;
    $('iuran-hero-bar').style.width = `${scopeStats.pct}%`;
    $('iuran-progress-wrap').setAttribute('aria-valuenow', String(scopeStats.pct));

    // Saldo Kas Global
    $('iuran-saldo-val').textContent = formatRp(summary.saldo_tersedia);
    $('iuran-saldo-meta').textContent = `Masuk ${formatRp(summary.total_pemasukan_semua)} · Ditarik ${formatRp(summary.total_penarikan_semua)}`;

    // 3 Filter Pills
    $('iuran-flt-semua').textContent = `Semua (${scopeStats.totalMembers})`;
    $('iuran-flt-lunas').textContent = `Lunas (${scopeStats.lunasCount})`;
    $('iuran-flt-belum').textContent = `Belum / Cicil (${scopeStats.cicilCount + scopeStats.belumCount})`;
    syncStatusPills();

    renderPeriodPills();

    // Section title & summary
    $('iuran-list-title').textContent = `Daftar Santri — ${label}`;
    $('iuran-list-sub').textContent = `Target ${formatRp(scopeStats.targetPerPerson)}/bulan · Sumber: Data Santri MDTA`;
    $('iuran-filter-summary').textContent =
      `Menampilkan ${filtered.length} dari ${base.length} santri · Lunas ${scopeStats.lunasCount} · Cicil ${scopeStats.cicilCount} · Belum ${scopeStats.belumCount}`;

    // Student Cards
    const listEl = $('iuran-member-list');
    if (santri.length === 0) {
      listEl.innerHTML = '<div class="iuran-empty">Belum ada data santri di MDTA. Tambahkan lewat tab <strong>Data Santri</strong>.</div>';
    } else if (filtered.length === 0) {
      listEl.innerHTML = '<div class="iuran-empty">Tidak ada santri yang cocok dengan filter atau pencarian ini.</div>';
    } else {
      listEl.innerHTML = filtered
        .map((s, idx) => {
          const st = getPaymentStatus(s.id_santri);
          const badgeClass = st.isLunas ? 'lunas' : (st.isCicil ? 'cicil' : 'belum');
          const jkTag = s.jk_short && s.jk_short !== '-' ? s.jk_short : '';
          return `
            <div class="iuran-card ${st.isLunas ? 'is-lunas' : ''}">
              <div class="iuran-card-head">
                <div class="iuran-card-left">
                  <div class="iuran-num-sq">${String(idx + 1).padStart(2, '0')}</div>
                  <div style="min-width:0;">
                    <div class="iuran-card-name">${UI.esc(s.nama_lengkap)}</div>
                    <div class="iuran-card-meta">
                      <span class="iuran-badge ${badgeClass}">${st.isLunas ? '✓ Lunas' : st.statusLabel}</span>
                      ${s.kelas ? `<span class="iuran-badge kelas">${UI.esc(s.kelas)}${jkTag ? ' · ' + UI.esc(jkTag) : ''}</span>` : ''}
                      ${s.nis ? `<span>NIS ${UI.esc(s.nis)}</span>` : ''}
                      ${st.catatan ? `<span>· ${UI.esc(st.catatan)}</span>` : ''}
                    </div>
                  </div>
                </div>
                <div class="iuran-bal-col">
                  <div class="iuran-bal-val">${UI.esc(formatRp(st.paid))}</div>
                  <div class="iuran-bal-sub">${st.isLunas ? UI.esc(st.tanggal_bayar || 'Lunas') : 'Kurang ' + UI.esc(formatRp(st.kurang))}</div>
                </div>
              </div>
              <div class="iuran-card-actions no-print">
                <button type="button" data-iuran-action="toggle" data-id="${UI.esc(s.id_santri)}" class="${st.isLunas ? 'iuran-mint-pill' : 'iuran-dark-pill'}" ${savingIds.has(s.id_santri) ? 'disabled' : ''}>
                  ${st.isLunas ? '✓ Lunas (Batal)' : '✓ Ceklis Lunas'}
                </button>
                <button type="button" data-iuran-action="nominal" data-id="${UI.esc(s.id_santri)}" class="iuran-pill-btn" ${savingIds.has(s.id_santri) ? 'disabled' : ''}>
                  Rp Nominal
                </button>
              </div>
            </div>
          `;
        })
        .join('');
    }

    renderWithdrawals();
    $('iuran-wa-preview').textContent = buildWaText(scopeList, scopeStats);
  }

  function openIuranModal(title, sub, bodyHtml) {
    $('iuran-modal-title').textContent = title;
    $('iuran-modal-sub').textContent = sub || '';
    $('iuran-modal-body').innerHTML = bodyHtml;
    UI.openModal('modal-iuran-action');
    UI.refreshIcons($('modal-iuran-action'));
  }

  function closeIuranModal() {
    UI.closeModal('modal-iuran-action');
    $('iuran-modal-body').innerHTML = '';
  }

  async function load(force) {
    if (!activePeriode) activePeriode = currentMonthWib();
    const seq = ++loadSeq;
    const reqPeriode = activePeriode;
    $('iuran-member-list').innerHTML = '<div class="iuran-empty">Memuat data iuran infaq...</div>';
    try {
      const [sRes, iRes] = await Promise.all([
        force || santri.length === 0 ? API.getSantri(force ? { _force: true } : undefined) : Promise.resolve(null),
        API.getIuranInfaq(reqPeriode, force ? { _force: true } : undefined),
      ]);
      if (seq !== loadSeq) return;
      if (sRes) {
        santri = API.extractArray(sRes, ['santri', 'students']).map(API.normalizeSantri);
        syncKelasOptions();
      }
      applyServerPayload(iRes);
      render();
    } catch (err) {
      if (seq !== loadSeq) return;
      $('iuran-member-list').innerHTML = `<div class="iuran-empty">Gagal memuat: ${UI.esc(err.message)}</div>`;
    }
  }

  function applyOptimisticPayment(santriId, payloadItem, target) {
    const prevRec = paid.has(santriId) ? Object.assign({}, paid.get(santriId)) : null;
    const prevNominal = prevRec ? Math.max(0, Number(prevRec.nominal) || 0) : 0;
    const hasNom = payloadItem.nominal !== undefined && payloadItem.nominal !== null && payloadItem.nominal !== '';
    const nextNominal = hasNom ? Math.max(0, Number(payloadItem.nominal) || 0) : (payloadItem.lunas ? target : 0);
    const isLunas = Boolean(payloadItem.lunas) || (target > 0 && nextNominal >= target);
    const keep = isLunas || nextNominal > 0;
    const delta = nextNominal - prevNominal;

    if (keep) {
      paid.set(santriId, {
        status: isLunas ? 'lunas' : 'cicil',
        nominal: nextNominal,
        tanggal_bayar: payloadItem.tanggal_bayar || todayWib(),
        catatan: String(payloadItem.catatan || '').trim(),
        dicatat_oleh: prevRec ? prevRec.dicatat_oleh : '',
      });
    } else {
      paid.delete(santriId);
    }

    summary.total_pemasukan_semua += delta;
    summary.saldo_tersedia += delta;
    if (summary.period_totals && activePeriode) {
      summary.period_totals[activePeriode] = (Number(summary.period_totals[activePeriode]) || 0) + delta;
    }
    const dashMetric = $('admin-card-metric-iuran');
    if (dashMetric) dashMetric.textContent = formatRp(summary.saldo_tersedia);

    return { prevRec, delta };
  }

  function revertOptimisticPayment(santriId, periode, snap) {
    if (periode !== activePeriode) return;
    if (snap.prevRec) paid.set(santriId, snap.prevRec);
    else paid.delete(santriId);
    summary.total_pemasukan_semua -= snap.delta;
    summary.saldo_tersedia -= snap.delta;
    if (summary.period_totals && activePeriode) {
      summary.period_totals[activePeriode] = (Number(summary.period_totals[activePeriode]) || 0) - snap.delta;
    }
    const dashMetric = $('admin-card-metric-iuran');
    if (dashMetric) dashMetric.textContent = formatRp(summary.saldo_tersedia);
  }

  function savePayment(santriId, payloadItem, successMsg) {
    const seq = loadSeq;
    const targetPeriode = activePeriode;
    const target = periodeTarget(targetPeriode);

    // Optimistic UI: langsung ubah tampilan & total saldo tanpa menunggu server
    const snap = applyOptimisticPayment(santriId, payloadItem, target);
    savingIds.add(santriId);
    inFlightSaves += 1;
    render();
    if (successMsg) UI.toast(successMsg, 'success');

    // Antrekan request supaya tidak tabrakan LockService di Apps Script
    saveQueue = saveQueue.then(async () => {
      try {
        const res = await API.saveIuranInfaq(targetPeriode, [Object.assign({ id_santri: santriId }, payloadItem)]);
        savingIds.delete(santriId);
        inFlightSaves = Math.max(0, inFlightSaves - 1);
        if (seq !== loadSeq || targetPeriode !== activePeriode) return;
        // Sinkron penuh dengan server hanya setelah tidak ada save lain yg masih antre
        if (inFlightSaves === 0) applyServerPayload(res);
      } catch (err) {
        savingIds.delete(santriId);
        inFlightSaves = Math.max(0, inFlightSaves - 1);
        if (seq === loadSeq && targetPeriode === activePeriode) {
          revertOptimisticPayment(santriId, targetPeriode, snap);
        }
        UI.toast(`Gagal menyimpan (dibatalkan): ${err.message}`, 'error');
      } finally {
        if (seq === loadSeq && targetPeriode === activePeriode) render();
      }
    });
  }

  function handleToggleLunas(santriId) {
    const s = santri.find((x) => x.id_santri === santriId);
    if (!s) return;
    const st = getPaymentStatus(santriId);
    if (st.isLunas) {
      savePayment(santriId, { lunas: false, nominal: 0, catatan: '' }, `Status lunas ${s.nama_lengkap} dibatalkan`);
    } else {
      savePayment(
        santriId,
        { lunas: true, nominal: st.target, tanggal_bayar: todayWib(), catatan: st.catatan || 'Lunas' },
        `${s.nama_lengkap} ditandai Lunas (${formatRp(st.target)})`
      );
    }
  }

  function openNominalModal(santriId) {
    const s = santri.find((x) => x.id_santri === santriId);
    if (!s) return;
    const st = getPaymentStatus(santriId);
    const half = Math.round(st.target / 2);

    openIuranModal(
      s.nama_lengkap,
      `Target ${formatRp(st.target)} · Terbayar ${formatRp(st.paid)}`,
      `
        <div class="field-group">
          <label class="field-label" for="iur-nom-val">Nominal Bayar (Rp)</label>
          <input id="iur-nom-val" type="number" min="0" step="500" inputmode="numeric" class="input-control" value="${st.paid > 0 ? st.paid : st.target}" style="font-size:1.15rem;font-weight:800;" />
          <div class="iuran-quick-chips">
            <button type="button" class="iuran-quick-chip" data-qval="${half}">50% (${formatRp(half)})</button>
            <button type="button" class="iuran-quick-chip" data-qval="${st.target}">Lunas (${formatRp(st.target)})</button>
            <button type="button" class="iuran-quick-chip" data-qval="0">Reset Rp 0</button>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="iur-nom-tgl">Tanggal Bayar</label>
          <input id="iur-nom-tgl" type="date" class="input-control" value="${UI.esc(st.tanggal_bayar || todayWib())}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="iur-nom-note">Catatan (opsional)</label>
          <input id="iur-nom-note" type="text" class="input-control" maxlength="200" placeholder="Tunai / Transfer / Cicil" value="${UI.esc(st.catatan)}" />
        </div>
        <div class="iuran-modal-grid2">
          <button type="button" id="iur-m-cancel" class="btn btn-secondary">Batal</button>
          <button type="button" id="iur-m-save" class="btn btn-primary">Simpan</button>
        </div>
      `
    );

    const valEl = $('iur-nom-val');
    valEl.focus();
    valEl.select();
    $('modal-iuran-action').querySelectorAll('[data-qval]').forEach((b) => {
      b.addEventListener('click', () => { valEl.value = Number(b.dataset.qval) || 0; });
    });
    $('iur-m-cancel').addEventListener('click', closeIuranModal);
    const submit = () => {
      const nom = Math.max(0, Number(valEl.value) || 0);
      const tgl = $('iur-nom-tgl').value || todayWib();
      const note = $('iur-nom-note').value.trim();
      closeIuranModal();
      savePayment(
        santriId,
        { nominal: nom, lunas: st.target > 0 && nom >= st.target, tanggal_bayar: tgl, catatan: note },
        `Pembayaran ${s.nama_lengkap} (${formatRp(nom)}) tersimpan`
      );
    };
    valEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    $('iur-m-save').addEventListener('click', submit);
  }

  function openTargetModal() {
    const curTarget = periodeTarget(activePeriode);
    openIuranModal(
      'Atur Nominal Iuran Bulanan',
      `Bulan aktif: ${periodeLabel(activePeriode)}`,
      `
        <div class="field-group">
          <label class="field-label" for="iur-ct-val">Nominal Iuran per Bulan (Rp)</label>
          <input id="iur-ct-val" type="number" min="0" step="500" inputmode="numeric" class="input-control" value="${curTarget}" style="font-size:1.15rem;font-weight:800;" />
          <div class="iuran-quick-chips">
            <button type="button" class="iuran-quick-chip" data-ctval="10000">Rp 10.000</button>
            <button type="button" class="iuran-quick-chip" data-ctval="20000">Rp 20.000</button>
            <button type="button" class="iuran-quick-chip" data-ctval="30000">Rp 30.000</button>
            <button type="button" class="iuran-quick-chip" data-ctval="50000">Rp 50.000</button>
            <button type="button" class="iuran-quick-chip" data-ctval="100000">Rp 100.000</button>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="iur-ct-scope">Terapkan ke</label>
          <select id="iur-ct-scope" class="select-control">
            <option value="active_default">Bulan aktif &amp; default bulan baru</option>
            <option value="active_only">Bulan aktif ini saja</option>
            <option value="all">Semua bulan &amp; default bulan baru</option>
          </select>
        </div>
        <div class="iuran-modal-grid2">
          <button type="button" id="iur-m-cancel" class="btn btn-secondary">Batal</button>
          <button type="button" id="iur-m-save" class="btn btn-primary">Simpan Nominal</button>
        </div>
      `
    );

    const valEl = $('iur-ct-val');
    valEl.focus();
    valEl.select();
    $('modal-iuran-action').querySelectorAll('[data-ctval]').forEach((b) => {
      b.addEventListener('click', () => { valEl.value = Number(b.dataset.ctval) || 0; });
    });
    $('iur-m-cancel').addEventListener('click', closeIuranModal);
    $('iur-m-save').addEventListener('click', async () => {
      const nominal = Math.max(0, Number(valEl.value) || 0);
      const scope = $('iur-ct-scope').value;
      closeIuranModal();
      try {
        await API.saveIuranConfig({ mode: 'set_target', periode: activePeriode, nominal, scope });
        UI.toast(`Nominal iuran diubah menjadi ${formatRp(nominal)}/bulan`, 'success');
        await load(true);
      } catch (err) {
        UI.toast(`Gagal menyimpan target: ${err.message}`, 'error');
      }
    });
  }

  function openAddPeriodModal() {
    const known = getKnownPeriods();
    const last = known[known.length - 1] || currentMonthWib();
    const [ly, lm] = last.split('-').map(Number);
    const nextDate = new Date(ly, lm, 1);
    const defaultNext = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
    const defaultLabel = `${MONTH_NAMES[nextDate.getMonth()]} ${nextDate.getFullYear()}`;

    openIuranModal(
      'Tambah Bulan Iuran',
      'Buat periode pencatatan infaq bulanan baru.',
      `
        <div class="field-group">
          <label class="field-label" for="iur-p-month">Bulan (YYYY-MM)</label>
          <input id="iur-p-month" type="month" class="input-control" value="${defaultNext}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="iur-p-label">Label Bulan</label>
          <input id="iur-p-label" type="text" class="input-control" value="${UI.esc(defaultLabel)}" />
        </div>
        <div class="iuran-modal-grid2">
          <div class="field-group">
            <label class="field-label" for="iur-p-range">Keterangan Tanggal</label>
            <input id="iur-p-range" type="text" class="input-control" placeholder="Opsional" />
          </div>
          <div class="field-group">
            <label class="field-label" for="iur-p-target">Target (Rp)</label>
            <input id="iur-p-target" type="number" min="0" step="500" class="input-control" value="${config.default_target}" />
          </div>
        </div>
        <div class="iuran-modal-grid2">
          <button type="button" id="iur-m-cancel" class="btn btn-secondary">Batal</button>
          <button type="button" id="iur-m-save" class="btn btn-primary">Buat Bulan</button>
        </div>
      `
    );

    $('iur-p-month').addEventListener('change', () => {
      const m = $('iur-p-month').value.match(/^(\d{4})-(0[1-9]|1[0-2])$/);
      if (m) $('iur-p-label').value = `${MONTH_NAMES[Number(m[2]) - 1]} ${m[1]}`;
    });
    $('iur-m-cancel').addEventListener('click', closeIuranModal);
    $('iur-m-save').addEventListener('click', async () => {
      const p = $('iur-p-month').value;
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(p)) {
        UI.toast('Pilih bulan yang valid.', 'error');
        return;
      }
      const label = $('iur-p-label').value.trim();
      const dateRange = $('iur-p-range').value.trim();
      const target = Math.max(0, Number($('iur-p-target').value) || 0);
      closeIuranModal();
      try {
        await API.saveIuranConfig({ mode: 'save_period', periode: p, label, dateRange, target });
        activePeriode = p;
        UI.toast(`Periode "${label || p}" siap digunakan`, 'success');
        await load(true);
      } catch (err) {
        UI.toast(`Gagal membuat bulan: ${err.message}`, 'error');
      }
    });
  }

  function openEditPeriodModal() {
    const label = periodeLabel(activePeriode);
    const range = periodeDateRange(activePeriode);
    const target = periodeTarget(activePeriode);
    const hasPayments = paid.size > 0;

    openIuranModal(
      'Atur Bulan Aktif',
      `Periode: ${activePeriode}`,
      `
        <div class="field-group">
          <label class="field-label" for="iur-ep-label">Label Bulan</label>
          <input id="iur-ep-label" type="text" class="input-control" value="${UI.esc(label)}" />
        </div>
        <div class="iuran-modal-grid2">
          <div class="field-group">
            <label class="field-label" for="iur-ep-range">Keterangan Tanggal</label>
            <input id="iur-ep-range" type="text" class="input-control" value="${UI.esc(range)}" placeholder="Opsional" />
          </div>
          <div class="field-group">
            <label class="field-label" for="iur-ep-target">Target (Rp)</label>
            <input id="iur-ep-target" type="number" min="0" step="500" class="input-control" value="${target}" />
          </div>
        </div>
        <div class="iuran-modal-grid2">
          ${!hasPayments && activePeriode !== currentMonthWib()
            ? '<button type="button" id="iur-m-del" class="btn btn-danger">Hapus Bulan</button>'
            : '<button type="button" id="iur-m-cancel" class="btn btn-secondary">Batal</button>'}
          <button type="button" id="iur-m-save" class="btn btn-primary">Simpan</button>
        </div>
      `
    );

    const cancelBtn = $('iur-m-cancel');
    if (cancelBtn) cancelBtn.addEventListener('click', closeIuranModal);
    const delBtn = $('iur-m-del');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        closeIuranModal();
        try {
          await API.saveIuranConfig({ mode: 'delete_period', periode: activePeriode });
          activePeriode = currentMonthWib();
          UI.toast(`Periode "${label}" dihapus`, 'success');
          await load(true);
        } catch (err) {
          UI.toast(`Gagal menghapus bulan: ${err.message}`, 'error');
        }
      });
    }
    $('iur-m-save').addEventListener('click', async () => {
      const nextLabel = $('iur-ep-label').value.trim();
      const nextRange = $('iur-ep-range').value.trim();
      const nextTarget = Math.max(0, Number($('iur-ep-target').value) || 0);
      closeIuranModal();
      try {
        await API.saveIuranConfig({ mode: 'save_period', periode: activePeriode, label: nextLabel, dateRange: nextRange, target: nextTarget });
        UI.toast('Pengaturan bulan disimpan', 'success');
        await load(true);
      } catch (err) {
        UI.toast(`Gagal menyimpan: ${err.message}`, 'error');
      }
    });
  }

  function openWithdrawModal() {
    const avail = Math.max(0, Number(summary.saldo_tersedia) || 0);
    if (avail <= 0) {
      UI.toast('Saldo kas saat ini Rp 0, belum ada saldo yang bisa ditarik.', 'error');
      return;
    }
    const q25 = Math.round(avail * 0.25);
    const q50 = Math.round(avail * 0.5);

    openIuranModal(
      'Tarik / Kurangi Saldo Kas',
      `Saldo tersedia dari seluruh bulan: ${formatRp(avail)}`,
      `
        <div class="field-group">
          <label class="field-label" for="iur-wd-val">Nominal Penarikan (Rp)</label>
          <input id="iur-wd-val" type="number" min="1" max="${avail}" step="500" inputmode="numeric" class="input-control" placeholder="Masukkan nominal..." style="font-size:1.15rem;font-weight:800;" />
          <div class="iuran-quick-chips">
            <button type="button" class="iuran-quick-chip" data-wval="${q25}">25% (${formatRp(q25)})</button>
            <button type="button" class="iuran-quick-chip" data-wval="${q50}">50% (${formatRp(q50)})</button>
            <button type="button" class="iuran-quick-chip" data-wval="${avail}">Semua (${formatRp(avail)})</button>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="iur-wd-tgl">Tanggal Penarikan</label>
          <input id="iur-wd-tgl" type="date" class="input-control" value="${todayWib()}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="iur-wd-ket">Keterangan / Keperluan *</label>
          <input id="iur-wd-ket" type="text" class="input-control" maxlength="200" placeholder="Misal: Beli ATK, konsumsi kegiatan, dll." />
        </div>
        <div class="iuran-modal-grid2">
          <button type="button" id="iur-m-cancel" class="btn btn-secondary">Batal</button>
          <button type="button" id="iur-m-save" class="btn btn-danger">Tarik Saldo</button>
        </div>
      `
    );

    const valEl = $('iur-wd-val');
    valEl.focus();
    $('modal-iuran-action').querySelectorAll('[data-wval]').forEach((b) => {
      b.addEventListener('click', () => { valEl.value = Number(b.dataset.wval) || 0; });
    });
    $('iur-m-cancel').addEventListener('click', closeIuranModal);
    $('iur-m-save').addEventListener('click', async () => {
      const nominal = Number(valEl.value) || 0;
      const keterangan = $('iur-wd-ket').value.trim();
      const tanggal = $('iur-wd-tgl').value || todayWib();
      if (nominal <= 0) {
        UI.toast('Nominal penarikan harus lebih dari Rp 0.', 'error');
        return;
      }
      if (nominal > avail) {
        UI.toast(`Nominal melebihi saldo tersedia (${formatRp(avail)}).`, 'error');
        return;
      }
      if (!keterangan) {
        UI.toast('Keterangan / keperluan wajib diisi.', 'error');
        $('iur-wd-ket').focus();
        return;
      }
      const seq = loadSeq;
      const targetPeriode = activePeriode;
      closeIuranModal();
      try {
        const res = await API.saveIuranPenarikan({ nominal, keterangan, tanggal, periode: targetPeriode });
        if (seq !== loadSeq || targetPeriode !== activePeriode) return;
        applyServerPayload(res);
        render();
        UI.toast(`Penarikan ${formatRp(nominal)} berhasil dicatat`, 'success');
      } catch (err) {
        UI.toast(`Gagal menarik saldo: ${err.message}`, 'error');
      }
    });
  }

  async function handleDeleteWithdrawal(id) {
    const item = penarikan.find((w) => w.id_penarikan === id);
    if (!item) return;
    const ok = await UI.confirmDialog({
      title: 'Hapus Catatan Penarikan',
      message: `Batalkan penarikan ${formatRp(item.nominal)} ("${item.keterangan}")? Saldo kas akan bertambah kembali sebesar ${formatRp(item.nominal)}.`,
      confirmLabel: 'Hapus',
      danger: true,
    });
    if (!ok) return;
    const seq = loadSeq;
    const targetPeriode = activePeriode;
    try {
      const res = await API.deleteIuranPenarikan({ id_penarikan: id, periode: targetPeriode });
      if (seq !== loadSeq || targetPeriode !== activePeriode) return;
      applyServerPayload(res);
      render();
      UI.toast('Catatan penarikan dihapus & saldo dipulihkan', 'success');
    } catch (err) {
      UI.toast(`Gagal menghapus: ${err.message}`, 'error');
    }
  }

  async function exportPdf() {
    const base = getBaseSantri();
    const list = applyFilters(base);
    const stats = computeStats(list);
    const label = periodeLabel(activePeriode);
    const range = periodeDateRange(activePeriode);
    try {
      await UI.ensureLib('jspdf');
    } catch (e) {
      UI.toast('Library PDF gagal dimuat.', 'error');
      return;
    }
    const { jsPDF } = root.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    doc.text(`LAPORAN IURAN INFAQ — ${label.toUpperCase()}`, 14, 15);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(`${getOrgName()}${range ? ' · ' + range : ''}`, 14, 21);
    doc.text(`Dicetak: ${todayWib()}  |  Target/Santri: ${formatRp(stats.targetPerPerson)}`, 14, 26);

    doc.setFillColor(244, 245, 249);
    doc.roundedRect(14, 30, 182, 21, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`Terkumpul Bulan Ini: ${formatRp(stats.totalCollected)}`, 18, 37);
    doc.text(`Target: ${formatRp(stats.totalTarget)}`, 86, 37);
    doc.text(`Kurang: ${formatRp(stats.kekurangan)}`, 140, 37);
    doc.setFont('helvetica', 'normal');
    doc.text(`Lunas: ${stats.lunasCount}/${stats.totalMembers} (${stats.pct}%) · Cicil: ${stats.cicilCount} · Belum: ${stats.belumCount}`, 18, 43);
    doc.text(`Saldo Kas Global: ${formatRp(summary.saldo_tersedia)} (Masuk ${formatRp(summary.total_pemasukan_semua)} - Ditarik ${formatRp(summary.total_penarikan_semua)})`, 18, 48.5);

    const rows = list.map((s, i) => {
      const st = getPaymentStatus(s.id_santri);
      return [i + 1, s.nama_lengkap, s.kelas || '-', formatRp(st.paid), formatRp(st.kurang), st.statusLabel, st.tanggal_bayar || '-', st.catatan || '-'];
    });
    if (typeof doc.autoTable === 'function') {
      doc.autoTable({
        startY: 56,
        head: [['No', 'Nama Santri', 'Kelas', 'Terbayar', 'Kurang', 'Status', 'Tanggal', 'Ket.']],
        body: rows,
        styles: { fontSize: 8, cellPadding: 2.3 },
        headStyles: { fillColor: [20, 23, 31], textColor: [255, 255, 255], fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [248, 249, 252] },
        columnStyles: { 0: { halign: 'center', cellWidth: 9 }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'center' } },
      });
    }

    if (penarikan.length > 0 && typeof doc.autoTable === 'function') {
      const nextY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 80) + 8;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('Riwayat Penarikan Saldo (Global)', 14, nextY);
      doc.autoTable({
        startY: nextY + 3,
        head: [['No', 'Tanggal', 'Keterangan', 'Nominal', 'Oleh']],
        body: penarikan.map((w, i) => [i + 1, w.tanggal || '-', w.keterangan || '-', formatRp(w.nominal), w.dicatat_oleh || '-']),
        styles: { fontSize: 8, cellPadding: 2.2 },
        headStyles: { fillColor: [185, 28, 28], textColor: [255, 255, 255], fontStyle: 'bold' },
        columnStyles: { 0: { halign: 'center', cellWidth: 9 }, 3: { halign: 'right' } },
      });
    }

    doc.save(`laporan-iuran-infaq-${activePeriode}-${todayWib()}.pdf`);
    UI.toast('Laporan PDF berhasil diunduh!', 'success');
  }

  function exportExcel() {
    if (!root.MDTA_EXPORT || typeof root.MDTA_EXPORT.downloadExcelXLSX !== 'function') {
      UI.toast('Modul ekspor Excel tidak tersedia.', 'error');
      return;
    }
    const base = getBaseSantri();
    const list = applyFilters(base);
    const stats = computeStats(list);
    const label = periodeLabel(activePeriode);

    const sheet1Rows = list.map((s, i) => {
      const st = getPaymentStatus(s.id_santri);
      return [i + 1, s.nama_lengkap, s.kelas || '-', s.jenis_kelamin || '-', st.target, st.paid, st.kurang, st.statusLabel, st.tanggal_bayar || '-', st.catatan || ''];
    });
    sheet1Rows.push(['', 'TOTAL', '', '', stats.totalTarget, stats.totalCollected, stats.kekurangan, `${stats.lunasCount}/${stats.totalMembers} Lunas`, '', '']);

    const periods = getKnownPeriods();
    const lookup = new Map();
    allPayments.forEach((r) => { lookup.set(`${r.periode}|${r.id_santri}`, Number(r.nominal) || 0); });
    const sheet2Rows = base.map((s, i) => {
      let sum = 0;
      const vals = periods.map((p) => {
        const v = lookup.get(`${p}|${s.id_santri}`) || 0;
        sum += v;
        return v;
      });
      return [i + 1, s.nama_lengkap, s.kelas || '-', ...vals, sum];
    });

    const sheet3Rows = penarikan.map((w, i) => [i + 1, w.tanggal || '-', w.keterangan || '-', w.nominal, w.dicatat_oleh || '-']);
    sheet3Rows.push(['', 'TOTAL PEMASUKAN SEMUA BULAN', '', summary.total_pemasukan_semua, '']);
    sheet3Rows.push(['', 'TOTAL PENARIKAN', '', summary.total_penarikan_semua, '']);
    sheet3Rows.push(['', 'SALDO TERSEDIA', '', summary.saldo_tersedia, '']);

    root.MDTA_EXPORT.downloadExcelXLSX(`laporan-iuran-infaq-${activePeriode}-${todayWib()}.xlsx`, [
      {
        name: label.slice(0, 28),
        headers: ['No', 'Nama Santri', 'Kelas', 'JK', 'Target (Rp)', 'Terbayar (Rp)', 'Kurang (Rp)', 'Status', 'Tanggal Bayar', 'Catatan'],
        rows: sheet1Rows,
      },
      {
        name: 'Rekap Semua Bulan',
        headers: ['No', 'Nama Santri', 'Kelas', ...periods.map(periodeLabel), 'Total Terbayar'],
        rows: sheet2Rows,
      },
      {
        name: 'Riwayat Penarikan',
        headers: ['No', 'Tanggal', 'Keterangan', 'Nominal (Rp)', 'Dicatat Oleh'],
        rows: sheet3Rows,
      },
    ]);
    UI.toast('Laporan Excel (.xlsx) sedang diunduh!', 'success');
  }

  function copyWa() {
    const text = $('iuran-wa-preview').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => UI.toast('Rekap berhasil disalin! Siap ditempel ke Grup WA', 'success'))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      UI.toast('Rekap berhasil disalin! Siap ditempel ke Grup WA', 'success');
    } catch (e) {
      UI.toast('Gagal menyalin otomatis.', 'error');
    }
    document.body.removeChild(ta);
  }

  function resetFilters() {
    $('iuran-kelas-filter').value = '';
    $('iuran-jk-filter').value = '';
    $('iuran-status-filter').value = 'semua';
    $('iuran-santri-status-filter').value = 'aktif';
    $('iuran-sort').value = 'nama_asc';
    $('iuran-search').value = '';
    if (typeof UI.syncCustomSelect === 'function') {
      ['iuran-kelas-filter', 'iuran-jk-filter', 'iuran-status-filter', 'iuran-santri-status-filter', 'iuran-sort'].forEach((id) => {
        UI.syncCustomSelect($(id));
      });
    }
    render();
  }

  function bind() {
    if (bound) return;
    bound = true;
    activePeriode = currentMonthWib();
    $('iuran-periode').value = activePeriode;

    $('btn-close-iuran-modal').addEventListener('click', closeIuranModal);
    $('modal-iuran-action').addEventListener('click', (e) => {
      if (e.target.id === 'modal-iuran-action') closeIuranModal();
    });

    $('btn-refresh-iuran').addEventListener('click', () => load(true));
    $('btn-iuran-target').addEventListener('click', openTargetModal);
    $('btn-iuran-tarik').addEventListener('click', openWithdrawModal);
    $('btn-iuran-tarik-2').addEventListener('click', openWithdrawModal);
    $('btn-iuran-add-period').addEventListener('click', openAddPeriodModal);
    $('btn-iuran-edit-period').addEventListener('click', openEditPeriodModal);
    $('btn-iuran-reset-filter').addEventListener('click', resetFilters);
    $('btn-iuran-export-pdf').addEventListener('click', exportPdf);
    $('btn-iuran-quick-pdf').addEventListener('click', exportPdf);
    $('btn-iuran-export-xlsx').addEventListener('click', exportExcel);
    $('btn-iuran-copy-wa').addEventListener('click', copyWa);

    $('iuran-periode').addEventListener('change', () => {
      const v = $('iuran-periode').value;
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) return;
      activePeriode = v;
      load(false);
    });

    $('iuran-period-pills').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-iuran-period]');
      if (!btn || btn.dataset.iuranPeriod === activePeriode) return;
      activePeriode = btn.dataset.iuranPeriod;
      $('iuran-periode').value = activePeriode;
      load(false);
    });

    document.querySelectorAll('[data-iuran-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sel = $('iuran-status-filter');
        sel.value = btn.dataset.iuranStatus;
        if (typeof UI.syncCustomSelect === 'function') UI.syncCustomSelect(sel);
        render();
      });
    });

    ['iuran-kelas-filter', 'iuran-jk-filter', 'iuran-status-filter', 'iuran-santri-status-filter', 'iuran-sort'].forEach((id) => {
      $(id).addEventListener('change', render);
    });
    $('iuran-search').addEventListener('input', render);

    $('iuran-member-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-iuran-action]');
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.iuranAction === 'toggle') handleToggleLunas(id);
      else if (btn.dataset.iuranAction === 'nominal') openNominalModal(id);
    });

    $('iuran-wd-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-iuran-del-wd]');
      if (!btn) return;
      handleDeleteWithdrawal(btn.dataset.iuranDelWd);
    });
  }

  function currentSessionKey() {
    const u = root.MDTA_AUTH && typeof root.MDTA_AUTH.getCurrentUser === 'function' ? root.MDTA_AUTH.getCurrentUser() : null;
    return u ? `${u.id_user || ''}:${u.username || ''}:${u.role || ''}` : '';
  }

  function onShow() {
    bind();
    const sk = currentSessionKey();
    if (sk !== lastSessionKey) {
      lastSessionKey = sk;
      santri = [];
      paid = new Map();
      allPayments = [];
      penarikan = [];
      summary = { total_pemasukan_semua: 0, total_penarikan_semua: 0, saldo_tersedia: 0, period_totals: {} };
    }
    load(false);
  }

  root.MDTA_IURAN = { onShow };
})(window);
