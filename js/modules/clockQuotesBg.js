// Jam digital, quotes acak, dark/light toggle, dan background dinamis (waktu + hari) dengan override preview
import { periods, dayNames, periodFor, getThemePalette } from '../data/themeSchedule.js';
import { quotes } from '../data/quotesData.js';

const THEME_KEY = 'nt:theme';

function loadThemeMode() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch { /* abaikan jika storage diblokir */ }
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function saveThemeMode(mode) {
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch { /* abaikan jika storage diblokir */ }
}

export function initClockQuotesBg(clockEl, quoteEl, toggleBtn, heroClockEl) {
  let ovP = null;
  let ovD = null;
  let mode = loadThemeMode();
  let lastKey = '';

  const root = document.documentElement;
  const p2 = n => String(n).padStart(2, '0');

  clockEl.innerHTML = `
    <div class="clock-head">
      <div>
        <div class="clock-time"><span data-hm></span><small data-s></small></div>
        <div class="clock-date" data-date></div>
      </div>
      <div class="mode-switch" role="group" aria-label="Mode tampilan">
        <button type="button" class="chip" data-mode="light" aria-pressed="true">Terang</button>
        <button type="button" class="chip" data-mode="dark" aria-pressed="false">Gelap</button>
      </div>
    </div>
    <div class="clock-per" data-per></div>
    <div class="chips tiny" data-pre role="group" aria-label="Preview suasana">
      ${['auto', ...Object.keys(periods)].map(k => `<button type="button" class="chip" data-p="${k}" aria-pressed="${k === 'auto'}">${k === 'auto' ? 'Otomatis' : periods[k].label}</button>`).join('')}
    </div>
    <label class="vol day-picker">Hari
      <select data-day><option value="">Otomatis</option>${dayNames.map((d, i) => `<option value="${i}">${d}</option>`).join('')}</select>
    </label>`;

  const q = s => clockEl.querySelector(s);

  function syncModeButtons() {
    const isDark = mode === 'dark';
    clockEl.querySelectorAll('[data-mode]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode));
    });
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
      toggleBtn.setAttribute('title', isDark ? 'Mode Gelap aktif — klik untuk Mode Terang' : 'Mode Terang aktif — klik untuk Mode Gelap');
    }
  }

  // Terapkan warna latar, aksen, mode terang/gelap, dan beri tahu modul partikel
  function applyTheme(now) {
    const per = ovP ?? periodFor(now.getHours());
    const day = ovD ?? now.getDay();
    const key = `${mode}|${per}|${day}`;
    const modeLabel = mode === 'dark' ? ' · Gelap' : ' · Terang';
    q('[data-per]').textContent =
      `Suasana ${periods[per].label.toLowerCase()}, hari ${dayNames[day]}${modeLabel}` +
      (ovP || ovD !== null ? ' (preview)' : '');

    if (key === lastKey) return;
    lastKey = key;

    const palette = getThemePalette({ period: per, day, mode });
    root.dataset.theme = mode;
    root.style.setProperty('--bg1', palette.bg[0]);
    root.style.setProperty('--bg2', palette.bg[1]);
    root.style.setProperty('--bg3', palette.bg[2]);
    root.style.setProperty('--accent', palette.accent);
    root.style.setProperty('--accent-rgb', palette.accentRgb.join(', '));
    syncModeButtons();

    window.dispatchEvent(new CustomEvent('themechange', { detail: palette }));
  }

  function setMode(nextMode) {
    if (nextMode !== 'light' && nextMode !== 'dark') return;
    mode = nextMode;
    saveThemeMode(mode);
    applyTheme(new Date());
  }

  function tick() {
    const n = new Date();
    const hm = `${p2(n.getHours())}:${p2(n.getMinutes())}`;
    const sec = p2(n.getSeconds());
    q('[data-hm]').textContent = hm;
    q('[data-s]').textContent = sec;
    if (heroClockEl) heroClockEl.textContent = `${hm}:${sec}`;
    q('[data-date]').textContent = n.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    applyTheme(n);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => setMode(mode === 'dark' ? 'light' : 'dark'));
  }

  clockEl.querySelectorAll('[data-mode]').forEach(btn => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  q('[data-pre]').addEventListener('click', e => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    ovP = b.dataset.p === 'auto' ? null : b.dataset.p;
    clockEl.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    tick();
  });

  q('[data-day]').addEventListener('change', e => {
    ovD = e.target.value === '' ? null : +e.target.value;
    tick();
  });

  syncModeButtons();
  tick();
  setInterval(tick, 1000);

  // Quotes: acak tanpa mengulang yang sama, transisi lembut
  let qi = Math.floor(Math.random() * quotes.length);
  quoteEl.innerHTML = `<blockquote class="quote"><p data-t></p><footer data-f></footer></blockquote>
    <button type="button" class="btn" data-next>Quote lain</button>`;
  const bq = quoteEl.querySelector('.quote');
  const show = () => {
    bq.querySelector('[data-t]').textContent = quotes[qi].text;
    bq.querySelector('[data-f]').textContent = '— ' + quotes[qi].from;
  };
  show();
  quoteEl.querySelector('[data-next]').addEventListener('click', () => {
    let n;
    do {
      n = Math.floor(Math.random() * quotes.length);
    } while (n === qi && quotes.length > 1);
    bq.classList.add('swap');
    setTimeout(() => {
      qi = n;
      show();
      bq.classList.remove('swap');
    }, 350);
  });
}
