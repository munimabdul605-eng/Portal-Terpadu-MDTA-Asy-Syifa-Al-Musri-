(function (root) {
  'use strict';

  const STORAGE_KEY = 'mdta_lembaga_settings_v1';
  const DEFAULTS = {
    nama: "MDTA ASY-SYIFA AL-MUSRI'",
    nsm: '',
    alamat: 'Bojongsoang, Kab. Bandung - Jawa Barat',
    kepsek_nama: 'Kepala Madrasah',
    kepsek_nip: '',
    tahun_ajaran: '2026/2027',
    semester: 'Ganjil',
  };

  function get() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULTS);
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULTS, parsed && typeof parsed === 'object' ? parsed : {});
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function save(next) {
    const merged = Object.assign({}, get(), next || {});
    try {
      if (root.localStorage) {
        root.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
    } catch (e) {
      // ignore storage quota errors
    }
    applyToDom(merged);
    return merged;
  }

  function applyToDom(cfg) {
    const data = cfg || get();
    if (root.MDTA_CONFIG) {
      root.MDTA_CONFIG.INSTITUTION_NAME = data.nama || DEFAULTS.nama;
      root.MDTA_CONFIG.INSTITUTION_LOCATION = data.alamat || DEFAULTS.alamat;
    }
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.brand-title').forEach((el) => {
        if (data.nama) el.textContent = data.nama;
      });
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => applyToDom());
    } else {
      applyToDom();
    }
  }

  root.MDTA_LEMBAGA = {
    DEFAULTS,
    get,
    save,
    applyToDom,
  };
})(window);
