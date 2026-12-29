/* ==========================================================================
   Cha Khaben — site configuration
   --------------------------------------------------------------------------
   The one file to edit when re-branding the site. Everything here is read by
   js/main.js, js/effects.js and js/modals.js at start-up. See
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

  /* Scroll-story sequence. These numbers describe the sprite sheets in
     assets/frames/ (produced by scripts/build-assets.py from a video):
     each sheet is a `cols` x `rows` grid of 640x360 frames.
     scrollPerFrame – viewport-heights of scrolling per frame. */
  frames: {
    path: 'assets/frames/pour-',
    ext: 'webp',
    count: 151,
    cols: 4,
    rows: 4,
    scrollPerFrame: 0.05
  },

  /* Playful extras for desktop visitors with a mouse. All respect the
     visitor's "reduced motion" system setting automatically. */
  effects: {
    cursor: true,      /* glowing cursor that follows the pointer   */
    smokeTrail: true, /* wisps of steam left behind the pointer      */
    biscuit: true     /* click an empty spot to drop a biscuit       */
  }
};
