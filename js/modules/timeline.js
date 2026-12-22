// Counter kebersamaan berkelanjutan (terkunci ke zona waktu Asia/Jakarta / WIB) + timeline 4 fase
import { couple, phases } from '../data/coupleStory.js';

const DAY = 864e5;
const TIME_ZONE = 'Asia/Jakarta';
const wibYmdFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// Konversi tanggal ke tengah malam UTC murni berdasarkan kalender Asia/Jakarta
function ymdToUtcMs(y, m, d) {
  return Date.UTC(y, m - 1, d);
}

function parseYmd(str) {
  const [y, m, d] = str.split('-').map(Number);
  return { y, m, d };
}

function getTodayWib() {
  const parts = {};
  for (const p of wibYmdFmt.formatToParts(new Date())) {
    if (p.type !== 'literal') parts[p.type] = p.value;
  }
  return { y: Number(parts.year), m: Number(parts.month), d: Number(parts.day) };
}

const startYmd = parseYmd(couple.startDate);
const sixMonthYmd = parseYmd(couple.milestoneDate);
const startMs = ymdToUtcMs(startYmd.y, startYmd.m, startYmd.d);
const sixMonthMs = ymdToUtcMs(sixMonthYmd.y, sixMonthYmd.m, sixMonthYmd.d);

function addMonthsMs(fromYmd, months) {
  const total = fromYmd.y * 12 + (fromYmd.m - 1) + months;
  const y = Math.floor(total / 12);
  const m = (total % 12) + 1;
  const maxDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return ymdToUtcMs(y, m, Math.min(fromYmd.d, maxDay));
}

// Hitung selisih bulan kalender penuh + sisa hari (akurat mengikuti panjang bulan kalender WIB)
function monthsAndDays(fromYmd, toYmd) {
  const toMs = ymdToUtcMs(toYmd.y, toYmd.m, toYmd.d);
  if (toMs < startMs) return [0, 0];
  let m = (toYmd.y - fromYmd.y) * 12 + (toYmd.m - fromYmd.m);
  let anchorMs = addMonthsMs(fromYmd, m);
  if (anchorMs > toMs) {
    m--;
    anchorMs = addMonthsMs(fromYmd, m);
  }
  const d = Math.floor((toMs - anchorMs) / DAY);
  return [Math.max(m, 0), Math.max(d, 0)];
}

export function initCounter(el) {
  el.innerHTML = `
    <div class="tile glass"><b data-days>0</b><span>hari bersama</span></div>
    <div class="tile glass"><b data-md>0</b><span>bulan &amp; hari</span></div>
    <div class="milestone glass"><strong data-ms></strong>
      <div class="bar"><i data-bar></i></div><small data-pct></small></div>`;
  const q = s => el.querySelector(s);

  const render = () => {
    const today = getTodayWib();
    const todayMs = ymdToUtcMs(today.y, today.m, today.d);
    const totalDays = Math.max(0, Math.floor((todayMs - startMs) / DAY));
    const [m, d] = monthsAndDays(startYmd, today);

    q('[data-days]').textContent = totalDays;
    q('[data-md]').textContent = `${m}b ${d}h`;

    if (todayMs < sixMonthMs) {
      const left = Math.max(1, Math.round((sixMonthMs - todayMs) / DAY));
      const pct = Math.min(100, Math.max(0, ((todayMs - startMs) / (sixMonthMs - startMs)) * 100));
      q('[data-ms]').textContent = `${left} hari menuju 6 bulan (26 Des 2026)`;
      q('[data-bar]').style.width = pct.toFixed(1) + '%';
      q('[data-pct]').textContent = `${Math.round(pct)}% perjalanan menuju milestone 6 bulan`;
      return;
    }

    if (m === 6 && d === 0) {
      q('[data-ms]').textContent = 'Selamat 6 bulan bersama! (26 Des 2026)';
      q('[data-bar]').style.width = '100%';
      q('[data-pct]').textContent = 'Hari istimewa tercapai — cerita kita terus berlanjut';
      return;
    }

    const nextM = m + 1;
    const prevAnnivMs = addMonthsMs(startYmd, m);
    const nextAnnivMs = addMonthsMs(startYmd, nextM);
    const daysToNext = Math.max(1, Math.round((nextAnnivMs - todayMs) / DAY));
    const pct = Math.min(100, Math.max(0, ((todayMs - prevAnnivMs) / (nextAnnivMs - prevAnnivMs)) * 100));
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
