/* ==========================================================================
   Cha Khaben — steep timer
   --------------------------------------------------------------------------
   The "Steep It Right" section: pick a blend, start the countdown, hear a
   chime when the tea is ready. Times per blend live in js/config.js (steep).

   The countdown is anchored to a timestamp (not to a count of ticks), so it
   stays right when the tab is in the background and timers get throttled.
   ========================================================================== */
(function () {
  'use strict';

  const CONFIG = window.CHA_KHABEN_CONFIG || {};
  const STEEP = Object.assign(
    { 'Masala Chai': 270, 'Golden Tips': 150, 'Midnight Oolong': 210 },
    CONFIG.steep || {}
  );
  const SOUND = !CONFIG.timer || CONFIG.timer.sound !== false;

  function byId(id) { return document.getElementById(id); }

  const stage = byId('timerStage');
  const ring = byId('timerRingValue');
  const timeEl = byId('timerTime');
  const startBtn = byId('timerStart');
  const resetBtn = byId('timerReset');
  const statusEl = byId('timerStatus');
  const choices = Array.prototype.slice.call(document.querySelectorAll('.timer-choice[data-steep]'));
  if (!stage || !ring || !timeEl || !startBtn || !resetBtn || !statusEl || !choices.length) return;

  /* 2πr for the ring's 52-unit radius (see css/sections.css). */
  const CIRCUMFERENCE = 2 * Math.PI * 52;
  ring.style.strokeDasharray = String(CIRCUMFERENCE);

  let blend = null;
  let total = 0;
  let remaining = 0;
  let running = false;
  let endAt = 0;
  let ticker = 0;
  let audio = null;

  function format(seconds) {
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return `${minutes}:${String(rest).padStart(2, '0')}`;
  }

  function render() {
    timeEl.textContent = format(remaining);
    ring.style.strokeDashoffset = String(total ? CIRCUMFERENCE * (1 - remaining / total) : 0);
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function stopTicking() {
    window.clearInterval(ticker);
    ticker = 0;
    running = false;
    startBtn.textContent = 'Start';
    stage.classList.remove('is-brewing');
  }

  function select(name) {
    const seconds = STEEP[name];
    if (seconds === undefined) return;
    stopTicking();
    blend = name;
    total = seconds;
    remaining = seconds;
    choices.forEach(function (button) {
      const on = button.getAttribute('data-steep') === name;
      button.classList.toggle('is-active', on);
      button.setAttribute('aria-pressed', String(on));
    });
    stage.classList.remove('is-ready');
    render();
    setStatus(`Ready — ${name} steeps for ${format(seconds)}.`);
  }

  /* --- sound ------------------------------------------------------------- */
  function ensureAudio() {
    if (!SOUND) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!audio) audio = new Context();
    /* Browsers only allow sound after a gesture: this runs from the Start click. */
    if (audio.state === 'suspended') audio.resume();
  }

  function chime() {
    if (!SOUND || !audio || audio.state !== 'running') return;
    const now = audio.currentTime + 0.05;
    [659.25, 880].forEach(function (frequency, i) {
      const at = now + i * 0.18;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.18, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(at);
      osc.stop(at + 1);
    });
  }

  /* --- states ------------------------------------------------------------ */
  function finish() {
    stopTicking();
    remaining = 0;
    render();
    stage.classList.add('is-ready');
    setStatus(`Your ${blend} is ready — enjoy it while it's hot.`);
    chime();
  }

  function tick() {
    remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    render();
    if (remaining === 0) finish();
  }

  function pause() {
    stopTicking();
    setStatus(`Paused at ${format(remaining)} — press start to carry on.`);
  }

  function start() {
    if (running) { pause(); return; }
    ensureAudio();
    if (remaining === 0) remaining = total;
    running = true;
    endAt = Date.now() + remaining * 1000;
    ticker = window.setInterval(tick, 250);
    startBtn.textContent = 'Pause';
    stage.classList.remove('is-ready');
    stage.classList.add('is-brewing');
    setStatus(`Steeping ${blend} — ${format(remaining)} to go.`);
  }

  function reset() {
    stopTicking();
    remaining = total;
    stage.classList.remove('is-ready');
    render();
    setStatus(`Ready — ${blend} steeps for ${format(total)}.`);
  }

  /* --- wiring ------------------------------------------------------------ */
  startBtn.addEventListener('click', start);
  resetBtn.addEventListener('click', reset);
  choices.forEach(function (button) {
    button.addEventListener('click', function () { select(button.getAttribute('data-steep')); });
  });

  /* "Start a 4:30 timer" links elsewhere on the page (the brewing guide). */
  document.addEventListener('click', function (e) {
    const link = e.target.closest('[data-steep]:not(.timer-choice)');
    if (link) select(link.getAttribute('data-steep'));
  });

  /* The times shown on the blend buttons follow js/config.js. */
  choices.forEach(function (button) {
    const seconds = STEEP[button.getAttribute('data-steep')];
    const label = button.querySelector('.timer-choice-time');
    if (label && seconds !== undefined) label.textContent = format(seconds);
  });

  select((choices.filter(function (button) { return button.classList.contains('is-active'); })[0] || choices[0])
    .getAttribute('data-steep'));
})();
