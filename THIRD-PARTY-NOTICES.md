# Fremdkomponenten

Alle Komponenten liegen unverändert in `vendor/` und werden lokal ausgeliefert.

| Komponente | Version | Lizenz | Dateien | Lizenztext |
|---|---|---|---|---|
| [pdf.js](https://github.com/mozilla/pdf.js) (`pdfjs-dist`, legacy build) | 6.5.438 | Apache-2.0 | `vendor/pdfjs/pdf.min.mjs`, `pdf.worker.min.mjs`, `pdf_viewer.css`, `images/`, `cmaps/`, `standard_fonts/`, `iccs/` | `vendor/pdfjs/LICENSE` |
| OpenJPEG (WebAssembly in pdf.js) | – | BSD-2-Clause | `vendor/pdfjs/wasm/openjpeg*` | `vendor/pdfjs/wasm/LICENSE_OPENJPEG`, `LICENSE_PDFJS_OPENJPEG` |
| JBIG2-Decoder aus PDFium (WebAssembly in pdf.js) | – | BSD-3-Clause | `vendor/pdfjs/wasm/jbig2*` | `vendor/pdfjs/wasm/LICENSE_JBIG2`, `LICENSE_PDFJS_JBIG2` |
| qcms (WebAssembly in pdf.js) | – | MIT | `vendor/pdfjs/wasm/qcms_bg.wasm` | `vendor/pdfjs/wasm/LICENSE_QCMS`, `LICENSE_PDFJS_QCMS` |
| Standardschriften von pdf.js (Foxit, Liberation) | – | BSD / SIL OFL 1.1 | `vendor/pdfjs/standard_fonts/` | in `standard_fonts/` |
| [pdf-lib](https://github.com/Hopding/pdf-lib) | 1.17.1 | MIT | `vendor/pdf-lib/pdf-lib.esm.min.js` | `vendor/pdf-lib/LICENSE.md` |
| [Lucide](https://lucide.dev) Icons (`lucide-static`) | 1.87.0 | ISC | eingebettet in `js/icons.js` | `vendor/LICENSE-lucide.txt` |

Das JAPT-Symbol (`icons/`) ist eine eigene Gestaltung.
