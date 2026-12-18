<img alt="JAPT – Just Another PDF Tool" src="docs/brand/japt-banner.svg" width="100%">

# JAPT – Just Another PDF Tool

A no-fuss tool for PDF files. View, combine, split, organize, fill in, sign and redact –
all locally in your browser, also offline. No uploads, no account, no telemetry.

**Launch the web app:** [japt.is-cool.dev/app](https://japt.is-cool.dev/app/)

<p align="center"><img src="docs/screenshot-viewer.png" alt="JAPT with an open PDF: tool list on the left, page view in the middle, page thumbnails on the right" width="100%"></p>

---

## Why JAPT?

- **Your files stay with you.** No server ever processes your PDFs. JAPT is a static website: HTML, CSS and JavaScript. Its Content Security Policy only allows connections to its own origin.
- **Works offline.** A service worker caches all app files on the first visit. After that JAPT runs without a network and can be installed as an app (PWA, including "Open with …" for PDFs).
- **Updates itself.** New versions are downloaded in the background (checked on start, hourly and when the window comes back into focus). An **Update** button then appears in the top bar; JAPT never switches versions while you work. Open PDFs are reopened after the update. "Check for updates" is in the menu and in About.
- **Looks like PDFCraft.** Tab bar, mode bar (All tools · Read · Edit · Convert · Sign), tool list on the left, thumbnail panel on the right, a narrow rail with page and zoom controls. Light and dark.
- **No build step.** Plain ES modules; the libraries ship ready to use in `vendor/`. Copy the folder to any web server and you are done.

## Features

| Area | Tool | What it does |
|---|---|---|
| Read | Viewer | Continuous view, zoom (Ctrl+mouse wheel), rotate view, text selection, full-text search, bookmarks, attachments, document properties, links, hand tool, printing |
| Edit | Edit text | Click a line of existing text and retype it in place. The change is written into the page's content stream: the original font, size, colour and spacing are kept; characters the embedded font lacks are set in the closest standard font. Several lines per page, applied in one step |
| | Context menu | Right-click (or Shift+F10) on a page: copy, highlight, underline or strike out selected text, delete or edit it, redact it; edit, highlight or delete a line; replace, save or delete an image; add text, rotate, insert or delete the page, save the page as an image |
| Sign | Fill & Sign | Fill in form fields directly; place, move and resize text, dates, check marks and signatures (draw, type or image); optionally flatten the form |
| | Redact | Drag out areas or mark search terms automatically; affected pages are rebuilt as images, so the content is really removed |
| | Protect a PDF | Encrypt with a password to open (AES-256, optionally AES-128) and restrict printing, copying, changing, commenting, form filling and page assembly with an owner password |
| | Remove protection | Save without encryption; lifting restrictions needs the owner password |
| Edit | Combine files | Merge several PDFs, reorder by dragging, choose pages per file |
| | Organize pages | Grid of all pages: drag, rotate, delete, duplicate, insert blank pages or other PDFs, reverse the order |
| | Split a PDF | Extract pages, split by ranges, every N pages or every page separately (ZIP) |
| | Smart split | Drag a frame around a number printed on every page (case, invoice, order number); each page is read at that spot and the files are named after it. Pages with the same number go into one file, pages without one join the previous file; names can be checked and edited before splitting, the frame is remembered |
| | Rotate / delete pages | Lossless, by page ranges |
| | Watermark | Text, font, colour, opacity, angle, position |
| | Page numbers | Six positions, formats such as "Page 1 of 9" or a custom pattern |
| | Properties | Change or remove title, author, subject and keywords |
| Convert | Compress a PDF | Lossless (object streams) or strong (pages as JPEG); if the file does not get smaller, the original is kept |
| | Images to PDF | JPG, PNG, WebP, GIF, BMP; page size, orientation, margin; EXIF rotation is respected |
| | PDF to images | PNG or JPEG, 72–300 dpi |
| | Export text | Embedded text as `.txt` with a preview |

Every edit is first applied in memory only. **Ctrl+Z** (or the ↶ button left of the search box) undoes it, **Ctrl+Y** / **Ctrl+Shift+Z** (↷) redoes it, **Ctrl+S** downloads the result.

The interface is available in English and German and follows the browser language (switch with the language button).

### Encrypted PDFs

Password-protected PDFs open after entering the password. Editing tools work on them as long as the file allows changes; the result is saved without encryption (JAPT says so), and **Protect a PDF** adds protection again. Files whose permissions forbid changes are only edited after **Remove protection** with the owner password.

Restrictions (no printing, no copying, …) are an instruction to PDF programs and can be bypassed technically; only the password to open really protects the content. The tool says so too.

### Edit text – limits

- Text keeps its position: longer text does not wrap and may overlap what follows; nothing reflows.
- Text inside embedded graphic groups (Form XObjects), invisible OCR text and vertical writing are not editable.
- Characters neither the embedded font nor the standard fonts (Latin, WinAnsi) can draw are refused with a message.
- Scanned pages need OCR first.

### Planned

- **Text recognition (OCR)** for scanned pages.

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| Ctrl+O | Open file |
| Ctrl+S / Ctrl+⇧+S | Save / save as |
| Ctrl+P | Print |
| Ctrl+F | Find in document (Enter / ⇧+Enter: next / previous match) |
| Ctrl+K | Find tools and commands |
| Ctrl+Z | Undo the last edit |
| Ctrl+Y / Ctrl+Shift+Z | Redo |
| Ctrl + / Ctrl − / Ctrl 0 | Zoom / automatic zoom |
| Page Up / Page Down, Home / End | Turn pages |
| Esc | Close the tool |

In "Organize pages": arrow keys move the focus, Space selects, Delete deletes, R rotates, Ctrl+arrow moves.

## Hosting

JAPT needs a web server because browsers do not load ES modules and service workers from `file://`. Any static server will do:

```bash
# local test
python3 -m http.server 8080
# then open http://localhost:8080
```

**nginx** – copy the folder (or an unpacked release archive), e.g. to `/var/www/japt`:

```nginx
server {
    listen 443 ssl;
    server_name pdf.example.lan;
    root /var/www/japt;
    index index.html;

    types { application/javascript mjs; application/wasm wasm; application/manifest+json webmanifest; }
    location = /sw.js { add_header Cache-Control "no-cache"; }
    location / { try_files $uri $uri/ =404; }
}
```

The service worker and "Install as app" require **HTTPS** (except on `localhost`). The MIME types for `.mjs` (JavaScript) and `.wasm` matter.

## Releases

Releases are created with GitHub Actions:

1. Open **Actions → Release → Run workflow**.
2. Enter the version without "v", e.g. `1.1.0`. Optionally tick *pre-release* or *draft*.
3. The workflow
   - sets the version in `js/version.js` and rebuilds `sw.js` (so installed clients pick up the update),
   - runs the checks,
   - commits this as `Release v1.1.0` and tags it `v1.1.0`,
   - builds `japt-1.1.0.zip` (only the files needed to run JAPT) plus a SHA-256 checksum,
   - publishes a GitHub release with automatically generated notes and both files attached.

To deploy, unpack the ZIP into your web server's folder.

If `main` is protected against direct pushes, allow GitHub Actions to push or run the workflow on an unprotected branch.

The **CI** workflow runs on every pull request and push to `main`: it checks that all JavaScript parses and that `sw.js` is up to date.

## Project layout

```
index.html              entry point, CSP, manifest
css/app.css             UI (colours as variables, light/dark)
js/app.js               window, tabs, mode bar, side panels, commands, keyboard
js/viewer.js            page view: lazy rendering, text and form layers, search
js/document.js          an open document with its undo/redo history
js/engine.js            bridge to pdf.js (display) and pdf-lib (editing)
js/i18n.js              English and German strings
js/util.js              DOM helpers, page ranges, ZIP, dialogs
js/version.js           app version (set by the release workflow)
js/tools/*.js           one module per tool, catalogue in tools/index.js
js/textedit/            content stream lexer, font decoding and rewrite for "Edit text"
vendor/                 pdf.js 6.5 (legacy build), @cantoo/pdf-lib 2.11 (pdf-lib fork with encryption), with licences
sw.js                   service worker (generated)
scripts/                build-sw.mjs, build-icons.mjs, check.mjs
.github/workflows/      ci.yml, release.yml
```

A new tool is a module with `{ id, label, desc, icon, kind: 'panel' | 'workspace', needsDoc, open(ctx, body) }`, registered in `js/tools/index.js`. Its strings go into both catalogues in `js/i18n.js`.

### After making changes

```bash
node scripts/build-sw.mjs        # regenerate the offline file list and cache version
node scripts/check.mjs           # the same checks CI runs
```

Without the first step, the service worker keeps serving the old version to clients that already installed JAPT.

Icons come from [Lucide](https://lucide.dev). To add one, put its name in `scripts/icons.txt` and run
`node scripts/build-icons.mjs <path-to-lucide-static/icons> js/icons.js $(cat scripts/icons.txt)`.

## Privacy in detail

- Files are only read with `File.arrayBuffer()` and processed in memory. Results leave the browser only as downloads.
- The service worker caches app files only, never documents.
- **Recently used** PDFs (at most 12, up to 100 MB each) are kept in this browser's IndexedDB so they can be reopened from the home screen. They never leave the device; remove single entries, clear the list, or turn it off in the menu (turning it off also deletes the stored files).
- `localStorage` holds at most the theme, the language and – only if you explicitly tick the box – your own signature. Passwords are never stored; they stay in memory while the document is open.
- The CSP (`connect-src 'self' blob: data:`) prevents code from sending data to other servers.

## Website

**Website:** [japt.is-cool.dev](https://japt.is-cool.dev/) · **Web app:** [japt.is-cool.dev/app](https://japt.is-cool.dev/app/) – runs entirely in the browser, no uploads.

The site is built from [`website/`](website/) by the workflow [`pages.yml`](.github/workflows/pages.yml) on every push to `main` and published with GitHub Pages (source: GitHub Actions). The web app under `/app/` is the app from the repository root, so it always is the current `main`. See [`website/README.md`](website/README.md) for the layout and the custom domain setup.

## Design

Logo, colours, type and header are in [`docs/brand/`](docs/brand/):

- [`BRAND.md`](docs/brand/BRAND.md) – brand guide (logo rules, colours, type, header)
- [`tokens.css`](docs/brand/tokens.css) / [`tokens.json`](docs/brand/tokens.json) – design tokens (themes `light` and `dark`)
- [`header.html`](docs/brand/header.html) – reference header
- `japt-logo.svg`, `japt-logo-dark.svg`, `japt-mark.svg`, `japt-wordmark.svg` – logos

## Licences

JAPT's own code is licensed under the terms in [`LICENSE`](LICENSE). Bundled libraries keep their licences, see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).

JAPT is an independent project. Its interface concept is inspired by [PDFCraft](https://github.com/storytold/pdfcraft); no code, logo or trademark was taken from it.
