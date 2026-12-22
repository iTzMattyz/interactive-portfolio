import { UI } from './i18n.js';

/**
 * The language-pick landing screen shown over a live preview of the sea.
 * Calls `onStart(lang)` once the visitor picks a language and hits start.
 * Returns a small handle with `reveal()` to fade the screen in.
 */
export function setupLanding(onStart) {
  const landing = document.getElementById('landing');
  const tagline = document.getElementById('landing-tagline');
  const langLabel = document.getElementById('landing-lang-label');
  const startBtn = document.getElementById('start-btn');
  const siteLink = document.getElementById('landing-site');
  const buttons = [...landing.querySelectorAll('.lang-btn')];

  let lang = 'en';

  const render = () => {
    const t = UI[lang];
    tagline.textContent = t.tagline;
    langLabel.textContent = t.chooseLang;
    startBtn.textContent = t.start;
    siteLink.textContent = t.classicSite;
    buttons.forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
  };

  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      lang = b.dataset.lang;
      render();
    }),
  );

  startBtn.addEventListener('click', () => {
    landing.classList.remove('show');
    onStart(lang);
  });

  render();

  return {
    reveal: () => landing.classList.add('show'),
  };
}
