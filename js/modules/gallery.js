// Galeri polaroid dengan filter + lightbox
import { openModal, fmtDate } from './modal.js';

export function initGallery(filtersEl, gridEl, categories, photos) {
  let active = 'Semua';
  const draw = () => {
    filtersEl.innerHTML = categories.map(c =>
      `<button class="chip" aria-pressed="${c === active}" data-cat="${c}">${c}</button>`).join('');
    const list = photos.map((p, i) => ({ ...p, i })).filter(p => active === 'Semua' || p.category === active);
    gridEl.innerHTML = list.map((p, n) => `
      <button class="polaroid" data-i="${p.i}" style="--tilt:${(n % 2 ? 1 : -1) * (1 + (n % 3))}deg">
        <div class="photo">${p.icon || '📷'}<img src="${p.src}" alt="${p.caption}" loading="lazy" onerror="this.remove()"></div>
        <div class="cap">${p.caption}</div><time>${fmtDate(p.date)}</time>
      </button>`).join('');
  };
  filtersEl.addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (b) { active = b.dataset.cat; draw(); }
  });
  gridEl.addEventListener('click', e => {
    const b = e.target.closest('.polaroid'); if (!b) return;
    const p = photos[b.dataset.i];
    openModal(`<img src="${p.src}" alt="${p.caption}" onerror="this.remove()"><h3>${p.caption}</h3><p>${fmtDate(p.date)} · ${p.category}</p>`);
  });
  draw();
}
