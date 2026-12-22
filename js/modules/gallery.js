// Galeri Foto & Galeri Video dengan tab pemisah, Folder 3D Liquid Glass, pop-out, & preview proporsional
import { fmtDate } from './modal.js';
import { openPhotoModal, openVideoModal } from './videoPlayerModal.js';

const safeSrc = path => encodeURI(path);

export function initGallery(tabsEl, shelfEl, stageEl, { photoFolders, photoItems, videoFolders, videoItems }) {
  if (!tabsEl || !shelfEl || !stageEl) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mediaMode = 'photo'; // 'photo' | 'video'
  let active = null;
  let openTimer = 0;
  let closeTimer = 0;
  let switchModeTimer = 0;
  let lastFolderBtn = null;

  const getData = () =>
    mediaMode === 'photo'
      ? { folders: photoFolders, items: photoItems.map((p, i) => ({ ...p, i })), unit: 'foto' }
      : { folders: videoFolders, items: videoItems.map((v, i) => ({ ...v, i })), unit: 'video' };

  const itemsFor = (cat, items) => (cat === 'Semua' ? items : items.filter(x => x.category === cat));
  const countLabel = (n, unit) => `${n} ${unit}`;

  // Render tab pemisah Galeri Foto vs Galeri Video
  const renderTabs = () => {
    tabsEl.innerHTML = `
      <button type="button" role="tab" class="media-tab" data-media="photo" aria-selected="${mediaMode === 'photo'}">
        <span aria-hidden="true">🖼️</span> Galeri Foto
        <span class="tab-count">${photoItems.length}</span>
      </button>
      <button type="button" role="tab" class="media-tab" data-media="video" aria-selected="${mediaMode === 'video'}">
        <span aria-hidden="true">🎬</span> Galeri Video
        <span class="tab-count">${videoItems.length}</span>
      </button>`;
  };

  // Render pratinjau kartu mini di dalam saku folder 3D
  const renderPeeks = (subset, isVideo) => {
    const sample = subset.slice(0, 3);
    if (!sample.length) {
      return `<span class="peek-card" style="--p-rot:0deg;--p-x:0px;--p-y:0px;--p-i:0" aria-hidden="true"><span class="peek-icon">${isVideo ? '🎬' : '📷'}</span></span>`;
    }
    const count = sample.length;
    return sample
      .map((item, idx) => {
        const offset = idx - (count - 1) / 2;
        const rot = offset * 8;
        const x = offset * 14;
        const y = Math.abs(offset) * 5;
        if (isVideo) {
          return `
            <span class="peek-card peek-video" style="--p-rot:${rot}deg;--p-x:${x}px;--p-y:${y}px;--p-i:${idx}" aria-hidden="true">
              <span class="peek-icon">${item.icon || '🎬'}</span>
              <span class="peek-play">▶</span>
            </span>`;
        }
        return `
          <span class="peek-card" style="--p-rot:${rot}deg;--p-x:${x}px;--p-y:${y}px;--p-i:${idx}" aria-hidden="true">
            <span class="peek-icon">${item.icon || '📷'}</span>
            <img src="${safeSrc(item.src)}" alt="" loading="lazy" onerror="this.remove()">
          </span>`;
      })
      .join('');
  };

  const renderCard = (item, n, delayIdx, isVideo) => {
    const tilt = (n % 2 ? 1 : -1) * (1 + (n % 3));
    const stagger = Math.min(delayIdx, 12) * 45;
    if (isVideo) {
      return `
        <button type="button" class="polaroid video-card pop-out" data-i="${item.i}" data-kind="video" style="--tilt:${tilt}deg;--stagger:${stagger}ms">
          <div class="photo video-thumb">
            <span class="photo-icon" aria-hidden="true">${item.icon || '🎬'}</span>
            <video src="${safeSrc(item.src)}#t=0.4" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video>
            <span class="play-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><polygon points="6,4 20,12 6,20"></polygon></svg>
            </span>
          </div>
          <div class="cap">${item.caption}</div>
          <time>${fmtDate(item.date)}</time>
        </button>`;
    }
    return `
      <button type="button" class="polaroid pop-out" data-i="${item.i}" data-kind="photo" style="--tilt:${tilt}deg;--stagger:${stagger}ms">
        <div class="photo">
          <span class="photo-icon" aria-hidden="true">${item.icon || '📷'}</span>
          <img src="${safeSrc(item.src)}" alt="${item.caption}" loading="lazy" onerror="this.remove()">
        </div>
        <div class="cap">${item.caption}</div>
        <time>${fmtDate(item.date)}</time>
      </button>`;
  };

  const renderShelf = (markIn = false) => {
    const { folders, items, unit } = getData();
    const isVideo = mediaMode === 'video';
    shelfEl.innerHTML = folders
      .map(cat => {
        const subset = itemsFor(cat, items);
        const icon = cat === 'Semua' ? (isVideo ? '🎞️' : '✨') : (subset[0]?.icon || (isVideo ? '🎬' : '📁'));
        const isCurrent = active === cat;
        return `
          <button
            type="button"
            class="folder-card${isCurrent ? ' is-active' : ''}${markIn ? ' in' : ''}"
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
                ${renderPeeks(subset, isVideo)}
              </span>
              <span class="folder-front">
                <span class="folder-front-top">
                  <span class="folder-emblem" aria-hidden="true">${icon}</span>
                  <span class="folder-count">${countLabel(subset.length, unit)}</span>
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
    const { folders, items, unit } = getData();
    const isVideo = mediaMode === 'video';
    const subset = itemsFor(cat, items);
    const icon = cat === 'Semua' ? (isVideo ? '🎞️' : '✨') : (subset[0]?.icon || (isVideo ? '🎬' : '📁'));
    let bodyHtml = '';

    if (!subset.length) {
      bodyHtml = `<p class="gallery-empty glass">Belum ada ${unit} di folder ini.</p>`;
    } else if (cat === 'Semua') {
      const groupNames = folders.filter(c => c !== 'Semua');
      const known = new Set(groupNames);
      const extraGroups = [...new Set(subset.map(x => x.category).filter(c => !known.has(c)))];
      const allGroups = [...groupNames, ...extraGroups];
      let delayIdx = 0;

      bodyHtml = `<div class="gallery-groups">${allGroups
        .map(groupName => {
          const groupItems = subset.filter(x => x.category === groupName);
          if (!groupItems.length) return '';
          return `
            <div class="gallery-group">
              <div class="gallery-group-head">
                <h3>${groupName}</h3>
                <span class="mood">${countLabel(groupItems.length, unit)}</span>
              </div>
              <div class="polaroids">
                ${groupItems.map((item, n) => renderCard(item, n, delayIdx++, isVideo)).join('')}
              </div>
            </div>`;
        })
        .join('')}</div>`;
    } else {
      bodyHtml = `<div class="polaroids">${subset.map((item, n) => renderCard(item, n, n, isVideo)).join('')}</div>`;
    }

    stageEl.innerHTML = `
      <div class="stage-bar">
        <button type="button" class="folder-back-btn glass" data-back>
          <span aria-hidden="true">←</span> Kembali ke folder
        </button>
        <span class="stage-badge mood">${countLabel(subset.length, unit)}</span>
      </div>
      <button type="button" class="folder-hero glass" data-back aria-expanded="true" aria-label="Tutup folder ${cat}">
        <span class="mini-folder-3d" aria-hidden="true">
          <span class="mini-back"><span class="mini-tab"></span></span>
          <span class="mini-peek">${renderPeeks(subset, isVideo)}</span>
          <span class="mini-front"><span>${icon}</span></span>
        </span>
        <span class="folder-hero-text">
          <span class="folder-hero-kicker">${isVideo ? 'Folder Video Terbuka' : 'Folder Foto Terbuka'}</span>
          <strong class="folder-hero-title">${cat}</strong>
          <small class="folder-hero-sub">${countLabel(subset.length, unit)} · Ketuk header ini untuk menutup folder</small>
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

    if (reducedMotion) reveal();
    else openTimer = setTimeout(reveal, 200);
  };

  const closeFolder = (restoreFocus = true) => {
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
      shelfEl.querySelectorAll('.folder-card').forEach(card => card.classList.add('in'));
      syncShelfState();
      requestAnimationFrame(() => {
        shelfEl.classList.remove('is-hidden');
        if (restoreFocus && prevBtn && typeof prevBtn.focus === 'function') {
          prevBtn.focus({ preventScroll: true });
        }
      });
    };

    if (reducedMotion) finish();
    else closeTimer = setTimeout(finish, 220);
  };

  // Ganti tab Galeri Foto <-> Galeri Video
  tabsEl.addEventListener('click', e => {
    const tab = e.target.closest('[data-media]');
    if (!tab || tab.dataset.media === mediaMode) return;
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    clearTimeout(switchModeTimer);

    mediaMode = tab.dataset.media;
    active = null;
    tabsEl.querySelectorAll('[data-media]').forEach(t =>
      t.setAttribute('aria-selected', String(t === tab))
    );

    stageEl.classList.remove('is-open', 'is-closing');
    stageEl.hidden = true;
    stageEl.innerHTML = '';

    shelfEl.hidden = false;
    shelfEl.classList.add('is-hidden');
    const apply = () => {
      renderShelf(true);
      requestAnimationFrame(() => shelfEl.classList.remove('is-hidden'));
    };
    if (reducedMotion) apply();
    else switchModeTimer = setTimeout(apply, 160);
  });

  shelfEl.addEventListener('click', e => {
    const btn = e.target.closest('.folder-card');
    if (!btn) return;
    const cat = btn.dataset.cat;
    if (active === cat) closeFolder(true);
    else openFolder(cat, btn);
  });

  stageEl.addEventListener('click', e => {
    if (e.target.closest('[data-back]')) {
      closeFolder(true);
      return;
    }
    const card = e.target.closest('.polaroid');
    if (!card) return;
    const idx = Number(card.dataset.i);
    if (card.dataset.kind === 'video') {
      openVideoModal(videoItems[idx]);
    } else {
      openPhotoModal(photoItems[idx]);
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || active === null) return;
    const modalEl = document.getElementById('modal');
    if (modalEl && modalEl.classList.contains('is-open')) return;
    closeFolder(true);
  });

  renderTabs();
  renderShelf(false);
}
