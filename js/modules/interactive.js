// Pojok interaktif: love notes, kapsul waktu 6 bulan, reaksi & pesan pengunjung (semua di localStorage)
import { couple, timeCapsule } from '../data/coupleStory.js';

const MAX = 140;
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('nt:' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('nt:' + k, JSON.stringify(v)); } catch { /* storage penuh/diblokir: abaikan */ } };

// Papan pesan generik (dipakai Love Notes & pesan pengunjung)
function board(el, { key, placeholder, seed = [] }) {
  el.innerHTML = `
    <form class="msgform" novalidate>
      <input name="n" maxlength="24" placeholder="Nama (opsional)" aria-label="Nama">
      <textarea name="t" rows="3" maxlength="${MAX}" placeholder="${placeholder}" aria-label="Pesan"></textarea>
      <div class="row"><small data-c>0/${MAX}</small><button class="btn">Kirim</button></div>
      <small class="err" role="alert"></small>
    </form>
    <ul class="notes"></ul>
    <button class="link" data-clear>Kosongkan pesan di perangkat ini</button>`;
  const f = el.querySelector('form'), list = el.querySelector('.notes');
  const draw = () => {
    const items = [...load(key, []), ...seed];
    list.innerHTML = items.map(i => `<li><p>${esc(i.text)}</p><small>— ${esc(i.name || 'Anonim')}</small></li>`).join('');
  };
  f.t.addEventListener('input', () => { el.querySelector('[data-c]').textContent = `${f.t.value.length}/${MAX}`; });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const text = f.t.value.trim(), err = el.querySelector('.err');
    if (!text) { err.textContent = 'Tulis pesan dulu ya.'; return; }
    if (text.length > MAX) { err.textContent = `Maksimal ${MAX} karakter.`; return; }
    err.textContent = '';
    save(key, [{ name: f.n.value.trim(), text }, ...load(key, [])].slice(0, 30));
    f.reset(); el.querySelector('[data-c]').textContent = `0/${MAX}`; draw();
  });
  el.querySelector('[data-clear]').addEventListener('click', () => { if (confirm('Hapus semua pesan lokal di bagian ini?')) { save(key, []); draw(); } });
  draw();
}

export function initInteractive({ notesEl, capsuleEl, visitorsEl }) {
  // 1) Love Notes
  notesEl.innerHTML = `<h3>Love Notes</h3><p class="muted">Tulis doa atau pesan manis untuk Nabil &amp; Tsaniya.</p><div data-b></div>`;
  board(notesEl.querySelector('[data-b]'), { key: 'notes', placeholder: 'Semoga selalu bahagia…',
    seed: [{ name: 'Tsaniya', text: 'Terima kasih sudah selalu bilang "tidur ya".' }, { name: 'Nabil', text: 'Aku suka cara kamu ketawa pas salting.' }] });

  // 2) Kapsul waktu: terkunci sampai milestone, ada tombol intip untuk mode pameran
  const unlock = new Date(couple.milestoneDate + 'T00:00:00');
  capsuleEl.innerHTML = `
    <h3>Kapsul Waktu 6 Bulan</h3><p class="muted" data-hint></p>
    <button class="seal" aria-label="Buka segel kapsul waktu">♥</button>
    <div class="letter"><div><h4>${esc(timeCapsule.title)}</h4>${timeCapsule.body.map(t => `<p>${esc(t)}</p>`).join('')}</div></div>
    <button class="link" data-peek>Intip lebih awal</button> <button class="link" data-close hidden>Segel lagi</button>`;
  const hint = capsuleEl.querySelector('[data-hint]'), seal = capsuleEl.querySelector('.seal');
  const setOpen = (open, persist) => {
    capsuleEl.classList.toggle('open', open);
    capsuleEl.querySelector('[data-peek]').hidden = open; capsuleEl.querySelector('[data-close]').hidden = !open;
    if (persist) save('capsule', open);
    hint.textContent = open ? 'Segel terbuka.' : `Segel dibuka mulai 26 Desember 2026 (${Math.max(0, Math.ceil((unlock - new Date()) / 864e5))} hari lagi).`;
  };
  seal.addEventListener('click', () => {
    if (new Date() >= unlock) setOpen(true, true);
    else { seal.classList.remove('shake'); void seal.offsetWidth; seal.classList.add('shake'); } // goyang: belum waktunya
  });
  capsuleEl.querySelector('[data-peek]').addEventListener('click', () => setOpen(true, false));
  capsuleEl.querySelector('[data-close]').addEventListener('click', () => setOpen(false, true));
  setOpen(load('capsule', false), false);

  // 3) Reaksi hati + pesan pengunjung
  visitorsEl.innerHTML = `<h3>Mode Pameran</h3>
    <p class="muted">Kirim hati atau tinggalkan pesan singkat (maks. ${MAX} karakter).</p>
    <button class="btn heart" aria-label="Kirim hati">♥ Kirim hati <b data-n>0</b></button>
    <div data-b></div>`;
  const nEl = visitorsEl.querySelector('[data-n]'), hb = visitorsEl.querySelector('.heart');
  let hearts = load('hearts', 0); nEl.textContent = hearts;
  hb.addEventListener('click', () => {
    hearts++; save('hearts', hearts); nEl.textContent = hearts;
    const h = document.createElement('span'); h.className = 'pop'; h.textContent = '♥';
    h.style.setProperty('--x', (Math.random() * 60 - 30) + 'px');
    h.addEventListener('animationend', () => h.remove()); hb.appendChild(h);
  });
  board(visitorsEl.querySelector('[data-b]'), { key: 'guests', placeholder: 'Tinggalkan pesan untuk mereka…' });
}
