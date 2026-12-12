// Titik masuk: menyambungkan data ke tiap modul
import { couple, phases } from './data/coupleStory.js';
import { categories, photos } from './data/galleryData.js';
import { entries } from './data/journalData.js';
import { tracks } from './data/playlistData.js';
import { initCounter, initTimeline } from './modules/timeline.js';
import { initGallery } from './modules/gallery.js';
import { initJournal } from './modules/journal.js';
import { initMusicPlayer } from './modules/musicPlayer.js';

const $ = id => document.getElementById(id);
initCounter($('counter'));
initTimeline($('timeline'));
initGallery($('galleryFilters'), $('galleryGrid'), categories, photos);
initJournal($('journalList'), entries);
initMusicPlayer($('player'), tracks);

// Tandai menu aktif sesuai bagian yang terlihat
const links = [...document.querySelectorAll('.nav a')];
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section').forEach(s => io.observe(s));

// ===== Tahap 2 =====
import { initClockQuotesBg } from './modules/clockQuotesBg.js';
import { initInteractive } from './modules/interactive.js';
initClockQuotesBg($('clockCard'), $('quoteCard'));
initInteractive({ notesEl: $('loveNotes'), capsuleEl: $('capsule'), visitorsEl: $('visitors') });

// Animasi masuk bertahap: tiap elemen muncul sekali saat terlihat
const revealSel = 'section > h2, .lead, .today > *, .phase, .polaroid, .jcard, .player, .corner > *, #galleryFilters';
document.querySelectorAll(revealSel).forEach(el => {
  el.classList.add('reveal');
  el.style.setProperty('--d', ([...el.parentElement.children].indexOf(el) % 6) * 0.08 + 's');
});
const ro = new IntersectionObserver((es, o) => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); }
}), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.reveal').forEach(el => ro.observe(el));

// Bar progres scroll (transform saja, dibatasi rAF)
const bar = $('scrollbar'); let queued = false;
addEventListener('scroll', () => {
  if (queued) return; queued = true;
  requestAnimationFrame(() => {
    const h = document.documentElement;
    bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - innerHeight)})`; queued = false;
  });
}, { passive: true });
