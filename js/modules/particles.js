// Background partikel dinamis (canvas ringan, mengikuti warna tema aktif & interaksi kursor)
import { hexToRgb } from '../data/themeSchedule.js';

export function initParticles(canvas) {
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let raf = 0;
  let running = true;
  let particles = [];
  let isDark = document.documentElement.dataset.theme === 'dark';

  // Interpolasi palet agar transisi tema terasa lembut dan organik
  let currentColors = [
    [181, 72, 95],
    [232, 137, 158],
    [244, 176, 188],
    [255, 209, 220],
  ];
  let targetColors = currentColors.map(c => [...c]);

  const pointer = { x: 0, y: 0, active: false };
  const lerp = (a, b, t) => a + (b - a) * t;

  function applyPalette(detail) {
    if (!detail) return;
    isDark = detail.mode === 'dark';
    const next = (detail.particles || [detail.accent]).map(c =>
      typeof c === 'string' ? hexToRgb(c) : c
    );
    if (next.length) {
      targetColors = Array.from({ length: 4 }, (_, i) => [...next[i % next.length]]);
    }
    if (reducedMotion) drawStatic();
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const desiredCount = Math.max(24, Math.min(58, Math.round((width * height) / 28000)));
    if (particles.length === 0) {
      particles = Array.from({ length: desiredCount }, createParticle);
    } else if (particles.length < desiredCount) {
      for (let i = particles.length; i < desiredCount; i++) particles.push(createParticle());
    } else if (particles.length > desiredCount) {
      particles.length = desiredCount;
    }

    if (reducedMotion) drawStatic();
  }

  function createParticle() {
    const type = Math.random() < 0.22 ? 'petal' : 'orb';
    const size = type === 'petal' ? 3.8 + Math.random() * 4.2 : 1.8 + Math.random() * 3.8;
    return {
      x: Math.random() * Math.max(width, 320),
      y: Math.random() * Math.max(height, 320),
      vx: (Math.random() - 0.5) * 0.32,
      vy: -0.08 - Math.random() * 0.26,
      size,
      baseAlpha: type === 'petal' ? 0.22 + Math.random() * 0.24 : 0.2 + Math.random() * 0.32,
      phase: Math.random() * Math.PI * 2,
      drift: 0.4 + Math.random() * 0.9,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.008,
      colorIdx: Math.floor(Math.random() * 4),
      type,
    };
  }

  function drawParticle(p, rgb, alpha) {
    const [r, g, b] = rgb;
    if (p.type === 'petal') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.8);
    grad.addColorStop(0, `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${alpha.toFixed(3)})`);
    grad.addColorStop(0.5, `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${(alpha * 0.32).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStatic() {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      const rgb = targetColors[p.colorIdx % targetColors.length];
      const alpha = p.baseAlpha * (isDark ? 0.95 : 0.72);
      drawParticle(p, rgb, alpha);
    }
  }

  function frame(now) {
    if (!running) return;
    const t = now * 0.001;

    // Interpolasi warna tema secara halus
    for (let i = 0; i < currentColors.length; i++) {
      for (let c = 0; c < 3; c++) {
        currentColors[i][c] = lerp(currentColors[i][c], targetColors[i][c], 0.035);
      }
    }

    ctx.clearRect(0, 0, width, height);

    const accentRgb = currentColors[0];
    const linkDist = width < 640 ? 90 : 120;
    const linkDistSq = linkDist * linkDist;

    // Garis penghubung sangat halus antar partikel yang berdekatan
    ctx.lineWidth = 0.8;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < linkDistSq) {
          const strength = 1 - Math.sqrt(dSq) / linkDist;
          const alpha = strength * (isDark ? 0.14 : 0.09);
          ctx.strokeStyle = `rgba(${accentRgb[0] | 0}, ${accentRgb[1] | 0}, ${accentRgb[2] | 0}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (const p of particles) {
      // Gerakan melayang organik
      p.x += p.vx + Math.sin(t * p.drift + p.phase) * 0.18;
      p.y += p.vy;
      p.angle += p.spin;

      // Interaksi halus dengan kursor
      if (pointer.active) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distSq = dx * dx + dy * dy;
        const radius = 135;
        if (distSq < radius * radius && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / radius) * 0.65;
          p.x += (dx / dist) * force;
          p.y += (dy / dist) * force;
        }
      }

      // Wrap lembut di tepi layar
      const pad = 28;
      if (p.y < -pad) {
        p.y = height + pad;
        p.x = Math.random() * width;
      }
      if (p.x < -pad) p.x = width + pad;
      if (p.x > width + pad) p.x = -pad;

      const twinkle = 0.78 + 0.22 * Math.sin(t * 1.4 + p.phase);
      const alpha = p.baseAlpha * twinkle * (isDark ? 1.0 : 0.78);
      drawParticle(p, currentColors[p.colorIdx % currentColors.length], alpha);
    }

    raf = requestAnimationFrame(frame);
  }

  // Dengarkan perubahan tema dari clockQuotesBg.js
  window.addEventListener('themechange', e => applyPalette(e.detail));

  // Interaksi kursor ringan (mati otomatis saat kursor keluar layar)
  window.addEventListener(
    'pointermove',
    e => {
      if (e.pointerType === 'touch') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    },
    { passive: true }
  );
  window.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (reducedMotion) return;
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
    } else if (!running) {
      running = true;
      raf = requestAnimationFrame(frame);
    }
  });

  resize();
  if (!reducedMotion) {
    raf = requestAnimationFrame(frame);
  }
}
