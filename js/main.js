// Titik masuk: menyambungkan data ke tiap modul
import { photoFolders, photoItems, videoFolders, videoItems, surpriseConfig } from './data/galleryData.js';
import { entries } from './data/journalData.js';
import { tracks } from './data/playlistData.js';
import { initCounter, initTimeline } from './modules/timeline.js';
import { initGallery } from './modules/gallery.js';
import { initJournal } from './modules/journal.js';
import { initMusicPlayer } from './modules/musicPlayer.js';
import { initClockQuotesBg } from './modules/clockQuotesBg.js';
import { initParticles } from './modules/particles.js';
import { initSurprise } from './modules/surprise.js';

const $ = id => document.getElementById(id);

// Inisialisasi partikel lebih dulu agar langsung menerima event 'themechange'
initParticles($('bgParticles'));

initCounter($('counter'));
initTimeline($('timeline'));
initGallery($('galleryMediaTabs'), $('galleryShelf'), $('galleryStage'), {
  photoFolders,
  photoItems,
  videoFolders,
  videoItems,
});
initJournal($('journalList'), entries);
initMusicPlayer($('player'), tracks);
initSurprise($('surpriseCard'), {
  ...surpriseConfig,
  headline: 'Happyy 184 days sayang🤍',
  messages: [
    'Terima kasih ya sayang sudah bertahan, saling jaga, dan bikin hari-hari terasa lebih hangat dari awal kita kenal sampai enam bulan ini.',
    'Harapanku ke depannya, semoga kita makin dewasa, makin saling mengerti, dan selalu dikuatkan buat mewujudkan semua rencana kita berdua—loveee uuuu sayanggggg.',
  ],
});
initClockQuotesBg($('clockCard'), $('quoteCard'), $('themeToggle'), $('heroClock'), $('heroDate'));

// Tandai menu aktif sesuai bagian yang terlihat + scroll halus tab aktif di mobile
const links = [...document.querySelectorAll('.nav a')];
const navLinksWrap = document.querySelector('.nav-links');
const io = new IntersectionObserver(
  es =>
    es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => {
        const active = a.hash === '#' + e.target.id;
        a.classList.toggle('active', active);
        if (active && navLinksWrap && navLinksWrap.scrollWidth > navLinksWrap.clientWidth) {
          const left = a.offsetLeft - (navLinksWrap.clientWidth - a.offsetWidth) / 2;
          navLinksWrap.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
        }
      });
    }),
  { rootMargin: '-45% 0px -50% 0px' }
);
document.querySelectorAll('main section').forEach(s => io.observe(s));

// Animasi masuk bertahap: tiap elemen muncul sekali saat terlihat
const revealSel = 'section > h2, .lead, .today > *, .phase, .media-tabs, .folder-card, .jcard, .player, .surprise';
document.querySelectorAll(revealSel).forEach(el => {
  el.classList.add('reveal');
  el.style.setProperty('--d', ([...el.parentElement.children].indexOf(el) % 6) * 0.07 + 's');
});
const ro = new IntersectionObserver(
  (es, o) =>
    es.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        o.unobserve(e.target);
      }
    }),
  { threshold: 0.1, rootMargin: '0px 0px -5% 0px' }
);
document.querySelectorAll('.reveal').forEach(el => ro.observe(el));

// Bar progres scroll (transform saja, dibatasi rAF)
const bar = $('scrollbar');
let queued = false;
addEventListener(
  'scroll',
  () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      const h = document.documentElement;
      bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - innerHeight)})`;
      queued = false;
    });
  },
  { passive: true }
);
