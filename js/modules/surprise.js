// Kejutan Video 26 Desember 2026 (00:00 WIB) — FAIL-CLOSED + buket bunga interaktif + hujan kelopak bunga
import { openVideoModal } from './videoPlayerModal.js';
import { hexToRgb } from '../data/themeSchedule.js';

export function initSurprise(container, config) {
  if (!container || !config) return;

  const targetMs = new Date(config.targetIso).getTime();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const p2 = n => String(n).padStart(2, '0');

  let state = 'locked'; // 'locked' | 'ready' | 'opened'
  let timer = 0;
  let wishIdx = 0;
  let petalCanvas = null;
  let petalRaf = 0;

  const isUnlocked = () => Number.isFinite(targetMs) && Date.now() >= targetMs;

  function launchFlowerShower() {
    if (reducedMotion) return;
    if (!petalCanvas) {
      petalCanvas = document.createElement('canvas');
      petalCanvas.className = 'petal-shower';
      petalCanvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(petalCanvas);
    }
    const ctx = petalCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    petalCanvas.width = Math.round(w * dpr);
    petalCanvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = document.documentElement.dataset.theme === 'dark';
    const accentRaw = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#B5485F';
    const accent = hexToRgb(accentRaw);
    const colors = isDark
      ? [accent, [255, 198, 214], [244, 165, 186], [255, 224, 210]]
      : [accent, [244, 152, 174], [255, 198, 212], [252, 218, 200]];

    const petals = Array.from({ length: 46 }, () => ({
      x: Math.random() * w,
      y: -20 - Math.random() * h * 0.45,
      size: 6 + Math.random() * 8,
      vy: 1.3 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 1.1,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.02 + Math.random() * 0.025,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.06,
      alpha: 0.65 + Math.random() * 0.3,
      rgb: colors[Math.floor(Math.random() * colors.length)],
    }));

    cancelAnimationFrame(petalRaf);
    const started = performance.now();
    const duration = 5600;

    const tick = now => {
      const elapsed = now - started;
      const fadeOut = elapsed > duration - 1400 ? Math.max(0, (duration - elapsed) / 1400) : 1;
      ctx.clearRect(0, 0, w, h);

      let alive = false;
      for (const p of petals) {
        p.sway += p.swaySpeed;
        p.x += p.vx + Math.sin(p.sway) * 0.85;
        p.y += p.vy;
        p.angle += p.spin;
        if (p.y < h + 30) alive = true;

        const [r, g, b] = p.rgb;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${(p.alpha * fadeOut).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (alive && elapsed < duration) {
        petalRaf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        if (petalCanvas) {
          petalCanvas.remove();
          petalCanvas = null;
        }
      }
    };
    petalRaf = requestAnimationFrame(tick);
  }

  function renderLocked() {
    state = 'locked';
    // Fail-closed: tidak ada elemen <video> atau URL video sama sekali di DOM sebelum waktunya
    container.className = 'surprise glass is-locked';
    container.innerHTML = `
      <div class="surprise-lock-badge" aria-hidden="true">🔒</div>
      <h3>Hadiah Masih Terkunci</h3>
      <p class="surprise-sub">Video kejutan &amp; buket bunga hanya terbuka tepat pada <strong>26 Desember 2026 · 00:00 WIB</strong>.</p>
      <div class="countdown-grid" role="timer" aria-live="off" aria-label="Hitung mundur menuju kejutan">
        <div class="cd-box"><b data-cd="d">00</b><span>Hari</span></div>
        <div class="cd-sep" aria-hidden="true">:</div>
        <div class="cd-box"><b data-cd="h">00</b><span>Jam</span></div>
        <div class="cd-sep" aria-hidden="true">:</div>
        <div class="cd-box"><b data-cd="m">00</b><span>Menit</span></div>
        <div class="cd-sep" aria-hidden="true">:</div>
        <div class="cd-box"><b data-cd="s">00</b><span>Detik</span></div>
      </div>
      <button type="button" class="btn surprise-btn" disabled aria-disabled="true">
        Terkunci sampai 26 Des 2026, 00:00 WIB
      </button>`;
  }

  function updateCountdown() {
    if (isUnlocked()) {
      clearInterval(timer);
      if (state === 'locked') renderReady();
      return;
    }
    if (state !== 'locked') return;
    const diff = Math.max(0, targetMs - Date.now());
    const totalSec = Math.floor(diff / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;

    const q = k => container.querySelector(`[data-cd="${k}"]`);
    if (q('d')) q('d').textContent = p2(d);
    if (q('h')) q('h').textContent = p2(h);
    if (q('m')) q('m').textContent = p2(m);
    if (q('s')) q('s').textContent = p2(s);
  }

  function renderReady() {
    state = 'ready';
    container.className = 'surprise glass is-ready';
    container.innerHTML = `
      <div class="surprise-lock-badge is-open" aria-hidden="true">💌</div>
      <h3>Waktunya Sudah Tiba!</h3>
      <p class="surprise-sub">Selamat 6 bulan bersama! Tekan tombol di bawah untuk membuka buket bunga &amp; video kejutan.</p>
      <button type="button" class="btn surprise-btn" data-unlock>
        ✨ Buka Kejutan 26 Desember
      </button>`;
    container.querySelector('[data-unlock]').addEventListener('click', () => {
      if (!isUnlocked()) return; // Guard ganda fail-closed
      renderOpened();
    });
  }

  function renderOpened() {
    if (!isUnlocked()) return;
    state = 'opened';
    container.className = 'surprise glass is-opened';
    const wishes = config.wishes || ['Selamat 6 bulan bersama!'];

    container.innerHTML = `
      <div class="surprise-opened">
        <button type="button" class="bouquet-btn" data-bouquet aria-label="Ketuk buket bunga untuk mekar dan membaca ucapan">
          <svg class="bouquet-svg" viewBox="0 0 220 210" width="210" height="200" aria-hidden="true">
            <!-- Kertas buket belakang -->
            <path class="wrap-back" d="M58 98 L110 198 L162 98 Q110 72 58 98 Z" />
            <!-- Batang & daun -->
            <g class="bouquet-leaves">
              <path d="M110 140 Q78 102 64 78 Q88 92 110 116 Z" />
              <path d="M110 140 Q142 102 156 78 Q132 92 110 116 Z" />
              <path d="M110 135 Q102 90 110 56 Q118 90 110 135 Z" />
            </g>
            <!-- Bunga-bunga -->
            <g class="flower fl-1">
              <circle cx="80" cy="78" r="16" class="petal-main" />
              <circle cx="67" cy="72" r="11" class="petal-soft" />
              <circle cx="91" cy="68" r="11" class="petal-soft" />
              <circle cx="78" cy="62" r="10" class="petal-mid" />
              <circle cx="80" cy="74" r="6" class="petal-core" />
            </g>
            <g class="flower fl-2">
              <circle cx="140" cy="78" r="16" class="petal-main" />
              <circle cx="129" cy="68" r="11" class="petal-soft" />
              <circle cx="153" cy="72" r="11" class="petal-soft" />
              <circle cx="142" cy="62" r="10" class="petal-mid" />
              <circle cx="140" cy="74" r="6" class="petal-core" />
            </g>
            <g class="flower fl-3">
              <circle cx="110" cy="54" r="19" class="petal-main" />
              <circle cx="94" cy="46" r="12" class="petal-soft" />
              <circle cx="126" cy="46" r="12" class="petal-soft" />
              <circle cx="110" cy="36" r="13" class="petal-mid" />
              <circle cx="110" cy="52" r="7" class="petal-core" />
            </g>
            <g class="flower fl-4">
              <circle cx="98" cy="88" r="12" class="petal-mid" />
              <circle cx="98" cy="88" r="4.5" class="petal-core" />
            </g>
            <g class="flower fl-5">
              <circle cx="123" cy="88" r="12" class="petal-mid" />
              <circle cx="123" cy="88" r="4.5" class="petal-core" />
            </g>
            <!-- Kertas buket depan + pita -->
            <path class="wrap-front" d="M68 106 L110 198 L152 106 Q110 122 68 106 Z" />
            <path class="wrap-ribbon" d="M90 144 Q110 156 130 144 Q110 162 90 144 Z" />
            <circle cx="110" cy="150" r="6" class="wrap-knot" />
          </svg>
          <span class="bouquet-tap-hint">Ketuk buket untuk mekar &amp; ganti ucapan</span>
        </button>

        <div class="surprise-copy">
          <span class="mood">Terbuka · 26 Des 2026</span>
          <h3>${config.title}</h3>
          <blockquote class="wish-box" data-wish aria-live="polite">${wishes[wishIdx]}</blockquote>
          <div class="surprise-actions">
            <button type="button" class="btn" data-watch>
              ▶ Putar Video Kejutan
            </button>
            <button type="button" class="chip" data-shower>
              🌸 Tabur Kelopak Lagi
            </button>
          </div>
        </div>
      </div>`;

    const bouquetBtn = container.querySelector('[data-bouquet]');
    const wishEl = container.querySelector('[data-wish]');

    bouquetBtn.addEventListener('click', () => {
      wishIdx = (wishIdx + 1) % wishes.length;
      wishEl.classList.add('is-swapping');
      bouquetBtn.classList.remove('is-blooming');
      void bouquetBtn.offsetWidth;
      bouquetBtn.classList.add('is-blooming');
      launchFlowerShower();
      setTimeout(() => {
        wishEl.textContent = wishes[wishIdx];
        wishEl.classList.remove('is-swapping');
      }, 220);
    });

    container.querySelector('[data-shower]').addEventListener('click', launchFlowerShower);
    container.querySelector('[data-watch]').addEventListener('click', () => {
      if (!isUnlocked()) return; // Guard ganda fail-closed
      openVideoModal(
        {
          src: config.src,
          category: 'Kejutan 6 Bulan',
          caption: config.title,
          subtitle: config.subtitle,
          date: '2026-12-26',
        },
        {
          missingNote: `Letakkan file video kejutan di ${config.src} agar dapat diputar di sini.`,
        }
      );
    });

    // Otomatis memekarkan bunga + hujan kelopak saat kejutan dibuka
    requestAnimationFrame(() => {
      bouquetBtn.classList.add('is-blooming');
      launchFlowerShower();
    });
  }

  if (isUnlocked()) {
    renderReady();
  } else {
    renderLocked();
    updateCountdown();
    timer = setInterval(updateCountdown, 1000);
  }
}
