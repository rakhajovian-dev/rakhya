// Pemutar musik: play/pause, next/prev, seek, shuffle, repeat, volume, filter album
const fmt = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';

export function initMusicPlayer(root, tracks) {
  const audio = new Audio();
  const albums = ['Semua', ...new Set(tracks.map(t => t.album))];
  let album = 'Semua', cur = tracks[0], shuffle = false, repeat = 'off', dragging = false, raf = 0;

  root.innerHTML = `
    <div>
      <div class="cover"><span>♪</span><img alt="" data-cover onerror="this.style.display='none'"></div>
      <div class="meta"><h3 data-title></h3><p data-sub></p><div class="status" data-status role="status"></div></div>
      <input type="range" min="0" max="1000" value="0" data-seek aria-label="Posisi lagu">
      <div class="times"><span data-now>0:00</span><span data-dur>0:00</span></div>
      <div class="ctrls">
        <button data-act="shuffle" aria-pressed="false" aria-label="Acak">⤮</button>
        <button data-act="prev" aria-label="Sebelumnya">⏮</button>
        <button class="play" data-act="play" aria-label="Putar">▶</button>
        <button data-act="next" aria-label="Berikutnya">⏭</button>
        <button data-act="repeat" aria-pressed="false" aria-label="Ulangi: mati">↻</button>
      </div>
      <label class="vol">Volume <input type="range" min="0" max="1" step="0.01" value="0.8" data-vol></label>
    </div>
    <div>
      <div class="chips" data-albums></div>
      <ul class="tracks" data-list></ul>
    </div>`;
  const q = s => root.querySelector(s);
  audio.volume = 0.8;

  const visible = () => tracks.filter(t => album === 'Semua' || t.album === album);

  function drawList() {
    q('[data-albums]').innerHTML = albums.map(a => `<button class="chip" aria-pressed="${a === album}" data-album="${a}">${a}</button>`).join('');
    q('[data-list]').innerHTML = visible().map(t => `
      <li><button class="track" data-src="${t.src}" aria-current="${t === cur}">
        <span>${t.title}<small>${t.artist}</small></span><small>${t.album}</small></button></li>`).join('');
  }
  function load(t, autoplay) {
    cur = t; audio.src = t.src;
    q('[data-title]').textContent = t.title;
    q('[data-sub]').textContent = `${t.artist} · ${t.album}`;
    const img = q('[data-cover]'); img.style.display = ''; img.src = t.cover;
    q('[data-status]').textContent = ''; q('[data-seek]').value = 0;
    drawList();
    if (autoplay) audio.play().catch(() => {});
  }
  function step(dir) {
    const l = visible(); if (!l.length) return;
    if (shuffle && l.length > 1) { let n; do { n = l[Math.floor(Math.random() * l.length)]; } while (n === cur); return load(n, true); }
    load(l[(l.indexOf(cur) + dir + l.length) % l.length], true);
  }
  // Sinkron seek bar halus lewat requestAnimationFrame saat memutar
  function tick() {
    if (!dragging && audio.duration) q('[data-seek]').value = (audio.currentTime / audio.duration) * 1000;
    raf = requestAnimationFrame(tick);
  }

  root.addEventListener('click', e => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'play') audio.paused ? audio.play().catch(() => {}) : audio.pause();
    if (a === 'next') step(1);
    if (a === 'prev') audio.currentTime > 3 ? (audio.currentTime = 0) : step(-1);
    if (a === 'shuffle') { shuffle = !shuffle; e.target.setAttribute('aria-pressed', shuffle); }
    if (a === 'repeat') {
      repeat = { off: 'all', all: 'one', one: 'off' }[repeat];
      e.target.setAttribute('aria-pressed', repeat !== 'off');
      e.target.textContent = repeat === 'one' ? '↻1' : '↻';
      e.target.setAttribute('aria-label', 'Ulangi: ' + { off: 'mati', all: 'semua', one: 'satu lagu' }[repeat]);
    }
    const alb = e.target.closest('[data-album]'); if (alb) { album = alb.dataset.album; drawList(); }
    const tr = e.target.closest('.track'); if (tr) load(tracks.find(t => t.src === tr.dataset.src), true);
  });

  const seek = q('[data-seek]');
  seek.addEventListener('input', () => { dragging = true; q('[data-now]').textContent = fmt(seek.value / 1000 * audio.duration); });
  seek.addEventListener('change', () => { if (audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; dragging = false; });
  q('[data-vol]').addEventListener('input', e => { audio.volume = e.target.value; });

  audio.addEventListener('timeupdate', () => { if (!dragging) q('[data-now]').textContent = fmt(audio.currentTime); });
  audio.addEventListener('loadedmetadata', () => { q('[data-dur]').textContent = fmt(audio.duration); });
  audio.addEventListener('play', () => { q('[data-act=play]').textContent = '⏸'; cancelAnimationFrame(raf); tick(); });
  audio.addEventListener('pause', () => { q('[data-act=play]').textContent = '▶'; cancelAnimationFrame(raf); });
  audio.addEventListener('error', () => { q('[data-status]').textContent = 'File audio belum ada di assets/audio/'; });
  audio.addEventListener('ended', () => {
    if (repeat === 'one') { audio.currentTime = 0; audio.play(); }
    else if (repeat === 'all' || visible().indexOf(cur) < visible().length - 1) step(1);
  });

  load(cur, false);
}
