// Kejutan 26 Desember 2026 (00:00 WIB) — FAIL-CLOSED
// Popup Kado 3D + Auto-Blur Backdrop -> Step A (Kembang Api + Buket 3D Berlapis) ->
// Step B ("Happyy 184 days sayang🤍") -> Step C (Typewriting 2 kalimat + penutup) -> Step D (Video Player Liquid Glass)
import { openVideoModal } from './videoPlayerModal.js';
import { hexToRgb } from '../data/themeSchedule.js';

export const DEFAULT_SURPRISE_COPY = {
  headline: 'Happyy 184 days sayang🤍',
  messages: [
    'Terima kasih ya sayang sudah bertahan, saling jaga, dan bikin hari-hari terasa lebih hangat dari awal kita kenal sampai enam bulan ini.',
    'Harapanku ke depannya, semoga kita makin dewasa, makin saling mengerti, dan selalu dikuatkan buat mewujudkan semua rencana kita berdua—loveee uuuu sayanggggg.',
  ],
};

// Membangun SVG terpisah per lapisan botani agar tiap lapisan memiliki kedalaman 3D & animasi sendiri
function buildBackWrapSvg() {
  return `
    <svg class="b-svg b-wrap-back-svg" viewBox="0 0 320 300" aria-hidden="true">
      <defs>
        <linearGradient id="bwg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="var(--wrap-back-hi)" />
          <stop offset="100%" stop-color="var(--wrap-back-lo)" />
        </linearGradient>
      </defs>
      <path d="M58 128 L160 288 L262 128 Q210 86 160 98 Q110 86 58 128 Z" fill="url(#bwg)" stroke="var(--wrap-edge)" stroke-width="1.6" />
      <path d="M76 112 L160 280 L244 112 Q204 72 160 82 Q116 72 76 112 Z" fill="var(--wrap-sheen)" stroke="var(--wrap-edge)" stroke-width="1" />
    </svg>`;
}

function buildFoliageSvg() {
  // Daun eucalyptus & pakis berurat di kiri, kanan, dan belakang
  return `
    <svg class="b-svg b-foliage-svg" viewBox="0 0 320 300" aria-hidden="true">
      <g class="foliage-group foliage-left">
        <path d="M138 220 Q92 150 48 92" fill="none" stroke="var(--leaf-stem)" stroke-width="2.4" stroke-linecap="round" />
        <g fill="var(--leaf-dark)" stroke="var(--leaf-vein)" stroke-width="0.9">
          <ellipse cx="64" cy="108" rx="14" ry="8" transform="rotate(-38 64 108)" />
          <ellipse cx="82" cy="126" rx="15" ry="9" transform="rotate(-24 82 126)" />
          <ellipse cx="76" cy="96" rx="12" ry="7.5" transform="rotate(-62 76 96)" />
          <ellipse cx="98" cy="150" rx="16" ry="9" transform="rotate(-30 98 150)" />
          <ellipse cx="108" cy="134" rx="13" ry="8" transform="rotate(-70 108 134)" />
        </g>
        <!-- Daun pakis melengkung kiri -->
        <path d="M148 214 Q106 168 82 120" fill="none" stroke="var(--leaf-stem)" stroke-width="1.6" stroke-linecap="round" opacity="0.7" />
        <g fill="var(--leaf-light)" opacity="0.88">
          <path d="M90 132 Q74 128 66 136 Q78 140 90 132 Z" />
          <path d="M99 148 Q82 146 74 156 Q88 158 99 148 Z" />
          <path d="M108 164 Q92 162 84 174 Q98 175 108 164 Z" />
          <path d="M118 180 Q103 180 96 192 Q109 191 118 180 Z" />
        </g>
      </g>
      <g class="foliage-group foliage-right">
        <path d="M182 220 Q228 150 272 92" fill="none" stroke="var(--leaf-stem)" stroke-width="2.4" stroke-linecap="round" />
        <g fill="var(--leaf-dark)" stroke="var(--leaf-vein)" stroke-width="0.9">
          <ellipse cx="256" cy="108" rx="14" ry="8" transform="rotate(38 256 108)" />
          <ellipse cx="238" cy="126" rx="15" ry="9" transform="rotate(24 238 126)" />
          <ellipse cx="244" cy="96" rx="12" ry="7.5" transform="rotate(62 244 96)" />
          <ellipse cx="222" cy="150" rx="16" ry="9" transform="rotate(30 222 150)" />
          <ellipse cx="212" cy="134" rx="13" ry="8" transform="rotate(70 212 134)" />
        </g>
        <!-- Daun pakis melengkung kanan -->
        <path d="M172 214 Q214 168 238 120" fill="none" stroke="var(--leaf-stem)" stroke-width="1.6" stroke-linecap="round" opacity="0.7" />
        <g fill="var(--leaf-light)" opacity="0.88">
          <path d="M230 132 Q246 128 254 136 Q242 140 230 132 Z" />
          <path d="M221 148 Q238 146 246 156 Q232 158 221 148 Z" />
          <path d="M212 164 Q228 162 236 174 Q222 175 212 164 Z" />
          <path d="M202 180 Q217 180 224 192 Q211 191 202 180 Z" />
        </g>
      </g>
      <!-- Daun belakang tengah -->
      <g class="foliage-group foliage-center">
        <path d="M160 198 L160 44" fill="none" stroke="var(--leaf-stem)" stroke-width="2" stroke-linecap="round" opacity="0.7" />
        <path d="M160 98 Q144 74 148 52 Q162 66 160 98 Z" fill="var(--leaf-light)" stroke="var(--leaf-vein)" stroke-width="0.9" />
        <path d="M160 98 Q176 74 172 52 Q158 66 160 98 Z" fill="var(--leaf-dark)" stroke="var(--leaf-vein)" stroke-width="0.9" />
      </g>
      <!-- Tangkai eucalyptus tambahan membentuk kipas lebar & tinggi -->
      <g class="foliage-group foliage-extra">
        <path d="M148 216 Q122 142 112 66" fill="none" stroke="var(--leaf-stem)" stroke-width="1.9" stroke-linecap="round" />
        <path d="M172 216 Q198 142 208 66" fill="none" stroke="var(--leaf-stem)" stroke-width="1.9" stroke-linecap="round" />
        <path d="M156 206 Q150 128 160 50" fill="none" stroke="var(--leaf-stem)" stroke-width="1.7" stroke-linecap="round" />
        <g fill="var(--leaf-light)" stroke="var(--leaf-vein)" stroke-width="0.8">
          <ellipse cx="119" cy="88" rx="13" ry="7" transform="rotate(-54 119 88)" />
          <ellipse cx="126" cy="116" rx="14" ry="8" transform="rotate(-42 126 116)" />
          <ellipse cx="136" cy="146" rx="15" ry="8" transform="rotate(-34 136 146)" />
          <ellipse cx="201" cy="88" rx="13" ry="7" transform="rotate(54 201 88)" />
          <ellipse cx="194" cy="116" rx="14" ry="8" transform="rotate(42 194 116)" />
          <ellipse cx="184" cy="146" rx="15" ry="8" transform="rotate(34 184 146)" />
          <ellipse cx="158" cy="76" rx="12" ry="7" transform="rotate(-70 158 76)" />
          <ellipse cx="162" cy="108" rx="13" ry="7.5" transform="rotate(70 162 108)" />
        </g>
      </g>
    </svg>`;
}

function buildBabysBreathSvg() {
  // Cluster baby's breath mungil sebagai filler organik
  const cluster = (cx, cy) => `
    <g class="bb-cluster" transform="translate(${cx} ${cy})">
      <circle cx="0" cy="0" r="4.6" fill="var(--bb-fill)" stroke="var(--bb-rim)" stroke-width="0.8" />
      <circle cx="-7" cy="4" r="3.4" fill="var(--bb-fill)" stroke="var(--bb-rim)" stroke-width="0.7" />
      <circle cx="7" cy="3" r="3.2" fill="var(--bb-fill)" stroke="var(--bb-rim)" stroke-width="0.7" />
      <circle cx="-3" cy="-7" r="3" fill="var(--bb-fill)" opacity="0.95" />
      <circle cx="5" cy="-6" r="2.8" fill="var(--bb-fill)" opacity="0.9" />
      <circle cx="0" cy="0" r="1.4" fill="var(--daisy-core)" opacity="0.7" />
    </g>`;

  return `
    <svg class="b-svg b-baby-svg" viewBox="0 0 320 300" aria-hidden="true">
      <g fill="none" stroke="var(--leaf-stem)" stroke-width="1.3" stroke-linecap="round" opacity="0.72">
        <path d="M148 210 Q116 140 88 76" />
        <path d="M172 210 Q204 140 232 76" />
        <path d="M156 196 Q142 126 128 60" />
        <path d="M164 196 Q178 126 192 60" />
        <path d="M152 204 Q112 168 72 146" />
        <path d="M168 204 Q208 168 248 146" />
      </g>
      ${cluster(88, 76)}
      ${cluster(232, 76)}
      ${cluster(128, 60)}
      ${cluster(192, 60)}
      ${cluster(72, 146)}
      ${cluster(248, 146)}
      ${cluster(112, 114)}
      ${cluster(208, 114)}
    </svg>`;
}

function buildMidFlowersSvg() {
  // Tulip tegak melengkung (kontras hangat) & Daisy / Chamomile bertangkai dengan pusat kuning emas
  const daisy = (cx, cy, r = 13, rot = 0) => {
    const petals = Array.from({ length: 10 }, (_, i) => {
      const a = i * 36;
      return `<ellipse cx="0" cy="${-(r * 0.95)}" rx="${r * 0.3}" ry="${r * 0.68}" transform="rotate(${a})" />`;
    }).join('');
    return `
      <g class="flower-daisy" transform="translate(${cx} ${cy}) rotate(${rot})">
        <g fill="var(--daisy-petal)" stroke="var(--daisy-rim)" stroke-width="0.7">${petals}</g>
        <circle cx="0" cy="0" r="${r * 0.44}" fill="var(--daisy-core)" />
        <circle cx="-1.5" cy="-1.5" r="${r * 0.2}" fill="var(--daisy-core-hi)" opacity="0.85" />
      </g>`;
  };

  const tulip = (cx, cy, angle = 0) => `
    <g class="flower-tulip" transform="translate(${cx} ${cy}) rotate(${angle})">
      <path d="M-16 -2 C-20 -24 -10 -38 0 -46 C10 -38 20 -24 16 -2 C12 10 -12 10 -16 -2 Z" fill="var(--tulip-mid)" />
      <path d="M-17 0 C-22 -22 -14 -36 -5 -44 C-1 -28 -2 -10 -2 6 C-10 8 -15 5 -17 0 Z" fill="var(--tulip-left)" />
      <path d="M17 0 C22 -22 14 -36 5 -44 C1 -28 2 -10 2 6 C10 8 15 5 17 0 Z" fill="var(--tulip-right)" />
      <path d="M-7 -4 C-8 -22 -4 -34 0 -40 C4 -34 8 -22 7 -4 C4 4 -4 4 -7 -4 Z" fill="var(--tulip-hi)" opacity="0.7" />
    </g>`;

  return `
    <svg class="b-svg b-mid-svg" viewBox="0 0 320 300" aria-hidden="true">
      <!-- Batang tulip & daisy -->
      <g fill="none" stroke="var(--leaf-stem)" stroke-width="2.6" stroke-linecap="round">
        <path d="M150 228 Q126 160 108 102" />
        <path d="M170 228 Q194 160 212 102" />
        <path d="M144 224 Q108 176 86 144" />
        <path d="M176 224 Q212 176 234 144" />
      </g>
      <!-- Tulip tegak melengkung kiri & kanan -->
      ${tulip(108, 102, -16)}
      ${tulip(212, 102, 16)}
      <!-- Daisy / Chamomile -->
      ${daisy(86, 146, 15, -8)}
      ${daisy(234, 146, 15, 10)}
    </svg>`;
}

function buildHeroRosesSvg() {
  // Mawar / Peony berlapis kelopak spiral konsentris (aksen utama tema)
  const spiralRose = (cx, cy, scale = 1, rot = 0) => `
    <g class="flower-rose" transform="translate(${cx} ${cy}) rotate(${rot}) scale(${scale})">
      <!-- Lapisan kelopak luar lebar -->
      <g fill="var(--rose-outer)" stroke="var(--rose-edge)" stroke-width="0.9">
        <path d="M0 -30 C16 -30 28 -16 24 -2 C20 10 8 12 0 12 C-8 12 -20 10 -24 -2 C-28 -16 -16 -30 0 -30 Z" />
        <path d="M26 -14 C36 -2 30 18 14 24 C2 28 -10 20 -12 10 C0 -2 12 -18 26 -14 Z" />
        <path d="M-26 -14 C-36 -2 -30 18 -14 24 C-2 28 10 20 12 10 C0 -2 -12 -18 -26 -14 Z" />
        <path d="M0 30 C-18 30 -28 16 -22 2 C-16 -10 16 -10 22 2 C28 16 18 30 0 30 Z" />
      </g>
      <!-- Lapisan kelopak tengah melengkung -->
      <g fill="var(--rose-mid)" stroke="var(--rose-edge)" stroke-width="0.8">
        <path d="M-18 -12 C-14 -26 10 -26 16 -10 C18 2 6 14 -6 14 C-18 14 -22 2 -18 -12 Z" />
        <path d="M20 -4 C24 10 12 22 -2 20 C-14 18 -18 6 -12 -4 C-4 -14 16 -16 20 -4 Z" />
      </g>
      <!-- Lapisan dalam & pusaran spiral -->
      <path d="M-10 -8 C-2 -18 14 -14 12 0 C10 10 -4 14 -10 6 C-14 0 -10 -10 0 -10 C6 -10 9 -4 6 2 C4 6 -2 6 -4 2 C-6 -2 -2 -5 1 -4"
            fill="var(--rose-inner)" stroke="var(--rose-highlight)" stroke-width="1.3" stroke-linecap="round" />
      <!-- Kilau lembut tepi kelopak -->
      <path d="M-12 -18 Q0 -25 12 -18" fill="none" stroke="var(--rose-highlight)" stroke-width="1.5" stroke-linecap="round" opacity="0.65" />
    </g>`;

  return `
    <svg class="b-svg b-rose-svg" viewBox="0 0 320 300" aria-hidden="true">
      ${spiralRose(160, 128, 1.18, 0)}
      ${spiralRose(112, 162, 0.84, -18)}
      ${spiralRose(208, 162, 0.84, 18)}
    </svg>`;
}

function buildFrontWrapSvg() {
  return `
    <svg class="b-svg b-wrap-front-svg" viewBox="0 0 320 300" aria-hidden="true">
      <defs>
        <linearGradient id="fwg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="var(--wrap-front-hi)" />
          <stop offset="55%" stop-color="var(--wrap-front-mid)" />
          <stop offset="100%" stop-color="var(--wrap-front-lo)" />
        </linearGradient>
      </defs>
      <!-- Lipatan kiri & kanan kertas liquid glass -->
      <path d="M74 166 L160 290 L166 196 Q116 176 74 166 Z" fill="url(#fwg)" stroke="var(--wrap-edge)" stroke-width="1.5" />
      <path d="M246 166 L160 290 L154 196 Q204 176 246 166 Z" fill="url(#fwg)" stroke="var(--wrap-edge)" stroke-width="1.5" />
      <path d="M104 178 Q160 206 216 178 L160 290 Z" fill="var(--wrap-sheen)" />
      <!-- 4 aksen depan + ranting kecil di sudut bawah -->
      <g class="front-accent front-left" fill="none" stroke="var(--leaf-stem)" stroke-width="1.8" stroke-linecap="round">
        <path d="M78 245 Q70 212 92 188" />
        <path d="M82 224 Q60 212 48 194" />
      </g>
      <g class="front-accent front-right" fill="none" stroke="var(--leaf-stem)" stroke-width="1.8" stroke-linecap="round">
        <path d="M242 245 Q250 212 228 188" />
        <path d="M238 224 Q260 212 272 194" />
      </g>
      <g class="front-accent flower-daisy" transform="translate(82 238) rotate(-12)">
        <g fill="var(--daisy-petal)" stroke="var(--daisy-rim)" stroke-width="0.7">
          <ellipse cx="0" cy="-10" rx="4" ry="8" />
          <ellipse cx="0" cy="-10" rx="4" ry="8" transform="rotate(72)" />
          <ellipse cx="0" cy="-10" rx="4" ry="8" transform="rotate(144)" />
          <ellipse cx="0" cy="-10" rx="4" ry="8" transform="rotate(216)" />
          <ellipse cx="0" cy="-10" rx="4" ry="8" transform="rotate(288)" />
        </g>
        <circle r="5.5" fill="var(--daisy-core)" />
      </g>
      <g class="front-accent flower-daisy" transform="translate(238 238) rotate(12)">
        <g fill="var(--daisy-petal)" stroke="var(--daisy-rim)" stroke-width="0.7">
          <ellipse cx="0" cy="-10" rx="4" ry="8" />
          <ellipse cx="0" cy="-10" rx="4" ry="8" transform="rotate(72)" />
          <ellipse cx="0" cy="-10" rx="4" ry="8" transform="rotate(144)" />
          <ellipse cx="0" cy="-10" rx="4" ry="8" transform="rotate(216)" />
          <ellipse cx="0" cy="-10" rx="4" ry="8" transform="rotate(288)" />
        </g>
        <circle r="5.5" fill="var(--daisy-core)" />
      </g>
      <g class="front-accent flower-rose" transform="translate(112 246) scale(.48) rotate(-16)">
        <path d="M0 -30 C18 -30 28 -15 22 0 C16 14 6 18 0 18 C-6 18 -16 14 -22 0 C-28 -15 -18 -30 0 -30 Z" fill="var(--rose-outer)" stroke="var(--rose-edge)" />
        <path d="M-12 -10 C-6 -24 14 -20 14 -5 C14 7 2 12 -8 8 C-16 4 -16 -4 -12 -10 Z" fill="var(--rose-mid)" />
        <path d="M-7 -7 C0 -15 10 -8 7 0 C4 7 -5 7 -7 2 Z" fill="var(--rose-inner)" />
      </g>
      <g class="front-accent flower-rose" transform="translate(208 246) scale(.48) rotate(16)">
        <path d="M0 -30 C18 -30 28 -15 22 0 C16 14 6 18 0 18 C-6 18 -16 14 -22 0 C-28 -15 -18 -30 0 -30 Z" fill="var(--rose-outer)" stroke="var(--rose-edge)" />
        <path d="M-12 -10 C-6 -24 14 -20 14 -5 C14 7 2 12 -8 8 C-16 4 -16 -4 -12 -10 Z" fill="var(--rose-mid)" />
        <path d="M-7 -7 C0 -15 10 -8 7 0 C4 7 -5 7 -7 2 Z" fill="var(--rose-inner)" />
      </g>
      <!-- Pita timbul + ekor melengkung -->
      <g class="bouquet-ribbon">
        <path d="M150 226 Q128 248 112 276 Q126 270 136 278 Q144 252 158 230 Z" fill="var(--accent)" />
        <path d="M170 226 Q192 248 208 276 Q194 270 184 278 Q176 252 162 230 Z" fill="var(--accent)" />
        <path d="M160 220 C138 202 114 210 120 228 C126 242 146 234 160 224 Z" fill="var(--accent)" stroke="rgba(255,255,255,0.45)" stroke-width="1" />
        <path d="M160 220 C182 202 206 210 200 228 C194 242 174 234 160 224 Z" fill="var(--accent)" stroke="rgba(255,255,255,0.45)" stroke-width="1" />
        <ellipse cx="160" cy="222" rx="10" ry="8" fill="var(--rose-highlight)" stroke="var(--accent)" stroke-width="1.8" />
      </g>
    </svg>`;
}

export function initSurprise(container, config) {
  if (!container || !config) return;

  const targetMs = new Date(config.targetIso).getTime();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const p2 = n => String(n).padStart(2, '0');

  const headlineText = config.headline || DEFAULT_SURPRISE_COPY.headline;
  const messageLines =
    Array.isArray(config.messages) && config.messages.length
      ? config.messages
      : DEFAULT_SURPRISE_COPY.messages;

  let sectionState = 'locked'; // 'locked' | 'ready' | 'seen'
  let countdownTimer = 0;
  let seqTimers = [];
  let typeTimer = 0;
  let overlayEl = null;
  let fxCanvas = null;
  let fxRaf = 0;
  let fxRunning = false;
  let fxParticles = [];
  let fxSparks = [];
  let fxLastBurst = 0;

  const isUnlocked = () => Number.isFinite(targetMs) && Date.now() >= targetMs;

  function clearSeq() {
    seqTimers.forEach(id => clearTimeout(id));
    seqTimers = [];
    clearInterval(typeTimer);
    typeTimer = 0;
  }

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    seqTimers.push(id);
    return id;
  }

  function getThemeColors() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#B5485F';
    const accent = hexToRgb(raw);
    if (isDark) {
      return [
        accent,
        [255, 204, 218],
        [255, 226, 178],
        [255, 168, 138],
        [232, 240, 255],
      ];
    }
    return [
      accent,
      [240, 138, 160],
      [245, 176, 112],
      [255, 212, 198],
      [216, 112, 147],
    ];
  }

  function resizeFx() {
    if (!fxCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    fxCanvas.width = Math.round(w * dpr);
    fxCanvas.height = Math.round(h * dpr);
    const ctx = fxCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnFirework(cx, cy, count = 34) {
    if (reducedMotion || !fxCanvas) return;
    const palette = getThemeColors();
    const baseRgb = palette[Math.floor(Math.random() * palette.length)];
    const altRgb = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 1.6 + Math.random() * 3.8;
      fxSparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.012 + Math.random() * 0.012,
        size: 1.8 + Math.random() * 2.6,
        rgb: i % 3 === 0 ? altRgb : baseRgb,
        twinkle: Math.random() * Math.PI * 2,
      });
    }
  }

  function spawnPetals(amount = 36, originY = -30) {
    if (reducedMotion || !fxCanvas) return;
    const palette = getThemeColors();
    const w = window.innerWidth;
    for (let i = 0; i < amount; i++) {
      fxParticles.push({
        x: Math.random() * w,
        y: originY - Math.random() * 180,
        size: 5 + Math.random() * 7.5,
        vy: 1.1 + Math.random() * 1.7,
        vx: (Math.random() - 0.5) * 1.2,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.02 + Math.random() * 0.025,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.06,
        alpha: 0.65 + Math.random() * 0.3,
        rgb: palette[Math.floor(Math.random() * palette.length)],
        shape: i % 4 === 0 ? 'spark' : 'petal',
      });
    }
    if (fxParticles.length > 90) fxParticles.splice(0, fxParticles.length - 90);
  }

  function startFxLoop() {
    if (reducedMotion || fxRunning || !fxCanvas) return;
    fxRunning = true;
    const ctx = fxCanvas.getContext('2d');
    const step = now => {
      if (!fxRunning || !fxCanvas) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Update & gambar kembang api / spark
      for (let i = fxSparks.length - 1; i >= 0; i--) {
        const s = fxSparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.968;
        s.vy = s.vy * 0.968 + 0.045;
        s.life -= s.decay;
        if (s.life <= 0) {
          fxSparks.splice(i, 1);
          continue;
        }
        const [r, g, b] = s.rgb;
        const glow = s.size * (2.6 + Math.sin(now * 0.02 + s.twinkle) * 0.5);
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glow);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(s.life * 0.95).toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${(s.life * 0.85).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, glow, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & gambar kelopak bunga jatuh
      for (let i = fxParticles.length - 1; i >= 0; i--) {
        const p = fxParticles[i];
        p.sway += p.swaySpeed;
        p.x += p.vx + Math.sin(p.sway) * 0.8;
        p.y += p.vy;
        p.angle += p.spin;
        if (p.y > h + 30) {
          fxParticles.splice(i, 1);
          continue;
        }
        const [r, g, b] = p.rgb;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${p.alpha.toFixed(3)})`;
        if (p.shape === 'spark') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.7);
          ctx.lineTo(p.size * 0.22, -p.size * 0.22);
          ctx.lineTo(p.size * 0.7, 0);
          ctx.lineTo(p.size * 0.22, p.size * 0.22);
          ctx.lineTo(0, p.size * 0.7);
          ctx.lineTo(-p.size * 0.22, p.size * 0.22);
          ctx.lineTo(-p.size * 0.7, 0);
          ctx.lineTo(-p.size * 0.22, -p.size * 0.22);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (fxSparks.length > 0 || fxParticles.length > 0) {
        fxRaf = requestAnimationFrame(step);
      } else {
        fxRunning = false;
      }
    };
    fxRaf = requestAnimationFrame(step);
  }

  function triggerCelebrationBurst() {
    if (reducedMotion || !fxCanvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const now = performance.now();
    if (now - fxLastBurst < 260) return;
    fxLastBurst = now;
    spawnFirework(w * (0.22 + Math.random() * 0.14), h * (0.2 + Math.random() * 0.16), 28);
    spawnFirework(w * (0.64 + Math.random() * 0.14), h * (0.18 + Math.random() * 0.16), 28);
    spawnFirework(w * 0.5, h * 0.24, 34);
    spawnPetals(32);
    startFxLoop();
  }

  function stopFx() {
    fxRunning = false;
    cancelAnimationFrame(fxRaf);
    fxParticles = [];
    fxSparks = [];
    if (fxCanvas) {
      const ctx = fxCanvas.getContext('2d');
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function openSurpriseVideo() {
    if (!isUnlocked()) return; // Guard ganda fail-closed
    openVideoModal(
      {
        src: config.src,
        category: 'Kejutan 6 Bulan',
        caption: config.title || headlineText,
        subtitle: config.subtitle || 'Untuk Nabil & Tsaniya · 26 Desember 2026',
        date: '2026-12-26',
      },
      {
        missingNote: `Letakkan file video kejutan di ${config.src} agar dapat diputar di sini.`,
      }
    );
  }

  function closeOverlay() {
    clearSeq();
    stopFx();
    window.removeEventListener('resize', resizeFx);
    document.removeEventListener('keydown', onOverlayKey);
    document.body.classList.remove('gift-overlay-open');
    if (overlayEl) {
      overlayEl.classList.remove('is-open');
      const el = overlayEl;
      overlayEl = null;
      fxCanvas = null;
      setTimeout(() => el.remove(), reducedMotion ? 0 : 340);
    }
  }

  function onOverlayKey(e) {
    if (e.key !== 'Escape') return;
    const modalEl = document.getElementById('modal');
    if (modalEl && modalEl.classList.contains('is-open')) return; // Biarkan modal video ditutup lebih dulu
    closeOverlay();
  }

  function launchGiftOverlay() {
    if (!isUnlocked()) return; // Guard ganda fail-closed
    if (overlayEl) closeOverlay();

    const el = document.createElement('div');
    el.className = 'gift-overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Kejutan 26 Desember 2026');

    el.innerHTML = `
      <canvas class="gift-fx-canvas" aria-hidden="true"></canvas>
      <button type="button" class="gift-close" data-close aria-label="Tutup kejutan">&times;</button>
      <div class="gift-inner">
        <!-- Fase 0: Kotak Kado 3D interaktif -->
        <div class="gift-stage" data-phase="gift">
          <div class="gift-scene" data-gift-scene>
            <div class="gift-box-3d" data-gift-box role="img" aria-label="Kado 3D spesial">
              <div class="gift-glow-core"></div>
              <div class="gift-face gift-front"><span class="rib-v"></span><span class="rib-h"></span></div>
              <div class="gift-face gift-back"><span class="rib-v"></span><span class="rib-h"></span></div>
              <div class="gift-face gift-left"><span class="rib-v"></span><span class="rib-h"></span></div>
              <div class="gift-face gift-right"><span class="rib-v"></span><span class="rib-h"></span></div>
              <div class="gift-face gift-bottom"></div>
              <div class="gift-lid">
                <div class="lid-top">
                  <span class="rib-v"></span><span class="rib-h"></span>
                  <div class="gift-bow">
                    <span class="bow-loop bow-l"></span>
                    <span class="bow-loop bow-r"></span>
                    <span class="bow-loop bow-bl"></span>
                    <span class="bow-loop bow-br"></span>
                    <span class="bow-knot"></span>
                  </div>
                </div>
                <div class="lid-side lid-f"></div>
                <div class="lid-side lid-b"></div>
                <div class="lid-side lid-l"></div>
                <div class="lid-side lid-r"></div>
              </div>
            </div>
          </div>
          <p class="gift-teaser">Ada hadiah kecil buat kamu hari ini…</p>
          <button type="button" class="btn gift-cta" data-open-gift>
            🎁 Buka Kado 3D
          </button>
        </div>

        <!-- Fase A–D: Buket 3D Berlapis + Judul Reveal + Typewriter + Video -->
        <div class="surprise-stage" data-phase="reveal" hidden>
          <button type="button" class="bouquet-3d-wrap" data-bouquet aria-label="Ketuk buket bunga 3D untuk mekar dan tabur kelopak">
            <div class="bouquet-3d" data-bouquet-3d>
              <div class="b-layer b-layer-back">
                ${buildBackWrapSvg()}
                ${buildFoliageSvg()}
                ${buildBabysBreathSvg()}
              </div>
              <div class="b-layer b-layer-mid">
                ${buildMidFlowersSvg()}
                ${buildHeroRosesSvg()}
              </div>
              <div class="b-layer b-layer-front">${buildFrontWrapSvg()}</div>
            </div>
            <span class="bouquet-tap-hint">Ketuk atau goyangkan buket bunga 3D</span>
          </button>

          <!-- Step B: Judul dengan reveal glow/sparkle sweep -->
          <h3 class="surprise-headline" data-headline>
            <span class="sparkle-star st-l" aria-hidden="true">✦</span>
            <span class="headline-text">${headlineText}</span>
            <span class="sparkle-star st-r" aria-hidden="true">✦</span>
          </h3>

          <!-- Step C: Typewriting 2 kalimat + penutup -->
          <div class="typewriter-card glass" data-type-card>
            <p class="tw-line" data-tw-0></p>
            <p class="tw-line tw-line-2" data-tw-1></p>
            <div class="tw-controls">
              <button type="button" class="chip" data-skip>Lewati</button>
              <button type="button" class="chip" data-replay hidden>↺ Ulangi</button>
            </div>
          </div>

          <!-- Step D: Reveal Video Kejutan -->
          <div class="video-reveal-wrap" data-video-wrap>
            <button type="button" class="btn video-cta" data-play-surprise>
              ▶ Lanjut ke Video
            </button>
          </div>
        </div>
      </div>`;

    document.body.appendChild(el);
    overlayEl = el;
    fxCanvas = el.querySelector('.gift-fx-canvas');
    resizeFx();
    window.addEventListener('resize', resizeFx, { passive: true });
    document.addEventListener('keydown', onOverlayKey);
    document.body.classList.add('gift-overlay-open');

    requestAnimationFrame(() => el.classList.add('is-open'));

    el.querySelector('[data-close]').addEventListener('click', closeOverlay);
    el.addEventListener('click', e => {
      if (e.target === el) closeOverlay();
    });

    // Parallax / tilt interaktif pada kotak kado 3D
    const giftScene = el.querySelector('[data-gift-scene]');
    const giftBox = el.querySelector('[data-gift-box]');
    giftScene.addEventListener('pointermove', e => {
      if (reducedMotion || giftBox.classList.contains('is-opening')) return;
      const r = giftScene.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      giftBox.style.setProperty('--rx', `${(-18 - ny * 22).toFixed(1)}deg`);
      giftBox.style.setProperty('--ry', `${(26 + nx * 36).toFixed(1)}deg`);
    });
    giftScene.addEventListener('pointerleave', () => {
      giftBox.style.removeProperty('--rx');
      giftBox.style.removeProperty('--ry');
    });

    // Klik kado / CTA "Buka Kado 3D" -> Jalankan Step A -> B -> C -> D berurutan
    const openBtn = el.querySelector('[data-open-gift]');
    const giftStage = el.querySelector('[data-phase="gift"]');
    const revealStage = el.querySelector('[data-phase="reveal"]');
    const bouquetWrap = el.querySelector('[data-bouquet]');
    const bouquet3d = el.querySelector('[data-bouquet-3d]');
    const headlineEl = el.querySelector('[data-headline]');
    const typeCard = el.querySelector('[data-type-card]');
    const tw0 = el.querySelector('[data-tw-0]');
    const tw1 = el.querySelector('[data-tw-1]');
    const skipBtn = el.querySelector('[data-skip]');
    const replayBtn = el.querySelector('[data-replay]');
    const videoWrap = el.querySelector('[data-video-wrap]');
    const playBtn = el.querySelector('[data-play-surprise]');

    let typingDone = false;
    let videoAutoOpened = false;

    function finishTyping(autoOpenVideo = false) {
      clearInterval(typeTimer);
      typeTimer = 0;
      typingDone = true;
      tw0.textContent = messageLines[0] || '';
      tw1.textContent = messageLines[1] || '';
      tw0.classList.remove('is-typing');
      tw1.classList.remove('is-typing');
      skipBtn.hidden = true;
      replayBtn.hidden = false;
      videoWrap.classList.add('is-visible');
      playBtn.textContent = '▶ Putar Video Kejutan';

      if (autoOpenVideo && !videoAutoOpened) {
        videoAutoOpened = true;
        later(() => {
          if (overlayEl && isUnlocked()) openSurpriseVideo();
        }, reducedMotion ? 100 : 1100);
      }
    }

    function runTypewriter(allowAutoVideo = true) {
      clearInterval(typeTimer);
      typingDone = false;
      tw0.textContent = '';
      tw1.textContent = '';
      skipBtn.hidden = false;
      replayBtn.hidden = true;
      typeCard.classList.add('is-visible');

      if (reducedMotion) {
        finishTyping(false);
        return;
      }

      const full0 = messageLines[0] || '';
      const full1 = messageLines[1] || '';
      let stage = 0;
      let idx = 0;
      let pauseTicks = 0;
      tw0.classList.add('is-typing');
      tw1.classList.remove('is-typing');

      typeTimer = setInterval(() => {
        if (stage === 0) {
          if (idx < full0.length) {
            tw0.textContent += full0[idx++];
          } else {
            tw0.classList.remove('is-typing');
            if (pauseTicks++ < 14) return;
            stage = 1;
            idx = 0;
            tw1.classList.add('is-typing');
          }
        } else {
          if (idx < full1.length) {
            tw1.textContent += full1[idx++];
          } else {
            finishTyping(allowAutoVideo);
          }
        }
      }, 28);
    }

    function pulseBouquet() {
      bouquetWrap.classList.remove('is-blooming');
      void bouquetWrap.offsetWidth;
      bouquetWrap.classList.add('is-blooming');
      triggerCelebrationBurst();
    }

    // Parallax 3D buket bunga
    bouquetWrap.addEventListener('pointermove', e => {
      if (reducedMotion) return;
      const r = bouquetWrap.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      bouquet3d.style.setProperty('--bx', `${(-ny * 18).toFixed(1)}deg`);
      bouquet3d.style.setProperty('--by', `${(nx * 24).toFixed(1)}deg`);
    });
    bouquetWrap.addEventListener('pointerleave', () => {
      bouquet3d.style.removeProperty('--bx');
      bouquet3d.style.removeProperty('--by');
    });
    bouquetWrap.addEventListener('click', pulseBouquet);

    skipBtn.addEventListener('click', () => finishTyping(false));
    replayBtn.addEventListener('click', () => runTypewriter(false));
    playBtn.addEventListener('click', () => {
      if (!isUnlocked()) return; // Guard ganda fail-closed
      videoAutoOpened = true;
      if (!typingDone) finishTyping(false);
      openSurpriseVideo();
    });

    const startOpenSequence = () => {
      if (!isUnlocked() || giftBox.classList.contains('is-opening')) return;
      openBtn.disabled = true;
      giftBox.classList.add('is-opening');
      triggerCelebrationBurst();

      const giftDelay = reducedMotion ? 0 : 720;
      later(() => {
        giftStage.hidden = true;
        revealStage.hidden = false;
        requestAnimationFrame(() => {
          revealStage.classList.add('is-visible');
          pulseBouquet();
        });

        // Step B: Munculkan judul "Happyy 184 days sayang🤍" setelah buket mulai mekar
        later(() => {
          headlineEl.classList.add('is-visible');
          if (!reducedMotion) {
            spawnFirework(window.innerWidth * 0.5, window.innerHeight * 0.34, 30);
            startFxLoop();
          }
        }, reducedMotion ? 0 : 950);

        // Step C: Typewriting 2 kalimat + penutup setelah judul selesai reveal
        later(() => {
          runTypewriter(true);
        }, reducedMotion ? 0 : 1950);
      }, giftDelay);
    };

    openBtn.addEventListener('click', startOpenSequence);
    giftBox.addEventListener('click', startOpenSequence);
  }

  function renderLocked() {
    sectionState = 'locked';
    // Fail-closed: tidak ada markup kado, buket, maupun tag/URL <video> sebelum 26 Des 2026 00:00 WIB
    container.className = 'surprise glass is-locked';
    container.innerHTML = `
      <div class="surprise-lock-badge" aria-hidden="true">🔒</div>
      <h3>Hadiah Masih Terkunci</h3>
      <p class="surprise-sub">Kado 3D, buket bunga berlapis, &amp; video kejutan hanya terbuka tepat pada <strong>26 Desember 2026 · 00:00 WIB</strong>.</p>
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
      clearInterval(countdownTimer);
      if (sectionState === 'locked') renderReady();
      return;
    }
    if (sectionState !== 'locked') return;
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
    sectionState = 'ready';
    container.className = 'surprise glass is-ready';
    container.innerHTML = `
      <div class="surprise-lock-badge is-open" aria-hidden="true">🎁</div>
      <h3>Waktunya Sudah Tiba!</h3>
      <p class="surprise-sub">Selamat 6 bulan bersama sayang! Ketuk tombol di bawah untuk membuka kado 3D, buket bunga berlapis, &amp; video kejutan.</p>
      <div class="surprise-actions surprise-actions-center">
        <button type="button" class="btn surprise-btn" data-launch-gift>
          🎁 Buka Kado 3D
        </button>
        <button type="button" class="chip" data-quick-video>
          ▶ Putar Video Kejutan
        </button>
      </div>`;

    container.querySelector('[data-launch-gift]').addEventListener('click', () => {
      if (!isUnlocked()) return; // Guard ganda fail-closed
      sectionState = 'seen';
      launchGiftOverlay();
    });
    container.querySelector('[data-quick-video]').addEventListener('click', () => {
      if (!isUnlocked()) return; // Guard ganda fail-closed
      openSurpriseVideo();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && fxRunning) {
      fxRunning = false;
      cancelAnimationFrame(fxRaf);
    } else if (!document.hidden && overlayEl && (fxSparks.length || fxParticles.length)) {
      startFxLoop();
    }
  });

  if (isUnlocked()) {
    renderReady();
  } else {
    renderLocked();
    updateCountdown();
    countdownTimer = setInterval(updateCountdown, 1000);
  }
}
