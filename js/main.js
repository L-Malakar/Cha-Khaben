/* ==========================================================================
   Cha Khaben — core behaviour
   --------------------------------------------------------------------------
   1. Environment (reduced motion, save-data, viewport)
   2. Hero video (deferred autoplay, pauses when off-screen or hidden)
   3. Scroll story (sprite-sheet frame sequence)
   4. Scroll-linked hero fade ("smoke") and parallax
   5. Reveal-on-scroll, nav state, footer year

   The script never changes layout directly: it writes CSS custom properties
   (--fade, --rise, --col, --view-w, …) and toggles a few classes. css/style.css
   decides what those mean at each breakpoint. Classic script + defer so the
   page also works when opened straight from disk (file://).
   ========================================================================== */
(function () {
  'use strict';

  const CONFIG = window.CHA_KHABEN_CONFIG || {};
  const FRAMES = Object.assign(
    { path: 'assets/frames/pour-', ext: 'webp', count: 151, cols: 4, rows: 4, scrollPerFrame: 0.05 },
    CONFIG.frames || {}
  );

  /* 1. Environment -------------------------------------------------------- */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = !!(navigator.connection && navigator.connection.saveData);

  function byId(id) { return document.getElementById(id); }
  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function onIdle(callback) {
    if ('requestIdleCallback' in window) window.requestIdleCallback(callback, { timeout: 2500 });
    else window.setTimeout(callback, 1500);
  }
  function reduced() { return reducedMotion.matches; }

  /* 2. Hero video --------------------------------------------------------- */
  const video = byId('heroVideo');
  let heroVisible = true;
  let videoReady = false;

  if (video) {
    /* The clip is only requested once the page is idle, and only played when
       the hero is actually on screen and motion is welcome. The poster covers
       every other case. */
    onIdle(function () { videoReady = true; syncVideo(); });
    document.addEventListener('visibilitychange', syncVideo);
  }

  function syncVideo() {
    if (!video || !videoReady) return;
    const shouldPlay = !reduced() && !saveData && !document.hidden && heroVisible;
    if (shouldPlay && video.paused) video.play().catch(function () { /* poster stays */ });
    else if (!shouldPlay && !video.paused) video.pause();
  }

  /* 3. Scroll story ------------------------------------------------------- */
  const section = byId('frameSection');
  const spacer = byId('frameSpacer');
  const canvas = byId('frameCanvas');
  const progressEl = byId('frameProgress');
  const storyLabel = byId('frameOverlayLabel');
  const storyOverlay = byId('frameTextOverlay');
  const storyTitle = byId('frameTextTitle');
  const storySubtitle = byId('frameTextSubtitle');
  const philosophy = byId('philosophySection');

  const PER_SHEET = FRAMES.cols * FRAMES.rows;
  const SHEET_COUNT = Math.ceil(FRAMES.count / PER_SHEET);

  /* Captions, keyed by the last frame offset (0-based) they cover. */
  const CAPTIONS = [
    { until: 30,  title: 'The Pour Begins',    text: 'Warm water meets leaves — the first moment of transformation.' },
    { until: 60,  title: 'A Steady Flow',      text: 'Patience pours in. The aroma starts to unfold, leaf by leaf.' },
    { until: 100, title: 'Steam Awakens',      text: 'Heat gives rise to vapor — the soul of tea begins to speak.' },
    { until: 140, title: 'The Ritual Deepens', text: 'Each pour is a meditation. Time slows. The world fades.' },
    { until: 151, title: 'A Moment of Stillness', text: 'The cup rests. The steam rises. Everything is exactly as it should be.' }
  ];

  const sticky = section && section.querySelector('.frame-sticky');
  CAPTIONS[CAPTIONS.length - 1].until = FRAMES.count;

  let currentSheet = -1;
  let currentOffset = 0;
  let currentCaption = 0;
  let captionTimer = 0;
  let hasAutoScrolled = false;
  const sheets = [];   /* index -> HTMLImageElement, kept alive so the decoded bitmap stays cached */

  function pad(value) { return String(value).padStart(2, '0'); }
  function sheetUrl(index) { return `${FRAMES.path + pad(index + 1)}.${FRAMES.ext}`; }

  /* Fetches a sheet (from cache if it was already painted) and keeps a
     reference alive so its decoded bitmap stays cached. */
  function loadSheet(index) {
    if (sheets[index]) return sheets[index];
    const img = new Image();
    img.decoding = 'async';
    img.src = sheetUrl(index);
    sheets[index] = img;
    return img;
  }

  /* Decodes sheets one after another so the main thread is never hit with
     several large images at once. */
  function preloadSheets() {
    return Array.from({ length: SHEET_COUNT }).reduce(function (chain, _, index) {
      return chain.then(function () {
        const img = loadSheet(index);
        return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
      });
    }, Promise.resolve());
  }

  function measureViewport() {
    if (!sticky || !canvas) return;
    canvas.style.setProperty('--view-w', `${sticky.clientWidth}px`);
    canvas.style.setProperty('--view-h', `${sticky.clientHeight}px`);
  }

  function storyLength() {
    const vh = window.innerHeight;
    if (reduced()) return CAPTIONS.length * vh * 0.5;      /* one short step per caption */
    return FRAMES.count * Math.max(vh * FRAMES.scrollPerFrame, 40);
  }

  function captionFor(offset) {
    for (let i = 0; i < CAPTIONS.length; i++) if (offset < CAPTIONS[i].until) return i;
    return CAPTIONS.length - 1;
  }

  function setCaption(index) {
    if (index === currentCaption) return;
    currentCaption = index;
    window.clearTimeout(captionTimer);
    storyTitle.classList.remove('visible');
    storySubtitle.classList.remove('visible');
    captionTimer = window.setTimeout(function () {
      storyTitle.textContent = CAPTIONS[index].title;
      storySubtitle.textContent = CAPTIONS[index].text;
      storyTitle.classList.add('visible');
      storySubtitle.classList.add('visible');
    }, 300);
  }

  function setFrame(offset) {
    const sheet = Math.floor(offset / PER_SHEET);
    const cell = offset % PER_SHEET;
    if (sheet !== currentSheet) {
      const first = currentSheet === -1;
      currentSheet = sheet;
      canvas.style.backgroundImage = `url("${sheetUrl(sheet)}")`;
      loadSheet(sheet);
      /* One sheet ahead keeps the next swap instant, even on save-data.
         (Not for the very first frame: that one is already being painted.) */
      if (!first && sheet + 1 < SHEET_COUNT) loadSheet(sheet + 1);
    }
    canvas.style.setProperty('--col', cell % FRAMES.cols);
    canvas.style.setProperty('--row', Math.floor(cell / FRAMES.cols));
    setCaption(captionFor(offset));
    currentOffset = offset;
  }

  function updateStory(sectionTop) {
    if (!section || !canvas) return;
    const length = storyLength();
    const progress = clamp(-sectionTop / length, 0, 1);
    if (spacer && spacer.style.height !== `${length}px`) spacer.style.height = `${length}px`;

    let offset;

    if (reduced()) {
      /* Discrete steps: one representative frame per caption, no zoom. */
      const step = Math.min(CAPTIONS.length - 1, Math.floor(progress * CAPTIONS.length));
      const from = step === 0 ? 0 : CAPTIONS[step - 1].until;
      offset = Math.floor((from + CAPTIONS[step].until) / 2);
    } else {
      offset = Math.min(FRAMES.count - 1, Math.floor(progress * FRAMES.count));
      canvas.style.setProperty('--frame-zoom', 1.06 - progress * 0.06);
    }

    if (offset !== currentOffset) setFrame(offset);

    if (progressEl) progressEl.value = Math.round(progress * 100);

    const inView = progress > 0.01 && progress < 0.99;
    if (storyLabel) storyLabel.classList.toggle('visible', inView);
    if (storyOverlay) storyOverlay.style.opacity = inView ? '1' : '0';

    /* The end of the story hands over to the philosophy section. */
    if (progress >= 0.99 && !hasAutoScrolled && philosophy) {
      hasAutoScrolled = true;
      window.setTimeout(function () {
        philosophy.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
      }, 350);
    } else if (progress < 0.97) {
      hasAutoScrolled = false;
    }
  }

  function initStory() {
    if (!section || !canvas) return;
    if ('ResizeObserver' in window && sticky) new ResizeObserver(measureViewport).observe(sticky);
    else window.addEventListener('resize', measureViewport);
    /* Measure before writing any style, so no forced layout is needed. */
    measureViewport();
    canvas.style.setProperty('--cols', FRAMES.cols);
    canvas.style.setProperty('--rows', FRAMES.rows);

    /* The rest of the sequence is fetched only once the story comes near. */
    if ('IntersectionObserver' in window) {
      const near = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          near.disconnect();
          if (!saveData) preloadSheets();
        }
      }, { rootMargin: '150% 0px' });
      near.observe(section);
    } else if (!saveData) {
      preloadSheets();
    }
    setFrame(0);
  }

  /* 4. Scroll-linked hero ---------------------------------------------------- */
  const smokeLabel = byId('smokeLabel');
  const smokeHeading = byId('smokeHeading');
  const smokeBottom = byId('smokeBottom');
  const scrollHint = byId('scrollHint');
  const mainNav = byId('mainNav');
  const steamBox = byId('steamBox');

  /* Dissolve a hero element: staggered by `offset`, eased, writing only vars. */
  function applySmoke(el, offset, progress) {
    const adjusted = clamp((progress - offset) / (1 - offset), 0, 1);
    const e = 1 - Math.pow(1 - adjusted, 2.5);
    const simple = reduced();

    el.style.setProperty('--fade', 1 - e);
    el.classList.toggle('is-smoked', e > 0.5 && !simple);
    el.classList.toggle('is-smoking', e > 0 && !simple);
    if (simple) return;

    el.style.setProperty('--blur', `${e * 28}px`);
    el.style.setProperty('--bright', 1 + e * 0.7);
    el.style.setProperty('--contrast', 1 - e * 0.4);
    el.style.setProperty('--sat', 1 - e * 0.6);
    el.style.setProperty('--zoom', 1 + e * 0.04);
    el.style.setProperty('--rise', `${e * -50}px`);
    el.style.setProperty('--skew', `${e * 1.5}deg`);
  }

  function update() {
    /* Read everything first, write afterwards: no forced layout per frame. */
    const y = window.scrollY;
    const vh = window.innerHeight;
    const sectionTop = section ? section.getBoundingClientRect().top : 0;
    const progress = clamp(y / vh, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 2.5);

    const simple = reduced();
    if (video) {
      video.classList.toggle('is-dimmed', progress > 0 && !simple);
      if (!simple) {
        video.style.setProperty('--parallax', `${-y * 0.35}px`);
        video.style.setProperty('--video-zoom', 1 + progress * 0.08);
        video.style.setProperty('--video-bright', 1 - eased * 0.4);
        video.style.setProperty('--video-sat', 1 - eased * 0.3);
      }
    }

    document.body.style.setProperty('--overlay-fade', 1 - eased);

    if (scrollHint) {
      const hint = clamp(y / (vh * 0.25), 0, 1);
      scrollHint.style.setProperty('--fade', 1 - hint);
      scrollHint.style.setProperty('--rise', `${-hint * 20}px`);
    }

    applySmoke(smokeLabel, 0, progress);
    applySmoke(smokeHeading, 0.04, progress);
    applySmoke(smokeBottom, 0.08, progress);

    if (mainNav) mainNav.classList.toggle('scrolled', y > 30);

    const visible = y < vh;
    if (visible !== heroVisible) { heroVisible = visible; syncVideo(); }

    updateStory(sectionTop);
  }

  let ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });

  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', update);
  else reducedMotion.addListener(update);
  window.addEventListener('resize', update);

  /* 5. Reveals, misc -------------------------------------------------------- */
  function initReveals() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || reduced()) {
      items.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  function initSteam() {
    if (!steamBox) return;
    const place = function () {
      steamBox.style.left = `${window.innerWidth * 0.52}px`;
      steamBox.style.top = `${window.innerHeight * 0.32}px`;
    };
    place();
    window.addEventListener('resize', place);
  }

  function initYear() {
    const year = document.querySelector('[data-year]');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  initStory();
  initSteam();
  initReveals();
  initYear();
  update();
})();
