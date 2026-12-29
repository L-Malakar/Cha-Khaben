<p align="center">
  <img src="docs/screenshots/hero.jpg" alt="Cha Khaben landing page: a steaming cup of tea with the headline “Every Sip, A Warm Embrace”" width="100%">
</p>

<h1 align="center">Cha Khaben — a cinematic landing page for tea rooms, cafés &amp; artisan brands</h1>

<p align="center">
  Hand-built with plain HTML, CSS and JavaScript. No framework, no build step, no paid plugins —
  and it's <strong>for sale</strong> as a ready-to-launch website for your business.
</p>

<p align="center">
  <a href="https://l-malakar.github.io/Cha-Khaben/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-▶_Cha_Khaben-c8956c?style=flat-square&labelColor=2a1a0e"></a>
  <a href="#-pricing--how-to-buy"><img alt="For sale" src="https://img.shields.io/badge/For_sale-single--site_licence-4c7a3d?style=flat-square&labelColor=faf8f5"></a>
  <img alt="Version 0.1.0" src="https://img.shields.io/badge/version-0.1.0-8b5e3c?style=flat-square&labelColor=faf8f5">
  <img alt="Made with HTML, CSS and JavaScript" src="https://img.shields.io/badge/HTML_·_CSS_·_JS-no_framework-2a1a0e?style=flat-square&labelColor=faf8f5">
  <img alt="License: proprietary — buy a licence to use" src="https://img.shields.io/badge/licence-proprietary_·_buy_to_use-b3372c?style=flat-square&labelColor=faf8f5">
</p>

<p align="center">
  <a href="https://l-malakar.github.io/Cha-Khaben/">▶ <strong>See it live</strong></a>
  &nbsp;·&nbsp;
  <a href="#screenshots">Screenshots</a>
  &nbsp;·&nbsp;
  <a href="#-whats-inside">What's inside</a>
  &nbsp;·&nbsp;
  <a href="#-pricing--how-to-buy">Pricing &amp; how to buy</a>
  &nbsp;·&nbsp;
  <a href="docs/CUSTOMIZING.md">Buyer's guide</a>
</p>

---

> **For developers and the curious:** the full source is published here so you can review
> it before buying. It is not open source — **you need a licence to deploy it**
> (see [LICENSE](LICENSE)). Want a site like this for your own business?
> [Skip to pricing](#-pricing--how-to-buy).

## Why this site sells

Visitors decide in seconds whether a brand feels worth their time. Cha Khaben makes that
first impression count:

| What your visitor feels | How the site does it |
| --- | --- |
| *"This is a real, established brand."* | A film-style hero with a steaming cup, a serif wordmark and a restrained palette of cream, gold and warm brown. |
| *"There's a story here."* | As they scroll, a 151-frame teapot-pour sequence plays frame by frame with five narrated captions — their scroll wheel becomes the play button. |
| *"It's alive."* | The headline dissolves into smoke as they scroll, a hand-drawn tea cup invites them down, a glowing cursor leaves wisps of steam. |
| *"They know their tea."* | Nine biscuit pairings matched blend by blend, a Sampler offer, a brewing guide, an FAQ — and a steep timer that counts down with rising steam and a chime when the cup is ready. |
| *"It's easy to order."* | Every "Order" button opens an order dialog with the blend pre-selected — from the cards, the pairings or the Sampler banner. Fill in four fields, done. |
| *"It works on my phone."* | A dedicated mobile layout with a menu sheet, 44 px touch targets and a motion budget that respects "Reduce motion" — plus a steam trail under your finger and biscuits to tap. |

And then there is the biscuit: click or tap any empty spot — desktop or phone — and a biscuit drops in. Click the biscuit.

## Screenshots

| Hero | Scroll story |
| --- | --- |
| ![Hero section](docs/screenshots/hero.jpg) | ![Scroll-driven story](docs/screenshots/story.jpg) |
| **Collection** | **Pairings** |
| ![Blend cards illustrated with stills from the film](docs/screenshots/collection.jpg) | ![Nine biscuit pairings, three per blend](docs/screenshots/pairings.jpg) |
| **Sampler banner** | **Steep timer** |
| ![Sampler banner over the cup photograph](docs/screenshots/sampler.jpg) | ![Steep timer with the cup and its countdown ring](docs/screenshots/timer.jpg) |
| **Brewing guide** | **Order dialog** |
| ![Brewing guide dialog](docs/screenshots/brewing-guide.jpg) | ![Order form dialog](docs/screenshots/order-dialog.jpg) |

<p align="center">
  <img src="docs/screenshots/mobile.jpg" alt="Mobile views: home screen, menu sheet and order form" width="100%">
</p>
<p align="center"><sub>On a phone: the home screen, the menu sheet and the order form.</sub></p>
<p align="center">
  <img src="docs/screenshots/mobile-story.jpg" alt="Mobile views: the scroll story, the pairings and the steep timer" width="100%">
</p>
<p align="center"><sub>Also on a phone: the scroll story, the biscuit pairings and the steep timer.</sub></p>

## ✨ What's inside

**Experience**
- Hero film with a poster fallback, a staggered smoke-dissolve headline — and a "Play the film" button if a browser refuses autoplay (iOS Low Power Mode, Safari with auto-play off)
- Scroll-driven story: all 151 frames (one image per frame), five captions, a progress bar
- Every section slides in smoothly as it enters the viewport, staggered per group
- A founder quote pinned to the viewport, with the Pairings section sliding over it
- Collection cards illustrated with stills from the film, with tasting-note chips
- Biscuit pairings: nine biscuits matched to the three blends, each one a shortcut into the order form
- Sampler banner over the cup photograph, with a gentle parallax drift
- Steep timer: pick a blend, a countdown ring drains, steam rises from the cup and a soft chime says the tea is ready
- Brewing guide (with "start a timer" links), questions section, privacy policy, order and contact dialogs built on the native `<dialog>` element
- Mobile menu sheet; real anchor links for Collection, Story and Pairings
- Playful extras: glowing cursor (mouse only), steam trail and the biscuit easter egg — on touch screens too

**Sales-ready**
- Order form with validation, inline error messages, a honeypot for bots and three delivery modes: a form service (e.g. Formspree), an email fallback that offers "Open in your email app" and "Copy the details" buttons (it never jumps to the mail app by itself), or a demo mode for testing
- "Order" on a card, a pairing or the Sampler pre-selects that blend
- Contact form with the same pipeline

**Fast & light**
- **About 1.2 MB for the whole page** as GitHub Pages serves it — hero film, all 151 story frames and the nine biscuits included (the previous version weighed 2.9 MB)
- The first paint needs only ~640 KB; the film and the frames follow right after, ten at a time
- Scrolling never forces a layout: section positions are measured only when the page geometry changes
- Fonts self-hosted (variable, latin subsets), icons inlined as SVG: **zero third-party requests**
- The hero film pauses when it is off-screen or the tab is hidden; nothing is downloaded twice

**Accessible & respectful**
- Skip link, visible focus states, focus trapping and restoration in dialogs, Escape to close
- Reduced motion: no cursor effects, instant reveals and plain fades instead of blur and scale — the hero film and the scroll story are content and stay
- Semantic landmarks, labelled regions, live regions for form feedback, 44 px minimum touch targets
- Lighthouse mobile: **Accessibility 100 · Best Practices 100 · SEO 100 · Performance 94–95** (see [Measured results](#measured-results))
- Behaviour verified in both the Chromium and the Firefox engines, on desktop and phone profiles

**Findable & shareable**
- Open Graph and Twitter/X cards with a designed 1200 × 630 share image
- JSON-LD structured data (Organization, WebSite, WebPage, FAQPage), `sitemap.xml`, `robots.txt`
- Themed `404.html`, a web-app manifest and a complete icon set (SVG, ICO, Apple touch, 192/512, maskable)

**Honest engineering**
- Readable, commented CSS and JavaScript with no build step — open the files and change them
- ESLint, Stylelint and html-validate clean; **62 automated Playwright checks** on desktop and mobile profiles; CI workflow included

## Who it's for

Tea rooms, chai and coffee shops, bakeries and biscuit makers, artisan food and drink brands
(honey, chocolate, spice blends, preserves), boutiques and studios with a product story — any
small business that wants to look established online and take enquiries without a server.

## 🛒 Pricing & how to buy

The website is sold as a **licensed template**: you buy the right to use it, I hand over the
source and you (or I) put your brand on it. Pricing depends on what you want:

| Option | What you get |
| --- | --- |
| **Site licence** | The full source, the buyer's guide, and the right to deploy it for one business or project. You rebrand it yourself with the guide. |
| **Licence + customisation** | I change the colours, fonts, copy, imagery, logo, forms and links for you and hand you a ready-to-deploy site. |
| **Fully done for you** | Customised, connected to your email or form service, deployed to hosting and your own domain. |

**Message me for current pricing and availability:** [Instagram @devxmalakar](https://www.instagram.com/devxmalakar/) or email `hello@chakhaben.example`.

How it works:
1. Send a message with your business, your domain (or "no domain yet") and what you'd like changed.
2. You receive a quote and a written licence. Payment is invoiced before delivery.
3. You receive the latest source package (`source_vX.Y.Z.zip`) plus the [buyer's guide](docs/CUSTOMIZING.md) and [deployment guide](docs/DEPLOYMENT.md).
4. Launch — on GitHub Pages, Netlify, Vercel or any static host. Hosting can be free.

Licences are for one site each. Multi-site, agency and resale terms are available on request.
Redistribution and resale of the source are not permitted — see [LICENSE](LICENSE).

## ✅ What buyers get

- `source_vX.Y.Z.zip` — the complete site, ready to extract and upload
- [docs/CUSTOMIZING.md](docs/CUSTOMIZING.md) — rebranding in an afternoon: colours, fonts, text, images, forms, the story sequence, pairings and the timer
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — going live on GitHub Pages in five steps (plus other hosts)
- A site that scores 100 on accessibility, best practices and SEO in Lighthouse out of the box

## 🚀 Run it yourself

No build step is required — it is a static site.

```bash
# Option 1: double-click index.html — everything works, but browsers refuse to
#            load web fonts from disk (a security rule), so you see the fallback fonts
# Option 2: a tiny local server (recommended: the full design, and mirrors real hosting)
npx http-server . -p 8080 -c-1      # then open http://127.0.0.1:8080
# Option 3: Python
python3 -m http.server 8080
```

### Developer tooling (optional)

```bash
npm install          # linting and test tools only — nothing is bundled into the site
npm run lint         # html-validate + stylelint + eslint
npx playwright install chromium
npm test             # 62 behaviour checks on desktop & mobile profiles
npm run serve        # preview on http://127.0.0.1:8080
npm run check        # lint + test, the same command CI runs
```

### Project structure

```
.
├── index.html, 404.html      The pages (semantic, all copy lives here)
├── css/style.css             Design tokens, layout, hero, story, motion, breakpoints
├── css/modals.css            Dialogs, forms, mobile menu
├── css/sections.css          Pairings, sampler banner, steep timer, questions
├── js/config.js              ← the one file buyers edit (forms, effects, story, steep times)
├── js/main.js                Hero video, scroll story, smoke fade, parallax, reveals
├── js/effects.js             Cursor, steam trail, biscuit easter egg
├── js/timer.js               The steep timer
├── js/modals.js              Dialog plumbing, mobile menu, form handling
├── assets/
│   ├── frames/               The 151 story frames (ezgif-frame-010.jpg … -160.jpg)
│   ├── fonts/                Playfair Display + Inter (variable, latin) + their OFL licences
│   ├── icons/                favicon.svg → ico / apple-touch / 192 / 512 / maskable
│   ├── images/               hero poster, share image, biscuit sheet, cup cut-out
│   ├── images/biscuits/      The nine individual biscuits for the pairings section
│   ├── video/hero.mp4        640 × 360 H.264, 8 s loop
│   └── audio/crack.mp3       the biscuit's crunch
├── manifest.webmanifest, robots.txt, sitemap.xml, .nojekyll
├── docs/                     CUSTOMIZING.md, DEPLOYMENT.md, screenshots/
└── tests/                    Playwright checks (site.spec.js, reduced-motion.spec.js)
```

### Customise

Everything you need is in the [buyer's guide](docs/CUSTOMIZING.md). The short version:

- **Text & links** → `index.html` (and the absolute URL list in the guide when you move domains)
- **Colours, fonts, spacing** → the `:root` block at the top of `css/style.css`
- **Forms, effects & steep times** → `js/config.js`
- **Story video** → `assets/frames/` with the one-line ffmpeg recipe in the guide
- **Pairings, Sampler banner, timer, questions** → the relevant `<section>` blocks in `index.html`
- **Name, email, socials** → search-and-replace list in the guide

## Measured results

Lighthouse 12 (mobile, simulated Slow 4G, served with gzip as GitHub Pages does, same
machine) — the original site against v0.1.0. Figures are the median of three runs; the
Performance score moved between 94 and 95 and Total Blocking Time between 0 and 80 ms
across runs.

| | Original site | v0.1.0 |
| --- | --- | --- |
| Performance | 66–74 | **94–95** |
| Accessibility | 100 | **100** |
| Best Practices | 100 | **100** |
| SEO | 100 | **100** |
| Weight of the whole page | 2.9 MB | **1.2 MB** (1.3 MB without gzip) |
| Hero poster image | 1.46 MB | **54 KB** |
| Largest Contentful Paint | 6.3 s | **2.9 s** |
| Total blocking time | 0 ms | **0–80 ms** |

Compared with the first v0.1.0 package, the page now also carries the pairings, the
Sampler banner, the steep timer and the questions section — nine more images and a longer
scroll at about the same weight. Numbers vary by device and network; the point is the
direction and the headroom. See [CHANGELOG.md](CHANGELOG.md) for everything that changed.

## Browser support

Current and previous major versions of Chrome, Edge, Safari and Firefox. The site relies on
CSS custom properties, `<dialog>`, WebP and variable fonts; older browsers still render the
content (a fallback path opens dialogs without the `<dialog>` API). The script is classic
(no modules) on purpose, so opening `index.html` from disk works too — only the web fonts
are refused over `file://` (the system fallback fonts are used instead).

## FAQ

<details>
<summary><strong>Can I change the content myself?</strong></summary>
Yes. All text is in <code>index.html</code>, colours are a handful of variables at the top of <code>css/style.css</code>, and the buyer's guide walks through it. No build tools.
</details>

<details>
<summary><strong>Do I need a server or a database?</strong></summary>
No. It is a static site: upload it to GitHub Pages, Netlify, Vercel or any web host. Orders reach you through a form service or your email.
</details>

<details>
<summary><strong>Will the order form actually reach me?</strong></summary>
Out of the box it composes the order as an email and offers the visitor an "Open in your email app" button (fallback mode — it never jumps to the mail app on its own). Add a free Formspree endpoint in <code>js/config.js</code> and submissions are delivered to your inbox directly — the guide shows how in two minutes.
</details>

<details>
<summary><strong>Does it work on phones?</strong></summary>
Yes — there is a dedicated mobile layout, a menu sheet, large touch targets and a lighter motion budget, and the steam trail and the biscuit work with a finger too. Try the live demo on your phone.
</details>

<details>
<summary><strong>Can I use it for several businesses or resell it?</strong></summary>
Not with a single-site licence. Multi-site and agency terms exist; resale of the source does not.
</details>

<details>
<summary><strong>Can you host it and set everything up for me?</strong></summary>
Yes — that is the "fully done for you" option. Ask for it in your message.
</details>

## Contributing, security & support

Bug reports and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). For vulnerabilities
please follow [SECURITY.md](SECURITY.md) instead of opening a public issue. Support channels are in [SUPPORT.md](SUPPORT.md). This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).

## License & credits

The code, design and imagery are © 2025–2026 L-Malakar and are **sold under a proprietary licence** — see [LICENSE](LICENSE). Third-party components keep their own open licences: [Lucide](https://lucide.dev) icons (ISC), [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) and [Inter](https://fonts.google.com/specimen/Inter) fonts (SIL OFL 1.1). Details in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

<p align="center">
  <a href="https://www.instagram.com/devxmalakar/">Instagram</a> ·
  <a href="https://github.com/L-Malakar">GitHub</a> ·
  <code>hello@chakhaben.example</code><br>
  <sub>Want this site for your business? <a href="#-pricing--how-to-buy">Get in touch.</a></sub>
</p>
