# Webseite

Quelle für **[uniquedroid.github.io/japt](https://uniquedroid.github.io/japt/)**.

| URL | Inhalt | Quelle |
|---|---|---|
| `/japt/` | Startseite | `website/index.html` |
| `/japt/live-demo/` | Live-Demo – die echte JAPT-App | Repo-Root (`index.html`, `css/`, `js/`, `icons/`, `vendor/` …) |
| `/japt/brand/` | Logos, Tokens | `docs/brand/` |
| `/japt/screenshots/` | Screenshots | `docs/screenshot-*.png` |

`website/build.sh` setzt alles in `_site/` zusammen; der Workflow `.github/workflows/pages.yml` baut und veröffentlicht bei jedem Push auf `main`. Die Live-Demo ist damit immer der aktuelle Stand von `main`.

Lokal testen:

```bash
./website/build.sh && python3 -m http.server 8080 -d _site
```

Einmalig in GitHub: **Settings → Pages → Source: „GitHub Actions“**.
