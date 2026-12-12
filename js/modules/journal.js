// Kartu jurnal + modal baca selengkapnya
import { openModal, fmtDate } from './modal.js';

export function initJournal(el, entries) {
  el.innerHTML = entries.map((e, i) => `
    <article class="jcard glass">
      <span class="mood">${e.mood}</span>
      <h3>${e.title}</h3><time>${fmtDate(e.date)}</time>
      <p>${e.summary}</p>
      <button class="more" data-i="${i}">Baca selengkapnya</button>
    </article>`).join('');
  el.addEventListener('click', ev => {
    const b = ev.target.closest('.more'); if (!b) return;
    const e = entries[b.dataset.i];
    openModal(`<span class="mood">${e.mood}</span><h3>${e.title}</h3><time>${fmtDate(e.date)}</time>${e.body.map(t => `<p>${t}</p>`).join('')}`);
  });
}
