import { UI } from './i18n.js';

/**
 * Tracks the player's score against the total obtainable, updates the HUD
 * readout, and raises the "Game Completed" popup once the total is reached.
 * The popup is dismissible — afterwards play simply continues (free roam).
 */
export class Score {
  constructor(total) {
    this.total = total;
    this.value = 0;
    this.completed = false;
    this.lang = 'en';

    this.counterEl = document.getElementById('score-counter');
    this.valueEl = document.getElementById('score-value');
    this.labelEl = document.getElementById('score-label');
    document.getElementById('score-total').textContent = String(total);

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
    this.value = Math.min(this.total, this.value + points);
    this.valueEl.textContent = String(this.value);

    // Brief pulse on the score pill.
    this.counterEl.classList.remove('bump');
    void this.counterEl.offsetWidth; // restart the animation
    this.counterEl.classList.add('bump');

    if (!this.completed && this.value >= this.total) {
      this.completed = true;
      const t = UI[this.lang];
      this.scoreEl.textContent = `${t.completedScore}: ${this.value}`;
      this.popup.classList.add('show');
    }
  }
}
