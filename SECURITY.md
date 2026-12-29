# Security policy

Cha Khaben is a static website: there is no server, database or login, so the
attack surface is small — but the page still loads in visitors' browsers and
optionally talks to a third-party form service. Please report anything you find.

## Supported versions

| Version            | Supported |
| ------------------ | --------- |
| `main` (0.1.x)     | ✅        |
| older commits      | ❌        |

## What to report

- Cross-site scripting (XSS): any way to inject script or markup through form
  input, URL parameters or hash fragments.
- Open redirects or `javascript:` URLs reachable from the page.
- Dependency vulnerabilities in the dev tooling (`package-lock.json`) —
  Dependabot also watches these.
- Issues with the form delivery path in `js/modals.js` (e.g. data sent to the
  wrong endpoint, honeypot bypasses that matter in practice).
- Content-security weaknesses in how third-party content (fonts, icons, video)
  would be loaded, if that changes in the future.

Out of scope: self-XSS, issues that require physical access to a visitor's
device, "bugs" in the local test server, and anything about the design.

## How to report

**Please do not open a public issue for security problems.**

Send a private message on [Instagram @devxmalakar](https://www.instagram.com/devxmalakar/)
or email `hello@chakhaben.example` with:

1. A description of the issue and its impact.
2. The page or file involved, and the browser/OS you tested.
3. Steps to reproduce (a short video or screenshots help).
4. Whether you believe it is already being exploited.

You will get an acknowledgement within **7 days** and a fix or a mitigation
plan within **30 days** for confirmed issues. If a fix is released it is noted
in [CHANGELOG.md](CHANGELOG.md).

## Safe harbour

Good-faith security research on this project is welcome and will not be met with
legal action. Please avoid privacy violations, destructive actions and
disruption of the live demo; report promptly and give the maintainer time to fix
before publishing.
