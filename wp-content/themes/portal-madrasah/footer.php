<?php
/**
 * Footer & Modals Template - Portal Digital Madrasah MDTA
 *
 * @package Portal_Madrasah
 */

if (!defined('ABSPATH')) {
    exit;
}

$site_name = get_bloginfo('name');
if (!$site_name) {
    $site_name = "MDTA ASY SYIFA AL MUSRI'";
}
$site_desc = get_bloginfo('description');
if (!$site_desc) {
    $site_desc = 'Portal Digital Madrasah & Penilaian Raport';
}
?>
  <footer class="site-footer">
    <div class="footer-inner">
      <span>&copy; <span id="footer-year"><?php echo esc_html(wp_date('Y')); ?></span> <?php echo esc_html($site_name); ?></span>
      <?php
      if (has_nav_menu('portal_footer')) {
          wp_nav_menu(array(
              'theme_location'  => 'portal_footer',
              'container'       => 'nav',
              'container_class' => 'wp-footer-nav no-print',
              'menu_class'      => 'wp-footer-nav-list',
              'fallback_cb'     => false,
              'depth'           => 1,
          ));
      } else {
          echo '<span>' . esc_html($site_desc) . '</span>';
      }
      ?>
    </div>
  </footer>

  <!-- ===================================================================
       MODAL DETAIL NILAI REKAP (KEPALA MADRASAH)
       =================================================================== -->
  <div id="modal-detail-nilai" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-nilai-modal-title" hidden>
    <div class="modal-panel modal-panel-lg">
      <div class="modal-header">
        <div>
          <span class="eyebrow-label">Rincian Nilai Santri</span>
          <h2 id="detail-nilai-modal-title" class="heading-md">Detail Nilai Kelas</h2>
          <p id="detail-nilai-subtitle" class="text-muted" style="margin:2px 0 0;font-size:0.78rem;"></p>
        </div>
        <button id="btn-close-detail-nilai" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup detail nilai">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="table-scroll mobile-cards-wrap">
          <table class="data-table mobile-cards-table mobile-cards-detail-nilai">
            <thead>
              <tr id="detail-nilai-thead-row">
                <th style="width:44px;">No</th>
                <th>Nama Santri</th>
                <th>Harian</th>
                <th>UAS</th>
                <th>Kehadiran</th>
                <th>Nilai Akhir</th>
                <th>Predikat</th>
              </tr>
            </thead>
            <tbody id="detail-nilai-tbody"></tbody>
          </table>
        </div>
      </div>
      <div class="modal-footer">
        <button id="btn-tutup-detail-nilai" type="button" class="btn btn-primary">Tutup</button>
      </div>
    </div>
  </div>

  <!-- ===================================================================
       MODAL ARSIP DOKUMEN DRIVE (Dokumen_Arsip)
       =================================================================== -->
  <div id="modal-arsip-drive" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="arsip-modal-title" hidden>
    <div class="modal-panel modal-panel-lg">
      <div class="modal-header">
        <div>
          <span class="eyebrow-label">Arsip Dokumen Lokal WordPress</span>
          <h2 id="arsip-modal-title" class="heading-md">Arsip Dokumen Media</h2>
        </div>
        <button id="btn-close-arsip-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup modal Arsip Dokumen Media">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="toolbar-actions" style="justify-content:space-between;">
          <div id="arsip-category-filters" class="filter-chip-row" role="group" aria-label="Filter kategori dokumen">
            <button type="button" class="filter-chip" data-arsip-cat="Semua" aria-pressed="true">Semua</button>
            <button type="button" class="filter-chip" data-arsip-cat="Arsip Resmi" aria-pressed="false">Arsip Resmi</button>
            <button type="button" class="filter-chip" data-arsip-cat="Impor AI" aria-pressed="false">Impor AI</button>
            <button type="button" class="filter-chip" data-arsip-cat="Laporan PDF" aria-pressed="false">Laporan PDF</button>
          </div>
          <button id="btn-refresh-arsip" type="button" class="btn btn-secondary btn-sm">
            <i data-lucide="refresh-cw" aria-hidden="true"></i>
            <span>Muat Ulang</span>
          </button>
        </div>
        <div class="field-group">
          <label class="field-label sr-only" for="arsip-search-input">Cari dokumen atau folder</label>
          <input id="arsip-search-input" type="search" class="input-control" placeholder="Cari judul dokumen, kategori, atau pengunggah..." />
        </div>
        <div id="arsip-drive-list" class="stack-gap" style="gap:10px;"></div>
      </div>
      <div class="modal-footer">
        <a id="arsip-drive-root-link" href="https://drive.google.com/drive/folders/1mgtcD4ipQjBjiqL6omZjBnJyuz3QAT_6" target="_blank" rel="noopener" class="btn btn-primary">
          <i data-lucide="external-link" aria-hidden="true"></i>
          <span>Buka Folder Uploads Lokal</span>
        </a>
      </div>
    </div>
  </div>

  <!-- ===================================================================
       MODAL MANAJEMEN PENGGUNA / GURU
       =================================================================== -->
  <div id="modal-user" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="user-modal-title" hidden>
    <div class="modal-panel">
      <div class="modal-header">
        <div>
          <span class="eyebrow-label">Kelola Akun Pengguna</span>
          <h2 id="user-modal-title" class="heading-md">Tambah Pengguna / Guru</h2>
        </div>
        <button id="btn-close-user-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup modal pengguna">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <form id="form-user" class="modal-body">
        <input id="user-id" type="hidden" />
        <div class="field-group">
          <label class="field-label" for="user-nama">Nama Lengkap</label>
          <input id="user-nama" type="text" class="input-control" placeholder="Contoh: Ustadz Ahmad Fauzi" required />
        </div>
        <div class="form-grid-2">
          <div class="field-group">
            <label class="field-label" for="user-username">Username Login</label>
            <input id="user-username" type="text" class="input-control" placeholder="Contoh: guru1" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="user-role">Peran (Role)</label>
            <select id="user-role" class="select-control">
              <option value="guru">Guru</option>
              <option value="admin">Kepala Madrasah / Admin</option>
            </select>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field-group">
            <label class="field-label" for="user-password">Kata Sandi</label>
            <input id="user-password" type="password" class="input-control" placeholder="Masukkan kata sandi" />
            <span id="user-password-hint" class="text-muted" style="font-size:0.78rem;"></span>
          </div>
          <div class="field-group">
            <label class="field-label" for="user-status">Status Akun</label>
            <select id="user-status" class="select-control">
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>
        <div id="user-kelas-ampu-group" class="field-group">
          <span class="field-label">Kelas yang Diampu</span>
          <div id="user-kelas-checkboxes" class="kelas-checkbox-grid"></div>
          <span id="user-kelas-empty-hint" class="text-muted" style="font-size:0.78rem;">Centang satu atau lebih kelas yang diampu guru ini. Data guru akan terisolasi hanya untuk kelas terpilih.</span>
        </div>
        <p id="user-kelas-admin-note" class="text-muted" style="margin:0;font-size:0.8125rem;" hidden>Akun Kepala Madrasah / Admin memiliki akses ke seluruh kelas.</p>
        <div class="modal-footer" style="padding:12px 0 0;border-top:none;">
          <button id="btn-cancel-user-modal" type="button" class="btn btn-secondary">Batal</button>
          <button id="btn-save-user" type="submit" class="btn btn-primary">
            <i data-lucide="save" aria-hidden="true"></i>
            <span>Simpan Pengguna</span>
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ===================================================================
       MODAL TAMBAH / EDIT SANTRI
       =================================================================== -->
  <div id="modal-santri" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="santri-modal-title" hidden>
    <div class="modal-panel">
      <div class="modal-header">
        <div>
          <span class="eyebrow-label">Data Santri Madrasah</span>
          <h2 id="santri-modal-title" class="heading-md">Tambah Santri Baru</h2>
        </div>
        <button id="btn-close-santri-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup modal santri">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <form id="form-santri" class="modal-body">
        <input id="santri-id" type="hidden" />
        <div class="form-grid-2">
          <div class="field-group">
            <label class="field-label" for="santri-nama">Nama Lengkap Santri</label>
            <input id="santri-nama" type="text" class="input-control" placeholder="Nama lengkap santri" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="santri-nama-ayah">Nama Ayah Kandung</label>
            <input id="santri-nama-ayah" type="text" class="input-control" placeholder="Nama lengkap ayah kandung" maxlength="120" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field-group">
            <label class="field-label" for="santri-nis">NIS (Nomor Induk Santri)</label>
            <input id="santri-nis" type="text" inputmode="numeric" class="input-control mono-num" placeholder="Contoh: 2026001" maxlength="30" />
          </div>
          <div class="field-group">
            <label class="field-label" for="santri-nik">NIK (16 Digit)</label>
            <input id="santri-nik" type="text" inputmode="numeric" class="input-control mono-num" placeholder="16 digit NIK santri" maxlength="16" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field-group">
            <label class="field-label" for="santri-tempat-lahir">Tempat Lahir</label>
            <input id="santri-tempat-lahir" type="text" class="input-control" placeholder="Contoh: Bandung" maxlength="80" />
          </div>
          <div class="field-group">
            <label class="field-label" for="santri-tanggal-lahir">Tanggal Lahir</label>
            <input id="santri-tanggal-lahir" type="date" class="input-control mono-num" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field-group">
            <label class="field-label" for="santri-kelas">Kelas</label>
            <select id="santri-kelas" class="select-control" required></select>
          </div>
          <div class="field-group">
            <label class="field-label" for="santri-hp">No. WhatsApp Orang Tua</label>
            <input id="santri-hp" type="tel" class="input-control mono-num" placeholder="6281234567890" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field-group">
            <label class="field-label" for="santri-qr-token">Token Kartu QR (Opsional)</label>
            <div style="display:flex;gap:8px;">
              <input id="santri-qr-token" type="text" class="input-control mono-num" placeholder="Otomatis dari ID jika kosong" />
              <button id="btn-regen-qr-token" type="button" class="btn btn-secondary" aria-label="Buat token QR baru">
                <i data-lucide="refresh-cw" aria-hidden="true"></i>
              </button>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label" for="santri-status">Status Santri</label>
            <select id="santri-status" class="select-control">
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>
        <div class="modal-footer" style="padding:12px 0 0;border-top:none;">
          <button id="btn-cancel-santri-modal" type="button" class="btn btn-secondary">Batal</button>
          <button id="btn-save-santri" type="submit" class="btn btn-accent">
            <i data-lucide="save" aria-hidden="true"></i>
            <span>Simpan Data Santri</span>
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ===================================================================
       MODAL TAMBAH / EDIT KELAS RESMI
       =================================================================== -->
  <div id="modal-kelas" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="kelas-modal-title" hidden>
    <div class="modal-panel">
      <div class="modal-header">
        <div>
          <span class="eyebrow-label">Master Kelas Madrasah</span>
          <h2 id="kelas-modal-title" class="heading-md">Tambah Kelas Resmi</h2>
        </div>
        <button id="btn-close-kelas-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup modal kelas">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <form id="form-kelas" class="modal-body">
        <input id="kelas-id" type="hidden" />
        <div class="field-group">
          <label class="field-label" for="kelas-nama">Nama Kelas Resmi</label>
          <input id="kelas-nama" type="text" class="input-control" placeholder="Contoh: Kelas 7A" required />
        </div>
        <div class="field-group">
          <label class="field-label" for="kelas-kategori-program">Kategori Program</label>
          <select id="kelas-kategori-program" class="select-control">
            <option value="Diniyyah">Diniyyah (Resmi)</option>
            <option value="Tahfidz">Tahfidz</option>
            <option value="Tarikh">Tarikh</option>
            <option value="Wustho">Wustho</option>
          </select>
        </div>
        <div class="form-grid-2">
          <div class="field-group">
            <label class="field-label" for="kelas-tingkat">Tingkat / Jenjang</label>
            <input id="kelas-tingkat" type="text" class="input-control" placeholder="Contoh: Kelas 7 / Ula" />
          </div>
          <div class="field-group">
            <label class="field-label" for="kelas-status">Status</label>
            <select id="kelas-status" class="select-control">
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="kelas-keterangan">Keterangan (Opsional)</label>
          <input id="kelas-keterangan" type="text" class="input-control" placeholder="Contoh: Rombel Pagi" />
        </div>

        <div class="kelas-schedule-box">
          <div class="kelas-box-header">
            <span class="field-label" style="display:inline-flex;align-items:center;gap:6px;">
              <i data-lucide="calendar-clock" aria-hidden="true" style="width:15px;height:15px;"></i>
              <span>Jadwal Tetap Mengajar (WIB)</span>
            </span>
          </div>
          <div class="field-group">
            <span class="field-label">Hari Mengajar</span>
            <div id="kelas-hari-chips" class="day-chips-group" role="group" aria-label="Pilih hari mengajar">
              <button type="button" class="day-chip" data-kelas-hari="Sen" aria-pressed="false">Sen</button>
              <button type="button" class="day-chip" data-kelas-hari="Sel" aria-pressed="false">Sel</button>
              <button type="button" class="day-chip" data-kelas-hari="Rab" aria-pressed="false">Rab</button>
              <button type="button" class="day-chip" data-kelas-hari="Kam" aria-pressed="false">Kam</button>
              <button type="button" class="day-chip" data-kelas-hari="Jum" aria-pressed="false">Jum</button>
              <button type="button" class="day-chip" data-kelas-hari="Sab" aria-pressed="false">Sab</button>
              <button type="button" class="day-chip" data-kelas-hari="Min" aria-pressed="false">Min</button>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="kelas-jam-mulai">Jam Mulai</label>
              <input id="kelas-jam-mulai" type="time" class="input-control mono-num" />
            </div>
            <div class="field-group">
              <label class="field-label" for="kelas-jam-selesai">Jam Selesai</label>
              <input id="kelas-jam-selesai" type="time" class="input-control mono-num" />
            </div>
          </div>
        </div>

        <div class="kelas-override-box">
          <div class="field-group">
            <label class="field-label" for="kelas-override-status" style="display:inline-flex;align-items:center;gap:6px;">
              <i data-lucide="calendar-range" aria-hidden="true" style="width:15px;height:15px;"></i>
              <span>Penyesuaian Sementara (Opsional, Khusus 1 Tanggal)</span>
            </label>
            <select id="kelas-override-status" class="select-control">
              <option value="Normal">Normal (Ikuti Jadwal Tetap)</option>
              <option value="Ubah Jam">Ubah Jam (Tanggal Tertentu)</option>
              <option value="Libur">Libur (Tanggal Tertentu)</option>
            </select>
          </div>
          <div id="kelas-override-fields" class="stack-gap" style="gap:10px;margin-top:8px;" hidden>
            <div class="field-group">
              <label class="field-label" for="kelas-override-tanggal">Tanggal Berlaku</label>
              <input id="kelas-override-tanggal" type="date" class="input-control mono-num" />
            </div>
            <div id="kelas-override-time-row" class="form-grid-2" hidden>
              <div class="field-group">
                <label class="field-label" for="kelas-override-jam-mulai">Jam Mulai Pengganti</label>
                <input id="kelas-override-jam-mulai" type="time" class="input-control mono-num" />
              </div>
              <div class="field-group">
                <label class="field-label" for="kelas-override-jam-selesai">Jam Selesai Pengganti</label>
                <input id="kelas-override-jam-selesai" type="time" class="input-control mono-num" />
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="kelas-override-catatan">Catatan Singkat (Opsional)</label>
              <input id="kelas-override-catatan" type="text" class="input-control" placeholder="Contoh: Diundur karena rapat / Libur tanggal merah" />
            </div>
          </div>
        </div>

        <p id="kelas-edit-hint" class="text-muted" style="margin:0;font-size:0.78rem;" hidden>Jika nama kelas diubah, seluruh data santri &amp; pemetaan guru untuk kelas ini otomatis ikut diperbarui.</p>
        <div class="modal-footer" style="padding:12px 0 0;border-top:none;">
          <button id="btn-cancel-kelas-modal" type="button" class="btn btn-secondary">Batal</button>
          <button id="btn-save-kelas" type="submit" class="btn btn-primary">
            <i data-lucide="save" aria-hidden="true"></i>
            <span>Simpan Kelas</span>
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ===================================================================
       MODAL PEMETAAN GURU PENGAMPU PER KELAS
       =================================================================== -->
  <div id="modal-kelas-guru" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="kelas-guru-modal-title" hidden>
    <div class="modal-panel modal-panel-sm">
      <div class="modal-header">
        <div>
          <span class="eyebrow-label">Pemetaan Guru Pengampu</span>
          <h2 id="kelas-guru-modal-title" class="heading-md">Atur Guru Pengampu</h2>
          <p id="kelas-guru-subtitle" class="text-muted" style="margin:2px 0 0;font-size:0.78rem;"></p>
        </div>
        <button id="btn-close-kelas-guru-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup modal pemetaan guru">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <form id="form-kelas-guru" class="modal-body">
        <input id="kelas-guru-target-nama" type="hidden" />
        <div id="kelas-guru-checkboxes" class="kelas-checkbox-grid"></div>
        <div class="modal-footer" style="padding:12px 0 0;border-top:none;">
          <button id="btn-cancel-kelas-guru-modal" type="button" class="btn btn-secondary">Batal</button>
          <button id="btn-save-kelas-guru" type="submit" class="btn btn-primary">
            <i data-lucide="save" aria-hidden="true"></i>
            <span>Simpan Pemetaan</span>
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ===================================================================
       MODAL ATUR ANGGOTA SANTRI KELAS (CHECKBOX + PENCARIAN)
       =================================================================== -->
  <div id="modal-kelas-santri" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="kelas-santri-modal-title" hidden>
    <div class="modal-panel modal-panel-detail">
      <div class="modal-header detail-modal-header">
        <div style="min-width:0;flex:1;">
          <span class="eyebrow-label">Anggota Kelas</span>
          <h2 id="kelas-santri-modal-title" class="heading-md">Atur Santri Kelas</h2>
          <p id="kelas-santri-subtitle" class="text-muted detail-modal-sub"></p>
        </div>
        <button id="btn-close-kelas-santri-modal" type="button" class="btn btn-secondary btn-icon modal-close-touch" aria-label="Tutup modal atur santri kelas">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <form id="form-kelas-santri" class="modal-body detail-modal-body">
        <input id="kelas-santri-target-nama" type="hidden" />
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div class="field-group" style="flex:1 1 220px;">
            <label class="field-label sr-only" for="kelas-santri-search">Cari santri aktif</label>
            <input id="kelas-santri-search" type="search" class="input-control" placeholder="Cari nama santri atau kelas..." />
          </div>
          <span id="kelas-santri-selected-count" class="status-badge status-izin mono-num">0 dipilih</span>
        </div>
        <div id="kelas-santri-checkboxes" class="kelas-checkbox-grid"></div>
        <div class="modal-footer detail-modal-footer" style="padding:12px 0 0;border-top:none;">
          <button id="btn-cancel-kelas-santri-modal" type="button" class="btn btn-secondary">Batal</button>
          <button id="btn-save-kelas-santri" type="submit" class="btn btn-primary">
            <i data-lucide="save" aria-hidden="true"></i>
            <span>Simpan Anggota Kelas</span>
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ===================================================================
       MODAL PINDAH KELAS SANTRI (SATUAN)
       =================================================================== -->
  <div id="modal-move-kelas" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="move-kelas-modal-title" hidden>
    <div class="modal-panel modal-panel-sm">
      <div class="modal-header">
        <div>
          <span class="eyebrow-label">Pemindahan Kelas Santri</span>
          <h2 id="move-kelas-modal-title" class="heading-md">Pindahkan Santri ke Kelas</h2>
        </div>
        <button id="btn-close-move-kelas-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup modal pindah kelas">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <form id="form-move-kelas" class="modal-body">
        <input id="move-santri-id" type="hidden" />
        <p id="move-santri-label" style="margin:0;font-weight:600;font-size:0.9375rem;"></p>
        <div class="field-group">
          <label class="field-label" for="move-target-kelas">Pilih Kelas Tujuan</label>
          <select id="move-target-kelas" class="select-control" required></select>
        </div>
        <div class="modal-footer" style="padding:12px 0 0;border-top:none;">
          <button id="btn-cancel-move-kelas-modal" type="button" class="btn btn-secondary">Batal</button>
          <button id="btn-save-move-kelas" type="submit" class="btn btn-primary">
            <i data-lucide="arrow-right-left" aria-hidden="true"></i>
            <span>Pindahkan</span>
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ===================================================================
       MODAL LIHAT / UNDUH / CETAK KARTU QR SANTRI
       =================================================================== -->
  <div id="modal-qr" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="qr-modal-title" hidden>
    <div class="modal-panel modal-panel-sm">
      <div class="modal-header">
        <div>
          <span class="eyebrow-label">Kartu Presensi Digital</span>
          <h2 id="qr-modal-title" class="heading-md">Kartu QR Santri</h2>
        </div>
        <button id="btn-close-qr-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup modal kartu QR">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="qr-card-sheet">
          <canvas id="qr-card-preview-canvas" class="qr-card-preview-canvas" aria-label="Preview Kartu QR Santri"></canvas>
          <div id="qr-render-target" class="qr-card-code-box" hidden aria-hidden="true"></div>
          <div id="qr-card-loading" class="text-muted" style="font-size:0.82rem;padding:12px;" hidden>Memuat template kartu...</div>
        </div>
      </div>
      <div class="modal-footer">
        <button id="btn-download-qr-png" type="button" class="btn btn-secondary">
          <i data-lucide="download" aria-hidden="true"></i>
          <span>Unduh PNG</span>
        </button>
        <button id="btn-print-qr-card" type="button" class="btn btn-primary">
          <i data-lucide="printer" aria-hidden="true"></i>
          <span>Cetak Kartu QR</span>
        </button>
      </div>
    </div>
  </div>

  <!-- ===================================================================
       MODAL DETAIL LENGKAP SANTRI
       =================================================================== -->
  <div id="modal-detail-santri" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-santri-modal-title" hidden>
    <div class="modal-panel modal-panel-detail">
      <div class="modal-header detail-modal-header">
        <div style="min-width:0;flex:1;">
          <span class="eyebrow-label">Profil Santri</span>
          <h2 id="detail-santri-modal-title" class="heading-md">Detail Santri</h2>
          <p id="detail-santri-subtitle" class="text-muted detail-modal-sub">-</p>
        </div>
        <button id="btn-close-detail-santri" type="button" class="btn btn-secondary btn-icon modal-close-touch" aria-label="Tutup modal detail santri">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <div id="detail-santri-body" class="modal-body detail-modal-body"></div>
      <div class="modal-footer detail-modal-footer">
        <button id="btn-detail-santri-hapus" type="button" class="btn btn-danger">
          <i data-lucide="trash-2" aria-hidden="true"></i>
          <span>Hapus</span>
        </button>
        <button id="btn-detail-santri-edit" type="button" class="btn btn-primary">
          <i data-lucide="pencil" aria-hidden="true"></i>
          <span>Edit Data</span>
        </button>
      </div>
    </div>
  </div>

  <!-- ===================================================================
       MODAL DETAIL REKAP PRESENSI & NILAI SANTRI
       =================================================================== -->
  <div id="modal-detail-rekap" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-rekap-modal-title" hidden>
    <div class="modal-panel modal-panel-detail">
      <div class="modal-header detail-modal-header">
        <div style="min-width:0;flex:1;">
          <span id="detail-rekap-eyebrow" class="eyebrow-label">Detail Rekap Presensi</span>
          <h2 id="detail-rekap-modal-title" class="heading-md">Detail Santri</h2>
          <p id="detail-rekap-subtitle" class="text-muted detail-modal-sub">-</p>
        </div>
        <button id="btn-close-detail-rekap" type="button" class="btn btn-secondary btn-icon modal-close-touch" aria-label="Tutup modal detail rekap">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <div id="detail-rekap-body" class="modal-body detail-modal-body"></div>
      <div class="modal-footer detail-modal-footer">
        <button id="btn-detail-rekap-tutup" type="button" class="btn btn-secondary">Tutup</button>
      </div>
    </div>
  </div>

  <!-- ===================================================================
       MODAL UNGGAH PDF REKAP KE DRIVE
       =================================================================== -->
  <div id="modal-upload-pdf" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="upload-pdf-modal-title" hidden>
    <div class="modal-panel">
      <div class="modal-header">
        <div>
          <span class="eyebrow-label">Arsip Laporan PDF</span>
          <h2 id="upload-pdf-modal-title" class="heading-md">Simpan Laporan PDF ke Media</h2>
        </div>
        <button id="btn-close-upload-pdf-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup modal unggah PDF">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <form id="form-upload-pdf" class="modal-body">
        <div class="field-group">
          <label class="field-label" for="upload-pdf-filename">Nama Berkas PDF di Media</label>
          <input id="upload-pdf-filename" type="text" class="input-control" required />
        </div>
        <div class="field-group">
          <span class="field-label">Sumber Laporan PDF</span>
          <label style="display:flex;align-items:center;gap:8px;font-size:0.875rem;">
            <input type="radio" name="uploadPdfMode" value="snapshot" checked />
            <span>Buat PDF langsung dari tabel rekap aktif &amp; simpan ke Arsip Media</span>
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-size:0.875rem;">
            <input type="radio" name="uploadPdfMode" value="file" />
            <span>Unggah berkas PDF hasil cetak dari perangkat Anda</span>
          </label>
        </div>
        <div class="field-group">
          <label class="field-label" for="upload-pdf-file">Pilih Berkas PDF (jika memilih unggah berkas)</label>
          <input id="upload-pdf-file" type="file" accept=".pdf,application/pdf" class="input-control" />
        </div>
        <div class="modal-footer" style="padding:12px 0 0;border-top:none;">
          <button id="btn-cancel-upload-pdf" type="button" class="btn btn-secondary">Batal</button>
          <button id="btn-submit-upload-pdf" type="submit" class="btn btn-accent">
            <i data-lucide="upload-cloud" aria-hidden="true"></i>
            <span>Simpan ke Arsip</span>
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ===================================================================
       MODAL ASISTEN IMPOR NILAI AI (Gemini 2.5 Flash)
       =================================================================== -->
  <div id="modal-import-ai" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="import-ai-modal-title" hidden>
    <div class="modal-panel">
      <div class="modal-header">
        <div>
          <span class="eyebrow-label">Ekstraksi Daftar Nilai Otomatis</span>
          <h2 id="import-ai-modal-title" class="heading-md">Asisten Impor Nilai AI</h2>
        </div>
        <button id="btn-close-import-ai-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup modal Asisten Impor Nilai AI">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <form id="form-import-ai" class="modal-body">
        <p class="text-muted" style="margin:0;font-size:0.875rem;">
          Unggah berkas PDF atau foto daftar nilai santri, atau tempel teks mentah nilai harian, UAS, dan kehadiran.
        </p>
        <div id="import-ai-error" class="inline-alert inline-alert-error" role="alert" hidden></div>
        <div class="field-group">
          <label class="field-label" for="import-ai-file">Unggah PDF atau Foto Daftar Nilai (Maks 6 MB)</label>
          <input id="import-ai-file" type="file" accept=".pdf,image/*" class="input-control" />
          <span id="import-ai-file-status" class="text-muted" style="font-size:0.78rem;">Belum ada berkas dipilih.</span>
        </div>
        <div class="field-group">
          <label class="field-label" for="import-ai-text">Atau Tempel Teks Daftar Nilai</label>
          <textarea id="import-ai-text" class="textarea-control" placeholder="Contoh per baris:&#10;Muhammad Al-Fatih, 90, 88.6, 100&#10;Aisyah Humaira, 85, 81, 90"></textarea>
        </div>
        <div class="modal-footer" style="padding:12px 0 0;border-top:none;justify-content:space-between;">
          <button id="btn-import-ai-local" type="button" class="btn btn-secondary btn-sm">
            <i data-lucide="table" aria-hidden="true"></i>
            <span>Urai Teks CSV Lokal</span>
          </button>
          <div class="toolbar-actions">
            <button id="btn-cancel-import-ai" type="button" class="btn btn-secondary">Batal</button>
            <button id="btn-import-ai-submit" type="submit" class="btn btn-accent">
              <i data-lucide="file-up" aria-hidden="true"></i>
              <span>Proses &amp; Isi Tabel</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- ===================================================================
       MODAL POPUP ABSENSI MANUAL KELAS (PORTAL GURU)
       =================================================================== -->
  <div id="modal-presensi-manual" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="manual-presensi-modal-title" hidden>
    <div class="modal-panel modal-panel-manual">
      <div class="modal-header manual-modal-header">
        <div style="min-width:0;flex:1;">
          <h2 id="manual-presensi-modal-title" class="heading-md">Absensi Manual Kelas</h2>
          <p id="guru-santri-sync-status" class="text-muted manual-modal-sub">Menyiapkan daftar santri kelas ampu...</p>
        </div>
        <button id="btn-close-manual-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup popup absensi manual">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>

      <div class="manual-modal-toolbar">
        <div class="manual-modal-quickbar">
          <div id="manual-kelas-filter-wrap" class="manual-kelas-filter" hidden>
            <label class="sr-only" for="manual-santri-kelas">Pilih Kelas Ampu</label>
            <select id="manual-santri-kelas" class="select-control"></select>
          </div>
          <button id="btn-manual-mark-all-hadir" type="button" class="btn btn-accent btn-sm">
            <i data-lucide="check-check" aria-hidden="true"></i>
            <span>Tandai Semua Hadir</span>
          </button>
        </div>
      </div>

      <div class="modal-body manual-modal-body">
        <div id="guru-manual-roster-list" class="manual-roster-list"></div>
      </div>

      <div class="modal-footer manual-modal-footer">
        <button id="btn-cancel-manual-modal" type="button" class="btn btn-secondary">Tutup</button>
        <button id="btn-submit-presensi-manual" type="button" class="btn btn-primary">
          <i data-lucide="save" aria-hidden="true"></i>
          <span>Simpan Semua Presensi</span>
        </button>
      </div>
    </div>
  </div>

  <!-- ===================================================================
       MODAL KONFIRMASI AKSI
       =================================================================== -->
  <div id="modal-confirm" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title" hidden>
    <div class="modal-panel modal-panel-sm">
      <div class="modal-header">
        <h2 id="confirm-modal-title" class="heading-md">Konfirmasi</h2>
        <button id="btn-close-confirm-modal" type="button" class="btn btn-secondary btn-icon" aria-label="Tutup dialog konfirmasi">
          <i data-lucide="x" aria-hidden="true"></i>
        </button>
      </div>
      <div class="modal-body">
        <p id="confirm-modal-message" style="margin:0;font-size:0.9375rem;"></p>
      </div>
      <div class="modal-footer">
        <button id="btn-confirm-cancel" type="button" class="btn btn-secondary">Batal</button>
        <button id="btn-confirm-ok" type="button" class="btn btn-danger">Hapus</button>
      </div>
    </div>
  </div>

  <div id="toast-container" class="toast-container" aria-live="polite" aria-atomic="true"></div>

  <?php wp_footer(); ?>
</body>
</html>
