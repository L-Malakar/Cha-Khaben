/* ==========================================================================
   Cha Khaben — decorative extras
   --------------------------------------------------------------------------
   1. Glowing custom cursor (mouse and other fine pointers only)
   2. Steam trail behind the pointer (also while a finger slides on touch)
   3. "Tap a biscuit" easter egg (click or touch)

   These never block copy/paste, right-click or devtools. They are skipped for
   visitors who ask for less motion and when the tab is hidden — and they can
   be switched off in js/config.js.
   ========================================================================== */
(function () {
  'use strict';

  const CONFIG = window.CHA_KHABEN_CONFIG || {};
  const EFFECTS = Object.assign({ cursor: true, smokeTrail: true, biscuit: true }, CONFIG.effects || {});
  const HOVERABLE = 'a, button, input, select, textarea, label, [role="button"], .blend-card';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let active = false;
  let controller = null;
  let cursorEl = null;
  let dotEl = null;
  let cursorFrame = 0;
  let crackSound = null;
  let liveParticles = 0;
  const MAX_PARTICLES = 60;          /* mouse */
  const MAX_PARTICLES_TOUCH = 24;    /* phones have less headroom */
  let particleLimit = MAX_PARTICLES;
  const MAX_BISCUITS = 10;
  let liveBiscuits = 0;
  let activeFine = false;
  let touching = false;

  function on(target, type, handler, options) {
    target.addEventListener(type, handler, Object.assign({ signal: controller.signal }, options));
  }
  function removeLater(el, ms) {
    window.setTimeout(function () { if (el.parentNode) el.remove(); }, ms);
  }

  /* 1. Custom cursor ------------------------------------------------------ */
  let mouseX = -100, mouseY = -100, cursorX = -100, cursorY = -100, dotX = -100, dotY = -100;
  let mouseOnPage = false;

  function animateCursor() {
    cursorX += (mouseX - cursorX) * 0.15;
    cursorY += (mouseY - cursorY) * 0.15;
    dotX += (mouseX - dotX) * 0.35;
    dotY += (mouseY - dotY) * 0.35;
    cursorEl.style.left = `${cursorX}px`;
    cursorEl.style.top = `${cursorY}px`;
    dotEl.style.left = `${dotX}px`;
    dotEl.style.top = `${dotY}px`;
    cursorFrame = mouseOnPage ? window.requestAnimationFrame(animateCursor) : 0;
  }

  function startCursorLoop() {
    if (!cursorFrame && mouseOnPage) cursorFrame = window.requestAnimationFrame(animateCursor);
  }

  function initCursor() {
    cursorEl = document.createElement('div');
    cursorEl.className = 'custom-cursor';
    cursorEl.setAttribute('aria-hidden', 'true');
    dotEl = document.createElement('div');
    dotEl.className = 'custom-cursor-dot';
    dotEl.setAttribute('aria-hidden', 'true');
    document.body.append(cursorEl, dotEl);

    on(document, 'mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      mouseOnPage = true;
      startCursorLoop();
    });
    on(document.documentElement, 'mouseleave', function () {
      mouseOnPage = false;
      cursorEl.style.opacity = '0';
      dotEl.style.opacity = '0';
    });
    on(document.documentElement, 'mouseenter', function () {
      mouseOnPage = true;
      cursorEl.style.opacity = '1';
      dotEl.style.opacity = '1';
      startCursorLoop();
    });
    /* Delegated, so elements added later (dialog buttons) react too. */
    on(document, 'mouseover', function (e) {
      cursorEl.classList.toggle('hovering', !!e.target.closest(HOVERABLE));
    });
  }

  /* 2. Steam trail -------------------------------------------------------- */
  let lastSmokeTime = 0;
  let lastSmokeX = -100, lastSmokeY = -100;

  function spawnSmoke(x, y) {
    if (liveParticles >= particleLimit) return;
    const p = document.createElement('div');
    p.className = 'smoke-trail';
    p.setAttribute('aria-hidden', 'true');
    const size = 10 + Math.random() * 10;
    const duration = 1.2 + Math.random();
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.left = `${x - size / 2}px`;
    p.style.top = `${y - size / 2}px`;
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 50}px`);
    p.style.setProperty('--dy', `${-(15 + Math.random() * 45)}px`);
    p.style.setProperty('--dur', `${duration}s`);
    p.style.setProperty('--end-scale', 2.5 + Math.random() * 2);
    document.body.appendChild(p);
    liveParticles++;
    window.setTimeout(function () { removeLater(p, 0); liveParticles--; }, duration * 1000 + 100);
  }

  function initSmokeTrail(fine) {
    if (fine) particleLimit = MAX_PARTICLES;
    else {
      particleLimit = MAX_PARTICLES_TOUCH;
      /* Touch pointers only report movement while the finger is on the screen. */
      on(document, 'pointerdown', function (e) { if (e.pointerType === 'touch') touching = true; });
      on(document, 'pointerup', function () { touching = false; });
      on(document, 'pointercancel', function () { touching = false; });
    }
    on(document, fine ? 'mousemove' : 'pointermove', function (e) {
      if (e.pointerType === 'touch' && !touching) return;
      const now = Date.now();
      const moved = Math.abs(e.clientX - lastSmokeX) + Math.abs(e.clientY - lastSmokeY) > 6;
      if (now - lastSmokeTime < 40 || !moved) return;   /* only while the pointer really moves */
      lastSmokeTime = now;
      lastSmokeX = e.clientX;
      lastSmokeY = e.clientY;
      spawnSmoke(e.clientX, e.clientY);
    });
  }

  /* 3. Biscuit easter egg --------------------------------------------------- */
  const GRID_POSITIONS = ['0% 0%', '50% 0%', '100% 0%', '0% 50%', '50% 50%', '100% 50%', '0% 100%', '50% 100%', '100% 100%'];

  function getEdgeIndex(p) {
    const x = p[0], y = p[1], eps = 1;
    if (y < eps && x >= eps && x <= 100 - eps) return 0;
    if (x > 100 - eps && y >= eps && y <= 100 - eps) return 1;
    if (y > 100 - eps && x >= eps && x <= 100 - eps) return 2;
    if (x < eps && y >= eps && y <= 100 - eps) return 3;
    if (y < 50 && x < 50) return 0;
    if (y < 50 && x >= 50) return 1;
    if (y >= 50 && x >= 50) return 2;
    return 3;
  }

  function rayToEdge(ox, oy, dx, dy) {
    const eps = 0.001;
    let tMin = Infinity, t, x, y;
    if (Math.abs(dx) > eps) {
      t = -ox / dx;
      if (t > eps) { y = oy + dy * t; if (y >= -eps && y <= 100 + eps && t < tMin) tMin = t; }
      t = (100 - ox) / dx;
      if (t > eps) { y = oy + dy * t; if (y >= -eps && y <= 100 + eps && t < tMin) tMin = t; }
    }
    if (Math.abs(dy) > eps) {
      t = -oy / dy;
      if (t > eps) { x = ox + dx * t; if (x >= -eps && x <= 100 + eps && t < tMin) tMin = t; }
      t = (100 - oy) / dy;
      if (t > eps) { x = ox + dx * t; if (x >= -eps && x <= 100 + eps && t < tMin) tMin = t; }
    }
    return [Math.max(0, Math.min(100, ox + dx * tMin)), Math.max(0, Math.min(100, oy + dy * tMin))];
  }

  function buildFragmentPolygons(p1, p2) {
    const corners = [[0, 0], [100, 0], [100, 100], [0, 100]];
    const e1 = getEdgeIndex(p1), e2 = getEdgeIndex(p2);
    const arc1 = [], arc2 = [];
    let c;
    c = (e1 + 1) % 4;
    while (true) { arc1.push(corners[c]); if (c === e2) break; c = (c + 1) % 4; }
    c = (e2 + 1) % 4;
    while (true) { arc2.push(corners[c]); if (c === e1) break; c = (c + 1) % 4; }
    const toPercent = function (p) { return `${p[0].toFixed(1)}% ${p[1].toFixed(1)}%`; };
    return [
      [p1].concat(arc1, [p2]).map(toPercent).join(', '),
      [p2].concat(arc2, [p1]).map(toPercent).join(', ')
    ];
  }

  function generateBreakClipPaths() {
    for (let attempt = 0; attempt < 10; attempt++) {
      const angle = (20 + Math.random() * 140) * Math.PI / 180;
      const cx = 35 + Math.random() * 30, cy = 35 + Math.random() * 30;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const p1 = rayToEdge(cx, cy, dx, dy);
      const p2 = rayToEdge(cx, cy, -dx, -dy);
      if (getEdgeIndex(p1) !== getEdgeIndex(p2)) {
        return { clips: buildFragmentPolygons(p1, p2), p1: p1, p2: p2, cx: cx, cy: cy };
      }
    }
    return { clips: ['0% 0%, 48% 0%, 42% 100%, 0% 100%', '48% 0%, 100% 0%, 100% 100%, 42% 100%'], p1: [48, 0], p2: [42, 100], cx: 50, cy: 50 };
  }

  function spawnBreakDust(bcx, bcy) {
    const count = 4 + Math.floor(Math.random() * 5);
    for (let d = 0; d < count; d++) {
      const dust = document.createElement('div');
      dust.className = 'break-dust';
      dust.setAttribute('aria-hidden', 'true');
      const size = 14 + Math.random() * 28;
      dust.style.width = `${size}px`;
      dust.style.height = `${size}px`;
      dust.style.left = `${bcx}px`;
      dust.style.top = `${bcy}px`;
      dust.style.setProperty('--ddx', `${(Math.random() - 0.5) * 90}px`);
      dust.style.setProperty('--ddy', `${(Math.random() - 0.5) * 70}px`);
      dust.style.setProperty('--ddur', `${0.45 + Math.random() * 0.4}s`);
      dust.style.setProperty('--ddelay', `${Math.random() * 0.06}s`);
      dust.style.setProperty('--dscale', `${1.5 + Math.random() * 2.5}`);
      document.body.appendChild(dust);
      removeLater(dust, 1000);
    }
  }

  function spawnFragments(rect, bgPos, data) {
    data.clips.forEach(function (clip, i) {
      const piece = document.createElement('div');
      piece.className = 'break-fragment';
      piece.setAttribute('aria-hidden', 'true');
      piece.style.left = `${rect.left}px`;
      piece.style.top = `${rect.top}px`;
      piece.style.backgroundPosition = bgPos;
      piece.style.clipPath = `polygon(${clip})`;
      const side = i === 0 ? -1 : 1;
      piece.style.setProperty('--fx', `${side * (25 + Math.random() * 70)}px`);
      piece.style.setProperty('--fy', `${60 + Math.random() * 200}px`);
      piece.style.setProperty('--frot', `${side * (15 + Math.random() * 75)}deg`);
      piece.style.setProperty('--fscale', `${0.45 + Math.random() * 0.35}`);
      piece.style.setProperty('--fdur', `${0.65 + Math.random() * 0.45}s`);
      piece.style.setProperty('--fdelay', `${i * 0.025 + Math.random() * 0.03}s`);
      document.body.appendChild(piece);
      removeLater(piece, 1200);
    });
  }

  function spawnCrumbs(rect, data) {
    const count = 14 + Math.floor(Math.random() * 16);
    for (let c = 0; c < count; c++) {
      const crumb = document.createElement('div');
      crumb.className = 'break-crumb';
      crumb.setAttribute('aria-hidden', 'true');
      const size = 1.5 + Math.random() * 5.5;
      const round = Math.random() > 0.35;
      const shade = 135 + Math.floor(Math.random() * 85);
      const t = Math.random();
      crumb.style.width = `${size}px`;
      crumb.style.height = `${round ? size : size * (0.4 + Math.random() * 0.9)}px`;
      crumb.style.borderRadius = round ? '50%' : `${1 + Math.random() * 2}px`;
      crumb.style.background = `rgb(${shade},${95 + Math.floor(Math.random() * 65)},${55 + Math.floor(Math.random() * 45)})`;
      crumb.style.left = `${rect.left + rect.width * (data.p1[0] + (data.p2[0] - data.p1[0]) * t) / 100 + (Math.random() - 0.5) * rect.width * 0.35}px`;
      crumb.style.top = `${rect.top + rect.height * (data.p1[1] + (data.p2[1] - data.p1[1]) * t) / 100 + (Math.random() - 0.5) * rect.height * 0.35}px`;
      crumb.style.setProperty('--cx', `${(Math.random() - 0.5) * 280}px`);
      crumb.style.setProperty('--cy', `${-(15 + Math.random() * 180)}px`);
      crumb.style.setProperty('--crot', `${(Math.random() - 0.5) * 1080}deg`);
      crumb.style.setProperty('--cdur', `${0.4 + Math.random() * 0.55}s`);
      crumb.style.setProperty('--cdelay', `${Math.random() * 0.12}s`);
      document.body.appendChild(crumb);
      removeLater(crumb, 1200);
    }
  }

  function playCrack() {
    if (!crackSound) crackSound = new Audio('assets/audio/crack.mp3');
    crackSound.currentTime = 0;
    crackSound.play().catch(function () { /* autoplay policy: silence is fine */ });
  }

  function breakBiscuit(el) {
    const rect = el.getBoundingClientRect();
    const bgPos = el.style.backgroundPosition;
    el.remove();
    liveBiscuits--;
    playCrack();

    const data = generateBreakClipPaths();
    const bcx = rect.left + rect.width * data.cx / 100;
    const bcy = rect.top + rect.height * data.cy / 100;

    const flash = document.createElement('div');
    flash.className = 'break-flash';
    flash.setAttribute('aria-hidden', 'true');
    flash.style.left = `${bcx}px`;
    flash.style.top = `${bcy}px`;
    flash.style.width = '45px';
    flash.style.height = '45px';
    document.body.appendChild(flash);
    removeLater(flash, 400);

    spawnBreakDust(bcx, bcy);
    spawnFragments(rect, bgPos, data);
    spawnCrumbs(rect, data);
  }

  function spawnBiscuit(e) {
    /* Clicks and taps alike. Never over real controls, inside a dialog, or past a sane limit. */
    if (e.target.closest('button, a, input, select, textarea, label, dialog')) return;
    if (document.querySelector('dialog[open]') || liveBiscuits >= MAX_BISCUITS) return;

    const stay = 1 + Math.random() * 2;
    const biscuit = document.createElement('div');
    biscuit.className = 'click-biscuit';
    biscuit.setAttribute('aria-hidden', 'true');
    biscuit.style.left = `${e.clientX}px`;
    biscuit.style.top = `${e.clientY}px`;
    biscuit.style.backgroundPosition = GRID_POSITIONS[Math.floor(Math.random() * GRID_POSITIONS.length)];
    biscuit.style.setProperty('--stay', `${stay}s`);
    biscuit.addEventListener('click', function (ev) { ev.stopPropagation(); breakBiscuit(biscuit); }, { signal: controller.signal });
    document.body.appendChild(biscuit);
    liveBiscuits++;
    window.setTimeout(function () {
      if (biscuit.parentNode) { biscuit.remove(); liveBiscuits--; }
    }, stay * 1000 + 100);
  }

  /* Start / stop ---------------------------------------------------------- */
  function start() {
    if (active || reducedMotion.matches) return;
    const fine = finePointer.matches;
    active = true;
    activeFine = fine;
    controller = new AbortController();

    /* The glowing cursor replaces the system one on mouse devices only. */
    if (fine) document.body.classList.add('use-custom-cursor');
    if (EFFECTS.cursor && fine) initCursor();
    if (EFFECTS.smokeTrail) initSmokeTrail(fine);
    if (EFFECTS.biscuit) on(document, 'click', spawnBiscuit);
  }

  function stop() {
    if (!active) return;
    active = false;
    controller.abort();
    document.body.classList.remove('use-custom-cursor');
    window.cancelAnimationFrame(cursorFrame);
    cursorFrame = 0;
    document.querySelectorAll('.custom-cursor, .custom-cursor-dot, .smoke-trail').forEach(function (el) { el.remove(); });
    liveParticles = 0;
    touching = false;
  }

  /* Environment changed (tab hidden, pointer type switched, motion preference): follow it. */
  function sync() {
    const allowed = !document.hidden && !reducedMotion.matches;
    if (!allowed) { stop(); return; }
    if (active && finePointer.matches !== activeFine) stop();   /* a mouse appeared or went away */
    start();
  }

  start();
  finePointer.addEventListener('change', sync);
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
