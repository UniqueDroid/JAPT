# Website

Source of **[japt.is-cool.dev](https://japt.is-cool.dev/)**.

| URL | Content | Source |
|---|---|---|
| `/` | Home page | `website/index.html` |
| `/live-demo/` | Live demo – the real JAPT app | repository root (`index.html`, `css/`, `js/`, `icons/`, `vendor/` …) |
| `/brand/` | Logos, tokens | `docs/brand/` |
| `/screenshots/` | Screenshots | `docs/screenshot-*.png` |

`website/build.sh` assembles everything in `_site/`; the workflow `.github/workflows/pages.yml` builds and publishes it on every push to `main`. The live demo therefore always shows the current state of `main`.

Test locally:

```bash
./website/build.sh && python3 -m http.server 8080 -d _site
```

One-time setup in GitHub: **Settings → Pages → Source: "GitHub Actions"**.

## Custom domain `japt.is-cool.dev`

1. **DNS** (at the is-cool.dev provider, Open Domains): a `CNAME` record for `japt.is-cool.dev` pointing to `uniquedroid.github.io`, Cloudflare proxy **off**, so GitHub can issue the HTTPS certificate.
2. **GitHub:** **Settings → Pages → Custom domain:** `japt.is-cool.dev` → *Save*. After the DNS check passes, tick **Enforce HTTPS** (the certificate can take up to an hour).
3. **Recommended:** verify the domain under **account Settings → Pages → Verified domains** (adds a `TXT` record `_github-pages-challenge-uniquedroid.japt` at the DNS provider). This stops other GitHub accounts from claiming the subdomain.

With a deployment from GitHub Actions no `CNAME` file is needed; the domain is stored in the repository settings. After the switch, `uniquedroid.github.io/JAPT/` redirects to `https://japt.is-cool.dev/`. The user site at `uniquedroid.github.io` (redirect to ShareOS) is not affected.

All paths in the app and the site are relative, so nothing else has to change for the new domain.
