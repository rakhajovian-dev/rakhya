// Galeri kenangan berbentuk Folder 3D Liquid Glass per kategori + efek foto keluar (pop-out) + modal
import { openModal, fmtDate } from './modal.js';

export function initGallery(shelfEl, stageEl, categories, photos) {
  if (!shelfEl || !stageEl) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = null;
  let openTimer = 0;
  let closeTimer = 0;
  let lastFolderBtn = null;

  const indexedPhotos = photos.map((p, i) => ({ ...p, i }));
  const itemsFor = cat =>
    cat === 'Semua' ? indexedPhotos : indexedPhotos.filter(p => p.category === cat);

  const countLabel = n => `${n} foto`;

  // Render pratinjau kartu mini di dalam saku folder
  const renderPeeks = items => {
    const sample = items.slice(0, 3);
    if (!sample.length) {
      return `<span class="peek-card peek-empty" style="--p-rot:0deg;--p-x:0px;--p-y:0px;--p-i:0">📷</span>`;
    }
    const count = sample.length;
    return sample
      .map((p, idx) => {
        const offset = idx - (count - 1) / 2;
        const rot = offset * 8;
        const x = offset * 14;
        const y = Math.abs(offset) * 5;
        return `
          <span class="peek-card" style="--p-rot:${rot}deg;--p-x:${x}px;--p-y:${y}px;--p-i:${idx}" aria-hidden="true">
            <span class="peek-icon">${p.icon || '📷'}</span>
            <img src="${p.src}" alt="" loading="lazy" onerror="this.remove()">
          </span>`;
      })
      .join('');
  };

  const renderPolaroid = (p, n, globalDelayIdx = n) => `
    <button type="button" class="polaroid pop-out" data-i="${p.i}" style="--tilt:${(n % 2 ? 1 : -1) * (1 + (n % 3))}deg;--stagger:${Math.min(globalDelayIdx, 10) * 55}ms">
      <div class="photo">
        <span class="photo-icon" aria-hidden="true">${p.icon || '📷'}</span>
        <img src="${p.src}" alt="${p.caption}" loading="lazy" onerror="this.remove()">
      </div>
      <div class="cap">${p.caption}</div>
      <time>${fmtDate(p.date)}</time>
    </button>`;

  const renderShelf = () => {
    shelfEl.innerHTML = categories
      .map(cat => {
        const items = itemsFor(cat);
        const icon = cat === 'Semua' ? '✨' : (items[0]?.icon || '📁');
        const isCurrent = active === cat;
        return `
          <button
            type="button"
            class="folder-card${isCurrent ? ' is-active' : ''}"
            data-cat="${cat}"
            aria-expanded="${isCurrent}"
            aria-pressed="${isCurrent}"
            aria-controls="galleryStage"
          >
            <span class="folder-3d">
              <span class="folder-back" aria-hidden="true">
                <span class="folder-tab"></span>
              </span>
              <span class="folder-peek" aria-hidden="true">
                ${renderPeeks(items)}
              </span>
              <span class="folder-front">
                <span class="folder-front-top">
                  <span class="folder-emblem" aria-hidden="true">${icon}</span>
                  <span class="folder-count">${countLabel(items.length)}</span>
                </span>
                <span class="folder-label">${cat}</span>
                <span class="folder-hint">Ketuk untuk membuka</span>
              </span>
            </span>
          </button>`;
      })
      .join('');
  };

  const syncShelfState = () => {
    shelfEl.querySelectorAll('.folder-card').forEach(btn => {
      const isCurrent = btn.dataset.cat === active;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-expanded', String(isCurrent));
      btn.setAttribute('aria-pressed', String(isCurrent));
    });
  };

  const renderStage = cat => {
    const items = itemsFor(cat);
    const icon = cat === 'Semua' ? '✨' : (items[0]?.icon || '📁');
    let bodyHtml = '';

    if (!items.length) {
      bodyHtml = `<p class="gallery-empty glass">Belum ada kenangan di folder ini.</p>`;
    } else if (cat === 'Semua') {
      const groupNames = categories.filter(c => c !== 'Semua');
      const known = new Set(groupNames);
      const extraGroups = [...new Set(items.map(p => p.category).filter(c => !known.has(c)))];
      const allGroups = [...groupNames, ...extraGroups];
      let delayIdx = 0;

      bodyHtml = `<div class="gallery-groups">${allGroups
        .map(groupName => {
          const groupItems = items.filter(p => p.category === groupName);
          if (!groupItems.length) return '';
          const groupHtml = `
            <div class="gallery-group">
              <div class="gallery-group-head">
                <h3>${groupName}</h3>
                <span class="mood">${countLabel(groupItems.length)}</span>
              </div>
              <div class="polaroids">
                ${groupItems.map((p, n) => renderPolaroid(p, n, delayIdx++)).join('')}
              </div>
            </div>`;
          return groupHtml;
        })
        .join('')}</div>`;
    } else {
      bodyHtml = `<div class="polaroids">${items.map((p, n) => renderPolaroid(p, n, n)).join('')}</div>`;
    }

    stageEl.innerHTML = `
      <div class="stage-bar">
        <button type="button" class="folder-back-btn glass" data-back>
          <span aria-hidden="true">←</span> Kembali ke folder
        </button>
        <span class="stage-badge mood">${countLabel(items.length)}</span>
      </div>
      <button type="button" class="folder-hero glass" data-back aria-expanded="true" aria-label="Tutup folder ${cat}">
        <span class="mini-folder-3d" aria-hidden="true">
          <span class="mini-back"><span class="mini-tab"></span></span>
          <span class="mini-peek">${renderPeeks(items)}</span>
          <span class="mini-front"><span>${icon}</span></span>
        </span>
        <span class="folder-hero-text">
          <span class="folder-hero-kicker">Folder Terbuka</span>
          <strong class="folder-hero-title">${cat}</strong>
          <small class="folder-hero-sub">${countLabel(items.length)} · Ketuk header ini untuk menutup folder</small>
        </span>
      </button>
      <div class="stage-content">
        ${bodyHtml}
      </div>`;
  };

  const openFolder = (cat, triggerBtn) => {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    active = cat;
    lastFolderBtn = triggerBtn || shelfEl.querySelector(`[data-cat="${CSS.escape(cat)}"]`);
    syncShelfState();

    if (lastFolderBtn) lastFolderBtn.classList.add('is-opening');

    const reveal = () => {
      shelfEl.classList.add('is-hidden');
      shelfEl.hidden = true;
      if (lastFolderBtn) lastFolderBtn.classList.remove('is-opening');

      renderStage(cat);
      stageEl.hidden = false;
      stageEl.classList.remove('is-closing');
      requestAnimationFrame(() => {
        stageEl.classList.add('is-open');
        const backBtn = stageEl.querySelector('.folder-back-btn');
        if (backBtn) backBtn.focus({ preventScroll: true });
      });
    };

    if (reducedMotion) {
      reveal();
    } else {
      openTimer = setTimeout(reveal, 220);
    }
  };

  const closeFolder = () => {
    if (active === null) return;
    clearTimeout(openTimer);
    clearTimeout(closeTimer);

    const prevBtn = lastFolderBtn;
    active = null;
    stageEl.classList.remove('is-open');
    stageEl.classList.add('is-closing');

    const finish = () => {
      stageEl.hidden = true;
      stageEl.classList.remove('is-closing');
      stageEl.innerHTML = '';

      shelfEl.hidden = false;
      // Pastikan folder card langsung tampil rapi (tidak tersangkut reveal opacity 0)
      shelfEl.querySelectorAll('.folder-card').forEach(card => card.classList.add('in'));
      syncShelfState();
      requestAnimationFrame(() => {
        shelfEl.classList.remove('is-hidden');
        if (prevBtn && typeof prevBtn.focus === 'function') {
          prevBtn.focus({ preventScroll: true });
        }
      });
    };

    if (reducedMotion) {
      finish();
    } else {
      closeTimer = setTimeout(finish, 240);
    }
  };

  shelfEl.addEventListener('click', e => {
    const btn = e.target.closest('.folder-card');
    if (!btn) return;
    const cat = btn.dataset.cat;
    if (active === cat) closeFolder();
    else openFolder(cat, btn);
  });

  stageEl.addEventListener('click', e => {
    if (e.target.closest('[data-back]')) {
      closeFolder();
      return;
    }
    const card = e.target.closest('.polaroid');
    if (!card) return;
    const p = photos[card.dataset.i];
    openModal(
      `<div class="modal-media">
         <span class="photo-icon" aria-hidden="true">${p.icon || '📷'}</span>
         <img src="${p.src}" alt="${p.caption}" onerror="this.remove()">
       </div>
       <div class="modal-meta-row">
         <span class="mood">${p.category}</span>
         <time class="modal-date">${fmtDate(p.date)}</time>
       </div>
       <h3 id="modalTitle">${p.caption}</h3>
       <p class="modal-caption">Momen yang tersimpan dalam bab ${p.category.toLowerCase()} — ${fmtDate(p.date)}.</p>`,
      { variant: 'gallery', labelledBy: 'modalTitle' }
    );
  });

  // Tekan Escape saat folder terbuka & modal sedang tertutup untuk kembali ke rak folder
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || active === null) return;
    const modalEl = document.getElementById('modal');
    if (modalEl && modalEl.classList.contains('is-open')) return;
    closeFolder();
  });

  renderShelf();
}
