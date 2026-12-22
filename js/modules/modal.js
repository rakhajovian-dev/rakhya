// Modal bersama untuk lightbox foto, custom video player, & baca jurnal
const backdrop = document.getElementById('modal');
const card = backdrop.querySelector('.modal-card');
const body = document.getElementById('modalBody');
const closeBtn = backdrop.querySelector('.modal-close');

let lastFocused = null;
let isOpen = false;
let clearTimer = 0;
let onCloseCb = null;

function onKeyDown(e) {
  if (e.key === 'Escape' && isOpen) closeModal();
}

export function openModal(html, { variant = 'default', labelledBy = '', onMount = null, onClose = null } = {}) {
  clearTimeout(clearTimer);
  // Jalankan cleanup modal sebelumnya jika diganti langsung
  if (typeof onCloseCb === 'function') {
    onCloseCb();
    onCloseCb = null;
  }

  lastFocused = document.activeElement;
  body.innerHTML = html;
  card.dataset.variant = variant;
  card.classList.remove('is-portrait', 'is-landscape');
  if (labelledBy) backdrop.setAttribute('aria-labelledby', labelledBy);
  else backdrop.removeAttribute('aria-labelledby');
  card.scrollTop = 0;
  onCloseCb = onClose;

  if (!isOpen) {
    isOpen = true;
    document.body.classList.add('modal-open');
    document.addEventListener('keydown', onKeyDown);
  }
  backdrop.setAttribute('aria-hidden', 'false');

  if (typeof onMount === 'function') {
    onMount({ backdrop, card, body, closeBtn });
  }

  requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    closeBtn.focus({ preventScroll: true });
  });
}

export function closeModal() {
  if (!isOpen) return;
  isOpen = false;
  if (typeof onCloseCb === 'function') {
    onCloseCb();
    onCloseCb = null;
  }
  backdrop.classList.remove('is-open');
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', onKeyDown);
  clearTimer = setTimeout(() => {
    if (!isOpen) {
      body.innerHTML = '';
      card.classList.remove('is-portrait', 'is-landscape');
    }
  }, 400);
  if (lastFocused && typeof lastFocused.focus === 'function') {
    lastFocused.focus({ preventScroll: true });
  }
}

closeBtn.addEventListener('click', closeModal);
backdrop.addEventListener('click', e => {
  if (e.target === backdrop) closeModal();
});

export const fmtDate = d =>
  new Date(d + 'T00:00:00').toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
