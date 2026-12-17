// Smart split: mark the spot where each page carries an ID (e.g. a case number) once,
// JAPT reads the text at that spot on every page and uses it as the file name.
// Pages with the same ID end up in one file; pages without text there join the previous file.
import { el, icon, downloadBytes, makeZip, downloadBlob, baseName } from '../util.js';
import { t } from '../i18n.js';
import { PDFLib, pdfjs, savePdfLib } from '../engine.js';
import { field, textInput, selectInput, checkbox, note, primaryButton, loadLib, runSafe } from './common.js';
import { OverlayEditor } from './overlay.js';

const RECT_KEY = 'japt.smartSplit.rect';
const measureCtx = document.createElement('canvas').getContext('2d');
function measure(text, family) {
  measureCtx.font = `100px ${family}`;
  return measureCtx.measureText(text).width;
}

/** All characters of a page with their position as fractions of the displayed page. */
export async function pageChars(page) {
  const vp = page.getViewport({ scale: 1, rotation: page.rotate });
  const tc = await page.getTextContent();
  const chars = [];
  for (const item of tc.items) {
    const str = item.str || '';
    if (!str) continue;
    const tx = pdfjs.Util.transform(vp.transform, item.transform);
    const fontH = Math.hypot(tx[2], tx[3]) || 1;
    const angle = Math.atan2(tx[1], tx[0]);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const totalW = item.width * vp.scale;
    const family = tc.styles[item.fontName]?.fontFamily || 'sans-serif';
    const full = measure(str, family) || 1;
    let before = 0;
    for (let i = 0; i < str.length; i++) {
      const after = measure(str.slice(0, i + 1), family);
      const x0 = totalW * (before / full), x1 = totalW * (after / full);
      before = after;
      const mid = (x0 + x1) / 2, up = -0.35 * fontH;
      const cx = tx[4] + mid * cos - up * sin;
      const cy = tx[5] + mid * sin + up * cos;
      chars.push({
        ch: str[i],
        cx: cx / vp.width, cy: cy / vp.height,
        x0: (tx[4] + x0 * cos) / vp.width, x1: (tx[4] + x1 * cos) / vp.width,
        h: fontH / vp.height,
      });
    }
  }
  return chars;
}

/** Text whose characters lie inside rect (fractions {x,y,w,h}), lines joined with a space. */
export function textInRect(chars, rect) {
  const pad = 0.002;
  const inside = chars.filter((c) => c.cx >= rect.x - pad && c.cx <= rect.x + rect.w + pad && c.cy >= rect.y - pad && c.cy <= rect.y + rect.h + pad);
  inside.sort((a, b) => a.cy - b.cy);
  const lines = [];
  for (const c of inside) {
    const line = lines.find((l) => Math.abs(l.cy - c.cy) < Math.max(l.h, c.h) * 0.5);
    if (line) line.chars.push(c); else lines.push({ cy: c.cy, h: c.h, chars: [c] });
  }
  return lines.map((l) => {
    l.chars.sort((a, b) => a.cx - b.cx);
    let s = '';
    l.chars.forEach((c, i) => {
      const prev = l.chars[i - 1];
      if (prev && c.x0 - prev.x1 > c.h * 0.25 && !/\s$/.test(s)) s += ' ';
      s += c.ch;
    });
    return s;
  }).join(' ').replace(/\s+/g, ' ').trim();
}

/** "Case no.: AB-2026/117" → "AB-2026/117" (longest token that contains a digit). */
export function pickNumber(text) {
  const tokens = text.match(/[\p{L}\p{N}][\p{L}\p{N}\-\/._]*/gu) || [];
  const withDigit = tokens.filter((tk) => /\d/.test(tk)).map((tk) => tk.replace(/[._\-\/]+$/, ''));
  if (!withDigit.length) return text;
  return withDigit.reduce((a, b) => (b.length > a.length ? b : a));
}

/** Makes text safe as a file name on Windows, macOS and Linux. */
export function safeFileName(s) {
  return s.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').replace(/\s+/g, ' ').replace(/^[\s.-]+|[\s.]+$/g, '').slice(0, 120);
}

/**
 * Groups pages by their ID. ids: array (per page) of string or '' when nothing was found.
 * orphan: 'previous' (attach to the file before) or 'own' (one file per page).
 */
export function groupPages(ids, orphan = 'previous') {
  const groups = [];
  const byId = new Map();
  ids.forEach((id, page) => {
    if (id) {
      let g = byId.get(id);
      if (!g) { g = { id, pages: [] }; byId.set(id, g); groups.push(g); }
      g.pages.push(page);
    } else if (orphan === 'previous' && groups.length) {
      groups.at(-1).pages.push(page);
    } else {
      groups.push({ id: '', pages: [page] });
    }
  });
  for (const g of groups) g.pages.sort((a, b) => a - b);
  return groups;
}

function pagesLabel(pages) {
  const parts = [];
  let start = pages[0], prev = pages[0];
  for (const p of [...pages.slice(1), null]) {
    if (p === prev + 1) { prev = p; continue; }
    parts.push(start === prev ? `${start + 1}` : `${start + 1}–${prev + 1}`);
    start = prev = p;
  }
  return parts.join(', ');
}

export default {
  id: 'smartSplit',
  label: 'tool.smartSplit',
  desc: 'tool.smartSplit.desc',
  icon: 'scan-text',
  kind: 'panel',
  needsDoc: true,
  keywords: 'smart teilen split vorgangsnummer rechnungsnummer dateiname umbenennen trennen auftragsnummer',
  open({ app, entry }, body) {
    const n = entry.doc.numPages;
    const cache = new Map(); // page index → chars
    let rect = null;
    let groups = [];
    let scanToken = 0;
    const edits = new Map(); // first page → name typed by the user

    const status = el('p.small', { 'aria-live': 'polite' }, t('smart.draw'));
    const list = el('div.smart-list');
    const template = textInput('{nr}', { spellcheck: 'false' });
    const onlyNumber = checkbox(t('smart.onlyNumber'), true);
    const orphan = selectInput([['previous', t('smart.orphan.previous')], ['own', t('smart.orphan.own')]], 'previous');
    const runBtn = primaryButton(t('smart.run'), () => run(), 'scissors');
    runBtn.disabled = true;

    const editor = new OverlayEditor(entry, {
      drawRects: true,
      onChange: (kind, item) => {
        if ((kind === 'placed' || kind === 'moved') && item?.type === 'rect') {
          if (kind === 'placed') for (const other of [...editor.items]) if (other !== item) editor.remove(other);
          const next = { x: item.x, y: item.y, w: item.w, h: item.h };
          if (rect && ['x', 'y', 'w', 'h'].every((k) => Math.abs(rect[k] - next[k]) < 1e-6)) return; // only clicked
          rect = next;
          edits.clear();
          try { localStorage.setItem(RECT_KEY, JSON.stringify(rect)); } catch { /* ignore */ }
          scan();
        } else if (kind === 'removed' && !editor.items.length) {
          rect = null; groups = []; render();
        }
      },
    });
    editor.attach();
    entry.viewer.root.classList.add('overlay-pick');

    async function scan() {
      if (!rect) return;
      const token = ++scanToken;
      const pdf = entry.doc.pdf;
      for (let i = 0; i < n; i++) {
        if (!cache.has(i)) {
          status.textContent = t('smart.reading', { i: i + 1, n });
          cache.set(i, await pageChars(await pdf.getPage(i + 1)));
          if (token !== scanToken) return;
        }
      }
      compute();
    }

    function compute() {
      if (!rect) return;
      const ids = [];
      for (let i = 0; i < n; i++) {
        let text = textInRect(cache.get(i) || [], rect);
        if (text && onlyNumber.input.checked) text = pickNumber(text);
        ids.push(text);
      }
      groups = groupPages(ids, orphan.value);
      const base = baseName(entry.doc.name);
      for (const g of groups) {
        const nr = g.id || t('smart.noId');
        g.name = safeFileName(template.value.replaceAll('{nr}', nr).replaceAll('{datei}', base).replaceAll('{file}', base).replaceAll('{seite}', g.pages[0] + 1).replaceAll('{page}', g.pages[0] + 1)) || `${base}_${g.pages[0] + 1}`;
      }
      for (const g of groups) if (edits.has(g.pages[0])) g.name = edits.get(g.pages[0]);
      // Unique names
      const seen = new Map();
      for (const g of groups) {
        const key = g.name.toLowerCase();
        const k = (seen.get(key) || 0) + 1;
        seen.set(key, k);
        if (k > 1) g.name = `${g.name}_${k}`;
      }
      render(ids);
    }

    function render(ids = []) {
      list.replaceChildren();
      if (!rect) { status.textContent = t('smart.draw'); runBtn.disabled = true; return; }
      const found = ids.filter(Boolean).length;
      status.textContent = found
        ? t('smart.found', { files: groups.length, found, n })
        : t('smart.nothing');
      runBtn.disabled = !found;
      if (!found) return;
      for (const g of groups) {
        const input = el('input.input', { type: 'text', value: g.name, 'aria-label': t('smart.fileName'), spellcheck: 'false' });
        input.addEventListener('input', () => { const v = safeFileName(input.value); if (v) { g.name = v; edits.set(g.pages[0], v); } else edits.delete(g.pages[0]); });
        list.append(el(`div.smart-row${g.id ? '' : '.missing'}`, {},
          el('span.smart-pages', { title: t('smart.pages') }, `${t('page.short')} ${pagesLabel(g.pages)}`),
          el('span.smart-name', {}, input, el('span.muted', {}, '.pdf'))));
      }
    }

    template.addEventListener('input', compute);
    onlyNumber.input.addEventListener('change', compute);
    orphan.addEventListener('change', compute);

    const run = () => runSafe(app, t('busy.working'), async (progress) => {
      const src = await loadLib(entry);
      const files = [];
      for (let gi = 0; gi < groups.length; gi++) {
        const g = groups[gi];
        const out = await PDFLib.PDFDocument.create();
        (await out.copyPages(src, g.pages)).forEach((p) => out.addPage(p));
        files.push({ name: `${g.name}.pdf`, bytes: await savePdfLib(out) });
        progress((gi + 1) / groups.length, t('busy.fileOf', { i: gi + 1, n: groups.length }));
      }
      if (files.length === 1) downloadBytes(files[0].bytes, files[0].name);
      else downloadBlob(makeZip(files), `${baseName(entry.doc.name)}_${t('split.zipName')}.zip`);
      return files.length;
    });

    body.append(
      el('p.muted', {}, t('tool.smartSplit.desc')),
      el('ol.smart-steps', {}, el('li', {}, t('smart.step1')), el('li', {}, t('smart.step2')), el('li', {}, t('smart.step3'))),
      status,
      field(t('smart.template'), template, t('smart.template.hint')),
      onlyNumber,
      field(t('smart.orphan'), orphan),
      list,
      note(t('smart.note')),
      runBtn);

    // Reuse the area from last time (same kind of document every month)
    try {
      const saved = JSON.parse(localStorage.getItem(RECT_KEY) || 'null');
      if (saved && saved.w > 0 && saved.h > 0) {
        const item = editor.add({ page: Math.max(0, (entry.viewer.currentPage || 1) - 1), type: 'rect', ...saved });
        rect = saved;
        editor.select(item);
        scan();
      }
    } catch { /* ignore */ }

    return () => { scanToken++; entry.viewer.root.classList.remove('overlay-pick'); editor.detach(); };
  },
};
