/**
 * Konfigurasi Global Sistem Madrasah (MDTA)
 * MDTA ASY SYIFA AL MUSRI' - Bojongsoang, Kab. Bandung
 * Terhubung ke Backend WordPress REST API (mdta/v1) + MySQL ($wpdb)
 */
(function (root) {
  'use strict';

  const wpCfg = root.wpApiSettings && typeof root.wpApiSettings === 'object' ? root.wpApiSettings : {};

  root.MDTA_CONFIG = {
    WP_REST_ROOT: String(wpCfg.root || '/wp-json/mdta/v1/'),
    WP_NONCE: String(wpCfg.nonce || ''),
    THEME_URL: String(wpCfg.themeUrl || ''),
    UPLOADS_URL: String(wpCfg.uploadsUrl || ''),
    APP_NAME: String(wpCfg.siteName || "MDTA ASY SYIFA AL MUSRI'"),
    APP_SUBTITLE: String(wpCfg.siteDesc || 'Portal Digital Madrasah & Penilaian Raport'),
    INSTITUTION_NAME: String(wpCfg.siteName || "MDTA ASY SYIFA AL MUSRI'"),
    INSTITUTION_LOCATION: 'Bojongsoang, Kab. Bandung',
    SESSION_KEY: 'mdta_auth_session',
    SESSION_TTL_MS: 7 * 24 * 60 * 60 * 1000,
    THEME_KEY: 'mdta_theme',
    CACHE_PREFIX: 'mdta_swr_v1_',
    SYNC_POLL_INTERVAL_MS: 5000,
    GURU_SYNC_POLL_INTERVAL_MS: 30000,
    HARI_OPTIONS: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
    PROGRAM_CATEGORIES: ['Diniyyah', 'Tahfidz', 'Tarikh', 'Wustho'],
    DEFAULT_RAPORT_WEIGHTS: {
      harian: 40,
      uas: 40,
      absensi: 20,
    },
    UAS_SCHEMES: [
      {
        id: '25-10',
        label: '25 PG & 10 Essay (Standar)',
        maxPg: 25,
        maxEssay: 10,
        bobotPg: 70,
        bobotEssay: 30,
      },
      {
        id: '30-5',
        label: '30 PG & 5 Essay',
        maxPg: 30,
        maxEssay: 5,
        bobotPg: 70,
        bobotEssay: 30,
      },
      {
        id: '35-5',
        label: '35 PG & 5 Essay',
        maxPg: 35,
        maxEssay: 5,
        bobotPg: 70,
        bobotEssay: 30,
      },
      {
        id: '40-5',
        label: '40 PG & 5 Essay',
        maxPg: 40,
        maxEssay: 5,
        bobotPg: 70,
        bobotEssay: 30,
      },
      {
        id: 'custom',
        label: 'Skema Kustom (Atur Jumlah & Bobot PG/Essay)',
        maxPg: 25,
        maxEssay: 10,
        bobotPg: 70,
        bobotEssay: 30,
        isCustom: true,
      },
    ],
    MONTH_NAMES: [
      'Januari',
      'Februari',
      'Maret',
      'April',
      'Mei',
      'Juni',
      'Juli',
      'Agustus',
      'September',
      'Oktober',
      'November',
      'Desember',
    ],
    KELAS_OPTIONS: [
      'Kelas 7A',
      'Kelas 7B',
      'Kelas 8A',
      'Kelas 8B',
      'Kelas 9A',
      'Kelas 9B',
      'Kelas 1 MDTA',
      'Kelas 2 MDTA',
      'Kelas 3 MDTA',
      'Kelas 4 MDTA',
      'Kelas 5 MDTA',
      'Kelas 6 MDTA',
    ],
    MAPEL_OPTIONS: [
      "Al-Qur'an Hadits",
      'Aqidah Akhlak',
      'Fiqih',
      'Tarikh Islam',
      'Bahasa Arab',
      'Tajwid & Tahsin',
      'Tahfidz Juz 30',
      'Praktek Ibadah',
    ],
  };

  // State bersama lintas modul (tanpa data rekaan)
  root.MDTA_STATE = {
    kelas: [],
    santri: [],
    users: [],
    dashboard: null,
    rekapKepsek: null,
    rekapKepsekKey: '',
    rekap: [],
    lastRekapPeriod: null,
    nilaiUAS: [],
    nilaiRaportSaved: [],
    raportRows: [],
    dokumenArsip: [],
    logSetoran: [],
    presensiToday: [],
    loaded: {
      bootstrap: false,
      dashboard: false,
      kelas: false,
      santri: false,
      rekap: false,
      uas: false,
      raport: false,
      arsip: false,
      guruPresensi: false,
    },
    lastSyncAt: 0,
    localSyncTs: null,
  };
  root.appState = root.MDTA_STATE;
})(window);
