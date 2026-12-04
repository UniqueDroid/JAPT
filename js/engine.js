// Brücke zu pdf.js (Anzeigen/Rendern) und pdf-lib (Bearbeiten). Alles läuft lokal im Browser.
import * as pdfjs from '../vendor/pdfjs/pdf.min.mjs';
import * as PDFLib from '../vendor/pdf-lib/pdf-lib.esm.min.js';
import { canvasToBytes } from './util.js';

export { pdfjs, PDFLib };

const VENDOR = new URL('../vendor/pdfjs/', import.meta.url).href;
pdfjs.GlobalWorkerOptions.workerSrc = VENDOR + 'pdf.worker.min.mjs';

/**
 * Öffnet ein PDF mit pdf.js. Die Bytes werden kopiert, weil pdf.js den Puffer an den Worker übergibt.
 * onPassword(reason) → Promise<string|null> wird bei geschützten Dateien gefragt.
 */
export async function openWithPdfjs(bytes, { onPassword } = {}) {
  const task = pdfjs.getDocument({
    data: bytes.slice(),
    cMapUrl: VENDOR + 'cmaps/',
    cMapPacked: true,
    standardFontDataUrl: VENDOR + 'standard_fonts/',
    wasmUrl: VENDOR + 'wasm/',
    iccUrl: VENDOR + 'iccs/',
    enableXfa: false,
    isEvalSupported: false,
  });
  if (onPassword) {
    task.onPassword = async (update, reason) => {
      const pw = await onPassword(reason);
      if (pw == null) task.destroy();
      else update(pw);
    };
  }
  return task.promise;
}

/** Lädt ein PDF mit pdf-lib. Verschlüsselte Dateien werden mit klarer Meldung abgelehnt. */
export async function openWithPdfLib(bytes) {
  try {
    return await PDFLib.PDFDocument.load(bytes, { updateMetadata: false });
  } catch (e) {
    if (/encrypt/i.test(String(e?.message))) {
      const err = new Error('encrypted');
      err.code = 'ENCRYPTED';
      throw err;
    }
    throw e;
  }
}

/** Speichert ein pdf-lib-Dokument. */
export async function savePdfLib(doc, { objectStreams = true } = {}) {
  return doc.save({ useObjectStreams: objectStreams, addDefaultPage: false });
}

/** Rendert eine pdf.js-Seite in ein Canvas. scale = Pixel pro PDF-Punkt (×devicePixelRatio extra möglich). */
export async function renderPageCanvas(page, scale, { rotation = 0, background = '#ffffff', annotations = true } = {}) {
  const viewport = page.getViewport({ scale, rotation: (page.rotate + rotation) % 360 });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({
    canvasContext: ctx,
    canvas,
    viewport,
    background,
    annotationMode: annotations ? pdfjs.AnnotationMode.ENABLE : pdfjs.AnnotationMode.DISABLE,
  }).promise;
  return { canvas, viewport };
}

/**
 * Erstellt aus gerenderten Seiten ein neues PDF (Rasterisierung). Wird für starke Komprimierung und
 * sicheres Schwärzen genutzt: Der Originalinhalt der Seite ist danach nicht mehr enthalten.
 * pages: Array von { canvas, widthPt, heightPt }
 */
export async function imagesToPdfPages(target, pages, { type = 'image/jpeg', quality = 0.8 } = {}) {
  for (const p of pages) {
    const bytes = await canvasToBytes(p.canvas, type, quality);
    const img = type === 'image/png' ? await target.embedPng(bytes) : await target.embedJpg(bytes);
    const page = target.addPage([p.widthPt, p.heightPt]);
    page.drawImage(img, { x: 0, y: 0, width: p.widthPt, height: p.heightPt });
  }
}

/** Lädt eine Bilddatei als Bitmap (EXIF-Ausrichtung wird vom Browser angewendet). */
export async function loadImageBitmap(file) {
  return createImageBitmap(file, { imageOrientation: 'from-image' });
}

/**
 * Bereitet ein Bild zum Einbetten vor: JPEG ohne Drehung und PNG werden direkt übernommen,
 * alles andere (WebP, GIF, BMP, gedrehte Fotos) wird über ein Canvas neu kodiert.
 */
export async function imageForEmbedding(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (isPng) return { kind: 'png', bytes };
  if (isJpeg && jpegOrientation(bytes) <= 1 && !isCmykJpeg(bytes)) return { kind: 'jpg', bytes };
  const bmp = await loadImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bmp.width;
  canvas.height = bmp.height;
  const ctx = canvas.getContext('2d');
  if (isJpeg) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.drawImage(bmp, 0, 0);
  bmp.close?.();
  return isJpeg
    ? { kind: 'jpg', bytes: await canvasToBytes(canvas, 'image/jpeg', 0.92) }
    : { kind: 'png', bytes: await canvasToBytes(canvas, 'image/png') };
}

/** Liest die EXIF-Ausrichtung (1–8) eines JPEG, 0 wenn keine vorhanden. */
export function jpegOrientation(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let off = 2;
  while (off + 4 < view.byteLength) {
    const marker = view.getUint16(off);
    const size = view.getUint16(off + 2);
    if (marker === 0xffe1 && view.getUint32(off + 4) === 0x45786966) {
      const tiff = off + 10;
      const little = view.getUint16(tiff) === 0x4949;
      const ifd = tiff + view.getUint32(tiff + 4, little);
      const n = view.getUint16(ifd, little);
      for (let i = 0; i < n; i++) {
        const entry = ifd + 2 + i * 12;
        if (entry + 10 > view.byteLength) return 0;
        if (view.getUint16(entry, little) === 0x0112) return view.getUint16(entry + 8, little);
      }
      return 0;
    }
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) break;
    off += 2 + size;
  }
  return 0;
}

function isCmykJpeg(bytes) {
  // SOF-Segment suchen und Anzahl der Komponenten prüfen (4 = CMYK, wird von pdf-lib schlecht unterstützt)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let off = 2;
  while (off + 9 < view.byteLength) {
    const marker = view.getUint16(off);
    if ((marker & 0xff00) !== 0xff00) return false;
    const size = view.getUint16(off + 2);
    if (marker >= 0xffc0 && marker <= 0xffcf && ![0xffc4, 0xffc8, 0xffcc].includes(marker)) {
      return view.getUint8(off + 9) === 4;
    }
    off += 2 + size;
  }
  return false;
}

/** Standard-Seitenformate in PDF-Punkten. */
export const PAGE_SIZES = {
  A4: [595.28, 841.89],
  A3: [841.89, 1190.55],
  A5: [419.53, 595.28],
  Letter: [612, 792],
  Legal: [612, 1008],
};

/** Prüft, ob ein Text mit einer Standardschrift (WinAnsi) darstellbar ist. */
export function winAnsiSafe(font, text) {
  try { font.encodeText(text); return true; } catch { return false; }
}
