# Customizing guide (buyer's guide)

Everything you need to turn Cha Khaben into *your* site. Allow an afternoon
for a rebrand; the deployment itself takes five minutes ([DEPLOYMENT.md](DEPLOYMENT.md)).

> Keep a copy of the original package. Work on the files directly — there is no
> build step. Preview with a tiny local server — `npx http-server . -p 8080 -c-1`, then
> visit <http://127.0.0.1:8080> — so you see the real design. (Double-clicking
> `index.html` works too, but browsers refuse to load web fonts from disk, so the
> fallback fonts show.)

Contents: [1. Name, text & links](#1-name-text--links) · [2. Your details everywhere](#2-your-details-everywhere) · [3. Colours & fonts](#3-colours--fonts) · [4. Images & video](#4-images--video) · [5. The scroll story](#5-the-scroll-story) · [6. Forms: receiving orders & messages](#6-forms-receiving-orders--messages) · [7. Icons](#7-icons) · [8. Switching effects on/off](#8-switching-effects-onoff) · [9. Check your work](#9-check-your-work) · [10. Pairings, Sampler banner, steep timer & questions](#10-pairings-sampler-banner-steep-timer--questions)

---

## 1. Name, text & links

All copy lives in **`index.html`**. Search for the old text and replace it.

| What | Where in `index.html` |
| --- | --- |
| Brand name "Cha Khaben" | `<title>`, `.brand`, headings, dialog titles, footer |
| Headline & tagline | `<h1>` inside `#smokeHeading` and the `<p>` after it |
| "Since 2025" | `<span class="label-tag">` |
| The three blends | each `<li class="blend-card">`: still (`<img class="blend-photo">`), icon, `<h3>`, description, tasting-note pills, and the button's `data-blend` value |
| Story captions | in `js/main.js` → the `CAPTIONS` list (title + text) |
| Philosophy quote & stats | `<section id="philosophySection">` |
| Pairings (names, pairings text) | `<section id="pairingsSection">` — see [section 10](#10-pairings-sampler-banner-steep-timer--questions) |
| Sampler banner | `<section id="samplerBand">` |
| Steep timer texts | `<section id="timerSection">`; the status lines are in `js/timer.js` |
| Questions | `<section id="faqSection">` plus the `FAQPage` block in the JSON-LD at the top of the file |
| Brewing guide, privacy text | the `<dialog id="brewingDialog">` and `<dialog id="privacyDialog">` blocks |
| Instagram / GitHub links | the footer and the contact/privacy dialogs |
| Social share text | `<title>`, `<meta name="description">`, `og:title`, `og:description`, `twitter:*` |

The **order form's blend list** must match the card buttons: edit the
`<option>`s inside `#orderBlend` in `#orderDialog`. The `data-blend="…"` on each
card button pre-selects that option when the dialog opens, so keep the spelling
identical.

Add or remove blend cards by copying a `<li class="blend-card reveal reveal-delay-N">`
block. The grid shows three per row on desktop and one per row on phones.

## 2. Your details everywhere

Search-and-replace these strings across the project (`404.html`, `index.html`,
`js/config.js`, `js/modals.js`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`,
`README.md`):

| Find | Replace with |
| --- | --- |
| `l-malakar.github.io/Cha-Khaben` | your domain, e.g. `www.yourbrand.com` (for a GitHub Pages project site: `yourname.github.io/RepoName`) |
| `hello@chakhaben.example` | your email address |
| `devxmalakar` (Instagram) | your Instagram handle |
| `L-Malakar/Cha-Khaben` (GitHub) | your repository, or remove the GitHub link |
| `L-Malakar` | your name or company (licence, notices) |

The absolute URLs matter: `canonical`, `og:url`, `og:image`, `twitter:image`,
JSON-LD, `robots.txt`, `sitemap.xml`, the `404.html` links and the
`<a id="orderEmailLink">` mail link. Relative URLs (everything else) work as
soon as the files are on a server.

## 3. Colours & fonts

Open **`css/style.css`** — the design tokens are the first block:

```css
:root {
  --warm-cream: #f5e6d3;   /* text on dark        */
  --warm-gold: #c8956c;    /* accents, buttons    */
  --warm-deep: #8b5e3c;    /* links on paper      */
  --warm-dark: #3d2416;    /* button text         */
  --warm-darker: #2a1a0e;  /* darkest background  */
  --paper: #faf8f5;        /* light sections      */
  --brown-muted: #6b5744;  /* muted text          */
  --brown-soft: #5f4d3e;   /* body text on paper  */
  --font-display: "Playfair Display", Georgia, "Times New Roman", serif;
  --font-body: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
}
```

Change a value and the whole site follows, including the dialogs, the
navigation bar and the scroll hint. Also update `theme_color` and
`background_color` in `manifest.webmanifest` and the `<meta name="theme-color">`.

**Contrast check:** keep body text at 4.5:1 or better against its background
(run `npx lighthouse http://127.0.0.1:8080` — the accessibility score should
stay at 100).

**Fonts.** The fonts are self-hosted in `assets/fonts/`. To use another font:

1. Download the font files (WOFF2) into `assets/fonts/`.
2. Add `@font-face` rules at the top of `css/style.css` (copy the existing
   ones; adjust the file names and `font-weight` range).
3. Update `--font-display` / `--font-body`.
4. Update the two `<link rel="preload">` lines in `index.html` to the new files
   (or remove them).
5. Add the new font's licence file to `assets/fonts/` and to
   `THIRD_PARTY_NOTICES.md`.

## 4. Images & video

| File | Used for | Recommended |
| --- | --- | --- |
| `assets/images/hero-poster.jpg` | Shown before the hero video plays and when it cannot play | 1920 px wide JPEG, under 150 KB |
| `assets/images/og-image.jpg` | Preview card on WhatsApp, Facebook, X, LinkedIn… | 1200 × 630 JPEG |
| `assets/video/hero.mp4` | The hero film | 640–1280 px wide H.264, **muted**, 5–15 s, loopable, under 1 MB |
| `assets/images/cup.webp` | Cut-out cup shown after an order is placed, and in the steep timer | Any PNG/WebP with transparency, ~560 px wide |
| `assets/images/biscuits/*.webp` | The nine individual biscuits in the Pairings section | Transparent WebP/PNG, ~160 px |
| `assets/images/biscuit-sheet.webp` | The biscuit easter egg | 3 × 3 grid of biscuits, any square-ish image |
| `assets/frames/*.jpg` | The scroll story *and* the stills on the three blend cards | see section 5 |
| `assets/audio/crack.mp3` | The biscuit crunch | 0.5 s MP3, under 20 KB |
| `assets/icons/favicon.svg` | Brand icon; regenerate the other icons from it | Square SVG, 100 × 100 |

Keep file names the same to avoid touching code. If you change a name, update
`index.html` (poster, og:image), `css/style.css` (`url(…)` references) and
`js/effects.js` (audio path).

**Hero video tips:** export without sound (autoplay is only allowed for muted
video), make the first and last frame similar so the loop is invisible, and
compress with `ffmpeg -i in.mov -vf scale=-2:720 -c:v libx264 -crf 26 -preset slow -an -movflags +faststart hero.mp4`.

**Share image:** a 1200 × 630 card with your logo, headline and a product photo.
Use `og:image` with the absolute URL of the hosted file.

## 5. The scroll story

The story section plays a short film frame by frame as the visitor scrolls.
Every frame is its own image in **`assets/frames/`** — `ezgif-frame-010.jpg` up
to `ezgif-frame-160.jpg` (151 frames for the pour). They are all preloaded right
after the page has loaded, so the animation is complete while scrolling.

To use your own clip:

1. Make a 16:9 video (5–10 s, 1280 × 720 is plenty; it is displayed at 640 × 360).
2. Cut it into frames with [ffmpeg](https://ffmpeg.org) (free). Empty the
   `assets/frames/` folder first, then:

   ```bash
   ffmpeg -i my-clip.mp4 -vf "fps=18,scale=640:360:force_original_aspect_ratio=increase,crop=640:360" \
     -q:v 4 -an -start_number 10 assets/frames/ezgif-frame-%03d.jpg
   ```

   That takes 18 frames per second and numbers them from `010`, the same
   naming the site expects. An 8 s clip gives 145 frames.
3. Open **`js/config.js`** and set `count` to the number of frames you got
   (`round(duration × 18)`):

   ```js
   frames: { path: 'assets/frames/ezgif-frame-', ext: 'jpg', start: 10, count: 145, scrollPerFrame: 0.05 }
   ```

   `scrollPerFrame` is how much scrolling (in viewport heights) advances one
   frame; smaller = faster pacing. Use any file prefix you like — update
   `path`, `ext` and `start` to match.
4. Write your captions in `js/main.js` → `CAPTIONS`: each entry's `until` is the
   frame number where the caption gives way to the next one. For 145 frames, five
   equal captions would be `until: 29, 58, 87, 116, 145`.

`ezgif-frame-010.jpg` also appears before JavaScript runs and on the very first
paint, so make sure the clip starts on a good still.

## 6. Forms: receiving orders & messages

Open **`js/config.js`**. The `forms` section decides where submissions go:

```js
forms: {
  order:   { endpoint: '', email: 'hello@chakhaben.example' },
  contact: { endpoint: '', email: 'hello@chakhaben.example' }
}
```

Three modes, in order of preference:

1. **Form service (recommended, no server needed).** Create a free account at
   [Formspree](https://formspree.io) (or any service that accepts a JSON POST),
   create a form, copy its endpoint and paste it into `endpoint`:

   ```js
   order: { endpoint: 'https://formspree.io/f/abcdwxyz', email: 'you@yourbrand.com' }
   ```

   Submissions then arrive in your inbox within seconds, and the visitor sees
   "Order received!". Keep the email address for the "Prefer email?" note.
2. **Email fallback (default).** With an empty `endpoint`, pressing "Confirm
   Order" shows a success screen with an **"Open in your email app"** button and a
   **"Copy the details"** button. The mail app is never opened by itself — an
   automatic jump makes browsers show a system prompt and, in Firefox, ignore the
   page until it is dismissed. Works everywhere, no account needed.
3. **Demo mode.** Leave both empty while building — the form behaves normally
   and tells you nothing was sent.

Then update the visible email address in `index.html` (the "Prefer email?"
notes) and in the `404.html`/share text if you changed it.

Fields can be renamed or removed in the `<form>` markup: validation reads
`required`, `type="email"` and `min`/`max` from the inputs themselves. If you
add a field, give it a `name` — that becomes the key in the submission.

## 7. Icons

Icons are an inline SVG sprite at the top of `index.html` (`<symbol id="icon-…">`),
from the free [Lucide](https://lucide.dev/icons) set (ISC licence — attribution
notices are in `THIRD_PARTY_NOTICES.md`). To add one:

1. Copy the `<path>`s from the Lucide page (click an icon → "Copy SVG").
2. Add a `<symbol id="icon-name" viewBox="0 0 24 24">` with the same
   `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`
   attributes as the existing ones.
3. Use it: `<svg class="icon" aria-hidden="true"><use href="#icon-name"></use></svg>`.

Sizes: `.icon` 18 px, `.icon--sm` 12 px, `.icon--xs` 10 px.

**Brand icons** (favicon, home-screen icons) are generated from
`assets/icons/favicon.svg`. Edit that file, then export PNGs at 180, 192 and
512 px (`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`,
`icon-maskable-512.png`) and a 16/32/48 px `favicon.ico`. Any export tool
works — for example the free [Real Favicon Generator](https://realfavicongenerator.net)
with the SVG as source.

## 8. Switching effects on/off

In **`js/config.js`**:

```js
effects: { cursor: true, smokeTrail: true, biscuit: true }
```

Set any to `false` to remove the glowing cursor, the steam trail or the
biscuit easter egg. The cursor needs a mouse; the steam trail (while a finger
slides) and the biscuits (tap) also work on touch screens. Visitors with "Reduce
motion" enabled in their system settings automatically get the calm version —
you never need to configure that.

The steep timer's chime is switched off with `timer: { sound: false }`.

## 9. Check your work

Open the site on your phone and on a desktop. Then, if you have Node.js:

```bash
npm install && npx playwright install chromium
npm run lint       # finds broken markup, CSS typos and JS mistakes
npm test           # 62 behaviour checks: dialogs, forms, menu, story, timer, SEO files
```

Checklist before going live:

- [ ] Every "Cha Khaben", `hello@chakhaben.example`, Instagram and GitHub link replaced
- [ ] Canonical, `og:url`, `og:image`, `robots.txt`, `sitemap.xml` point at the final domain
- [ ] Share card checked (paste the URL in WhatsApp/Slack — on Facebook/X use their debuggers)
- [ ] Order and contact forms filled in and **received** on your side
- [ ] "Open in your email app" pressed once: the draft arrives with the right address
- [ ] Your own `404.html` links go to the right domain
- [ ] `LICENSE` and `README` updated with your details (or replaced, if you prefer)

## 10. Pairings, Sampler banner, steep timer & questions

**Pairings** (`<section id="pairingsSection">`). Nine cards in three groups, one
group per blend. Each card is a `<button class="pairing-btn">` with an `<img>`, a
name, a line of text and the `data-blend` value that the order form pre-selects.
To change a pairing, swap the image in `assets/images/biscuits/` (keep the file
name, or update the `src`), edit the two `<span>`s and set `width`/`height` on
the `<img>` to the new image's pixel size. To point a card at another blend,
change its `data-blend` — the spelling must match an `<option>` in `#orderBlend`.

**Sampler banner** (`<section id="samplerBand">`). Text lives in the section;
`Order the Sampler` carries `data-blend="Sampler (all three)"`, so keep that
`<option>` in the order form or change both together. The photograph is the hero
poster (`assets/images/hero-poster.jpg`); to use another picture, change the
`src` and keep the `width`/`height` ratio close to 16:9. The parallax drift is
scroll-linked and off automatically for "Reduce motion".

**Steep timer** (`<section id="timerSection">` + `js/timer.js`). The times per
blend are in `js/config.js`:

```js
steep: { 'Masala Chai': 270, 'Golden Tips': 150, 'Midnight Oolong': 210 }   // seconds
```

The seconds shown on the three blend buttons follow these values automatically.
To rename or add a blend, add or edit a `<button class="timer-choice" data-steep="Blend name">`
in the section *and* a matching key in `steep`. The "Start a 4:30 timer" links in
the brewing guide use `data-steep="Blend name"` and the same mechanism — update
their wording to match.

**Questions** (`<section id="faqSection">`). Each question is a native
`<details>` block — copy one to add another. Edit the `FAQPage` block in the
JSON-LD script at the top of `index.html` so search engines see the same
questions and answers.

That's it — deploy as described in [DEPLOYMENT.md](DEPLOYMENT.md).
