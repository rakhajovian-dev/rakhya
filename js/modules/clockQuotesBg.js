// Kontrol suasana tema, quotes acak, jam + tanggal hero real-time terkunci ke zona waktu Asia/Jakarta (WIB, UTC+7)
import { periods, dayNames, periodFor, getThemePalette } from '../data/themeSchedule.js';
import { quotes } from '../data/quotesData.js';

const THEME_KEY = 'nt:theme';
const TIME_ZONE = 'Asia/Jakarta';
const WEEKDAY_MAP = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const wibTimeFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

const wibDateFmt = new Intl.DateTimeFormat('id-ID', {
  timeZone: TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function getWibParts(date = new Date()) {
  const parts = {};
  for (const p of wibTimeFmt.formatToParts(date)) {
    if (p.type !== 'literal') parts[p.type] = p.value;
  }
  const hour = Number(parts.hour) % 24;
  const minute = Number(parts.minute);
  const second = Number(parts.second);
  const day = WEEKDAY_MAP[parts.weekday] ?? 0;
  return {
    hour,
    minute,
    second,
    day,
    clockText: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`,
    dateText: wibDateFmt.format(date),
  };
}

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

export function initClockQuotesBg(clockEl, quoteEl, toggleBtn, heroClockEl, heroDateEl) {
  let ovP = null;
  let ovD = null;
  let mode = loadThemeMode();
  let lastKey = '';

  const root = document.documentElement;

  // Kartu "Hari Ini" hanya berisi kontrol tema, suasana, dan hari (tanpa jam duplikat)
  clockEl.innerHTML = `
    <div class="clock-head">
      <div class="clock-heading">
        <h3>Suasana &amp; Tema</h3>
        <div class="clock-per" data-per></div>
      </div>
      <div class="mode-switch" role="group" aria-label="Mode tampilan">
        <button type="button" class="chip" data-mode="light" aria-pressed="true">Terang</button>
        <button type="button" class="chip" data-mode="dark" aria-pressed="false">Gelap</button>
      </div>
    </div>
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
  function applyTheme(wib) {
    const per = ovP ?? periodFor(wib.hour);
    const day = ovD ?? wib.day;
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
    applyTheme(getWibParts(new Date()));
  }

  function tick() {
    const wib = getWibParts(new Date());
    if (heroClockEl) heroClockEl.textContent = wib.clockText;
    if (heroDateEl) heroDateEl.textContent = wib.dateText;
    applyTheme(wib);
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
