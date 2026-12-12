// Counter kebersamaan + timeline 4 fase
import { couple, phases } from '../data/coupleStory.js';

const DAY = 864e5;
const start = new Date(couple.startDate + 'T00:00:00');
const goal = new Date(couple.milestoneDate + 'T00:00:00');

// Hitung selisih bulan penuh + sisa hari
function monthsAndDays(from, to) {
  let m = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth();
  if (to.getDate() < from.getDate()) m--;
  const anchor = new Date(from.getFullYear(), from.getMonth() + m, from.getDate());
  return [Math.max(m, 0), Math.max(Math.floor((to - anchor) / DAY), 0)];
}

export function initCounter(el) {
  el.innerHTML = `
    <div class="tile glass"><b data-days>0</b><span>hari bersama</span></div>
    <div class="tile glass"><b data-md>0</b><span>bulan &amp; hari</span></div>
    <div class="milestone glass"><strong data-ms></strong>
      <div class="bar"><i data-bar></i></div><small data-pct></small></div>`;
  const q = s => el.querySelector(s);
  const render = () => {
    const now = new Date();
    const days = Math.floor((now - start) / DAY);
    const [m, d] = monthsAndDays(start, now);
    const left = Math.ceil((goal - now) / DAY);
    const pct = Math.min(100, Math.max(0, ((now - start) / (goal - start)) * 100));
    q('[data-days]').textContent = Math.max(days, 0);
    q('[data-md]').textContent = `${m}b ${d}h`;
    q('[data-ms]').textContent = left > 0 ? `${left} hari menuju 6 bulan (26 Des 2026)`
      : `Selamat 6 bulan! Sudah ${-left} hari sejak milestone`;
    q('[data-bar]').style.width = pct + '%';
    q('[data-pct]').textContent = Math.round(pct) + '% perjalanan menuju 6 bulan';
  };
  render();
  setInterval(render, 60000); // segarkan tiap menit
}

export function initTimeline(ol) {
  ol.innerHTML = phases.map((p, i) => `
    <li class="phase glass">
      <button class="phase-btn" aria-expanded="false" aria-controls="ph${i}">
        <small>${p.date}</small><h3>${p.title}</h3><p>${p.summary}</p>
      </button>
      <div class="phase-body" id="ph${i}"><div>${p.story.map(t => `<p>${t}</p>`).join('')}</div></div>
    </li>`).join('');
  ol.addEventListener('click', e => {
    const btn = e.target.closest('.phase-btn'); if (!btn) return;
    const li = btn.parentElement, open = !li.classList.contains('open');
    ol.querySelectorAll('.phase').forEach(x => { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
    if (open) { li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
  });
}
