(function (root) {
  'use strict';

  const STORAGE_KEY = 'mdta_lembaga_settings_v1';
  const BRANDING_CACHE = 'mdta-custom-branding-v1';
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

  let activeManifestBlobUrl = '';
  let lastBrandingSignature = null;

  function getDefaultPrograms() {
    if (root.MDTA_CONFIG && Array.isArray(root.MDTA_CONFIG.PROGRAM_CATEGORIES) && root.MDTA_CONFIG.PROGRAM_CATEGORIES.length > 0) {
      return root.MDTA_CONFIG.PROGRAM_CATEGORIES.slice();
    }
    return ['Diniyyah', 'Tahfidz', 'Tarikh', 'Wustho'];
  }

  function parseProgramList(raw, fallbackList) {
    const src = Array.isArray(raw)
      ? raw
      : typeof raw === 'string'
        ? raw.split(/[,\n;]+/)
        : [];
    const out = [];
    const seen = new Set();
    src.forEach((item) => {
      const v = String(item || '').trim().slice(0, 40);
      const k = v.toLowerCase();
      if (v && !seen.has(k)) {
        seen.add(k);
        out.push(v);
      }
    });
    if (out.length > 0) return out.slice(0, 12);
    return (Array.isArray(fallbackList) && fallbackList.length > 0 ? fallbackList : getDefaultPrograms()).slice();
  }

  function syncProgramUi(programs) {
    const list = parseProgramList(programs);
    if (root.MDTA_CONFIG) {
      root.MDTA_CONFIG.PROGRAM_CATEGORIES = list.slice();
    }
    if (typeof document === 'undefined') return list;

    const rebuildPills = (containerId, attrName) => {
      const wrap = document.getElementById(containerId);
      if (!wrap) return;
      const activeEl = wrap.querySelector('.filter-chip.is-active');
      const currentVal = activeEl ? (activeEl.getAttribute(attrName) || '') : '';
      const validVal = list.some((p) => p === currentVal) ? currentVal : '';

      const frag = document.createDocumentFragment();
      const makeBtn = (val, label) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'filter-chip' + (val === validVal ? ' is-active' : '');
        btn.setAttribute(attrName, val);
        btn.setAttribute('aria-pressed', val === validVal ? 'true' : 'false');
        btn.textContent = label;
        return btn;
      };
      frag.appendChild(makeBtn('', 'Semua Program'));
      list.forEach((p) => frag.appendChild(makeBtn(p, p === 'Diniyyah' ? 'Diniyyah (Resmi)' : p)));
      wrap.replaceChildren(frag);
    };

    rebuildPills('kepsek-program-pills', 'data-program-filter');
    rebuildPills('rekap-program-pills', 'data-rekap-program');

    const katSel = document.getElementById('kelas-kategori-program');
    if (katSel) {
      const prev = katSel.value;
      const frag = document.createDocumentFragment();
      list.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p === 'Diniyyah' ? 'Diniyyah (Resmi)' : p;
        frag.appendChild(opt);
      });
      if (prev && !list.some((p) => p.toLowerCase() === prev.toLowerCase())) {
        const extra = document.createElement('option');
        extra.value = prev;
        extra.textContent = prev;
        frag.appendChild(extra);
      }
      katSel.replaceChildren(frag);
      katSel.value = prev && Array.from(katSel.options).some((o) => o.value === prev) ? prev : list[0];
      if (root.MDTA_UI && typeof root.MDTA_UI.syncCustomSelect === 'function') {
        root.MDTA_UI.syncCustomSelect(katSel);
      }
    }
    return list;
  }

  function normalizeSettings(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const nama = String(src.nama || src.nama_lembaga || DEFAULTS.nama).trim() || DEFAULTS.nama;
    const kepsekNama = String(src.kepsek_nama || src.kepala_nama || DEFAULTS.kepsek_nama).trim() || DEFAULTS.kepsek_nama;
    const kepsekNip = String(src.kepsek_nip !== undefined ? src.kepsek_nip : (src.kepala_nip || DEFAULTS.kepsek_nip)).trim();
    const logoRaw = String(src.logo_data_url || '').trim();
    const logoDataUrl = /^(data:image\/|https?:\/\/)/i.test(logoRaw) ? logoRaw : '';
    const programCategories = parseProgramList(src.program_categories);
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
      program_categories: programCategories,
    });
  }

  function getLogoUrl(cfg) {
    const data = cfg ? normalizeSettings(cfg) : get();
    return data.logo_data_url || DEFAULT_LOGO;
  }

  function getShortName(nama) {
    const clean = String(nama || DEFAULTS.nama).trim();
    if (clean.length <= 16) return clean;
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length >= 2 && (words[0] + ' ' + words[1]).length <= 16) {
      return words[0] + ' ' + words[1];
    }
    return clean.slice(0, 16).trim();
  }

  function renderSquarePwaIcon(imgSrc, sizePx, bgColor, padRatio) {
    return new Promise((resolve) => {
      if (!imgSrc || typeof document === 'undefined') {
        resolve(null);
        return;
      }
      const img = new Image();
      if (/^https?:\/\//i.test(imgSrc)) {
        img.crossOrigin = 'anonymous';
      }
      img.onerror = () => resolve(null);
      img.onload = () => {
        try {
          const cv = document.createElement('canvas');
          cv.width = sizePx;
          cv.height = sizePx;
          const ctx = cv.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }
          if (bgColor) {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, sizePx, sizePx);
          } else {
            ctx.clearRect(0, 0, sizePx, sizePx);
          }
          const pad = Math.round(sizePx * (padRatio || 0));
          const avail = Math.max(1, sizePx - pad * 2);
          const iw = img.naturalWidth || sizePx;
          const ih = img.naturalHeight || sizePx;
          const scale = Math.min(avail / iw, avail / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          const dx = (sizePx - dw) / 2;
          const dy = (sizePx - dh) / 2;
          ctx.drawImage(img, dx, dy, dw, dh);
          const dataUrl = cv.toDataURL('image/png');
          if (typeof cv.toBlob === 'function') {
            cv.toBlob((blob) => {
              resolve({ dataUrl, blob: blob || null });
            }, 'image/png');
          } else {
            resolve({ dataUrl, blob: null });
          }
        } catch (e) {
          resolve(null);
        }
      };
      img.src = imgSrc;
    });
  }

  async function syncPwaBranding(cfg) {
    if (typeof document === 'undefined' || !root.location) return;
    const data = cfg ? normalizeSettings(cfg) : get();
    const signature = (data.logo_data_url || '') + '|' + (data.nama || '');
    if (signature === lastBrandingSignature) return;
    lastBrandingSignature = signature;

    let baseUrl = '';
    try {
      baseUrl = new URL('./', root.location.href).href;
    } catch (e) {
      return;
    }
    const manifestUrl = new URL('./manifest.json', baseUrl).href;
    const icon192Url = new URL('./assets/icon-192.png', baseUrl).href;
    const icon512Url = new URL('./assets/icon-512.png', baseUrl).href;
    const logoAssetUrl = new URL('./assets/logo-mdta-asy-syifa.png', baseUrl).href;
    const manifestLink = document.querySelector('link[rel="manifest"]');

    if (!data.logo_data_url) {
      if (root.caches && typeof root.caches.open === 'function') {
        try {
          const bCache = await root.caches.open(BRANDING_CACHE);
          await Promise.all([
            bCache.delete(manifestUrl),
            bCache.delete(icon192Url),
            bCache.delete(icon512Url),
            bCache.delete(logoAssetUrl),
          ]);
        } catch (e) {
          // ignore cache storage errors
        }
      }
      if (activeManifestBlobUrl) {
        try { URL.revokeObjectURL(activeManifestBlobUrl); } catch (e) {}
        activeManifestBlobUrl = '';
      }
      if (manifestLink && manifestLink.getAttribute('href') !== './manifest.json') {
        manifestLink.href = './manifest.json';
      }
      document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((link) => {
        if (link.getAttribute('href') !== DEFAULT_ICON) link.href = DEFAULT_ICON;
      });
      return;
    }

    const [icon180, icon192, icon512, rawLogo] = await Promise.all([
      renderSquarePwaIcon(data.logo_data_url, 180, '#FFFFFF', 0.14),
      renderSquarePwaIcon(data.logo_data_url, 192, '#FFFFFF', 0.14),
      renderSquarePwaIcon(data.logo_data_url, 512, '#FFFFFF', 0.14),
      renderSquarePwaIcon(data.logo_data_url, 256, null, 0),
    ]);

    const appleHref = (icon180 && icon180.dataUrl) || data.logo_data_url;
    const faviconHref = (icon192 && icon192.dataUrl) || data.logo_data_url;

    document.querySelectorAll('link[rel="apple-touch-icon"]').forEach((link) => {
      if (link.getAttribute('href') !== appleHref) link.href = appleHref;
    });
    document.querySelectorAll('link[rel="icon"]').forEach((link) => {
      if (link.getAttribute('href') !== faviconHref) link.href = faviconHref;
    });

    const appName = data.nama || DEFAULTS.nama;
    const appIdUrl = new URL('./?app=mdta-asy-syifa', baseUrl).href;
    const manifestObj = {
      id: appIdUrl,
      name: appName,
      short_name: getShortName(appName),
      description: 'Portal Digital Madrasah, Presensi Santri QR, Pelaporan Guru, Kalkulator UAS & Raport Terpadu.',
      start_url: appIdUrl,
      scope: baseUrl,
      display: 'standalone',
      orientation: 'portrait-primary',
      theme_color: '#047857',
      background_color: '#F8FAFC',
      lang: 'id',
      icons: [
        { src: icon192Url, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
        { src: icon512Url, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    };

    if (root.caches && typeof root.caches.open === 'function' && typeof Response === 'function') {
      try {
        const bCache = await root.caches.open(BRANDING_CACHE);
        const puts = [
          bCache.put(
            manifestUrl,
            new Response(JSON.stringify(manifestObj), {
              headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
            })
          ),
        ];
        if (icon192 && icon192.blob) {
          puts.push(bCache.put(icon192Url, new Response(icon192.blob, { headers: { 'Content-Type': 'image/png' } })));
        }
        if (icon512 && icon512.blob) {
          puts.push(bCache.put(icon512Url, new Response(icon512.blob, { headers: { 'Content-Type': 'image/png' } })));
        }
        if (rawLogo && rawLogo.blob) {
          puts.push(bCache.put(logoAssetUrl, new Response(rawLogo.blob, { headers: { 'Content-Type': 'image/png' } })));
        }
        await Promise.all(puts);
      } catch (e) {
        // ignore cache storage errors
      }
    }

    if (manifestLink) {
      const hasSwCtrl = Boolean(root.navigator && root.navigator.serviceWorker && root.navigator.serviceWorker.controller);
      if (hasSwCtrl) {
        if (activeManifestBlobUrl) {
          try { URL.revokeObjectURL(activeManifestBlobUrl); } catch (e) {}
          activeManifestBlobUrl = '';
        }
        manifestLink.href = './manifest.json?v=' + Date.now();
      } else if (icon192 && icon512 && typeof Blob === 'function') {
        const blobManifest = Object.assign({}, manifestObj, {
          icons: [
            { src: icon192.dataUrl, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
            { src: icon512.dataUrl, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          ],
        });
        if (activeManifestBlobUrl) {
          try { URL.revokeObjectURL(activeManifestBlobUrl); } catch (e) {}
        }
        activeManifestBlobUrl = URL.createObjectURL(
          new Blob([JSON.stringify(blobManifest)], { type: 'application/manifest+json' })
        );
        manifestLink.href = activeManifestBlobUrl;
      }
    }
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
    const altLabel = 'Logo ' + (data.nama || DEFAULTS.nama);

    if (root.MDTA_CONFIG) {
      root.MDTA_CONFIG.INSTITUTION_NAME = data.nama || DEFAULTS.nama;
      root.MDTA_CONFIG.INSTITUTION_LOCATION = data.alamat || DEFAULTS.alamat;
      root.MDTA_CONFIG.PROGRAM_CATEGORIES = parseProgramList(data.program_categories);
    }
    syncProgramUi(data.program_categories);
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.brand-title, .app-splash-title').forEach((el) => {
        if (data.nama) el.textContent = data.nama;
      });

      document
        .querySelectorAll('img[data-institution-logo], .app-splash-logo img, .rail-brand-badge img, .header-logo-img, .login-emblem, .drawer-brand-logo')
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

      syncPwaBranding(data);
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => applyToDom());
    } else {
      applyToDom();
    }
  }

  function setPrograms(programs) {
    const list = parseProgramList(programs);
    const merged = save({ program_categories: list });
    return merged.program_categories;
  }

  root.MDTA_LEMBAGA = {
    DEFAULT_LOGO,
    DEFAULTS,
    getLogoUrl,
    syncPwaBranding,
    parseProgramList,
    syncProgramUi,
    setPrograms,
    get,
    save,
    applyToDom,
  };
})(window);
