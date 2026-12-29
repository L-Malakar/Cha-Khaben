# Deployment guide

Cha Khaben is a static site: no server code, no database. Upload the files and it
runs. This guide covers GitHub Pages in detail and lists alternatives.

> Before deploying, make sure the absolute URLs point at your final domain — see
> [CUSTOMIZING.md §2](CUSTOMIZING.md#2-your-details-everywhere).

---

## Option A — GitHub Pages (free, recommended)

### 1. Put the site in a GitHub repository

Unzip `source_vX.Y.Z.zip` into an empty folder. The archive contains the files
at its root (including dotfiles such as `.gitignore` and `.github/` — enable
"show hidden files" in your file manager). Then either:

**With Git on the command line** (one step for the ~240 files in the package — the 151 story frames alone exceed the web uploader's 100-file limit):

```bash
git init
git add .
git commit -m "Cha Khaben v0.1.0"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

**Or on github.com:** create an empty repository, then "uploading an existing
file" → drag the folder's contents. The web uploader accepts at most 100
files per batch, so upload in three batches (for example: everything except
`assets/frames/`, then the frames in two goes), and make sure the dotfiles are
included (or add `.nojekyll` by hand, see step 2).

### 2. Make sure `.nojekyll` is present

The file (empty, named exactly `.nojekyll`) sits in the root and tells GitHub
Pages to publish the files as-is, without Jekyll. It is included in the zip.

### 3. Turn Pages on

In the repository: **Settings → Pages → Build and deployment → Source:
"Deploy from a branch" → Branch: `main`, folder: `/ (root)` → Save.**

GitHub builds the site in about a minute and shows the URL at the top of the
same page: `https://<your-username>.github.io/<your-repo>/`.

Every push to `main` re-publishes automatically. The `404.html` becomes the
custom 404 page, and the `CI` workflow runs the lint and test suite on each push.

### 4. (Optional) The deployment workflow

`.github/workflows/deploy-pages.yml` deploys through GitHub Actions instead of
"Deploy from a branch", copying only the site files (no docs, tests or
tooling) to the published site. To use it: in **Settings → Pages**, set
**Source: "GitHub Actions"** and run the workflow from the **Actions** tab
("Deploy to GitHub Pages" → Run workflow). Use *either* branch deployment *or*
the workflow, not both.

### 5. (Optional) A custom domain

1. Buy a domain and add these DNS records at your registrar:
   - `A` records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www` → `<your-username>.github.io`
2. In **Settings → Pages → Custom domain**, enter the domain and save.
   GitHub creates a `CNAME` file in the repository; keep it when you update.
3. Tick **Enforce HTTPS** once the certificate is issued.
4. Update the absolute URLs in the site (canonical, `og:url`, `og:image`,
   `robots.txt`, `sitemap.xml`, `404.html`, JSON-LD, `js/config.js`) to `https://yourdomain.com/`.

---

## Option B — Netlify (free)

1. Zip the **contents** of the package (not the parent folder) or push the repo to GitHub.
2. On [app.netlify.com](https://app.netlify.com): **Add new site → Import an existing project**,
   or simply drag-and-drop the folder onto the dashboard ("Deploys").
3. Netlify serves it at `something.netlify.app`; custom domains are under
   **Domain settings** (free on the Starter plan).

Netlify also offers form handling (`data-netlify` attributes) if you prefer it
over Formspree — point `endpoint` in `js/config.js` at your Netlify form endpoint.

## Option C — Vercel (free)

**Add New Project → import the Git repository**; Vercel detects a static site
(No framework preset) and deploys on every push.

## Option D — any shared host (cPanel, Plesk, SFTP)

Upload the **contents** of the zip into the web root (`public_html`,
`httpdocs` or `www`). Delete any host placeholder `index.html` first. The
site needs nothing from the server; HTTPS via Let's Encrypt is usually a
one-click option in the host panel.

## Option E — open it straight from disk

Double-clicking `index.html` works for previews (the hero video, images and
scripts are loaded with relative paths). It is not a way to publish: share
links need a server.

---

## After going live

- Paste the URL into WhatsApp, Slack or iMessage to check the share card; on
  Facebook and X use their debugger tools to refresh the preview.
- [Google Search Console](https://search.google.com/search-console): add the
  property and submit `sitemap.xml`.
- Run [PageSpeed Insights](https://pagespeed.web.dev/) on the live URL once
  (Lighthouse scores in this repo were taken with Lighthouse 12).
- Test the order and contact forms from a real device and **confirm you received
  them** — on the page and in your inbox.

## Updating later

Download the new `source_vX.Y.Z.zip`, replace `index.html`, `404.html`, the
`css/`, `js/`, `assets/` folders and the root files, keep your own `CNAME`
and your edited `README.md`/`LICENSE`, then push. [CHANGELOG.md](../CHANGELOG.md)
lists every change — read it for anything that touches a file you customized.

## Troubleshooting

| Symptom | Cause & fix |
| --- | --- |
| 404 for the whole site | Pages not enabled, or the branch/folder is not `main` / `(root)`. |
| Styles or images missing | A folder was uploaded inside another folder; the site must sit at the **root** of the branch. |
| Visiting a wrong address shows a plain GitHub 404 | `404.html` must be in the branch root, and Pages must be built from that branch. Its links use absolute URLs — point them at your domain. |
| "Cha Khaben" still appears somewhere | Search the project for the strings in [CUSTOMIZING.md §2](CUSTOMIZING.md#2-your-details-everywhere). |
| Forms arrive empty | The service expects different field names; map them in the form service's dashboard. |
| Nothing happens on "Confirm Order" | Email fallback mode opens the visitor's mail app; a device without a mail app shows nothing. Connect a form service endpoint in `js/config.js`. |
