# JAPT

**Just Another PDF Tool.** A no-fuss tool for PDF files – with a design that feels exactly the same: warm paper, a vermilion sheet, a yellow highlighter. That is all it needs.

> Repo: [UniqueDroid/JAPT](https://github.com/UniqueDroid/JAPT) · Licence GPL-2.0 · This system is the first draft; the repo contained no code when it was created, so there are no components yet apart from the header.

## The idea

The name does not take itself too seriously ("yet another PDF tool"). The design translates that into three things everyone knows from their desk:

1. **The sheet** – a document with a dog-ear in `brand` (vermilion). It is the logo mark and the only large area of colour.
2. **The highlighter** – a yellow bar (`highlight`) that marks a line and runs past the edge of the sheet. It is the signature: whatever is active, selected or important gets *highlighted*, not coloured.
3. **The paper** – `ground` is a warm off-white instead of pure white; in the Night theme an almost black brown.

## Logo

| File | Use |
|---|---|
| `docs/brand/japt-logo.svg` | Standard lockup (mark + wordmark) on a light background |
| `docs/brand/japt-logo-dark.svg` | Lockup on a dark background – wordmark in `ink` (Night) |
| `docs/brand/japt-mark.svg` | Mark only: favicon, app icon, avatar |
| `docs/brand/japt-wordmark.svg` | Wordmark only, e.g. in very narrow bars |
| `docs/brand/japt-banner.svg` / `-dark.svg` | README header of the repo (1280 × 320) |

Rules:

- The wordmark is **Bricolage Grotesque ExtraBold (800), width 90**, converted to paths – never re-set it as live text.
- Clear space around the lockup: the height of the dog-ear (≈ ¼ of the mark's height).
- Minimum size: mark 16 px, lockup 96 px wide.
- The mark is never recoloured. On `brand` areas only the wordmark appears, in `on-brand`, without the mark.
- The highlighter bar in the mark deliberately extends beyond the sheet – do not "fix" it.

## Colour

Two themes: **Paper** (light, default) and **Night** (dark). Every colour has one fixed job:

- `ground` / `surface` / `surface-sunken` – the three layers: desk, sheet, tray.
- `ink` for text, `ink-muted` for everything secondary. Both reach ≥ 6:1 in both themes.
- `brand` is a **fill colour** (logo, illustration, cover). For text or button fills always use `brand-strong` with `on-brand` on top.
- `highlight` is the highlighter. Text on it is always dark (`#1b1a17`), also in the Night theme – like a real marker.
- `focus` is deliberately **blue**, so focus looks neither like the brand nor like an error.
- `danger` is darker and cooler than `brand`; errors are still never shown by colour alone, always with an icon or text.

Rule of thumb for a view: lots of `ground`, one `surface` sheet, **at most one** `brand` area and **at most one** mark in `highlight`.

## Type

| Role | Family | Used for |
|---|---|---|
| `display` | Bricolage Grotesque (200–800, variable) | Wordmark, titles, empty states. Bold and tight (800, slightly negative tracking). |
| `sans` | IBM Plex Sans (100–700, variable) | Everything else: body text, labels, navigation. |
| `mono` | IBM Plex Mono Medium | File names, paths, page numbers in lists, CLI. |

All three are licensed under the SIL Open Font License and are included in `tokens.css` via Google Fonts (`Bricolage Grotesque`, `IBM Plex Sans`, `IBM Plex Mono`).

Voice: short, direct, a wink is allowed, never silly. Buttons are verbs ("Open PDF", "Merge"), status messages say what happened ("3 files merged").

## Header

The app header is 64 px high (`space-16`), sits on `surface` with a hairline in `line` below it, the lockup on the left, navigation in the middle, the primary action on the right.
The active navigation item is **underlined with the highlighter** – a `highlight` bar behind the lower half of the word. That is the one mark of the view.

For the GitHub repo there is also the banner `japt-banner.svg` / `japt-banner-dark.svg` as the README header (via `<picture>` with `prefers-color-scheme`).

## Shape and space

- Spacing on a 4 px grid: `space-1` … `space-16`.
- Corners: `radius-md` (6 px) for everything interactive – that is also the corner of the logo sheet. `radius-lg` for cards and the drop zone, `radius-sm` for markers and badges.
- Depth comes from layers (`ground` → `surface`) and hairlines. Use `shadow-sheet` only for things that really lie on the desk like a sheet (page preview, dialog).

## Don't

- No PDF-red-on-white cliché with an Acrobat look, no gradients, no glass effects.
- Don't use `brand` for body text or small icons.
- Don't highlight several things at once – then nothing stands out any more.
