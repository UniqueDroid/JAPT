// Ein geöffnetes Dokument: Bytes, Verlauf zum Rückgängigmachen und das pdf.js-Objekt zum Anzeigen.
import { openWithPdfjs } from './engine.js';
import { modal, el } from './util.js';
import { t } from './i18n.js';

let nextId = 1;
const MAX_HISTORY = 20;

export class PdfDocument {
  constructor(name, bytes) {
    this.id = nextId++;
    this.name = name || 'dokument.pdf';
    this.bytes = bytes;
    this.history = [];
    this.dirty = false;
    this.pdf = null;
    this.password = null;
    this.listeners = new Set();
  }

  /** Öffnet die aktuellen Bytes mit pdf.js (fragt bei Bedarf nach einem Passwort). */
  async load() {
    const old = this.pdf;
    this.pdf = await openWithPdfjs(this.bytes, {
      onPassword: (reason) => askPassword(this.name, reason === 2),
    });
    this.encrypted = !!(await this.pdf.getPermissions().catch(() => null)) || await isEncrypted(this.pdf);
    old?.loadingTask.destroy();
    this.numPages = this.pdf.numPages;
    return this;
  }

  /** Ersetzt den Inhalt durch neue Bytes (z. B. nach einem Werkzeug) und merkt sich den alten Stand. */
  async replace(bytes, label) {
    await this.commitForms();
    this.history.push({ bytes: this.bytes, label });
    if (this.history.length > MAX_HISTORY) this.history.shift();
    this.bytes = bytes;
    this.dirty = true;
    await this.load();
    this.emit('replaced', { label });
  }

  get canUndo() { return this.history.length > 0; }

  async undo() {
    const prev = this.history.pop();
    if (!prev) return null;
    this.bytes = prev.bytes;
    this.dirty = this.history.length > 0;
    await this.load();
    this.emit('replaced', { label: prev.label, undo: true });
    return prev.label;
  }

  /** Anzahl der Formularwerte, die der Nutzer im Viewer eingetragen hat. */
  get pendingFormValues() { return this.pdf?.annotationStorage?.size || 0; }

  /** Übernimmt eingetragene Formularwerte in die Bytes, damit Werkzeuge mit ihnen weiterarbeiten. */
  async commitForms() {
    if (!this.pdf || !this.pendingFormValues) return;
    const data = await this.pdf.saveDocument();
    this.bytes = new Uint8Array(data);
    this.dirty = true;
  }

  /** Bytes zum Speichern – inklusive ausgefüllter Formularfelder. */
  async bytesForSave() {
    if (this.pdf && this.pendingFormValues) return new Uint8Array(await this.pdf.saveDocument());
    return this.bytes;
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(type, detail) { for (const fn of this.listeners) fn(type, detail); }

  destroy() { this.pdf?.loadingTask.destroy(); this.listeners.clear(); }
}

async function isEncrypted(pdf) {
  try {
    const md = await pdf.getMetadata();
    return !!md?.info?.EncryptFilterName;
  } catch { return false; }
}

function askPassword(name, wrong) {
  const input = el('input.input', { type: 'password', autocomplete: 'off', 'aria-label': t('password') });
  return modal({
    title: t('pw.title'),
    body: el('div.stack', {},
      el('p', {}, t('pw.text', { name })),
      wrong ? el('p.error-text', {}, t('pw.wrong')) : null,
      input),
    actions: [
      { label: t('cancel'), value: null },
      { label: t('open'), primary: true, onClick: () => input.value },
    ],
    onOpen: (dlg) => {
      input.focus();
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') dlg.querySelector('.btn.primary').click(); });
    },
  });
}
