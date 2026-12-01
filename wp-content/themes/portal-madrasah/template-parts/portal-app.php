<?php
/**
 * Main Portal Workspace Markup (Login, Portal Admin, Portal Guru)
 *
 * @package Portal_Madrasah
 */

if (!defined('ABSPATH')) {
    exit;
}
?>
  <main id="main-content" class="main-shell" tabindex="-1">
    <!-- =================================================================
         HALAMAN LOGIN
         ================================================================= -->
    <section id="view-login" class="view-panel login-shell" aria-labelledby="login-heading">
      <div class="surface-card login-card">
        <div class="card-spotlight-layer" aria-hidden="true"></div>

        <div class="login-header">
          <img
            src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/logo-mdta-asy-syifa.png'); ?>"
            alt="Lambang MDTA ASY SYIFA AL MUSRI'"
            width="375"
            height="375"
            class="login-emblem"
          />
          <div>
            <span class="eyebrow-label">MDTA ASY SYIFA AL MUSRI' · Bojongsoang, Kab. Bandung</span>
            <h1 id="login-heading" class="heading-xl" style="font-size:1.32rem;">Masuk Portal MDTA</h1>
            <p class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">
              Gunakan akun Kepala Madrasah / Admin atau Guru untuk mengakses presensi santri, pelaporan harian, dan penilaian raport.
            </p>
          </div>
        </div>

        <div id="api-status-banner" class="inline-alert inline-alert-info" role="status" style="margin-bottom:16px;flex-direction:column;gap:8px;" hidden>
          <div style="display:flex;align-items:flex-start;gap:10px;width:100%;">
            <span id="api-status-icon" style="display:inline-flex;flex-shrink:0;margin-top:2px;"></span>
            <span id="api-status-text" style="font-size:0.8125rem;line-height:1.45;"></span>
          </div>
          <button id="btn-recheck-api" type="button" class="btn btn-secondary btn-sm" style="align-self:flex-start;" hidden>
            <i data-lucide="refresh-cw" aria-hidden="true"></i>
            <span>Cek Ulang Koneksi Sistem</span>
          </button>
        </div>

        <div id="login-error-box" class="inline-alert inline-alert-error" role="alert" style="margin-bottom:16px;" hidden>
          <i data-lucide="alert-circle" aria-hidden="true" style="width:18px;height:18px;flex-shrink:0;margin-top:2px;"></i>
          <span id="login-error-msg"></span>
        </div>

        <form id="form-login" class="login-form" novalidate>
          <div class="field-group">
            <label class="field-label" for="login-username">Username</label>
            <input
              id="login-username"
              name="username"
              type="text"
              autocomplete="username"
              class="input-control"
              placeholder="Masukkan username akun"
              required
            />
          </div>

          <div class="field-group">
            <label class="field-label" for="login-password">Kata Sandi</label>
            <div class="input-with-action">
              <input
                id="login-password"
                name="password"
                type="password"
                autocomplete="current-password"
                class="input-control"
                placeholder="Masukkan kata sandi"
                required
              />
              <button
                id="btn-toggle-password"
                type="button"
                class="input-action-btn"
                aria-pressed="false"
                aria-label="Tampilkan kata sandi"
              >
                <i data-lucide="eye" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <button id="btn-login-submit" type="submit" class="btn btn-primary" style="width:100%;margin-top:4px;">
            <i data-lucide="log-in" aria-hidden="true"></i>
            <span>Masuk ke Sistem</span>
          </button>
        </form>
      </div>
    </section>

    <!-- =================================================================
         PORTAL KEPALA MADRASAH / ADMIN (5 TAB UTAMA + 2 KALKULATOR)
         ================================================================= -->
    <section id="view-admin" class="view-panel" aria-labelledby="admin-portal-heading" hidden>
      <div class="page-header page-header-row no-print">
        <div class="page-header-title-wrap">
          <div class="admin-eyebrow-row">
            <span class="eyebrow-label">Kepala Madrasah &amp; Tata Usaha</span>
            <span id="admin-live-sync-badge" class="live-sync-badge is-active" role="status" aria-live="polite" title="Pembaruan otomatis setiap 5 detik">
              <span class="live-sync-dot" aria-hidden="true"></span>
              <span id="admin-live-sync-label">Live Sync Aktif</span>
            </span>
          </div>
          <h1 id="admin-portal-heading" class="heading-xl">Portal Kepala Madrasah MDTA</h1>
        </div>
      </div>

      <!-- TAB 1: BERANDA KEPALA MADRASAH -->
      <div id="admin-panel-dashboard" class="tab-panel stack-gap" role="tabpanel" aria-labelledby="admin-tab-dashboard">
        <!-- Bar Kontrol Kelas & Mode Laporan -->
        <section class="surface-card stack-gap kepsek-control-card no-print">
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <div class="section-toolbar toolbar-with-refresh" style="margin-bottom:0;">
            <div class="toolbar-heading-wrap">
              <h2 class="heading-lg">Beranda Laporan</h2>
              <p id="dashboard-last-updated" class="text-muted kepsek-subtitle"></p>
            </div>
            <div class="toolbar-actions">
              <button id="btn-refresh-dashboard" type="button" class="btn btn-secondary btn-icon-sm btn-refresh-compact" aria-label="Perbarui laporan" title="Perbarui laporan">
                <i data-lucide="refresh-cw" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <div class="field-group kepsek-kelas-filter-group">
            <label class="field-label" for="kepsek-filter-kelas">Kelas</label>
            <select id="kepsek-filter-kelas" class="select-control">
              <option value="">Semua Kelas</option>
            </select>
          </div>

          <div id="kepsek-program-pills" class="filter-chip-row" role="group" aria-label="Filter kategori program">
            <button type="button" class="filter-chip is-active" data-program-filter="" aria-pressed="true">Semua Program</button>
            <button type="button" class="filter-chip" data-program-filter="Diniyyah" aria-pressed="false">Diniyyah (Resmi)</button>
            <button type="button" class="filter-chip" data-program-filter="Tahfidz" aria-pressed="false">Tahfidz</button>
            <button type="button" class="filter-chip" data-program-filter="Tarikh" aria-pressed="false">Tarikh</button>
            <button type="button" class="filter-chip" data-program-filter="Wustho" aria-pressed="false">Wustho</button>
          </div>

          <div id="kepsek-report-tabs" class="report-mode-tabs" role="group" aria-label="Jenis laporan harian">
            <button id="btn-kepsek-mode-absensi" type="button" class="report-mode-btn" data-kepsek-mode="absensi" aria-pressed="true">
              <i data-lucide="calendar-check-2" aria-hidden="true"></i>
              <span>Laporan Absensi</span>
              <span id="kepsek-absensi-count" class="mode-count-pill mono-num">0</span>
            </button>
            <button id="btn-kepsek-mode-nilai" type="button" class="report-mode-btn" data-kepsek-mode="nilai" aria-pressed="false">
              <i data-lucide="award" aria-hidden="true"></i>
              <span>Laporan Nilai</span>
              <span id="kepsek-nilai-count" class="mode-count-pill mono-num">0</span>
            </button>
            <button id="btn-kepsek-mode-guru" type="button" class="report-mode-btn" data-kepsek-mode="guru" aria-pressed="false">
              <i data-lucide="user-check" aria-hidden="true"></i>
              <span>Monitoring Guru</span>
              <span id="kepsek-guru-count" class="mode-count-pill mono-num">0</span>
            </button>
          </div>

          <div id="kepsek-kelas-subtabs" class="kelas-subtabs-bar" role="group" aria-label="Filter cepat kelas" hidden></div>
        </section>

        <div id="kepsek-backend-notice" class="inline-alert inline-alert-warn no-print" role="status" hidden>
          <i data-lucide="info" aria-hidden="true" style="width:18px;height:18px;flex-shrink:0;margin-top:2px;"></i>
          <span id="kepsek-backend-notice-msg"></span>
        </div>

        <!-- A. PANEL TERPISAH: LAPORAN ABSENSI HARIAN -->
        <div id="kepsek-absensi-panel" class="stack-gap no-print">
          <section id="kepsek-overview-section" class="surface-card stack-gap" hidden>
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div class="section-toolbar" style="margin-bottom:0;">
              <h3 class="heading-md">Ringkasan Kehadiran</h3>
            </div>

            <div class="stats-grid" style="margin-bottom:0;" aria-label="Ringkasan absensi harian">
              <article class="sub-surface stat-card">
                <div class="stat-card-top">
                  <span class="stat-label">Hadir</span>
                  <span class="stat-icon-pill status-hadir">
                    <i data-lucide="check-circle-2" aria-hidden="true" style="width:18px;height:18px;"></i>
                  </span>
                </div>
                <div id="stat-hadir" class="stat-value">-</div>
                <div id="stat-hadir-foot" class="stat-foot"></div>
              </article>

              <article class="sub-surface stat-card">
                <div class="stat-card-top">
                  <span class="stat-label">Sakit</span>
                  <span class="stat-icon-pill status-sakit">
                    <i data-lucide="thermometer" aria-hidden="true" style="width:18px;height:18px;"></i>
                  </span>
                </div>
                <div id="stat-sakit" class="stat-value">-</div>
                <div id="stat-sakit-foot" class="stat-foot"></div>
              </article>

              <article class="sub-surface stat-card">
                <div class="stat-card-top">
                  <span class="stat-label">Izin</span>
                  <span class="stat-icon-pill status-izin">
                    <i data-lucide="file-check-2" aria-hidden="true" style="width:18px;height:18px;"></i>
                  </span>
                </div>
                <div id="stat-izin" class="stat-value">-</div>
                <div id="stat-izin-foot" class="stat-foot"></div>
              </article>

              <article class="sub-surface stat-card">
                <div class="stat-card-top">
                  <span class="stat-label">Alpa</span>
                  <span class="stat-icon-pill status-alpa">
                    <i data-lucide="x-circle" aria-hidden="true" style="width:18px;height:18px;"></i>
                  </span>
                </div>
                <div id="stat-alpa" class="stat-value">-</div>
                <div id="stat-alpa-foot" class="stat-foot"></div>
              </article>
            </div>
          </section>

          <section id="kepsek-absensi-section" class="surface-card stack-gap">
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div class="section-toolbar" style="margin-bottom:0;">
              <h3 class="heading-md">Laporan Absensi Per Kelas</h3>
              <div class="toolbar-actions">
                <button id="btn-admin-clear-presensi-harian" type="button" class="btn btn-danger btn-sm" hidden>
                  <i data-lucide="trash-2" aria-hidden="true"></i>
                  <span>Bersihkan Log Harian</span>
                </button>
              </div>
            </div>
            <div id="kepsek-absensi-container" class="stack-gap"></div>
          </section>

          <section id="kepsek-riwayat-section" class="surface-card stack-gap" hidden>
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div class="section-toolbar" style="margin-bottom:0;">
              <h3 class="heading-md">Riwayat Absensi</h3>
              <div id="admin-riwayat-status-filters" class="filter-chip-row" role="group" aria-label="Filter status absensi">
                <button type="button" class="filter-chip" data-status-filter="Semua" aria-pressed="true">Semua</button>
                <button type="button" class="filter-chip" data-status-filter="Hadir" aria-pressed="false">Hadir</button>
                <button type="button" class="filter-chip" data-status-filter="Sakit" aria-pressed="false">Sakit</button>
                <button type="button" class="filter-chip" data-status-filter="Izin" aria-pressed="false">Izin</button>
                <button type="button" class="filter-chip" data-status-filter="Alpa" aria-pressed="false">Alpa</button>
              </div>
            </div>

            <div class="field-group">
              <label class="field-label sr-only" for="admin-riwayat-search">Cari riwayat absensi</label>
              <input id="admin-riwayat-search" type="search" class="input-control" placeholder="Cari nama santri, kelas, atau guru..." />
            </div>

            <div class="table-scroll mobile-cards-wrap">
              <table class="data-table mobile-cards-table mobile-cards-generic">
                <thead>
                  <tr>
                    <th>Nama Santri</th>
                    <th>Kelas</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody id="admin-riwayat-tbody"></tbody>
              </table>
            </div>
          </section>
        </div>

        <!-- B. PANEL TERPISAH: LAPORAN NILAI HARIAN -->
        <div id="kepsek-nilai-panel" class="stack-gap no-print" hidden>
          <section id="kepsek-nilai-section" class="surface-card stack-gap">
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div class="section-toolbar" style="margin-bottom:0;">
              <h3 class="heading-md">Laporan Nilai Per Kelas</h3>
            </div>
            <div id="kepsek-nilai-container" class="stack-gap"></div>
          </section>
        </div>

        <!-- C. PANEL TERPISAH: MONITORING GURU & MATERI HARIAN -->
        <div id="kepsek-guru-panel" class="stack-gap no-print" hidden>
          <section class="surface-card stack-gap">
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div class="section-toolbar" style="margin-bottom:0;">
              <div>
                <h3 class="heading-md">Monitoring Kehadiran &amp; Materi Guru</h3>
                <p class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">Pantau jam masuk, materi yang diajarkan hari ini sesuai jadwal mengajar, dan berikan catatan evaluasi Kepala Madrasah.</p>
              </div>
              <div class="toolbar-actions">
                <button id="btn-toggle-offschedule-guru" type="button" class="btn btn-secondary btn-sm" aria-pressed="false" hidden>
                  <i data-lucide="eye-off" aria-hidden="true"></i>
                  <span>Sembunyikan Tanpa Jadwal</span>
                </button>
              </div>
            </div>
            <div id="kepsek-guru-container" class="guru-monitoring-grid"></div>
          </section>
        </div>
      </div>

      <!-- TAB 2: DATABASE SANTRI -->
      <div id="admin-panel-santri" class="tab-panel" role="tabpanel" aria-labelledby="admin-tab-santri" hidden>
        <section class="surface-card stack-gap">
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <div class="section-toolbar toolbar-with-refresh" style="margin-bottom:0;">
            <div class="toolbar-heading-wrap">
              <h2 class="heading-lg">Database Santri MDTA</h2>
              <p id="santri-count-label" class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">Memuat data santri...</p>
            </div>
            <div class="toolbar-actions">
              <button id="btn-refresh-santri" type="button" class="btn btn-secondary btn-icon-sm btn-refresh-compact" aria-label="Muat ulang database santri" title="Muat ulang database santri">
                <i data-lucide="refresh-cw" aria-hidden="true"></i>
              </button>
              <button id="btn-add-santri" type="button" class="btn btn-accent">
                <i data-lucide="plus" aria-hidden="true"></i>
                <span>Tambah Santri</span>
              </button>
            </div>
          </div>

          <div class="form-grid">
            <div class="field-group">
              <label class="field-label" for="santri-search-input">Pencarian Real-Time</label>
              <input id="santri-search-input" type="search" class="input-control" placeholder="Ketik nama santri, nama ayah kandung, ID, NIS, NIK, TTL, kelas, no WA, atau QR token..." />
            </div>
            <div class="field-group">
              <label class="field-label" for="santri-kelas-filter">Filter Kelas</label>
              <select id="santri-kelas-filter" class="select-control">
                <option value="">Semua Kelas</option>
              </select>
            </div>
          </div>

          <div id="santri-bulk-bar" class="santri-bulk-bar" hidden>
            <div style="display:flex;align-items:center;gap:8px;">
              <i data-lucide="check-square" aria-hidden="true" style="width:18px;height:18px;"></i>
              <strong id="santri-bulk-count">0 santri dipilih</strong>
            </div>
            <div class="toolbar-actions" style="flex:1 1 auto;justify-content:flex-end;">
              <select id="santri-bulk-target-kelas" class="select-control" aria-label="Pilih kelas tujuan pemindahan" style="max-width:220px;"></select>
              <button id="btn-bulk-move-kelas" type="button" class="btn btn-primary btn-sm">
                <i data-lucide="arrow-right-left" aria-hidden="true"></i>
                <span>Pindahkan Kelas</span>
              </button>
              <button id="btn-bulk-clear-select" type="button" class="btn btn-secondary btn-sm">Batal</button>
            </div>
          </div>

          <div class="table-scroll mobile-cards-wrap">
            <table class="data-table mobile-cards-table mobile-cards-santri">
              <thead>
                <tr>
                  <th style="width:42px;"><input id="santri-select-all" type="checkbox" aria-label="Pilih semua santri" /></th>
                  <th>Nama Lengkap</th>
                  <th>Kelas</th>
                  <th style="width:116px;">Aksi</th>
                </tr>
              </thead>
              <tbody id="admin-santri-tbody"></tbody>
            </table>
          </div>
        </section>
      </div>

      <!-- TAB 3: REKAP LAPORAN -->
      <div id="admin-panel-rekap" class="tab-panel" role="tabpanel" aria-labelledby="admin-tab-rekap" hidden>
        <section class="surface-card stack-gap">
          <div class="card-spotlight-layer" aria-hidden="true"></div>

          <div class="section-toolbar no-print" style="margin-bottom:0;">
            <div>
              <h2 class="heading-lg">Rekap Laporan Presensi Bulanan</h2>
              <p id="rekap-period-label" class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">Menampilkan rekap bulanan otomatis sesuai filter yang dipilih.</p>
            </div>
            <div id="rekap-toolbar-actions" class="toolbar-actions" hidden>
              <div class="rekap-export-dropdown">
                <button id="btn-rekap-export-menu" type="button" class="btn btn-primary btn-sm" aria-haspopup="menu" aria-expanded="false" aria-controls="rekap-export-menu">
                  <i data-lucide="download" aria-hidden="true"></i>
                  <span>Ekspor &amp; Cetak</span>
                  <i data-lucide="chevron-down" class="export-chevron" aria-hidden="true"></i>
                </button>
                <div id="rekap-export-menu" class="export-dropdown-menu" role="menu" aria-labelledby="btn-rekap-export-menu" hidden>
                  <button id="btn-export-rekap-csv" type="button" class="export-menu-item" role="menuitem">
                    <i data-lucide="file-spreadsheet" aria-hidden="true"></i>
                    <span>Ekspor CSV</span>
                  </button>
                  <button id="btn-print-rekap-pdf" type="button" class="export-menu-item" role="menuitem">
                    <i data-lucide="printer" aria-hidden="true"></i>
                    <span>Cetak PDF (Per Halaman)</span>
                  </button>
                  <button id="btn-open-upload-pdf" type="button" class="export-menu-item" role="menuitem">
                    <i data-lucide="upload-cloud" aria-hidden="true"></i>
                    <span>Unggah PDF ke Drive</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div id="rekap-mode-tabs" class="report-mode-tabs no-print" role="group" aria-label="Jenis rekap bulanan">
            <button id="btn-rekap-mode-santri" type="button" class="report-mode-btn" data-rekap-mode="santri" aria-pressed="true">
              <i data-lucide="users" aria-hidden="true"></i>
              <span>Rekap Santri</span>
            </button>
            <button id="btn-rekap-mode-guru" type="button" class="report-mode-btn" data-rekap-mode="guru" aria-pressed="false">
              <i data-lucide="book-check" aria-hidden="true"></i>
              <span>Rekap Kehadiran &amp; Materi Guru</span>
            </button>
          </div>

          <div id="rekap-program-pills" class="filter-chip-row no-print" role="group" aria-label="Filter kategori program rekap">
            <button type="button" class="filter-chip is-active" data-rekap-program="" aria-pressed="true">Semua Program</button>
            <button type="button" class="filter-chip" data-rekap-program="Diniyyah" aria-pressed="false">Diniyyah (Resmi)</button>
            <button type="button" class="filter-chip" data-rekap-program="Tahfidz" aria-pressed="false">Tahfidz</button>
            <button type="button" class="filter-chip" data-rekap-program="Tarikh" aria-pressed="false">Tarikh</button>
            <button type="button" class="filter-chip" data-rekap-program="Wustho" aria-pressed="false">Wustho</button>
          </div>

          <div class="sub-surface stack-gap no-print" style="gap:12px;">
            <div class="form-grid">
              <div class="field-group">
                <label class="field-label" for="rekap-bulan">Bulan</label>
                <select id="rekap-bulan" class="select-control">
                  <option value="1">Januari</option>
                  <option value="2">Februari</option>
                  <option value="3">Maret</option>
                  <option value="4">April</option>
                  <option value="5">Mei</option>
                  <option value="6">Juni</option>
                  <option value="7">Juli</option>
                  <option value="8">Agustus</option>
                  <option value="9">September</option>
                  <option value="10">Oktober</option>
                  <option value="11">November</option>
                  <option value="12">Desember</option>
                </select>
              </div>
              <div class="field-group">
                <label class="field-label" for="rekap-tahun">Tahun</label>
                <input id="rekap-tahun" type="number" min="2020" max="2099" class="input-control mono-num" />
              </div>
              <div class="field-group">
                <label class="field-label" for="rekap-kelas-filter">Kelas</label>
                <select id="rekap-kelas-filter" class="select-control">
                  <option value="">Semua Kelas</option>
                </select>
              </div>
              <div class="field-group">
                <label id="rekap-search-label" class="field-label" for="rekap-search-input">Cari Santri</label>
                <input id="rekap-search-input" type="search" class="input-control" placeholder="Ketik nama atau ID santri..." />
              </div>
            </div>
            <div id="rekap-reset-wrap" class="toolbar-actions" style="justify-content:flex-end;" hidden>
              <button id="btn-reset-rekap" type="button" class="btn-text-reset" hidden>
                <i data-lucide="rotate-ccw" aria-hidden="true"></i>
                <span>Reset Filter</span>
              </button>
            </div>
          </div>

          <div id="admin-rekap-grouped-container" class="stack-gap no-print"></div>
          <div id="admin-rekap-guru-container" class="stack-gap no-print" hidden></div>

          <div id="rekap-print-pages" class="print-only-block"></div>
        </section>
      </div>

      <!-- TAB 4: KELOLA KELAS & PEMETAAN GURU -->
      <div id="admin-panel-kelas" class="tab-panel stack-gap" role="tabpanel" aria-labelledby="admin-tab-kelas" hidden>
        <section id="admin-kelas-management-section" class="surface-card stack-gap no-print">
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <div class="section-toolbar toolbar-with-refresh" style="margin-bottom:0;">
            <div class="toolbar-heading-wrap">
              <h2 class="heading-lg">Kelola Kelas &amp; Pemetaan Guru</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">Atur daftar kelas resmi dan guru pengampu setiap kelas secara terpusat tanpa membuka Google Sheets.</p>
            </div>
            <div class="toolbar-actions">
              <button id="btn-refresh-kelas" type="button" class="btn btn-secondary btn-icon-sm btn-refresh-compact" aria-label="Muat ulang daftar kelas" title="Muat ulang daftar kelas">
                <i data-lucide="refresh-cw" aria-hidden="true"></i>
              </button>
              <button id="btn-add-kelas" type="button" class="btn btn-primary btn-sm">
                <i data-lucide="folder-plus" aria-hidden="true"></i>
                <span>Tambah Kelas</span>
              </button>
            </div>
          </div>

          <div class="summary-mini-grid" aria-label="Ringkasan kelas dan guru">
            <div class="sub-surface summary-mini-card">
              <span class="stat-label">Total Kelas Aktif</span>
              <strong id="kelas-stat-total" class="mono-num stat-mini-val">0</strong>
            </div>
            <div class="sub-surface summary-mini-card">
              <span class="stat-label">Sudah Ada Guru</span>
              <strong id="kelas-stat-mapped" class="mono-num stat-mini-val" style="color:var(--status-hadir-fg);">0</strong>
            </div>
            <div class="sub-surface summary-mini-card">
              <span class="stat-label">Belum Ada Guru</span>
              <strong id="kelas-stat-unmapped" class="mono-num stat-mini-val" style="color:var(--status-sakit-fg);">0</strong>
            </div>
          </div>

          <div id="admin-kelas-grid" class="kelas-manage-grid"></div>
        </section>
      </div>

      <!-- TAB 5: KELOLA AKUN GURU & ADMIN -->
      <div id="admin-panel-akun" class="tab-panel stack-gap" role="tabpanel" aria-labelledby="admin-tab-akun" hidden>
        <section id="admin-akun-management-section" class="surface-card stack-gap no-print">
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <div class="section-toolbar toolbar-with-refresh" style="margin-bottom:0;">
            <div class="toolbar-heading-wrap">
              <h2 class="heading-lg">Kelola Akun Guru &amp; Admin</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">Kelola akun masuk, kata sandi, dan pembagian kelas ampu untuk Kepala Madrasah maupun Guru.</p>
            </div>
            <div class="toolbar-actions">
              <button id="btn-refresh-users" type="button" class="btn btn-secondary btn-icon-sm btn-refresh-compact" aria-label="Muat ulang daftar akun" title="Muat ulang daftar akun">
                <i data-lucide="refresh-cw" aria-hidden="true"></i>
              </button>
              <button id="btn-add-user" type="button" class="btn btn-primary btn-sm">
                <i data-lucide="user-plus" aria-hidden="true"></i>
                <span>Tambah Pengguna</span>
              </button>
            </div>
          </div>

          <div class="summary-mini-grid" aria-label="Ringkasan akun portal">
            <div class="sub-surface summary-mini-card">
              <span class="stat-label">Total Akun</span>
              <strong id="users-stat-total" class="mono-num stat-mini-val">0</strong>
            </div>
            <div class="sub-surface summary-mini-card">
              <span class="stat-label">Akun Guru</span>
              <strong id="users-stat-guru" class="mono-num stat-mini-val" style="color:var(--status-izin-fg);">0</strong>
            </div>
            <div class="sub-surface summary-mini-card">
              <span class="stat-label">Guru Belum Dipetakan</span>
              <strong id="users-stat-unmapped" class="mono-num stat-mini-val" style="color:var(--status-sakit-fg);">0</strong>
            </div>
          </div>

          <div class="form-grid">
            <div class="field-group">
              <label class="field-label" for="users-search-input">Cari Akun Guru / Admin</label>
              <input id="users-search-input" type="search" class="input-control" placeholder="Ketik nama, username, atau kelas ampu..." />
            </div>
            <div class="field-group">
              <label class="field-label" for="users-role-filter">Filter Peran</label>
              <select id="users-role-filter" class="select-control">
                <option value="Semua">Semua Peran</option>
                <option value="guru">Guru Saja</option>
                <option value="admin">Kepala Madrasah / Admin</option>
              </select>
            </div>
          </div>

          <div class="table-scroll mobile-cards-wrap">
            <table class="data-table mobile-cards-table mobile-cards-users">
              <thead>
                <tr>
                  <th>Nama &amp; Username</th>
                  <th>Peran</th>
                  <th>Kelas Ampu</th>
                  <th>Status</th>
                  <th style="width:96px;">Aksi</th>
                </tr>
              </thead>
              <tbody id="admin-users-tbody"></tbody>
            </table>
          </div>
        </section>
      </div>

      <!-- MODUL KALKULATOR UAS (AKSES CEPAT DRAWER, BUKAN DI TAB BAWAH) -->
      <div id="admin-panel-uas" class="tab-panel stack-gap" role="region" aria-label="Kalkulator UAS" hidden>
        <div class="calc-view-backbar no-print">
          <button type="button" class="btn btn-secondary btn-sm" data-back-to-dashboard="true">
            <i data-lucide="arrow-left" aria-hidden="true"></i>
            <span>Kembali ke Beranda Laporan</span>
          </button>
        </div>
        <div id="admin-uas-mount"></div>
      </div>

      <!-- MODUL KALKULATOR RAPORT (AKSES CEPAT DRAWER, BUKAN DI TAB BAWAH) -->
      <div id="admin-panel-raport" class="tab-panel stack-gap" role="region" aria-label="Kalkulator Raport" hidden>
        <div class="calc-view-backbar no-print">
          <button type="button" class="btn btn-secondary btn-sm" data-back-to-dashboard="true">
            <i data-lucide="arrow-left" aria-hidden="true"></i>
            <span>Kembali ke Beranda Laporan</span>
          </button>
        </div>
        <div id="admin-raport-mount"></div>
      </div>
    </section>

    <!-- =================================================================
         PORTAL GURU (BANNER GURU PIKET + 3 TAB)
         ================================================================= -->
    <section id="view-guru" class="view-panel" aria-labelledby="guru-portal-heading" hidden>
      <!-- Header Banner GURU PIKET -->
      <div class="guru-banner no-print">
        <div class="guru-banner-identity">
          <div id="guru-piket-avatar" class="guru-banner-avatar">G</div>
          <div class="guru-banner-info">
            <span class="guru-banner-badge">
              <i data-lucide="shield-check" aria-hidden="true" style="width:15px;height:15px;"></i>
              <span>GURU PIKET</span>
            </span>
            <h1 id="guru-portal-heading" class="heading-xl" style="font-size:clamp(1.1rem,1.8vw,1.42rem);">
              <span id="guru-piket-name">Nama Guru</span>
            </h1>
            <p id="guru-piket-date" class="text-muted" style="margin:2px 0 0;font-size:0.8rem;">-</p>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px;">
              <span id="guru-kelas-ampu-badge" class="status-badge status-izin">
                <i data-lucide="book-open" aria-hidden="true" style="width:14px;height:14px;"></i>
                <span id="guru-kelas-ampu-text">Pengampu: -</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <section id="guru-schedule-reminder" class="surface-card schedule-reminder-card no-print" aria-live="polite" hidden>
        <div class="card-spotlight-layer" aria-hidden="true"></div>
        <div class="sched-card-top">
          <div class="sched-badge-row">
            <span id="guru-sched-status-badge" class="status-badge status-izin">
              <span id="guru-sched-live-dot" class="sched-live-dot" aria-hidden="true" hidden></span>
              <i data-lucide="clock" aria-hidden="true" style="width:14px;height:14px;"></i>
              <span id="guru-sched-status-text">Jadwal Mengajar</span>
            </span>
            <span id="guru-sched-override-badge" class="status-badge status-sakit" hidden>Jadwal Disesuaikan</span>
          </div>
          <div class="sched-top-tools">
            <span id="guru-sched-wib-clock" class="sched-wib-clock mono-num">00:00:00 WIB</span>
            <button id="btn-guru-notif-toggle" type="button" class="btn btn-secondary btn-icon-sm sched-notif-btn" aria-pressed="false" aria-label="Aktifkan pengingat notifikasi browser" title="Pengingat Notifikasi Browser">
              <i data-lucide="bell-off" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <div class="sched-card-body">
          <div class="sched-info-col">
            <div class="sched-title-row">
              <h2 id="guru-sched-kelas-name" class="heading-lg">-</h2>
              <span id="guru-sched-program-badge" class="status-badge status-izin">Diniyyah</span>
            </div>
            <p id="guru-sched-time-range" class="sched-time-range">-</p>
            <p id="guru-sched-note" class="sched-note" hidden></p>
            <p id="guru-sched-next-queue" class="sched-next-queue" hidden></p>
          </div>

          <div class="sched-right-col">
            <div id="guru-sched-countdown-wrap" class="sched-countdown-box">
              <div class="sched-countdown-head">
                <span id="guru-sched-countdown-label" class="sched-countdown-label">Menuju jam masuk</span>
                <span id="guru-sched-days-pill" class="sched-days-pill mono-num" hidden>+0 hari</span>
              </div>
              <div class="sched-countdown-digits mono-num" aria-label="Hitungan mundur waktu jadwal">
                <span id="guru-sched-hh" class="sched-seg">00</span>
                <span class="sched-sep">:</span>
                <span id="guru-sched-mm" class="sched-seg">00</span>
                <span class="sched-sep">:</span>
                <span id="guru-sched-ss" class="sched-seg">00</span>
              </div>
            </div>

            <div id="guru-sched-actions" class="sched-quick-actions" hidden>
              <button id="btn-sched-start-presensi" type="button" class="btn btn-primary btn-sm">
                <i data-lucide="qr-code" aria-hidden="true"></i>
                <span>Mulai Presensi</span>
              </button>
              <button id="btn-sched-isi-materi" type="button" class="btn btn-secondary btn-sm">
                <i data-lucide="notebook-pen" aria-hidden="true"></i>
                <span>Isi Materi</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div id="guru-unmapped-alert" class="inline-alert inline-alert-warn no-print" role="alert" hidden>
        <i data-lucide="alert-triangle" aria-hidden="true" style="width:18px;height:18px;flex-shrink:0;margin-top:2px;"></i>
        <span id="guru-unmapped-alert-msg"></span>
      </div>

      <!-- TAB 1: PRESENSI (SCAN QR RINGKAS + POPUP ABSENSI MANUAL) -->
      <div id="guru-panel-presensi" class="tab-panel stack-gap" role="tabpanel" aria-labelledby="guru-tab-presensi">
        <div id="guru-presensi-mode-bar" class="presensi-mode-bar" role="group" aria-label="Opsi presensi">
          <button id="btn-guru-mode-qr" type="button" class="report-mode-btn" data-presensi-mode="qr" aria-pressed="true">
            <i data-lucide="qr-code" aria-hidden="true"></i>
            <span>Scan QR</span>
          </button>
          <button id="btn-guru-mode-manual" type="button" class="report-mode-btn" data-presensi-mode="manual" aria-pressed="false">
            <i data-lucide="clipboard-list" aria-hidden="true"></i>
            <span>Absensi Manual</span>
          </button>
        </div>

        <!-- VIEW UTAMA: SCAN QR + DAFTAR PRESENSI HARI INI -->
        <div id="guru-presensi-qr-view" class="stack-gap">
          <section class="surface-card stack-gap">
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div>
              <h2 class="heading-lg">Pemindaian QR-Code</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">Arahkan kartu QR santri ke kamera untuk mencatat kehadiran otomatis.</p>
            </div>

            <div class="toolbar-actions">
              <button id="btn-qr-start" type="button" class="btn btn-accent">
                <i data-lucide="camera" aria-hidden="true"></i>
                <span>Mulai Kamera</span>
              </button>
              <button id="btn-qr-stop" type="button" class="btn btn-danger" hidden>
                <i data-lucide="camera-off" aria-hidden="true"></i>
                <span>Hentikan Kamera</span>
              </button>
              <select id="qr-kelas-select" class="select-control" aria-label="Pilih kelas untuk scan QR" style="max-width:190px;" hidden></select>
              <select id="qr-camera-select" class="select-control" aria-label="Pilih perangkat kamera" style="flex:1;min-width:170px;" hidden></select>
              <button id="btn-qr-sound-toggle" type="button" class="btn btn-secondary btn-icon" aria-pressed="false" aria-label="Suara pemindaian aktif, klik untuk bisukan" title="Suara Aktif (Klik untuk Bisu)" style="margin-left:auto;">
                <i data-lucide="volume-2" aria-hidden="true"></i>
              </button>
            </div>

            <div class="qr-viewport-shell">
              <div id="qr-reader" class="qr-reader-box"></div>

              <div id="qr-camera-idle" style="display:flex;flex-direction:column;align-items:center;gap:8px;max-width:340px;">
                <i data-lucide="scan-line" aria-hidden="true" style="width:32px;height:32px;color:var(--text-muted);"></i>
                <strong style="font-size:0.95rem;">Kamera Pemindai Siap</strong>
                <p class="text-muted" style="margin:0;font-size:0.84rem;">Klik "Mulai Kamera" untuk mengaktifkan pemindaian QR-Code kartu santri.</p>
              </div>

              <!-- Informasi jika izin kamera ditolak / tidak tersedia -->
              <div id="qr-camera-fallback" style="width:100%;text-align:left;" hidden>
                <div class="inline-alert inline-alert-warn" role="alert" style="margin-bottom:0;">
                  <i data-lucide="video-off" aria-hidden="true" style="width:18px;height:18px;flex-shrink:0;margin-top:2px;"></i>
                  <div>
                    <strong style="display:block;margin-bottom:2px;">Kamera Tidak Dapat Digunakan</strong>
                    <span id="qr-fallback-reason">Kamera tidak tersedia atau izin ditolak. Klik tombol "Absensi Manual" di atas untuk mencatat kehadiran kelas.</span>
                  </div>
                </div>
              </div>
            </div>

            <div id="qr-last-scan-result" class="inline-alert inline-alert-info" hidden></div>
          </section>

          <!-- Daftar Presensi Hari Ini -->
          <section class="surface-card stack-gap">
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div class="section-toolbar" style="margin-bottom:0;">
              <div>
                <h3 class="heading-md">Daftar Presensi Santri Hari Ini</h3>
                <p class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">Otomatis bersih saat pergantian hari (WIB) sambil menjaga rekap bulanan, dan tersinkron ke Beranda Laporan Admin.</p>
              </div>
              <div class="toolbar-actions">
                <button id="btn-guru-clear-presensi-harian" type="button" class="btn btn-danger btn-sm" hidden>
                  <i data-lucide="trash-2" aria-hidden="true"></i>
                  <span>Bersihkan Log Harian</span>
                </button>
              </div>
            </div>
            <div class="guru-presensi-counts">
              <div class="sub-surface" style="display:flex;align-items:center;justify-content:space-between;">
                <span class="stat-label">Hadir</span>
                <strong id="guru-sum-hadir" class="mono-num" style="font-size:1.12rem;color:var(--status-hadir-fg);">0</strong>
              </div>
              <div class="sub-surface" style="display:flex;align-items:center;justify-content:space-between;">
                <span class="stat-label">Sakit</span>
                <strong id="guru-sum-sakit" class="mono-num" style="font-size:1.12rem;color:var(--status-sakit-fg);">0</strong>
              </div>
              <div class="sub-surface" style="display:flex;align-items:center;justify-content:space-between;">
                <span class="stat-label">Izin</span>
                <strong id="guru-sum-izin" class="mono-num" style="font-size:1.12rem;color:var(--status-izin-fg);">0</strong>
              </div>
              <div class="sub-surface" style="display:flex;align-items:center;justify-content:space-between;">
                <span class="stat-label">Alpa</span>
                <strong id="guru-sum-alpa" class="mono-num" style="font-size:1.12rem;color:var(--status-alpa-fg);">0</strong>
              </div>
            </div>
            <div class="table-scroll mobile-cards-wrap">
              <table class="data-table mobile-cards-table mobile-cards-generic">
                <thead>
                  <tr>
                    <th>Nama Santri</th>
                    <th>Kelas</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody id="guru-session-log-tbody"></tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      <!-- TAB 2: KALKULATOR UAS -->
      <div id="guru-panel-uas" class="tab-panel stack-gap" role="tabpanel" aria-labelledby="guru-tab-uas" hidden>
        <div id="guru-uas-mount"></div>
      </div>

      <!-- TAB 3: KALKULATOR RAPORT -->
      <div id="guru-panel-raport" class="tab-panel stack-gap" role="tabpanel" aria-labelledby="guru-tab-raport" hidden>
        <div id="guru-raport-mount"></div>
      </div>

      <!-- TAB 4: ABSEN & MATERI HARIAN GURU -->
      <div id="guru-panel-absen-guru" class="tab-panel stack-gap" role="tabpanel" aria-labelledby="guru-tab-absen-guru" hidden>
        <section class="surface-card stack-gap">
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <div>
            <h2 class="heading-lg">Absen &amp; Laporan Materi Harian Guru</h2>
            <p class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">Catat kehadiran mengajar dan materi yang disampaikan hari ini untuk dipantau Kepala Madrasah.</p>
          </div>
          <form id="form-guru-absen-materi" class="stack-gap" style="gap:10px;">
            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label" for="guru-absen-kelas">Kelas &amp; Program</label>
                <select id="guru-absen-kelas" class="select-control" required></select>
                <div id="guru-absen-kelas-static" class="static-kelas-badge" hidden>
                  <i data-lucide="book-open" aria-hidden="true"></i>
                  <span id="guru-absen-kelas-static-text">-</span>
                </div>
              </div>
              <div class="field-group">
                <label class="field-label" for="guru-absen-status">Status Mengajar</label>
                <select id="guru-absen-status" class="select-control" required>
                  <option value="Hadir Mengajar">Hadir Mengajar</option>
                  <option value="Izin">Izin</option>
                  <option value="Sakit">Sakit</option>
                  <option value="Tugas Luar">Tugas Luar</option>
                </select>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="guru-absen-materi">Laporan Materi yang Diajarkan Hari Ini</label>
              <textarea id="guru-absen-materi" class="textarea-control" rows="3" placeholder="Tuliskan kitab/bab/surat/materi yang diajarkan hari ini..." required></textarea>
            </div>
            <div class="field-group">
              <label class="field-label" for="guru-absen-keterangan">Keterangan Tambahan (Opsional)</label>
              <input id="guru-absen-keterangan" type="text" class="input-control" placeholder="Contoh: Pengganti sementara / kendala kelas" />
            </div>
            <div class="toolbar-actions" style="justify-content:flex-end;">
              <button id="btn-save-absensi-guru" type="submit" class="btn btn-primary">
                <i data-lucide="send" aria-hidden="true"></i>
                <span>Kirim Absen &amp; Materi</span>
              </button>
            </div>
          </form>
        </section>

        <section class="surface-card stack-gap">
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <h3 class="heading-md">Riwayat Absen &amp; Materi Hari Ini</h3>
          <div id="guru-absen-history-list" class="stack-gap" style="gap:10px;"></div>
        </section>
      </div>

      <!-- TAB 5: PROFIL & FOTO GURU -->
      <div id="guru-panel-profil" class="tab-panel stack-gap" role="tabpanel" aria-labelledby="guru-tab-profil" hidden>
        <section class="surface-card stack-gap">
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <div>
            <h2 class="heading-lg">Profil &amp; Foto Guru</h2>
            <p class="text-muted" style="margin:2px 0 0;font-size:0.78rem;">Foto profil tersimpan di Google Drive dan tampil pada header, drawer, tampilan Presensi Santri, serta Laporan &amp; Monitoring Guru Admin.</p>
          </div>
          <form id="form-guru-profil" class="stack-gap" style="gap:10px;">
            <div class="profil-photo-row">
              <div id="guru-profil-foto-preview" class="profil-avatar-lg" aria-hidden="true">G</div>
              <div style="min-width:0;flex:1;">
                <label class="field-label" for="guru-profil-foto-input">Foto Profil (JPG/PNG)</label>
                <input id="guru-profil-foto-input" type="file" accept="image/jpeg,image/png,image/webp" class="input-control" />
                <p class="text-muted" style="margin:4px 0 0;font-size:0.76rem;">Gambar otomatis dikompresi sebelum diunggah ke folder Profil_Guru di Drive.</p>
              </div>
            </div>
            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label" for="guru-profil-nama">Nama Lengkap</label>
                <input id="guru-profil-nama" type="text" class="input-control" required />
              </div>
              <div class="field-group">
                <label class="field-label" for="guru-profil-no-wa">No. WhatsApp</label>
                <input id="guru-profil-no-wa" type="tel" class="input-control mono-num" placeholder="08..." />
              </div>
            </div>
            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label" for="guru-profil-pendidikan">Pendidikan Terakhir</label>
                <input id="guru-profil-pendidikan" type="text" class="input-control" placeholder="Contoh: S1 Pendidikan Agama Islam" />
              </div>
              <div class="field-group">
                <label class="field-label" for="guru-profil-bidang">Bidang Ajar / Kitab</label>
                <input id="guru-profil-bidang" type="text" class="input-control" placeholder="Contoh: Fiqih, Tajwid, Tahfidz" />
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="guru-profil-alamat">Alamat</label>
              <input id="guru-profil-alamat" type="text" class="input-control" placeholder="Alamat tempat tinggal" />
            </div>
            <div class="field-group">
              <label class="field-label" for="guru-profil-bio">Bio Singkat</label>
              <textarea id="guru-profil-bio" class="textarea-control" rows="2" placeholder="Catatan singkat pengajar"></textarea>
            </div>
            <div class="toolbar-actions" style="justify-content:flex-end;">
              <button id="btn-save-profil-guru" type="submit" class="btn btn-primary">
                <i data-lucide="save" aria-hidden="true"></i>
                <span>Simpan Profil &amp; Foto</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </section>
  </main>

  