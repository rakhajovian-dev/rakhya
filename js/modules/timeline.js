// Counter kebersamaan berkelanjutan (sebelum, tepat, dan setelah 26 Des 2026) + timeline 4 fase
import { couple, phases } from '../data/coupleStory.js';

const DAY = 864e5;
const start = new Date(couple.startDate + 'T00:00:00');
const sixMonths = new Date(couple.milestoneDate + 'T00:00:00');

// Hitung selisih bulan kalender penuh + sisa hari (akurat untuk jumlah hari berbeda tiap bulan)
function monthsAndDays(from, to) {
  if (to < from) return [0, 0];
  let m = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth();
  let anchor = new Date(from.getFullYear(), from.getMonth() + m, from.getDate());
  if (anchor > to) {
    m--;
    anchor = new Date(from.getFullYear(), from.getMonth() + m, from.getDate());
  }
  const d = Math.floor((to - anchor) / DAY);
  return [Math.max(m, 0), Math.max(d, 0)];
}

function addMonths(date, months) {
  return new Date(date.getFullYear(), date.getMonth() + months, date.getDate());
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
    const totalDays = Math.max(0, Math.floor((now - start) / DAY));
    const [m, d] = monthsAndDays(start, now);

    q('[data-days]').textContent = totalDays;
    q('[data-md]').textContent = `${m}b ${d}h`;

    if (now < sixMonths) {
      const left = Math.max(1, Math.ceil((sixMonths - now) / DAY));
      const pct = Math.min(100, Math.max(0, ((now - start) / (sixMonths - start)) * 100));
      q('[data-ms]').textContent = `${left} hari menuju 6 bulan (26 Des 2026)`;
      q('[data-bar]').style.width = pct.toFixed(1) + '%';
      q('[data-pct]').textContent = `${Math.round(pct)}% perjalanan menuju milestone 6 bulan`;
      return;
    }

    // Tepat pada 6 bulan (26 Des 2026)
    if (m === 6 && d === 0) {
      q('[data-ms]').textContent = 'Selamat 6 bulan bersama! (26 Des 2026)';
      q('[data-bar]').style.width = '100%';
      q('[data-pct]').textContent = 'Hari istimewa tercapai — cerita kita terus berlanjut';
      return;
    }

    // Setelah 6 bulan: terus berjalan & hitung mundur menuju anniversary bulan berikutnya
    const nextM = m + 1;
    const prevAnniv = addMonths(start, m);
    const nextAnniv = addMonths(start, nextM);
    const daysToNext = Math.max(1, Math.ceil((nextAnniv - now) / DAY));
    const pct = Math.min(100, Math.max(0, ((now - prevAnniv) / (nextAnniv - prevAnniv)) * 100));
    const labelText = d === 0
      ? `Selamat ${m} bulan bersama!`
      : `Sudah ${m} bulan ${d} hari bersama`;

    q('[data-ms]').textContent = `${labelText} · ${daysToNext} hari menuju ${nextM} bulan`;
    q('[data-bar]').style.width = pct.toFixed(1) + '%';
    q('[data-pct]').textContent = `${Math.round(pct)}% menuju milestone ${nextM} bulan`;
  };

  render();
  setInterval(render, 60000);
}

export function initTimeline(ol) {
  ol.innerHTML = phases.map((p, i) => `
    <li class="phase glass">
      <button type="button" class="phase-btn" aria-expanded="false" aria-controls="ph${i}">
        <small>${p.date}</small><h3>${p.title}</h3><p>${p.summary}</p>
      </button>
      <div class="phase-body" id="ph${i}"><div>${p.story.map(t => `<p>${t}</p>`).join('')}</div></div>
    </li>`).join('');
  ol.addEventListener('click', e => {
    const btn = e.target.closest('.phase-btn');
    if (!btn) return;
    const li = btn.parentElement;
    const open = !li.classList.contains('open');
    ol.querySelectorAll('.phase').forEach(x => {
      x.classList.remove('open');
      x.querySelector('button').setAttribute('aria-expanded', 'false');
    });
    if (open) {
      li.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
}
