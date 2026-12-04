<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/japt-banner-dark.svg">
  <img alt="JAPT – Just Another PDF Tool" src="docs/brand/japt-banner.svg" width="100%">
</picture>

# JAPT – Just Another PDF Tool

Ein unaufgeregtes Werkzeug für PDF-Dateien. Ansehen, kombinieren, teilen, organisieren, ausfüllen, unterschreiben, schwärzen –
alles lokal im Browser, auch offline. Keine Uploads, kein Konto, keine Telemetrie.

<p align="center"><img src="docs/screenshot-viewer.png" alt="JAPT mit geöffnetem PDF: Werkzeugliste links, Seitenansicht in der Mitte, Seitenvorschauen rechts" width="100%"></p>

---

## Warum JAPT?

- **Deine Dateien bleiben bei dir.** Es gibt keinen Server, der PDFs verarbeitet. JAPT ist eine statische Webseite: HTML, CSS und JavaScript. Die Content-Security-Policy erlaubt nur Verbindungen zur eigenen Adresse.
- **Funktioniert offline.** Ein Service Worker speichert beim ersten Aufruf alle App-Dateien. Danach läuft JAPT auch ohne Netz und lässt sich als App installieren (PWA, inklusive „Öffnen mit …" für PDFs).
- **Sieht aus wie PDFCraft.** Tableiste, Modusleiste (Alle Werkzeuge · Lesen · Bearbeiten · Konvertieren · Unterschreiben), Werkzeugliste links, Seitenleiste mit Vorschaubildern rechts, schmale Leiste mit Seiten- und Zoomsteuerung. Hell und dunkel.
- **Kein Build-Schritt.** Reine ES-Module, die Bibliotheken liegen fertig in `vendor/`. Auf jeden Webserver kopieren, fertig.

## Funktionen

| Bereich | Werkzeug | Was es tut |
|---|---|---|
| Lesen | Viewer | Fortlaufende Ansicht, Zoom (Strg+Mausrad), Ansicht drehen, Textauswahl, Volltextsuche mit Trefferliste, Lesezeichen, Anhänge, Dokumenteigenschaften, Links, Hand-Werkzeug, Drucken |
| Unterschreiben | Ausfüllen & Unterschreiben | Formularfelder direkt ausfüllen; Text, Datum, Häkchen und Unterschrift (zeichnen, tippen oder Bild) platzieren, verschieben, skalieren; Formular optional fixieren |
| | Schwärzen | Bereiche aufziehen oder Begriffe automatisch markieren; betroffene Seiten werden als Bild neu aufgebaut, der Inhalt ist danach wirklich entfernt |
| Bearbeiten | Dateien kombinieren | Mehrere PDFs zusammenführen, Reihenfolge per Ziehen, Seitenauswahl je Datei |
| | Seiten organisieren | Raster mit allen Seiten: ziehen, drehen, löschen, duplizieren, leere Seiten oder andere PDFs einfügen, Reihenfolge umkehren |
| | PDF teilen | Seiten extrahieren, nach Bereichen, alle N Seiten oder jede Seite einzeln (ZIP) |
| | Seiten drehen / löschen | Verlustfrei über Seitenbereiche |
| | Wasserzeichen | Text, Schrift, Farbe, Deckkraft, Winkel, Position |
| | Seitenzahlen | Sechs Positionen, Formate wie „Seite 1 von 9" oder eigenes Muster |
| | Eigenschaften | Titel, Autor, Betreff, Stichwörter ändern oder alles entfernen |
| Konvertieren | PDF komprimieren | Verlustfrei (Objekt-Streams) oder stark (Seiten als JPEG); wird die Datei nicht kleiner, bleibt das Original |
| | Bilder in PDF | JPG, PNG, WebP, GIF, BMP; Seitengröße, Ausrichtung, Rand; EXIF-Drehung wird beachtet |
| | PDF in Bilder | PNG oder JPEG, 72–300 dpi |
| | Text exportieren | Eingebetteter Text als `.txt` mit Vorschau |

Jede Bearbeitung wird zuerst nur im Speicher angewendet. **Strg+Z** macht sie rückgängig, **Strg+S** lädt das Ergebnis herunter.

### Geplant (in der Oberfläche als „Geplant" markiert)

- **PDF schützen / Schutz entfernen** – pdf-lib kann nicht verschlüsseln. Geschützte PDFs lassen sich bereits mit Passwort öffnen, ansehen, drucken und als Bild oder Text exportieren; Bearbeiten wird mit einer klaren Meldung abgelehnt.
- **Texterkennung (OCR)** für gescannte Seiten.

## Tastenkürzel

| Kürzel | Aktion |
|---|---|
| Strg+O | Datei öffnen |
| Strg+S / Strg+⇧+S | Speichern / Speichern unter |
| Strg+P | Drucken |
| Strg+F | Im Dokument suchen (Enter / ⇧+Enter: nächster / vorheriger Treffer) |
| Strg+K | Werkzeuge und Befehle finden |
| Strg+Z | Letzte Bearbeitung rückgängig |
| Strg + / Strg − / Strg 0 | Zoomen / automatischer Zoom |
| Bild↑ / Bild↓, Pos1 / Ende | Seiten blättern |
| Esc | Werkzeug schließen |

Im Werkzeug „Seiten organisieren": Pfeiltasten bewegen den Fokus, Leertaste wählt aus, Entf löscht, R dreht, Strg+Pfeil verschiebt.

## Betrieb

JAPT braucht einen Webserver, weil Browser ES-Module und Service Worker nicht über `file://` laden. Jeder statische Server reicht:

```bash
# lokal testen
python3 -m http.server 8080
# dann http://localhost:8080 öffnen
```

**nginx** – Verzeichnis kopieren, z. B. nach `/var/www/japt`:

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

Für Service Worker und „Als App installieren" ist **HTTPS** nötig (Ausnahme: `localhost`). Wichtig sind die MIME-Typen für `.mjs` (JavaScript) und `.wasm`.

## Aufbau

```
index.html              Einstieg, CSP, Manifest
css/app.css             Oberfläche (Farben als Variablen, hell/dunkel)
js/app.js               Fenster, Tabs, Modusleiste, Seitenleisten, Befehle, Tastatur
js/viewer.js            Seitenansicht: Lazy-Rendering, Text- und Formularebene, Suche
js/document.js          Geöffnetes Dokument mit Rückgängig-Verlauf
js/engine.js            Brücke zu pdf.js (Anzeigen) und pdf-lib (Bearbeiten)
js/i18n.js              Deutsch und Englisch
js/util.js              DOM-Helfer, Seitenbereiche, ZIP, Dialoge
js/tools/*.js           Ein Modul pro Werkzeug, Katalog in tools/index.js
vendor/                 pdf.js 6.5 (legacy build), pdf-lib 1.17, mit Lizenzen
sw.js                   Service Worker (generiert)
scripts/                build-sw.mjs, build-icons.mjs
```

Ein neues Werkzeug ist ein Modul mit `{ id, label, desc, icon, kind: 'panel' | 'workspace', needsDoc, open(ctx, body) }`, eingetragen in `js/tools/index.js`. Texte kommen in beide Kataloge in `js/i18n.js`.

### Nach Änderungen

```bash
node scripts/build-sw.mjs        # Offline-Dateiliste und Cache-Version neu erzeugen
```

Ohne diesen Schritt liefert der Service Worker bei bereits installierten Clients weiter die alte Version aus.

Icons kommen aus [Lucide](https://lucide.dev). Ein weiteres Icon: Namen in `scripts/icons.txt` ergänzen und
`node scripts/build-icons.mjs <pfad-zu-lucide-static/icons> js/icons.js $(cat scripts/icons.txt)` ausführen.

## Datenschutz im Detail

- Dateien werden nur mit `File.arrayBuffer()` gelesen und im Speicher verarbeitet. Ergebnisse verlassen den Browser ausschließlich als Download.
- Der Service Worker speichert nur App-Dateien, niemals Dokumente.
- `localStorage` enthält höchstens Design, Sprache und – nur wenn ausdrücklich angehakt – die eigene Unterschrift.
- Die CSP (`connect-src 'self' blob: data:`) verhindert, dass Code Daten an fremde Server schickt.

## Design

Logo, Farben, Schriften und Header liegen unter [`docs/brand/`](docs/brand/):

- [`BRAND.md`](docs/brand/BRAND.md) – Markenhandbuch (Logo-Regeln, Farben, Schrift, Header)
- [`tokens.css`](docs/brand/tokens.css) / [`tokens.json`](docs/brand/tokens.json) – Design-Tokens (Themes `light` und `dark`)
- [`header.html`](docs/brand/header.html) – Referenz-Header
- `japt-logo.svg`, `japt-logo-dark.svg`, `japt-mark.svg`, `japt-wordmark.svg` – Logos

## Lizenzen

Der eigene Code von JAPT steht unter der Lizenz in [`LICENSE`](LICENSE). Mitgelieferte Bibliotheken behalten ihre Lizenzen, siehe [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).

JAPT ist ein eigenständiges Projekt. Das Bedienkonzept ist an [PDFCraft](https://github.com/storytold/pdfcraft) angelehnt; es wurde kein Code, kein Logo und kein Markenzeichen von dort übernommen.
