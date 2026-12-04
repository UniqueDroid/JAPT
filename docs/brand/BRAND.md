# JAPT

**Just Another PDF Tool.** Ein unaufgeregtes Werkzeug für PDF-Dateien – und ein Design, das genau so wirkt: warmes Papier, ein zinnoberrotes Blatt, ein gelber Textmarker. Mehr braucht es nicht.

> Repo: [UniqueDroid/JAPT](https://github.com/UniqueDroid/JAPT) · Lizenz GPL-2.0 · Dieses System ist der erste Entwurf; das Repo enthielt beim Anlegen noch keinen Code, daher gibt es noch keine Komponenten außer dem Header.

## Die Idee

Der Name nimmt sich selbst nicht zu ernst („noch ein PDF-Tool“). Das Design übersetzt das in drei Dinge, die jeder vom Schreibtisch kennt:

1. **Das Blatt** – ein Dokument mit Eselsohr in `brand` (Zinnober). Es ist das Logo-Zeichen und die einzige große Farbfläche.
2. **Der Textmarker** – ein gelber Balken (`highlight`), der eine Zeile markiert und dabei über den Blattrand hinausläuft. Er ist die Signatur: Was aktiv, ausgewählt oder wichtig ist, wird *markiert*, nicht eingefärbt.
3. **Das Papier** – `ground` ist ein warmes Off-White statt Reinweiß; im Nacht-Theme ein fast schwarzes Braun.

## Logo

| Datei | Verwendung |
|---|---|
| `docs/brand/japt-logo.svg` | Standard-Lockup (Zeichen + Wortmarke) auf hellem Grund |
| `docs/brand/japt-logo-dark.svg` | Lockup auf dunklem Grund – Wortmarke in `ink` (Nacht) |
| `docs/brand/japt-mark.svg` | Zeichen allein: Favicon, App-Icon, Avatar |
| `docs/brand/japt-wordmark.svg` | Wortmarke allein, z. B. in sehr schmalen Leisten |
| `docs/brand/japt-banner.svg` / `-dark.svg` | README-Header des Repos (1280 × 320) |

Regeln:

- Die Wortmarke ist **Bricolage Grotesque ExtraBold (800), Breite 90**, in Pfade umgewandelt – nie als Live-Text nachsetzen.
- Schutzraum rund um das Lockup: die Höhe des Eselsohrs (≈ ¼ der Zeichenhöhe).
- Mindestgröße: Zeichen 16 px, Lockup 96 px breit.
- Das Zeichen wird nie umgefärbt. Auf `brand`-Flächen steht nur die Wortmarke in `on-brand`, ohne Zeichen.
- Der Textmarker-Balken im Zeichen ragt absichtlich über das Blatt hinaus – nicht „korrigieren“.

## Farbe

Zwei Themes: **Papier** (hell, Standard) und **Nacht** (dunkel). Jede Farbe hat einen festen Job:

- `ground` / `surface` / `surface-sunken` – die drei Ebenen: Tisch, Blatt, Ablage.
- `ink` für Text, `ink-muted` für alles Sekundäre. Beide erreichen ≥ 6:1 in beiden Themes.
- `brand` ist eine **Flächenfarbe** (Logo, Illustration, Cover). Als Text oder Button-Fläche immer `brand-strong` mit `on-brand` darauf.
- `highlight` ist der Textmarker. Text darauf ist immer dunkel (`#1b1a17`), auch im Nacht-Theme – wie echter Marker.
- `focus` ist bewusst **blau**, damit Fokus weder wie Marke noch wie Fehler aussieht.
- `danger` ist dunkler und kühler als `brand`; Fehler stehen trotzdem nie nur über Farbe, sondern immer mit Icon oder Text.

Faustregel für eine Ansicht: viel `ground`, ein `surface`-Blatt, **höchstens eine** `brand`-Fläche und **höchstens eine** Markierung in `highlight`.

## Schrift

| Rolle | Familie | Wofür |
|---|---|---|
| `display` | Bricolage Grotesque (200–800, variabel) | Wortmarke, Titel, leere Zustände. Fett und eng (800, leicht negatives Tracking). |
| `sans` | IBM Plex Sans (100–700, variabel) | Alles andere: Fließtext, Labels, Navigation. |
| `mono` | IBM Plex Mono Medium | Dateinamen, Pfade, Seitenzahlen in Listen, CLI. |

Alle drei stehen unter der SIL Open Font License und sind in `tokens.css` über Google Fonts eingebunden. Im Web alternativ über Google Fonts (`Bricolage Grotesque`, `IBM Plex Sans`, `IBM Plex Mono`).

Stimme: kurz, direkt, ein Augenzwinkern erlaubt, nie albern. Buttons sind Verben („PDF öffnen“, „Zusammenführen“), Statusmeldungen sagen, was passiert ist („3 Dateien zusammengeführt“).

## Header

Der App-Header  ist 64 px hoch (`space-16`), liegt auf `surface` mit einer Haarlinie in `line` darunter, links das Lockup, mittig die Navigation, rechts die Primäraktion.
Der aktive Navigationspunkt wird **mit dem Textmarker unterstrichen** – ein `highlight`-Balken hinter der unteren Hälfte des Wortes. Das ist die eine Markierung der Ansicht.

Für das GitHub-Repo gibt es zusätzlich das Banner `japt-banner.svg` / `japt-banner-dark.svg` als README-Kopf (per `<picture>` mit `prefers-color-scheme`).

## Form und Raum

- Abstände im 4-px-Raster: `space-1` … `space-16`.
- Ecken: `radius-md` (6 px) für alles Bedienbare – das ist auch die Ecke des Logo-Blatts. `radius-lg` für Karten und Drop-Zone, `radius-sm` für Marker und Badges.
- Tiefe kommt aus Ebenen (`ground` → `surface`) und Haarlinien. `shadow-sheet` nur für Dinge, die wirklich wie ein Blatt über dem Tisch liegen (Seiten-Vorschau, Dialog).

## Nicht tun

- Kein PDF-Rot-auf-Weiß-Klischee mit Acrobat-Optik, keine Verläufe, keine Glas-Effekte.
- `brand` nicht für Fließtext oder kleine Icons verwenden.
- Nicht mehrere Dinge gleichzeitig markieren – dann markiert nichts mehr.
