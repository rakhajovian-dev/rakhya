// Helper modal preview foto (auto orientasi) & Custom Liquid Glass Video Player
import { openModal, fmtDate } from './modal.js';

const fmtTime = s => {
  if (!isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
};

const safeSrc = path => encodeURI(path);

export function openPhotoModal(item) {
  const src = safeSrc(item.src);
  const dateHtml = item.date ? `<time class="modal-date">${fmtDate(item.date)}</time>` : '';

  openModal(
    `<div class="modal-media-photo">
       <span class="photo-icon" aria-hidden="true">${item.icon || '📷'}</span>
       <img src="${src}" alt="${item.caption}" data-photo>
     </div>
     <div class="modal-meta-row">
       <span class="mood">${item.category}</span>
       ${dateHtml}
     </div>
     <h3 id="modalTitle">${item.caption}</h3>`,
    {
      variant: 'photo',
      labelledBy: 'modalTitle',
      onMount: ({ card, body }) => {
        const img = body.querySelector('[data-photo]');
        if (!img) return;
        const applyOrientation = () => {
          if (!img.naturalWidth || !img.naturalHeight) return;
          const isPortrait = img.naturalHeight > img.naturalWidth;
          card.classList.toggle('is-portrait', isPortrait);
          card.classList.toggle('is-landscape', !isPortrait);
          const wrap = body.querySelector('.modal-media-photo');
          if (wrap) wrap.classList.add('is-loaded');
        };
        img.addEventListener('load', applyOrientation, { once: true });
        img.addEventListener('error', () => img.remove(), { once: true });
        if (img.complete && img.naturalWidth > 0) applyOrientation();
      },
    }
  );
}

export function openVideoModal(item, { missingNote = '' } = {}) {
  const src = safeSrc(item.src);
  const dateHtml = item.date ? `<time class="modal-date">${fmtDate(item.date)}</time>` : '';
  let videoEl = null;

  openModal(
    `<div class="video-player" data-player>
       <div class="video-frame" data-frame>
         <video src="${src}" playsinline preload="metadata" data-video></video>
         <button type="button" class="video-big-play" data-bigplay aria-label="Putar video">
           <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"></polygon></svg>
         </button>
         <div class="video-fallback" data-fallback hidden>
           <span class="photo-icon" aria-hidden="true">🎬</span>
           <p>${missingNote || 'Video belum dapat diputar atau file tidak ditemukan.'}</p>
         </div>
       </div>
       <div class="video-controls" data-controls>
         <button type="button" class="vbtn" data-toggle aria-label="Putar">
           <svg class="ic-play" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"></polygon></svg>
           <svg class="ic-pause" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>
         </button>
         <span class="vtime" data-now>0:00</span>
         <input type="range" class="vseek" min="0" max="1000" value="0" data-seek aria-label="Posisi video">
         <span class="vtime" data-dur>0:00</span>
         <button type="button" class="vbtn" data-mute aria-label="Bisukan suara" aria-pressed="false">
           <svg class="ic-vol" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>
           <svg class="ic-muted" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>
         </button>
         <input type="range" class="vvol" min="0" max="1" step="0.02" value="0.9" data-vol aria-label="Volume video">
       </div>
     </div>
     <div class="modal-meta-row">
       <span class="mood">${item.category || 'Video'}</span>
       ${dateHtml}
     </div>
     <h3 id="modalTitle">${item.caption || item.title}</h3>
     ${item.subtitle ? `<p class="modal-caption">${item.subtitle}</p>` : ''}`,
    {
      variant: 'video',
      labelledBy: 'modalTitle',
      onMount: ({ card, body }) => {
        const player = body.querySelector('[data-player]');
        videoEl = body.querySelector('[data-video]');
        const bigPlay = body.querySelector('[data-bigplay]');
        const toggleBtn = body.querySelector('[data-toggle]');
        const muteBtn = body.querySelector('[data-mute]');
        const seek = body.querySelector('[data-seek]');
        const vol = body.querySelector('[data-vol]');
        const nowEl = body.querySelector('[data-now]');
        const durEl = body.querySelector('[data-dur]');
        const fallback = body.querySelector('[data-fallback]');
        const controls = body.querySelector('[data-controls]');

        if (!videoEl) return;
        let seeking = false;
        videoEl.volume = 0.9;

        const updateSeekFill = () => {
          const pct = (Number(seek.value) / Number(seek.max)) * 100;
          seek.style.setProperty('--fill', `${pct}%`);
        };
        const updateVolFill = () => {
          const pct = (videoEl.muted ? 0 : videoEl.volume) * 100;
          vol.style.setProperty('--fill', `${pct}%`);
        };
        const syncPlayUI = () => {
          const playing = !videoEl.paused && !videoEl.ended;
          player.classList.toggle('is-playing', playing);
          toggleBtn.setAttribute('aria-label', playing ? 'Jeda' : 'Putar');
        };
        const syncMuteUI = () => {
          const muted = videoEl.muted || videoEl.volume === 0;
          player.classList.toggle('is-muted', muted);
          muteBtn.setAttribute('aria-pressed', String(muted));
          muteBtn.setAttribute('aria-label', muted ? 'Nyalakan suara' : 'Bisukan suara');
          updateVolFill();
        };

        const togglePlay = () => {
          if (videoEl.error || !fallback.hidden) return;
          if (videoEl.paused || videoEl.ended) videoEl.play().catch(() => {});
          else videoEl.pause();
        };

        videoEl.addEventListener('loadedmetadata', () => {
          durEl.textContent = fmtTime(videoEl.duration);
          const isPortrait = videoEl.videoHeight > videoEl.videoWidth;
          card.classList.toggle('is-portrait', isPortrait);
          card.classList.toggle('is-landscape', !isPortrait);
        });
        videoEl.addEventListener('timeupdate', () => {
          if (seeking || !videoEl.duration) return;
          seek.value = Math.round((videoEl.currentTime / videoEl.duration) * 1000);
          nowEl.textContent = fmtTime(videoEl.currentTime);
          updateSeekFill();
        });
        videoEl.addEventListener('play', syncPlayUI);
        videoEl.addEventListener('pause', syncPlayUI);
        videoEl.addEventListener('ended', () => {
          syncPlayUI();
          seek.value = 1000;
          updateSeekFill();
        });
        videoEl.addEventListener('error', () => {
          fallback.hidden = false;
          bigPlay.hidden = true;
          controls.classList.add('is-disabled');
        });
        videoEl.addEventListener('click', togglePlay);

        bigPlay.addEventListener('click', togglePlay);
        toggleBtn.addEventListener('click', togglePlay);

        seek.addEventListener('input', () => {
          seeking = true;
          updateSeekFill();
          if (videoEl.duration) {
            nowEl.textContent = fmtTime((Number(seek.value) / 1000) * videoEl.duration);
          }
        });
        seek.addEventListener('change', () => {
          if (videoEl.duration) {
            videoEl.currentTime = (Number(seek.value) / 1000) * videoEl.duration;
          }
          seeking = false;
        });

        muteBtn.addEventListener('click', () => {
          videoEl.muted = !videoEl.muted;
          if (!videoEl.muted && videoEl.volume === 0) {
            videoEl.volume = 0.5;
            vol.value = '0.5';
          }
          syncMuteUI();
        });
        vol.addEventListener('input', () => {
          videoEl.volume = Number(vol.value);
          videoEl.muted = videoEl.volume === 0;
          syncMuteUI();
        });

        updateSeekFill();
        syncMuteUI();
        syncPlayUI();
      },
      onClose: () => {
        if (videoEl) {
          videoEl.pause();
          videoEl.removeAttribute('src');
          videoEl.load();
          videoEl = null;
        }
      },
    }
  );
}
