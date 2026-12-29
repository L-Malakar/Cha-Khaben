# Changelog

All notable changes to Cha Khaben are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [0.1.0] — 2026-12-29

First versioned release. This rebuild turns the earlier "made for fun" site into a
sellable product: every interactive feature now works, the page is four times
lighter, and the repository has the tooling and documentation of a maintained
project.

### Fixed

- **Dialogs never opened.** `js/modals.js` was a minified copy of `js/main.js`, so
  the whole script ran twice (double frame preloading, duplicate cursor elements,
  double listeners) and nothing handled `Order Now`, `Brewing`, `Contact` or
  `Privacy`. There is now a real dialog system on the native `<dialog>` element.
- **The hero "smoke" fade was dead.** The entrance animations used
  `animation-fill-mode: forwards`, which kept overriding the scroll-linked inline
  styles; the headline never faded. Entrances now animate *to* their resting state
  (`backwards` fill) and the effect is driven through CSS custom properties.
- The headline's fade starts faint-but-visible so browsers record an honest
  Largest Contentful Paint (a composited 0 → 1 fade made Chrome report no LCP).
- Mobile: the headline was shifted by half its height once scrolling started
  (a desktop-only `translateY(-50%)` was applied on phones).
- "The Process" label sat under the floating navigation bar; it now clears it.
- The video was never paused when it scrolled out of view or when the tab was
  hidden; the steam trail spawned particles while the pointer was idle.
- Deprecated `clip`, non-standard `image-rendering` values, a duplicate
  `.scroll-hint` rule and the console warning from `<link rel="preload" as="video">`.
- Misspelled asset names (`Creack.MP3`, `biscuate.png`) and a junk `frame/temp` file.

### Added

- Native `<dialog>` system: open/close buttons, backdrop click, Escape, scroll
  lock, open/close animation, focus restoration, a fallback for engines without
  the `<dialog>` API.
- Forms: inline validation with `aria-invalid`, per-field messages, a bot
  honeypot, and three delivery modes — form-service endpoint (Formspree-style),
  email fallback (`mailto:`), or demo mode — configured in `js/config.js`.
- Mobile menu sheet with Collection, Story, Brewing, Contact and Order.
- `404.html`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, `.nojekyll`.
- A brand icon set generated from one SVG: favicon (ICO + SVG), Apple touch icon,
  192/512 PNG and a maskable PWA icon.
- Self-hosted variable fonts (Playfair Display, Inter; latin + latin-ext) with
  their OFL licences, replacing the Google Fonts request.
- Inline SVG icon sprite (Lucide, ISC), replacing the Font Awesome CDN.
- Reduced-motion handling for the decorative effects (no cursor or biscuit
  effects, instant reveals, plain fades instead of blur and scale). The hero film
  and the scroll story are content and play for everyone.
- SEO & sharing: `og:url`, `og:site_name`, absolute `og:image` with width/height/alt,
  `twitter:image:alt`, JSON-LD (`Organization`, `WebSite`, `WebPage`), a designed
  1200 × 630 share image.
- Skip-link improvements, visually-hidden headings for the story and philosophy
  sections, a native `<progress>` for the story, 44 px minimum touch targets,
  higher-contrast small text, `autocomplete` attributes on form fields.
- Developer tooling: ESLint, Stylelint, html-validate, Playwright (40 checks over
  desktop and mobile profiles), `package-lock.json`, Node version pin, EditorConfig,
  `.gitattributes`, Dependabot, issue/PR templates and a CI workflow.
- Documentation: sales README, `CHANGELOG`, `LICENSE` (proprietary), `CONTRIBUTING`,
  `CODE_OF_CONDUCT`, `SECURITY`, `SUPPORT`, `THIRD_PARTY_NOTICES`,
  `docs/CUSTOMIZING.md`, `docs/DEPLOYMENT.md`.

### Changed

- The 151 story frames keep their original files, now under `assets/frames/`, and
  every frame is preloaded right after the page has loaded (ten at a time) so the
  sequence is complete while scrolling. The `<img>` swaps `src` as before.
- Hero poster re-encoded from 1.46 MB (2752 px) to 54 KB (1920 px) with no visible
  loss; biscuit sheet 313 KB → 54 KB; the unused `cup.png` is now the success-state
  and share-image cup (WebP).
- The hero video autoplays (muted) as before and pauses only when it is off-screen or the tab is hidden.
- CSS restructured into documented sections with design tokens; JavaScript rewritten
  as four focused scripts (`config`, `main`, `effects`, `modals`) using `const`/`let`.
- Navigation links are real anchors (work without JavaScript); CTAs are links too.
- All assets live under `assets/`; line endings normalised to LF.
- Footer: current year set automatically, "Back to top" link added.

### Removed

- The duplicate `js/modals.js` copy, Font Awesome CDN, Google Fonts CDN, the
  preload-as-video hint and `frame/temp`.

[0.1.0]: https://github.com/L-Malakar/Cha-Khaben/releases/tag/v0.1.0
