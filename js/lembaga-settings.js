(function (root) {
  'use strict';

  const STORAGE_KEY = 'mdta_lembaga_settings_v1';
  const DEFAULT_LOGO = './assets/logo-mdta-asy-syifa.png';
  const DEFAULT_ICON = './assets/icon-192.png';
  const DEFAULTS = {
    nama: "MDTA ASY-SYIFA AL-MUSRI'",
    nsm: '',
    alamat: 'Bojongsoang, Kab. Bandung - Jawa Barat',
    kota: 'Bojongsoang',
    kepsek_nama: 'Kepala Madrasah',
    kepsek_nip: '',
    tahun_ajaran: '2026/2027',
    semester: 'Ganjil',
    logo_data_url: '',
  };

  function normalizeSettings(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const nama = String(src.nama || src.nama_lembaga || DEFAULTS.nama).trim() || DEFAULTS.nama;
    const kepsekNama = String(src.kepsek_nama || src.kepala_nama || DEFAULTS.kepsek_nama).trim() || DEFAULTS.kepsek_nama;
    const kepsekNip = String(src.kepsek_nip !== undefined ? src.kepsek_nip : (src.kepala_nip || DEFAULTS.kepsek_nip)).trim();
    const logoRaw = String(src.logo_data_url || '').trim();
    const logoDataUrl = /^(data:image\/|https?:\/\/)/i.test(logoRaw) ? logoRaw : '';
    return Object.assign({}, DEFAULTS, src, {
      nama,
      nama_lembaga: nama,
      nsm: String(src.nsm !== undefined ? src.nsm : DEFAULTS.nsm).trim(),
      alamat: String(src.alamat || DEFAULTS.alamat).trim() || DEFAULTS.alamat,
      kota: String(src.kota || DEFAULTS.kota).trim() || DEFAULTS.kota,
      kepsek_nama: kepsekNama,
      kepala_nama: kepsekNama,
      kepsek_nip: kepsekNip,
      kepala_nip: kepsekNip,
      logo_data_url: logoDataUrl,
    });
  }

  function getLogoUrl(cfg) {
    const data = cfg ? normalizeSettings(cfg) : get();
    return data.logo_data_url || DEFAULT_LOGO;
  }

  function get() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(STORAGE_KEY);
      if (!raw) return normalizeSettings(DEFAULTS);
      return normalizeSettings(JSON.parse(raw));
    } catch (e) {
      return normalizeSettings(DEFAULTS);
    }
  }

  function save(next) {
    const merged = normalizeSettings(Object.assign({}, get(), next || {}));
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
    const data = cfg ? normalizeSettings(cfg) : get();
    const logoUrl = getLogoUrl(data);
    const iconUrl = data.logo_data_url || DEFAULT_ICON;
    const altLabel = 'Logo ' + (data.nama || DEFAULTS.nama);

    if (root.MDTA_CONFIG) {
      root.MDTA_CONFIG.INSTITUTION_NAME = data.nama || DEFAULTS.nama;
      root.MDTA_CONFIG.INSTITUTION_LOCATION = data.alamat || DEFAULTS.alamat;
    }
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.brand-title, .app-splash-title').forEach((el) => {
        if (data.nama) el.textContent = data.nama;
      });

      document
        .querySelectorAll('img[data-institution-logo], .app-splash-logo img, .rail-brand-badge img, .header-logo-img, .login-emblem')
        .forEach((img) => {
          img.setAttribute('data-institution-logo', 'true');
          if (!img.dataset.logoFallbackBound) {
            img.dataset.logoFallbackBound = '1';
            img.addEventListener('error', () => {
              if (img.getAttribute('src') !== DEFAULT_LOGO) {
                img.src = DEFAULT_LOGO;
              }
            });
          }
          if (img.getAttribute('src') !== logoUrl) {
            img.src = logoUrl;
          }
          if (!img.closest('.rail-brand-badge')) {
            img.alt = altLabel;
          }
        });

      document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((link) => {
        if (link.getAttribute('href') !== iconUrl) {
          link.href = iconUrl;
        }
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
    DEFAULT_LOGO,
    DEFAULTS,
    getLogoUrl,
    get,
    save,
    applyToDom,
  };
})(window);
