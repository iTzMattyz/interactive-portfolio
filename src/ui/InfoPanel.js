import { UI } from './i18n.js';

/**
 * Drives the on-screen HUD: the proximity info panel and the discovery
 * counter, both language-aware. Pure DOM, no Three.js.
 */
export class InfoPanel {
  constructor(totalIslands, onFirstDiscover) {
    this.panel = document.getElementById('info-panel');
    this.eyebrow = document.getElementById('info-eyebrow');
    this.title = document.getElementById('info-title');
    this.desc = document.getElementById('info-desc');
    this.links = document.getElementById('info-links');
    this.countEl = document.getElementById('discovered-count');
    this.labelEl = document.getElementById('discovered-label');

    document.getElementById('island-total').textContent = String(totalIslands);

    this.onFirstDiscover = onFirstDiscover;
    this.lang = 'en';
    this.currentId = null;
    this.currentEntry = null;
    this.dismissedId = null; // island the player manually closed while still near it
    this.discovered = new Set();

    document.getElementById('info-close').addEventListener('click', () => this.#close());
  }

  /** Manually dismiss the panel; stays closed until the player leaves and returns. */
  #close() {
    this.dismissedId = this.currentId;
    this.currentId = null;
    this.currentEntry = null;
    this.panel.classList.remove('visible');
  }

  /** Switch language: update static chrome and re-render any open panel. */
  setLanguage(lang) {
    this.lang = lang;
    const t = UI[lang];
    this.labelEl.textContent = t.discovered;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (t[key] != null) el.textContent = t[key];
    });
    if (this.currentEntry) this.#render(this.currentEntry);
  }

  #render(entry) {
    const c = entry.data.content[this.lang];
    this.eyebrow.textContent = c.eyebrow;
    this.title.textContent = c.title;
    this.desc.textContent = c.description;
    this.links.replaceChildren(
      ...entry.data.links.map((link) => {
        const a = document.createElement('a');
        a.href = link.href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = link[this.lang];
        return a;
      }),
    );
  }

  /** Show the panel for an island entry (or hide it when passed null). */
  show(entry) {
    if (!entry) {
      this.currentId = null;
      this.currentEntry = null;
      this.dismissedId = null; // sailed away — a return trip may re-open the panel
      this.panel.classList.remove('visible');
      return;
    }
    if (entry.data.id === this.dismissedId) return; // closed by hand, still in range
    if (entry.data.id === this.currentId) return; // already showing it

    this.currentId = entry.data.id;
    this.currentEntry = entry;
    this.#render(entry);
    this.panel.classList.add('visible');

    if (!this.discovered.has(entry.data.id)) {
      this.discovered.add(entry.data.id);
      entry.discovered = true;
      this.countEl.textContent = String(this.discovered.size);
      if (this.onFirstDiscover) this.onFirstDiscover(entry);
    }
  }
}
