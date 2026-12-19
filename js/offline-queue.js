(function (root) {
  'use strict';

  const QUEUE_KEY = 'mdta_offline_queue_v1';
  const QUEUEABLE_ACTIONS = new Set(['savePresensi', 'saveAbsensiGuru', 'saveNilaiUAS', 'saveNilaiRaport']);
  let flushing = false;

  function readQueue() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(QUEUE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeQueue(list) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(QUEUE_KEY, JSON.stringify(Array.isArray(list) ? list : []));
      }
    } catch (e) {
      // ignore storage quota errors
    }
    renderBadge();
  }

  function isQueueable(action) {
    return QUEUEABLE_ACTIONS.has(String(action || ''));
  }

  function enqueue(action, payload, label) {
    const list = readQueue();
    list.push({
      id: `oq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      action: String(action || ''),
      payload: payload || {},
      label: String(label || action || 'Data'),
      created_at: new Date().toISOString(),
    });
    writeQueue(list);
    return list.length;
  }

  function getCount() {
    return readQueue().length;
  }

  function renderBadge() {
    if (typeof document === 'undefined') return;
    const count = getCount();
    const badge = document.getElementById('offline-queue-badge');
    const countEl = document.getElementById('offline-queue-count');
    const flushBtn = document.getElementById('btn-flush-offline-queue');
    if (countEl) countEl.textContent = String(count);
    if (badge) badge.hidden = count === 0;
    if (flushBtn) flushBtn.hidden = count === 0;
  }

  async function flush() {
    if (flushing) return { sent: 0, remaining: getCount() };
    const API = root.MDTA_API;
    const UI = root.MDTA_UI;
    if (!API || typeof API._rawPost !== 'function') return { sent: 0, remaining: getCount() };
    const list = readQueue();
    if (list.length === 0) {
      renderBadge();
      return { sent: 0, remaining: 0 };
    }

    flushing = true;
    const remaining = [];
    const flushedActions = [];
    let sent = 0;

    try {
      for (const item of list) {
        try {
          await API._rawPost(item.action, item.payload);
          sent++;
          flushedActions.push(String(item.action || ''));
        } catch (err) {
          remaining.push(item);
        }
      }
      writeQueue(remaining);
      if (sent > 0) {
        const actionSet = new Set(flushedActions);
        if (root.MDTA_CACHE && typeof root.MDTA_CACHE.remove === 'function') {
          root.MDTA_CACHE.remove('rekapKepsek');
        }
        if (actionSet.has('saveNilaiUAS') && typeof API.getNilaiUAS === 'function') {
          API.getNilaiUAS().then((res) => {
            if (root.MDTA_STATE && typeof API.extractArray === 'function') {
              root.MDTA_STATE.nilaiUAS = API.extractArray(res, ['nilai_uas']).map(API.normalizeNilaiUAS).reverse();
              if (root.MDTA_CACHE) root.MDTA_CACHE.write('nilaiUAS', root.MDTA_STATE.nilaiUAS);
            }
          }).catch(() => {});
        }
        if (actionSet.has('saveNilaiRaport') && typeof API.getNilaiRaport === 'function') {
          API.getNilaiRaport().then((res) => {
            if (root.MDTA_STATE && typeof API.extractArray === 'function') {
              root.MDTA_STATE.nilaiRaportSaved = API.extractArray(res, ['raport']).map(API.normalizeNilaiRaport);
              if (root.MDTA_CACHE) root.MDTA_CACHE.write('nilaiRaportSaved', root.MDTA_STATE.nilaiRaportSaved);
            }
          }).catch(() => {});
        }
        if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
          root.dispatchEvent(new root.CustomEvent('mdta:offline-flushed', { detail: { sent, actions: flushedActions } }));
        }
        if (UI && typeof UI.toast === 'function') {
          UI.toast(`${sent} antrean data offline berhasil dikirim ulang.`, 'success');
        }
      }
      return { sent, remaining: remaining.length, actions: flushedActions };
    } finally {
      flushing = false;
      renderBadge();
    }
  }

  function init() {
    renderBadge();
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('online', () => {
        if (getCount() > 0) flush();
      });
    }
    if (typeof document !== 'undefined') {
      const btn = document.getElementById('btn-flush-offline-queue');
      if (btn && btn.dataset.bound !== '1') {
        btn.dataset.bound = '1';
        btn.addEventListener('click', () => {
          flush();
        });
      }
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  root.MDTA_OFFLINE_QUEUE = {
    isQueueable,
    enqueue,
    flush,
    getCount,
    renderBadge,
    init,
  };
})(window);
