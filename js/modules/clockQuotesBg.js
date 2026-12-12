// Jam digital, quotes acak, dan background dinamis (waktu + hari) dengan override preview
import { periods, dayNames, dayAccents, periodFor } from '../data/themeSchedule.js';
import { quotes } from '../data/quotesData.js';

export function initClockQuotesBg(clockEl, quoteEl) {
  let ovP = null, ovD = null, lastKey = '';
  const root = document.documentElement;
  const p2 = n => String(n).padStart(2, '0');

  clockEl.innerHTML = `
    <div class="clock-time"><span data-hm></span><small data-s></small></div>
    <div class="clock-date" data-date></div>
    <div class="clock-per" data-per></div>
    <div class="chips tiny" data-pre role="group" aria-label="Preview suasana">
      ${['auto', ...Object.keys(periods)].map(k => `<button class="chip" data-p="${k}" aria-pressed="${k === 'auto'}">${k === 'auto' ? 'Otomatis' : periods[k].label}</button>`).join('')}
    </div>
    <label class="vol">Hari
      <select data-day><option value="">Otomatis</option>${dayNames.map((d, i) => `<option value="${i}">${d}</option>`).join('')}</select>
    </label>`;
  const q = s => clockEl.querySelector(s);

  // Terapkan warna latar & aksen (hanya bila berubah)
  function applyTheme(now) {
    const per = ovP ?? periodFor(now.getHours());
    const day = ovD ?? now.getDay();
    const key = per + day;
    q('[data-per]').textContent = `Suasana ${periods[per].label.toLowerCase()}, hari ${dayNames[day]}` + (ovP || ovD !== null ? ' (preview)' : '');
    if (key === lastKey) return;
    lastKey = key;
    const [a, b, c] = periods[per].bg;
    root.style.setProperty('--bg1', a); root.style.setProperty('--bg2', b); root.style.setProperty('--bg3', c);
    root.style.setProperty('--accent', dayAccents[day]);
  }
  function tick() {
    const n = new Date();
    q('[data-hm]').textContent = `${p2(n.getHours())}:${p2(n.getMinutes())}`;
    q('[data-s]').textContent = p2(n.getSeconds());
    q('[data-date]').textContent = n.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    applyTheme(n);
  }
  q('[data-pre]').addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    ovP = b.dataset.p === 'auto' ? null : b.dataset.p;
    clockEl.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', x === b));
    tick();
  });
  q('[data-day]').addEventListener('change', e => { ovD = e.target.value === '' ? null : +e.target.value; tick(); });
  tick(); setInterval(tick, 1000);

  // Quotes: acak tanpa mengulang yang sama, transisi lembut
  let qi = Math.floor(Math.random() * quotes.length);
  quoteEl.innerHTML = `<blockquote class="quote"><p data-t></p><footer data-f></footer></blockquote>
    <button class="btn" data-next>Quote lain</button>`;
  const bq = quoteEl.querySelector('.quote');
  const show = () => { bq.querySelector('[data-t]').textContent = quotes[qi].text; bq.querySelector('[data-f]').textContent = '— ' + quotes[qi].from; };
  show();
  quoteEl.querySelector('[data-next]').addEventListener('click', () => {
    let n; do { n = Math.floor(Math.random() * quotes.length); } while (n === qi && quotes.length > 1);
    bq.classList.add('swap');
    setTimeout(() => { qi = n; show(); bq.classList.remove('swap'); }, 350);
  });
}
