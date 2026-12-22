// Kartu jurnal + modal baca selengkapnya
import { openModal, fmtDate } from './modal.js';

export function initJournal(el, entries) {
  el.innerHTML = entries
    .map((e, i) => `
      <article class="jcard glass">
        <span class="mood">${e.mood}</span>
        <h3>${e.title}</h3>
        <time>${fmtDate(e.date)}</time>
        <p>${e.summary}</p>
        <button type="button" class="more" data-i="${i}">Baca selengkapnya <span aria-hidden="true">→</span></button>
      </article>`)
    .join('');

  el.addEventListener('click', ev => {
    const b = ev.target.closest('.more');
    if (!b) return;
    const e = entries[b.dataset.i];
    openModal(
      `<div class="modal-meta-row modal-header-pad">
         <span class="mood">${e.mood}</span>
         <time class="modal-date">${fmtDate(e.date)}</time>
       </div>
       <h3 id="modalTitle" class="modal-header-pad">${e.title}</h3>
       <div class="modal-article">
         ${e.body.map(t => `<p>${t}</p>`).join('')}
       </div>`,
      { variant: 'journal', labelledBy: 'modalTitle' }
    );
  });
}
