# Contributing

Thank you for considering a contribution to Cha Khaben. The source is published
under a proprietary licence (see [LICENSE](LICENSE)); pull requests are the
welcome way to propose fixes and improvements. This document explains how.

## Before you start

- **Bugs:** open an issue first using the bug report template, or send a pull
  request directly for small, obvious fixes.
- **Ideas and new features:** please open a feature request first so the scope can
  be agreed before you invest time.
- **What is welcome:** accessibility improvements, performance, browser
  compatibility, bug fixes, documentation and tests.
- **What is not:** visual redesigns that change the product's identity, new
  third-party dependencies or frameworks (the site is deliberately dependency-free),
  and changes to the copy or pricing text.

## Development setup

You need Node.js 20 or newer (the version in `.nvmrc` is used in CI).

```bash
npm install               # installs lint and test tools only
npx playwright install chromium
npm run serve             # preview on http://127.0.0.1:8080
```

The site itself has no build step: edit the files in `css/`, `js/` or `index.html`
and refresh the browser.

## Checks

Run the same commands as CI before pushing:

```bash
npm run lint              # html-validate, stylelint, eslint
npm test                  # Playwright: desktop, mobile and reduced-motion profiles
npm run check             # both
```

All three must pass for a pull request to be merged. Formatting is enforced by
the linters and `.editorconfig` (two-space indentation, LF line endings, a final
newline).

## Code guidelines

- **JavaScript** lives in `js/` as classic, deferred scripts (no modules, no
  bundler) so the site also works when `index.html` is opened from disk. Keep the
  browser API level modern but avoid features that need polyfills.
- **CSS** is hand-written; design tokens are the custom properties at the top of
  `css/style.css`. Prefer tokens over literal colours and sizes.
- **Motion** is driven by writing CSS custom properties and toggling classes;
  layout rules stay in CSS. Every effect must degrade under
  `prefers-reduced-motion: reduce`.
- **Accessibility** is not optional: keyboard access, visible focus, labels, and
  respect for reduced motion. The Lighthouse accessibility score must stay at 100.
- **Assets** go under `assets/<kind>/` with kebab-case names. Optimise images and
  keep the total initial payload under ~700 KB.
- **Tests** accompany behaviour changes in `tests/`.

## Pull request process

1. Fork the repository and create a topic branch from `main`.
2. Make your change with tests, and make sure `npm run check` passes.
3. Fill in the pull request template: what changed and why, how you verified it,
   and any screenshots for visual changes.
4. Keep commits focused; use the imperative mood in the subject line
   ("Fix focus restore in order dialog").

Reviews aim to happen within a week. Depending on the change, a pull request may
be merged, or the suggestion may be implemented differently — in either case you
will hear back.

## Reporting security issues

Please do not open public issues for vulnerabilities — see [SECURITY.md](SECURITY.md).

## Licence of contributions

By submitting a pull request you agree that your contribution may be distributed
by the copyright holder under the terms of [LICENSE](LICENSE) and of the licences
granted to customers (section 6 of the licence). Contributions do not themselves
grant a right to deploy the site.
