/* ==========================================================================
   Cha Khaben — site configuration
   --------------------------------------------------------------------------
   The one file to edit when re-branding the site. Everything here is read by
   js/main.js, js/effects.js, js/timer.js and js/modals.js at start-up. See
   docs/CUSTOMIZING.md for a step-by-step guide.
   ========================================================================== */
window.CHA_KHABEN_CONFIG = {

  /* Where the site is published (GitHub Pages or your own domain). */
  siteUrl: 'https://l-malakar.github.io/Cha-Khaben/',

  /* Order & contact forms.
     endpoint  – URL of a form service (e.g. a Formspree form:
                 https://formspree.io/f/yourFormId). Leave empty to fall back
                 to composing an email in the visitor's mail app.
     email     – address used for that fallback and shown in the form notes. */
  forms: {
    order: {
      endpoint: '',
      email: 'hello@chakhaben.example'
    },
    contact: {
      endpoint: '',
      email: 'hello@chakhaben.example'
    }
  },

  /* Scroll-story sequence: the frame images in assets/frames/
     (ezgif-frame-010.jpg … ezgif-frame-160.jpg), shown one after another as
     the visitor scrolls. All of them are preloaded right after the page is up.
     start / count   – number of the first frame and how many frames there are
     scrollPerFrame  – viewport-heights of scrolling per frame (smaller = faster) */
  frames: {
    path: 'assets/frames/ezgif-frame-',
    ext: 'jpg',
    start: 10,
    count: 151,
    scrollPerFrame: 0.05
  },

  /* Playful extras. The custom cursor needs a mouse; the steam trail and the
     biscuits also work on touch screens. All respect the visitor's "reduced
     motion" system setting automatically. */
  effects: {
    cursor: true,      /* glowing cursor that follows the pointer   */
    smokeTrail: true, /* wisps of steam left behind the pointer      */
    biscuit: true     /* tap an empty spot to drop a biscuit         */
  },

  /* Steep timer (the "Steep It Right" section): seconds per blend. The times
     shown on the blend buttons follow these values. */
  steep: {
    'Masala Chai': 270,
    'Golden Tips': 150,
    'Midnight Oolong': 210
  },

  /* Whether the timer plays a soft chime when the tea is ready. */
  timer: {
    sound: true
  }
};
