/**
 * Engine Animasi & Smooth Scroll Terpusat:
 * 1. GSAP + ScrollTrigger: Judul muncul per kata saat discroll (screen-reader safe).
 * 2. Motion: Animasi masuk card & spring hover physics.
 * 3. Lenis: Smooth wheel & touch scroll tersinkron 1:1 ke GSAP ticker & ScrollTrigger.
 */
(function (root) {
  'use strict';

  const HEADING_SELECTOR = '.view-panel h1.heading-xl, .view-panel h2.heading-lg, .view-panel h3.heading-md';
  const CARD_ENTRANCE_SELECTOR = [
    '.view-panel .surface-card',
    '.view-panel .kelas-manage-card',
    '.view-panel .guru-monitor-card',
    '.view-panel .kelas-report-block',
    '.view-panel .nilai-rekap-card',
    '.view-panel .rekap-kelas-card',
    '.view-panel .rekap-guru-section-card',
    '.view-panel .manual-roster-card',
  ].join(', ');
  const CARD_HOVER_SELECTOR = [
    '.view-panel .stat-card',
    '.view-panel .kelas-manage-card',
    '.view-panel .guru-monitor-card',
    '.view-panel .kelas-report-block',
    '.view-panel .nilai-rekap-card',
    '.view-panel .rekap-kelas-card',
    '.view-panel .rekap-guru-section-card',
    '.view-panel .manual-roster-card',
    '.view-panel .schedule-reminder-card',
    '.view-panel .surface-card',
  ].join(', ');
  const PREVENT_LENIS_SELECTOR = [
    '.modal-backdrop',
    '.nav-drawer',
    '.cselect-portal',
    '.cselect-options',
  ].join(', ');

  let initialized = false;
  let lenisInstance = null;
  let gsapPluginRegistered = false;
  let gsapTickerCb = null;
  let rafFallbackId = null;
  let domObserver = null;
  let bodyClassObserver = null;
  let resizeObserver = null;
  let refreshDebounceTimer = null;
  let resizeDebounceTimer = null;
  let isMutatingDom = false;
  let splitHeadingsCount = 0;
  let hoverCardsCount = 0;

  const trackedHeadings = new Set();
  const headingTweenMap = new WeakMap();
  const enteredCards = new WeakSet();
  const inViewBoundCards = new WeakSet();
  const hoverBoundCards = new WeakSet();
  const splitHeadingSet = new WeakSet();

  function isReducedMotion() {
    return Boolean(
      typeof root.matchMedia === 'function' &&
        root.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function hasGsap() {
    return Boolean(root.gsap && typeof root.gsap.fromTo === 'function');
  }

  function hasScrollTrigger() {
    return Boolean(
      hasGsap() &&
        root.ScrollTrigger &&
        typeof root.gsap.registerPlugin === 'function'
    );
  }

  function hasMotion() {
    return false;
  }

  function hasLenis() {
    return typeof root.Lenis === 'function';
  }

  function isElementVisible(el) {
    if (!el || el.hidden) return false;
    if (typeof el.closest === 'function' && el.closest('[hidden]')) return false;
    if (typeof root.getComputedStyle === 'function') {
      const cs = root.getComputedStyle(el);
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
      if ('offsetParent' in el && el.offsetParent === null && (!cs || cs.position !== 'fixed')) {
        return false;
      }
    } else if ('offsetParent' in el && el.offsetParent === null) {
      return false;
    }
    return true;
  }

  function updateScrollProgressBar(progressRatio) {
    if (typeof document === 'undefined') return;
    const bar = document.getElementById('scroll-progress-bar');
    if (!bar || !bar.style) return;
    let ratio = progressRatio;
    if (typeof ratio !== 'number' || Number.isNaN(ratio)) {
      const doc = document.documentElement;
      const maxScroll = doc ? Math.max(0, (doc.scrollHeight || 0) - (doc.clientHeight || 0)) : 0;
      const scrollY = typeof root.scrollY === 'number' ? root.scrollY : 0;
      ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    } else {
      ratio = Math.min(1, Math.max(0, ratio));
    }
    bar.style.transform = `scaleX(${ratio})`;
  }

  function markLenisPrevent(scope) {
    const rootNode = scope || (typeof document !== 'undefined' ? document : null);
    if (!rootNode || typeof rootNode.querySelectorAll !== 'function') return;
    isMutatingDom = true;
    try {
      rootNode.querySelectorAll(PREVENT_LENIS_SELECTOR).forEach((el) => {
        if (typeof el.setAttribute === 'function' && !el.hasAttribute('data-lenis-prevent')) {
          el.setAttribute('data-lenis-prevent', '');
        }
      });
    } finally {
      isMutatingDom = false;
    }
  }

  function isOverlayScrollLocked() {
    if (typeof document === 'undefined' || !document.body || !document.body.classList) return false;
    const cl = document.body.classList;
    return cl.contains('modal-open') || cl.contains('drawer-open') || cl.contains('cselect-mobile-open');
  }

  function syncScrollLock() {
    if (!lenisInstance) return;
    if (isOverlayScrollLocked()) {
      if (typeof lenisInstance.stop === 'function') lenisInstance.stop();
    } else {
      if (typeof lenisInstance.start === 'function') lenisInstance.start();
    }
  }

  function pauseScroll() {
    syncScrollLock();
  }

  function resumeScroll() {
    syncScrollLock();
  }

  function scrollToTop(immediate) {
    const isImmediate = immediate !== false;
    if (lenisInstance && typeof lenisInstance.scrollTo === 'function') {
      try {
        lenisInstance.scrollTo(0, { immediate: isImmediate, force: true });
      } catch (err) {
        if (typeof root.scrollTo === 'function') {
          root.scrollTo({ top: 0, behavior: 'auto' });
        }
      }
    } else if (typeof root.scrollTo === 'function') {
      root.scrollTo({ top: 0, behavior: isImmediate ? 'auto' : 'smooth' });
    }
    updateScrollProgressBar(0);
  }

  function ensureGsapPlugin() {
    if (!hasScrollTrigger() || gsapPluginRegistered) return hasScrollTrigger();
    root.gsap.registerPlugin(root.ScrollTrigger);
    gsapPluginRegistered = true;
    return true;
  }

  function initLenis() {
    if (lenisInstance || isReducedMotion() || !hasLenis()) return;
    if (typeof root.matchMedia !== 'function' || !root.matchMedia('(pointer: fine)').matches) return;
    lenisInstance = new root.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      autoRaf: false,
      prevent: (node) => {
        if (!node || typeof node.closest !== 'function') return false;
        return Boolean(
          node.closest(
            '[data-lenis-prevent], .modal-backdrop, .modal-panel, .modal-body, .manual-modal-body, .detail-modal-body, .nav-drawer, .drawer-body, .cselect-portal, .cselect-options, .table-scroll'
          )
        );
      },
    });

    if (typeof lenisInstance.on === 'function') {
      lenisInstance.on('scroll', (e) => {
        if (hasScrollTrigger() && typeof root.ScrollTrigger.update === 'function') {
          root.ScrollTrigger.update();
        }
        updateScrollProgressBar(e && typeof e.progress === 'number' ? e.progress : null);
      });
    }

    if (hasGsap() && root.gsap.ticker && typeof root.gsap.ticker.add === 'function') {
      gsapTickerCb = (time) => {
        if (lenisInstance && typeof lenisInstance.raf === 'function') {
          lenisInstance.raf(time * 1000);
        }
      };
      root.gsap.ticker.add(gsapTickerCb);
      if (typeof root.gsap.ticker.lagSmoothing === 'function') {
        root.gsap.ticker.lagSmoothing(0);
      }
    } else if (typeof root.requestAnimationFrame === 'function') {
      const tick = (time) => {
        if (!lenisInstance) return;
        lenisInstance.raf(time);
        rafFallbackId = root.requestAnimationFrame(tick);
      };
      rafFallbackId = root.requestAnimationFrame(tick);
    }

    syncScrollLock();
  }

  function unwrapWordMasks(targetEl) {
    if (!targetEl || typeof targetEl.querySelectorAll !== 'function') return;
    const masks = Array.from(targetEl.querySelectorAll('.gsap-word-mask'));
    if (masks.length === 0) return;
    masks.forEach((mask) => {
      const text = mask.textContent || '';
      const textNode = document.createTextNode(text);
      if (mask.parentNode) {
        mask.parentNode.replaceChild(textNode, mask);
      }
    });
    if (typeof targetEl.normalize === 'function') {
      targetEl.normalize();
    }
  }

  function resolveHeadingTextTarget(headingEl) {
    if (!headingEl) return null;
    if (headingEl.id === 'guru-portal-heading' && typeof headingEl.querySelector === 'function') {
      return headingEl.querySelector('#guru-piket-name') || headingEl;
    }
    return headingEl;
  }

  function splitHeadingToWords(headingEl) {
    if (!headingEl || typeof document === 'undefined') return [];
    if (
      headingEl.id === 'guru-banner-name' ||
      headingEl.id === 'guru-piket-name' ||
      (typeof headingEl.closest === 'function' && headingEl.closest('.guru-banner, .surface-card, .tab-panel, .modal-panel, [data-no-split]'))
    ) {
      return [];
    }
    const targetEl = resolveHeadingTextTarget(headingEl);
    if (!targetEl) return [];

    const existingMasks = targetEl.querySelectorAll('.gsap-word-mask');
    const cleanText = String(targetEl.textContent || '').replace(/\s+/g, ' ').trim();
    if (!cleanText || cleanText === '-') {
      return [];
    }

    if (
      targetEl.dataset &&
      targetEl.dataset.gsapWordSplit === '1' &&
      targetEl.dataset.gsapSourceText === cleanText &&
      existingMasks.length > 0
    ) {
      return Array.from(targetEl.querySelectorAll('.gsap-word-inner'));
    }

    isMutatingDom = true;
    try {
      if (existingMasks.length > 0) {
        unwrapWordMasks(targetEl);
      }

      const freshText = String(targetEl.textContent || '').replace(/\s+/g, ' ').trim();
      if (!freshText || freshText === '-') {
        return [];
      }

      headingEl.setAttribute('aria-label', freshText);

      const childSnapshot = Array.from(targetEl.childNodes || []);
      let wordCount = 0;

      childSnapshot.forEach((node) => {
        if (!node || node.nodeType !== 3) return;
        const raw = String(node.nodeValue || '');
        if (!raw.trim()) return;

        const parts = raw.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          const mask = document.createElement('span');
          mask.className = 'gsap-word-mask';
          mask.setAttribute('aria-hidden', 'true');

          const inner = document.createElement('span');
          inner.className = 'gsap-word-inner';
          inner.textContent = part;

          mask.appendChild(inner);
          frag.appendChild(mask);
          wordCount += 1;
        });

        if (node.parentNode && wordCount > 0) {
          node.parentNode.replaceChild(frag, node);
        }
      });

      if (targetEl.dataset) {
        targetEl.dataset.gsapWordSplit = '1';
        targetEl.dataset.gsapSourceText = freshText;
      }
      if (!splitHeadingSet.has(headingEl)) {
        splitHeadingSet.add(headingEl);
        splitHeadingsCount += 1;
      }

      return Array.from(targetEl.querySelectorAll('.gsap-word-inner'));
    } finally {
      isMutatingDom = false;
    }
  }

  function killHeadingTween(headingEl) {
    const rec = headingTweenMap.get(headingEl);
    if (rec) {
      if (rec.scrollTrigger && typeof rec.scrollTrigger.kill === 'function') {
        rec.scrollTrigger.kill();
      }
      if (rec.tween && typeof rec.tween.scrollTrigger === 'object' && rec.tween.scrollTrigger && typeof rec.tween.scrollTrigger.kill === 'function') {
        rec.tween.scrollTrigger.kill();
      }
      if (rec.tween && typeof rec.tween.kill === 'function') {
        rec.tween.kill();
      }
      headingTweenMap.delete(headingEl);
    }
    if (headingEl && headingEl.dataset) {
      headingEl.dataset.gsapAnimated = '0';
    }
  }

  function shouldSkipHeading(headingEl) {
    if (!headingEl || !isElementVisible(headingEl)) return true;
    if (headingEl.id === 'guru-sched-kelas-name') return true;
    if (typeof headingEl.hasAttribute === 'function' && headingEl.hasAttribute('data-no-word-split')) return true;
    if (typeof headingEl.closest === 'function') {
      if (headingEl.closest('.modal-backdrop, .nav-drawer, [data-no-word-split]')) return true;
    }
    return false;
  }

  function cleanupHiddenHeadingTriggers() {
    trackedHeadings.forEach((headingEl) => {
      if (!document.contains(headingEl)) {
        killHeadingTween(headingEl);
        trackedHeadings.delete(headingEl);
        return;
      }
      if (!isElementVisible(headingEl)) {
        killHeadingTween(headingEl);
        const targetEl = resolveHeadingTextTarget(headingEl);
        const words = targetEl ? Array.from(targetEl.querySelectorAll('.gsap-word-inner')) : [];
        if (words.length > 0 && hasGsap() && typeof root.gsap.set === 'function') {
          root.gsap.set(words, { clearProps: 'transform,opacity,willChange' });
        }
      }
    });
  }

  function initHeadingReveals(scope) {
    if (isReducedMotion() || !ensureGsapPlugin()) return 0;
    const rootNode = scope || (typeof document !== 'undefined' ? document : null);
    if (!rootNode || typeof rootNode.querySelectorAll !== 'function') return 0;

    const headings = Array.from(rootNode.querySelectorAll(HEADING_SELECTOR));
    let created = 0;

    headings.forEach((headingEl) => {
      if (shouldSkipHeading(headingEl)) return;
      const targetEl = resolveHeadingTextTarget(headingEl);
      const cleanText = targetEl ? String(targetEl.textContent || '').replace(/\s+/g, ' ').trim() : '';
      const existingMasks = targetEl ? targetEl.querySelectorAll('.gsap-word-mask') : [];
      const textChanged = Boolean(
        targetEl &&
          targetEl.dataset &&
          targetEl.dataset.gsapWordSplit === '1' &&
          (targetEl.dataset.gsapSourceText !== cleanText || existingMasks.length === 0)
      );

      if (textChanged) {
        killHeadingTween(headingEl);
      }

      if (headingEl.dataset && headingEl.dataset.gsapAnimated === '1') {
        return;
      }

      const words = splitHeadingToWords(headingEl);
      if (!words || words.length === 0) return;

      const staggerStep = Math.min(0.055, 0.42 / Math.max(1, words.length));
      const tween = root.gsap.fromTo(
        words,
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.62,
          ease: 'expo.out',
          stagger: staggerStep,
          clearProps: 'transform,willChange',
          scrollTrigger: {
            trigger: headingEl,
            start: 'top 92%',
            once: true,
            invalidateOnRefresh: true,
          },
        }
      );

      trackedHeadings.add(headingEl);
      headingTweenMap.set(headingEl, {
        tween,
        scrollTrigger: tween && tween.scrollTrigger ? tween.scrollTrigger : null,
      });
      if (headingEl.dataset) {
        headingEl.dataset.gsapAnimated = '1';
      }
      created += 1;
    });

    if (created > 0 && hasScrollTrigger() && typeof root.ScrollTrigger.refresh === 'function') {
      if (typeof root.requestAnimationFrame === 'function') {
        root.requestAnimationFrame(() => {
          if (hasScrollTrigger()) root.ScrollTrigger.refresh();
        });
      } else {
        root.ScrollTrigger.refresh();
      }
    }

    return created;
  }

  function isExcludedFromEntrance(card) {
    if (!card) return true;
    if (card.classList && card.classList.contains('stat-card')) return true;
    if (typeof card.hasAttribute === 'function' && card.hasAttribute('data-no-motion-card')) return true;
    if (typeof card.closest === 'function') {
      if (card.closest('.stats-grid, .modal-backdrop, .nav-drawer, [data-no-motion-card]')) return true;
    }
    return !isElementVisible(card);
  }

  function playCardEntrance(card, delaySec) {
    if (!card || enteredCards.has(card)) return;
    enteredCards.add(card);
    if (card.classList) {
      card.classList.remove('motion-card-pending');
    }
    if (!hasMotion()) {
      if (card.style) {
        card.style.opacity = '';
        card.style.transform = '';
      }
      return;
    }

    const anim = root.Motion.animate(
      card,
      { opacity: [0, 1], y: [18, 0], scale: [0.988, 1] },
      { duration: 0.48, delay: delaySec || 0, ease: [0.16, 1, 0.3, 1] }
    );
    if (anim && anim.finished && typeof anim.finished.then === 'function') {
      anim.finished
        .then(() => {
          if (card.style) {
            card.style.opacity = '';
            card.style.transform = '';
          }
        })
        .catch(() => {
          if (card.style) {
            card.style.opacity = '';
            card.style.transform = '';
          }
        });
    }
  }

  function getHoverTier(card) {
    if (!card || !card.classList) return 'surface';
    if (card.classList.contains('stat-card')) return 'stat';
    if (
      card.classList.contains('kelas-manage-card') ||
      card.classList.contains('guru-monitor-card') ||
      card.classList.contains('kelas-report-block') ||
      card.classList.contains('nilai-rekap-card') ||
      card.classList.contains('rekap-kelas-card') ||
      card.classList.contains('rekap-guru-section-card') ||
      card.classList.contains('manual-roster-card') ||
      card.classList.contains('schedule-reminder-card')
    ) {
      return 'medium';
    }
    return 'surface';
  }

  function clearInlineTransformOnFinish(el, anim) {
    if (!anim || !anim.finished || typeof anim.finished.then !== 'function') return;
    anim.finished
      .then(() => {
        if (el && el.dataset && el.dataset.motionHovering !== '1' && el.style) {
          el.style.transform = '';
        }
      })
      .catch(() => {});
  }

  function bindCardHover(card) {
    if (!card || hoverBoundCards.has(card) || !hasMotion()) return;
    if (typeof card.closest === 'function' && card.closest('.modal-backdrop, .nav-drawer, [data-no-motion-hover]')) {
      return;
    }

    hoverBoundCards.add(card);
    if (card.classList) card.classList.add('motion-hover-card');
    if (card.dataset) card.dataset.motionHover = '1';
    hoverCardsCount += 1;

    const tier = getHoverTier(card);

    root.Motion.hover(card, (element) => {
      const target = element && element.nodeType === 1 ? element : card;
      if (target.dataset) target.dataset.motionHovering = '1';

      if (tier === 'stat') {
        root.Motion.animate(
          target,
          { y: -4, scale: 1.015 },
          { type: 'spring', stiffness: 360, damping: 24, mass: 0.8 }
        );
        const pill = typeof target.querySelector === 'function' ? target.querySelector('.stat-icon-pill') : null;
        if (pill) {
          root.Motion.animate(
            pill,
            { scale: 1.1, rotate: -6 },
            { type: 'spring', stiffness: 400, damping: 22 }
          );
        }
        return () => {
          if (target.dataset) target.dataset.motionHovering = '0';
          const outAnim = root.Motion.animate(
            target,
            { y: 0, scale: 1 },
            { type: 'spring', stiffness: 340, damping: 26, mass: 0.8 }
          );
          clearInlineTransformOnFinish(target, outAnim);
          if (pill) {
            const pillOut = root.Motion.animate(
              pill,
              { scale: 1, rotate: 0 },
              { type: 'spring', stiffness: 380, damping: 24 }
            );
            clearInlineTransformOnFinish(pill, pillOut);
          }
        };
      }

      if (tier === 'medium') {
        root.Motion.animate(
          target,
          { y: -4, scale: 1.008 },
          { type: 'spring', stiffness: 340, damping: 26, mass: 0.85 }
        );
        return () => {
          if (target.dataset) target.dataset.motionHovering = '0';
          const outAnim = root.Motion.animate(
            target,
            { y: 0, scale: 1 },
            { type: 'spring', stiffness: 320, damping: 26, mass: 0.85 }
          );
          clearInlineTransformOnFinish(target, outAnim);
        };
      }

      root.Motion.animate(
        target,
        { y: -2 },
        { type: 'spring', stiffness: 300, damping: 28, mass: 0.9 }
      );
      return () => {
        if (target.dataset) target.dataset.motionHovering = '0';
        const outAnim = root.Motion.animate(
          target,
          { y: 0 },
          { type: 'spring', stiffness: 300, damping: 28, mass: 0.9 }
        );
        clearInlineTransformOnFinish(target, outAnim);
      };
    });
  }

  function initMotionCards(scope) {
    if (isReducedMotion() || !hasMotion()) return;
    const rootNode = scope || (typeof document !== 'undefined' ? document : null);
    if (!rootNode || typeof rootNode.querySelectorAll !== 'function') return;

    if (typeof document !== 'undefined' && document.documentElement && document.documentElement.classList) {
      document.documentElement.classList.add('has-motion-engine');
    }

    const entranceCandidates = Array.from(rootNode.querySelectorAll(CARD_ENTRANCE_SELECTOR));
    const vh = typeof root.innerHeight === 'number' ? root.innerHeight : 800;
    const parentGroupCounters = new WeakMap();

    entranceCandidates.forEach((card) => {
      if (enteredCards.has(card) || inViewBoundCards.has(card)) return;
      if (isExcludedFromEntrance(card)) return;

      const parent = card.parentNode || rootNode;
      const siblingIdx = parentGroupCounters.get(parent) || 0;
      parentGroupCounters.set(parent, siblingIdx + 1);
      const delaySec = Math.min(siblingIdx, 6) * 0.045;

      const rect = typeof card.getBoundingClientRect === 'function'
        ? card.getBoundingClientRect()
        : { top: 0 };

      if (rect.top < vh * 0.98) {
        playCardEntrance(card, delaySec);
      } else {
        inViewBoundCards.add(card);
        if (card.classList) card.classList.add('motion-card-pending');
        root.Motion.inView(
          card,
          () => {
            playCardEntrance(card, Math.min(siblingIdx % 4, 3) * 0.04);
          },
          { amount: 0.02, margin: '0px 0px -16px 0px' }
        );
      }
    });

    const hoverCandidates = Array.from(rootNode.querySelectorAll(CARD_HOVER_SELECTOR));
    hoverCandidates.forEach((card) => {
      bindCardHover(card);
    });
  }

  function clearReducedMotionArtifacts() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.motion-card-pending').forEach((el) => {
      el.classList.remove('motion-card-pending');
      if (el.style) {
        el.style.opacity = '';
        el.style.transform = '';
      }
    });
  }

  function refresh(scope) {
    if (typeof document === 'undefined') return;
    const rootNode = scope || document;
    markLenisPrevent(rootNode);

    if (isReducedMotion()) {
      clearReducedMotionArtifacts();
      return;
    }

    initHeadingReveals(rootNode);
    initMotionCards(rootNode);

    if (lenisInstance && typeof lenisInstance.resize === 'function') {
      lenisInstance.resize();
    }
  }

  function scheduleRefresh() {
    if (refreshDebounceTimer) clearTimeout(refreshDebounceTimer);
    refreshDebounceTimer = setTimeout(() => {
      refreshDebounceTimer = null;
      refresh(document);
      if (hasScrollTrigger() && typeof root.ScrollTrigger.refresh === 'function') {
        root.ScrollTrigger.refresh();
      }
    }, 100);
  }

  function onPanelSwitch() {
    if (typeof document === 'undefined') return;
    if (isReducedMotion()) {
      clearReducedMotionArtifacts();
      return;
    }
    cleanupHiddenHeadingTriggers();
    if (hasGsap() && typeof root.gsap.set === 'function') {
      const stuckWords = document.querySelectorAll('.gsap-word-inner');
      if (stuckWords.length > 0) {
        root.gsap.set(stuckWords, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
      }
    }
    refresh(document);
    if (lenisInstance && typeof lenisInstance.resize === 'function') {
      lenisInstance.resize();
    }
    if (hasScrollTrigger() && typeof root.ScrollTrigger.refresh === 'function') {
      if (typeof root.requestAnimationFrame === 'function') {
        root.requestAnimationFrame(() => {
          if (hasScrollTrigger()) root.ScrollTrigger.refresh();
        });
      } else {
        root.ScrollTrigger.refresh();
      }
    }
  }

  function attachObservers() {
    if (typeof document === 'undefined') return;

    if (!bodyClassObserver && typeof root.MutationObserver === 'function' && document.body) {
      bodyClassObserver = new root.MutationObserver(() => {
        syncScrollLock();
      });
      bodyClassObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class'],
      });
    }

    const mainEl = document.getElementById('main-content') || document.body;
    if (!domObserver && typeof root.MutationObserver === 'function' && mainEl) {
      domObserver = new root.MutationObserver((mutations) => {
        if (isMutatingDom) return;
        const hasRelevant = mutations.some((m) => {
          if (m.type === 'attributes') return m.attributeName === 'hidden';
          const target = m.target;
          if (target && typeof target.closest === 'function' && target.closest('.gsap-word-mask')) {
            return false;
          }
          return true;
        });
        if (hasRelevant) {
          scheduleRefresh();
        }
      });
      domObserver.observe(mainEl, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden'],
        characterData: true,
      });
    }

    if (!resizeObserver && typeof root.ResizeObserver === 'function' && mainEl) {
      resizeObserver = new root.ResizeObserver(() => {
        if (resizeDebounceTimer) clearTimeout(resizeDebounceTimer);
        resizeDebounceTimer = setTimeout(() => {
          resizeDebounceTimer = null;
          if (lenisInstance && typeof lenisInstance.resize === 'function') {
            lenisInstance.resize();
          }
          if (hasScrollTrigger() && typeof root.ScrollTrigger.refresh === 'function') {
            root.ScrollTrigger.refresh();
          }
        }, 120);
      });
      resizeObserver.observe(mainEl);
    }

    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(() => {
        if (isReducedMotion()) return;
        if (lenisInstance && typeof lenisInstance.resize === 'function') {
          lenisInstance.resize();
        }
        if (hasScrollTrigger() && typeof root.ScrollTrigger.refresh === 'function') {
          root.ScrollTrigger.refresh();
        }
      });
    }
  }

  function init() {
    if (initialized) {
      refresh(document);
      return;
    }
    initialized = true;
    markLenisPrevent(document);

    if (isReducedMotion()) {
      clearReducedMotionArtifacts();
      return;
    }

    ensureGsapPlugin();
    initLenis();
    refresh(document);
    attachObservers();
  }

  function getState() {
    return {
      initialized,
      reducedMotion: isReducedMotion(),
      lenisActive: Boolean(lenisInstance),
      gsapActive: Boolean(hasGsap() && gsapPluginRegistered),
      motionActive: Boolean(hasMotion()),
      splitHeadingsCount,
      hoverCardsCount,
    };
  }

  root.MDTA_MOTION = {
    init,
    refresh,
    onPanelSwitch,
    scrollToTop,
    pauseScroll,
    resumeScroll,
    splitHeadingToWords,
    getState,
  };
})(window);
