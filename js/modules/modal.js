// Modal bersama untuk lightbox & jurnal
const dlg = document.getElementById('modal');
const body = document.getElementById('modalBody');
dlg.querySelector('.modal-close').onclick = () => dlg.close();
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // klik latar menutup
export function openModal(html) { body.innerHTML = html; dlg.showModal(); }
export const fmtDate = d => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
