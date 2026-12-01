<?php
/**
 * Header Template - Portal Digital Madrasah MDTA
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
$logo_fallback_url = get_template_directory_uri() . '/assets/images/logo-mdta-asy-syifa.png';
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?> class="light">
<head>
  <meta charset="<?php bloginfo('charset'); ?>" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="icon" type="image/png" href="<?php echo esc_url($logo_fallback_url); ?>" />
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('mdta_theme');
        if (saved === 'dark') {
          document.documentElement.classList.remove('light');
          document.documentElement.classList.add('dark');
        }
      } catch (e) {}
    })();
  </script>
  <?php wp_head(); ?>
</head>
<body <?php body_class('mdta-portal-body'); ?>>
  <?php wp_body_open(); ?>
  <a href="#main-content" class="skip-link"><?php esc_html_e('Langsung ke konten utama', 'portal-madrasah'); ?></a>

  <header class="site-header">
    <div class="scroll-progress-track" aria-hidden="true">
      <div id="scroll-progress-bar"></div>
    </div>

    <div class="header-inner">
      <div class="brand-group">
        <button id="btn-nav-drawer" type="button" class="btn btn-secondary btn-icon drawer-trigger-btn" aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="app-nav-drawer" hidden>
          <i data-lucide="menu" aria-hidden="true"></i>
        </button>
        <div class="header-logo-frame">
          <?php if (function_exists('has_custom_logo') && has_custom_logo()) : ?>
            <?php the_custom_logo(); ?>
          <?php else : ?>
            <img
              src="<?php echo esc_url($logo_fallback_url); ?>"
              alt="Logo <?php echo esc_attr($site_name); ?>"
              width="375"
              height="375"
              class="header-logo-img"
            />
          <?php endif; ?>
        </div>
        <div class="brand-text">
          <span class="brand-title"><?php echo esc_html($site_name); ?></span>
          <span class="brand-subtitle"><?php echo esc_html($site_desc); ?></span>
        </div>
      </div>

      <div class="header-actions">
        <?php
        if (has_nav_menu('portal_primary')) {
            wp_nav_menu(array(
                'theme_location'  => 'portal_primary',
                'container'       => 'nav',
                'container_class' => 'wp-portal-nav no-print',
                'menu_class'      => 'wp-portal-nav-list',
                'fallback_cb'     => false,
                'depth'           => 1,
            ));
        }
        ?>
        <button id="btn-theme-toggle" type="button" class="btn btn-secondary" aria-pressed="false" aria-label="Aktifkan mode gelap">
          <span id="theme-toggle-icon-wrap" style="display:inline-flex;align-items:center;">
            <i data-lucide="moon" aria-hidden="true"></i>
          </span>
          <span id="theme-toggle-label">Gelap</span>
        </button>

        <div id="header-user-chip" class="user-session-chip" hidden>
          <span id="header-user-avatar" class="user-avatar-circle" aria-hidden="true">U</span>
          <span id="header-user-name" class="header-chip-name">-</span>
          <span id="header-user-role" class="user-role-tag">-</span>
        </div>
      </div>
    </div>
  </header>

  <!-- ===================================================================
       SLIDE-OUT DRAWER NAVIGASI (280px, HAMBURGER MENU)
       =================================================================== -->
  <div id="app-drawer-backdrop" class="drawer-backdrop no-print" hidden></div>
  <aside id="app-nav-drawer" class="nav-drawer no-print" role="dialog" aria-modal="true" aria-label="Menu Navigasi Portal" data-lenis-prevent hidden>
    <div class="drawer-head">
      <div class="drawer-profile-card">
        <div id="drawer-user-avatar" class="drawer-avatar-box" aria-hidden="true">U</div>
        <div style="min-width:0;flex:1;">
          <div id="drawer-user-name" class="drawer-profile-name">-</div>
          <div id="drawer-user-role" class="drawer-profile-role">-</div>
          <div id="drawer-user-kelas" class="drawer-profile-kelas" hidden></div>
        </div>
      </div>
      <button id="btn-close-nav-drawer" type="button" class="btn btn-secondary btn-icon modal-close-touch" aria-label="Tutup menu navigasi">
        <i data-lucide="x" aria-hidden="true"></i>
      </button>
    </div>

    <div class="drawer-body">
      <div id="drawer-menu-admin" class="drawer-menu-group" hidden>
        <div class="drawer-section-label">Menu Kepala Madrasah &amp; Admin</div>
        <div id="admin-tablist" class="portal-tablist drawer-nav-list" role="tablist" aria-label="Menu Portal Kepala Madrasah">
          <span class="tab-sliding-indicator" aria-hidden="true"></span>
          <button type="button" role="tab" id="admin-tab-dashboard" class="tab-btn drawer-nav-item" data-tab="dashboard" aria-selected="true" aria-controls="admin-panel-dashboard" tabindex="0">
            <i data-lucide="layout-dashboard" aria-hidden="true"></i>
            <span class="tab-label-desktop">Beranda Laporan</span>
            <span class="tab-label-mobile">Beranda Laporan</span>
          </button>
          <button type="button" role="tab" id="admin-tab-santri" class="tab-btn drawer-nav-item" data-tab="santri" aria-selected="false" aria-controls="admin-panel-santri" tabindex="-1">
            <i data-lucide="users" aria-hidden="true"></i>
            <span class="tab-label-desktop">Data Santri</span>
            <span class="tab-label-mobile">Data Santri</span>
          </button>
          <button type="button" role="tab" id="admin-tab-rekap" class="tab-btn drawer-nav-item" data-tab="rekap" aria-selected="false" aria-controls="admin-panel-rekap" tabindex="-1">
            <i data-lucide="file-bar-chart-2" aria-hidden="true"></i>
            <span class="tab-label-desktop">Rekap Bulanan</span>
            <span class="tab-label-mobile">Rekap Bulanan</span>
          </button>
          <button type="button" role="tab" id="admin-tab-kelas" class="tab-btn drawer-nav-item" data-tab="kelas" aria-selected="false" aria-controls="admin-panel-kelas" tabindex="-1">
            <i data-lucide="book-open" aria-hidden="true"></i>
            <span class="tab-label-desktop">Kelas &amp; Guru</span>
            <span class="tab-label-mobile">Kelas &amp; Guru</span>
          </button>
          <button type="button" role="tab" id="admin-tab-akun" class="tab-btn drawer-nav-item" data-tab="akun" aria-selected="false" aria-controls="admin-panel-akun" tabindex="-1">
            <i data-lucide="user-cog" aria-hidden="true"></i>
            <span class="tab-label-desktop">Akun Guru</span>
            <span class="tab-label-mobile">Akun Guru</span>
          </button>
        </div>

        <div class="drawer-section-label" style="margin-top:12px;">Alat Hitung &amp; Arsip</div>
        <div class="drawer-nav-list">
          <button id="btn-drawer-admin-uas" type="button" class="drawer-nav-item" data-admin-calc-drawer="uas">
            <i data-lucide="calculator" aria-hidden="true"></i>
            <span>Kalkulator UAS</span>
          </button>
          <button id="btn-drawer-admin-raport" type="button" class="drawer-nav-item" data-admin-calc-drawer="raport">
            <i data-lucide="clipboard-list" aria-hidden="true"></i>
            <span>Kalkulator Raport</span>
          </button>
          <button id="btn-arsip-drive" type="button" class="drawer-nav-item" aria-haspopup="dialog" aria-controls="modal-arsip-drive" aria-label="Arsip Dokumen Drive" hidden>
            <i data-lucide="folder-archive" aria-hidden="true"></i>
            <span>Arsip Dokumen Drive</span>
          </button>
        </div>
      </div>

      <div id="drawer-menu-guru" class="drawer-menu-group" hidden>
        <div class="drawer-section-label">Menu Portal Guru</div>
        <div id="guru-tablist" class="portal-tablist drawer-nav-list" role="tablist" aria-label="Menu Portal Guru">
          <span class="tab-sliding-indicator" aria-hidden="true"></span>
          <button type="button" role="tab" id="guru-tab-presensi" class="tab-btn drawer-nav-item" data-tab="presensi" aria-selected="true" aria-controls="guru-panel-presensi" tabindex="0">
            <i data-lucide="qr-code" aria-hidden="true"></i>
            <span class="tab-label-desktop">Presensi Santri</span>
            <span class="tab-label-mobile">Presensi Santri</span>
          </button>
          <button type="button" role="tab" id="guru-tab-absen-guru" class="tab-btn drawer-nav-item" data-tab="absen-guru" aria-selected="false" aria-controls="guru-panel-absen-guru" tabindex="-1">
            <i data-lucide="book-check" aria-hidden="true"></i>
            <span class="tab-label-desktop">Absen &amp; Materi Guru</span>
            <span class="tab-label-mobile">Absen &amp; Materi Guru</span>
          </button>
          <button type="button" role="tab" id="guru-tab-uas" class="tab-btn drawer-nav-item" data-tab="uas" aria-selected="false" aria-controls="guru-panel-uas" tabindex="-1">
            <i data-lucide="calculator" aria-hidden="true"></i>
            <span class="tab-label-desktop">Kalkulator UAS</span>
            <span class="tab-label-mobile">Kalkulator UAS</span>
          </button>
          <button type="button" role="tab" id="guru-tab-raport" class="tab-btn drawer-nav-item" data-tab="raport" aria-selected="false" aria-controls="guru-panel-raport" tabindex="-1">
            <i data-lucide="clipboard-list" aria-hidden="true"></i>
            <span class="tab-label-desktop">Kalkulator Raport</span>
            <span class="tab-label-mobile">Kalkulator Raport</span>
          </button>
          <button type="button" role="tab" id="guru-tab-profil" class="tab-btn drawer-nav-item" data-tab="profil" aria-selected="false" aria-controls="guru-panel-profil" tabindex="-1">
            <i data-lucide="user-circle" aria-hidden="true"></i>
            <span class="tab-label-desktop">Profil Saya</span>
            <span class="tab-label-mobile">Profil Saya</span>
          </button>
        </div>
      </div>
    </div>

    <div class="drawer-footer">
      <button id="btn-logout" type="button" class="btn btn-danger" style="width:100%;" aria-label="Keluar dari akun" hidden>
        <i data-lucide="log-out" aria-hidden="true"></i>
        <span>Keluar</span>
      </button>
    </div>
  </aside>

  