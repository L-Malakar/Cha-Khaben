/* ==========================================================================
   Cha Khaben — core behaviour
   --------------------------------------------------------------------------
   1. Environment (reduced-motion preference)
   2. Hero video (plays for everyone; paused when off-screen or tab hidden;
      a "Play the film" button appears if a browser still refuses autoplay)
   3. Scroll story (151 individual frames, all preloaded, swapped as you scroll)
   4. Scroll-linked hero fade ("smoke") and parallax
   5. Reveal-on-scroll, steam, footer year

   The script never changes layout directly: it writes CSS custom properties
   (--fade, --rise, --frame-zoom, --parallax, …) and toggles a few classes.
   css/style.css decides what those mean at each breakpoint. Classic script +
   defer so the page also works when opened straight from disk (file://).

   Scrolling never forces a layout: section positions are measured only when
   the page geometry changes (start-up, resize, fonts loaded) and then simply
   offset by window.scrollY, which is free to read.

   The hero film and the scroll story are content, not decoration: they are
   shown to every visitor. Only the decorative extras (js/effects.js) and the
   hero's blur/scale effects follow the visitor's "reduced motion" setting.
   ========================================================================== */
(function () {
  'use strict';

  const CONFIG = window.CHA_KHABEN_CONFIG || {};
  const FRAMES = Object.assign(
    { path: 'assets/frames/ezgif-frame-', ext: 'jpg', start: 10, count: 151, scrollPerFrame: 0.05 },
    CONFIG.frames || {}
  );

  /* 1. Environment -------------------------------------------------------- */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function byId(id) { return document.getElementById(id); }
  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function reduced() { return reducedMotion.matches; }

  /* 2. Hero video --------------------------------------------------------- */
  const video = byId('heroVideo');
  const playButton = byId('videoPlay');
  let heroVisible = true;

  /* The film autoplays (muted) for every visitor. It is only paused while it
     cannot be seen: scrolled out of view, or in a hidden tab. A few browsers
     still refuse autoplay (iOS in Low Power Mode, Safari with auto-play off):
     the poster then stays, and a "Play the film" button is offered instead. */
  if (video) document.addEventListener('visibilitychange', syncVideo);

  function hidePlayButton() {
    if (playButton) playButton.hidden = true;
  }

  function showPlayButton() {
    if (playButton) playButton.hidden = false;
  }

  function attemptPlay() {
    video.play().then(hidePlayButton).catch(function (error) {
      /* AbortError = the play was interrupted by our own pause(): not a block. */
      if (!error || error.name !== 'AbortError') showPlayButton();
    });
  }

  function syncVideo() {
    if (!video) return;
    const shouldPlay = !document.hidden && heroVisible;
    if (shouldPlay && video.paused) attemptPlay();
    else if (!shouldPlay && !video.paused) video.pause();
  }

  if (video && playButton) {
    playButton.addEventListener('click', function () {
      attemptPlay();
      playButton.blur();
    });
  }

  /* A refused autoplay is not reported by the browser, so we ask once more
     once the page has loaded: if play() is rejected, the button appears. */
  function initVideo() {
    if (!video) return;
    if (document.readyState === 'complete') syncVideo();
    else window.addEventListener('load', syncVideo, { once: true });
  }

  /* 3. Scroll story ------------------------------------------------------- */
  const section = byId('frameSection');
  const spacer = byId('frameSpacer');
  const frameImg = byId('frameImg');
  const progressEl = byId('frameProgress');
  const storyLabel = byId('frameOverlayLabel');
  const storyOverlay = byId('frameTextOverlay');
  const storyTitle = byId('frameTextTitle');
  const storySubtitle = byId('frameTextSubtitle');
  const philosophy = byId('philosophySection');

  /* Captions, keyed by the frame offset (0-based) where they give way to the next. */
  const CAPTIONS = [
    { until: 30, title: 'The Pour Begins', text: 'Warm water meets leaves — the first moment of transformation.' },
    { until: 60, title: 'A Steady Flow', text: 'Patience pours in. The aroma starts to unfold, leaf by leaf.' },
    { until: 100, title: 'Steam Awakens', text: 'Heat gives rise to vapor — the soul of tea begins to speak.' },
    { until: 140, title: 'The Ritual Deepens', text: 'Each pour is a meditation. Time slows. The world fades.' },
    { until: 151, title: 'A Moment of Stillness', text: 'The cup rests. The steam rises. Everything is exactly as it should be.' }
  ];
  CAPTIONS[CAPTIONS.length - 1].until = FRAMES.count;

  let currentOffset = 0;
  let currentCaption = 0;
  let captionTimer = 0;
  let hasAutoScrolled = false;

  /* When the visitor last scrolled by hand (wheel, finger, scroll keys). The
     hand-over below must not fire while the browser is only passing through
     the story on the way to a lower section (anchor links, scrollIntoView). */
  let lastScrollInput = 0;
  const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
  ['wheel', 'touchmove'].forEach(function (type) {
    window.addEventListener(type, function () { lastScrollInput = Date.now(); }, { passive: true });
  });
  window.addEventListener('keydown', function (e) {
    if (SCROLL_KEYS.indexOf(e.key) !== -1) lastScrollInput = Date.now();
  });
  const preloaded = [];   /* offset -> Image, kept alive so the decoded frame stays cached */

  function frameUrl(offset) {
    return `${FRAMES.path + String(FRAMES.start + offset).padStart(3, '0')}.${FRAMES.ext}`;
  }

  function preloadFrame(offset) {
    if (preloaded[offset]) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = frameUrl(offset);
    preloaded[offset] = img;
  }

  /* Every frame is requested, ten at a time every 50 ms, so the whole
     sequence is ready before the visitor reaches the story. A frame shown
     before its batch is simply requested on the spot and cached. */
  function preloadAllFrames() {
    const BATCH = 10;
    const STEP = 50;
    for (let from = 0, batch = 0; from < FRAMES.count; from += BATCH, batch++) {
      window.setTimeout(function (start) {
        for (let i = start; i < Math.min(start + BATCH, FRAMES.count); i++) preloadFrame(i);
      }, batch * STEP, from);
    }
  }

  /* The story's scroll length is pure CSS (css/style.css, .frame-spacer): the
     frame count × scrollPerFrame viewport-heights, at least 40px per frame. */
  function initStoryLength() {
    if (!spacer) return;
    spacer.style.setProperty('--story-vh', String(FRAMES.count * FRAMES.scrollPerFrame));
    spacer.style.setProperty('--story-min', `${FRAMES.count * 40}px`);
  }

  /* Page geometry, measured only when it can have changed (see measure()). */
  const layout = {
    sectionTop: 0,
    sectionHeight: 0,
    storyLength: 1,
    bandTop: -1,
    bandHeight: 0,
    vh: 0
  };

  function measure() {
    const y = window.scrollY;
    layout.vh = window.innerHeight;
    if (section) {
      const rect = section.getBoundingClientRect();
      layout.sectionTop = rect.top + y;
      layout.sectionHeight = rect.height;
    }
    if (spacer) layout.storyLength = Math.max(spacer.offsetHeight, 1);
    if (band) {
      const rect = band.getBoundingClientRect();
      layout.bandTop = rect.top + y;
      layout.bandHeight = rect.height;
    }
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
    preloadFrame(offset);
    frameImg.src = frameUrl(offset);
    setCaption(captionFor(offset));
    currentOffset = offset;
  }

  function updateStory(sectionTop, sectionBottom, vh) {
    if (!section || !frameImg) return;
    const progress = clamp(-sectionTop / layout.storyLength, 0, 1);

    const offset = Math.min(FRAMES.count - 1, Math.floor(progress * FRAMES.count));
    if (offset !== currentOffset) setFrame(offset);

    frameImg.style.setProperty('--frame-zoom', 1.06 - progress * 0.06);

    if (progressEl) progressEl.value = Math.round(progress * 100);

    const inView = progress > 0.01 && progress < 0.99;
    if (storyLabel) storyLabel.classList.toggle('visible', inView);
    if (storyOverlay) storyOverlay.style.opacity = inView ? '1' : '0';

    /* The end of the story hands over to the philosophy section — but only
       when the visitor scrolled here and the story is still on screen. */
    const scrolledHere = Date.now() - lastScrollInput < 800;
    const storyOnScreen = sectionBottom >= vh * 0.5;
    if (progress >= 0.99 && !hasAutoScrolled && philosophy && scrolledHere && storyOnScreen) {
      hasAutoScrolled = true;
      window.setTimeout(function () {
        philosophy.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
      }, 350);
    } else if (progress < 0.97) {
      hasAutoScrolled = false;
    }
  }

  /* Frame batches start as soon as the page has loaded, so the hero film and the
     fonts get the bandwidth first and every frame is still in place long before
     the visitor reaches the story. */
  function initStory() {
    if (!section || !frameImg) return;
    if (document.readyState === 'complete') preloadAllFrames();
    else window.addEventListener('load', preloadAllFrames, { once: true });
  }

  /* 4. Scroll-linked hero ---------------------------------------------------- */
  const smokeLabel = byId('smokeLabel');
  const smokeHeading = byId('smokeHeading');
  const smokeBottom = byId('smokeBottom');
  const scrollHint = byId('scrollHint');
  const mainNav = byId('mainNav');
  const steamBox = byId('steamBox');
  const band = byId('samplerBand');
  const bandImage = band ? band.querySelector('.photo-band-img') : null;

  /* Dissolve a hero element: staggered by `offset`, eased, writing only vars.
     With reduced motion only the plain opacity fade is applied. */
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
    const sectionTop = layout.sectionTop - y;
    const sectionBottom = sectionTop + layout.sectionHeight;
    const bandTop = layout.bandTop - y;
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

    /* The sampler banner's photograph drifts a little slower than the page. */
    if (bandImage && bandTop < vh && bandTop + layout.bandHeight > 0) {
      if (!simple) {
        const limit = layout.bandHeight * 0.12;
        const shift = clamp((bandTop + layout.bandHeight / 2 - vh / 2) * -0.2, -limit, limit);
        bandImage.style.setProperty('--band-shift', `${shift.toFixed(1)}px`);
      } else {
        bandImage.style.removeProperty('--band-shift');
      }
    }

    const visible = y < vh;
    if (visible !== heroVisible) { heroVisible = visible; syncVideo(); }

    updateStory(sectionTop, sectionBottom, vh);
  }

  let ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });

  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', update);
  else reducedMotion.addListener(update);

  /* Resize: once per frame, after re-measuring the geometry (a resize event is
     dispatched while layout is still stale; the frame's own layout happens right
     after the rAF callback, so this measures the new viewport exactly once). */
  let resizeFrame = 0;
  function onResize() {
    if (resizeFrame) return;
    resizeFrame = window.requestAnimationFrame(function () {
      resizeFrame = 0;
      measure();
      update();
    });
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('load', function () { measure(); update(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); update(); });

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

  initStoryLength();
  initStory();
  initSteam();
  initReveals();
  initYear();
  initVideo();
  measure();
  update();
})();
