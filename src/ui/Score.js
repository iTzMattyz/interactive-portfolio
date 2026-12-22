import { UI } from './i18n.js';

/**
 * Tracks the player's score, updates the HUD readout, and raises the "Game
 * Completed" popup when told the game is over. The popup is dismissible — afterwards play simply continues (free roam).
 */
export class Score {
  constructor() {
    this.value = 0;
    this.completed = false;
    this.lang = 'en';

    this.counterEl = document.getElementById('score-counter');
    this.valueEl = document.getElementById('score-value');
    this.labelEl = document.getElementById('score-label');

    this.popup = document.getElementById('completion');
    this.titleEl = document.getElementById('completion-title');
    this.msgEl = document.getElementById('completion-msg');
    this.scoreEl = document.getElementById('completion-score');
    this.btnEl = document.getElementById('completion-btn');
    this.btnEl.addEventListener('click', () => this.popup.classList.remove('show'));
  }

  setLanguage(lang) {
    this.lang = lang;
    const t = UI[lang];
    this.labelEl.textContent = t.score;
    this.titleEl.textContent = t.completedTitle;
    this.msgEl.textContent = t.completedMsg;
    this.btnEl.textContent = t.keepExploring;
    this.scoreEl.textContent = `${t.completedScore}: ${this.value}`;
  }

  add(points) {
    this.value += points;
    this.valueEl.textContent = String(this.value);

    // Brief pulse on the score pill.
    this.counterEl.classList.remove('bump');
    void this.counterEl.offsetWidth; // restart the animation
    this.counterEl.classList.add('bump');
  }

  /** Shows the popup, the first time only. */
  complete() {
    if (this.completed) return;
    this.completed = true;
    this.scoreEl.textContent = `${UI[this.lang].completedScore}: ${this.value}`;
    this.popup.classList.add('show');
  }
}
