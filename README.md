# rakhya
# Nabil & Tsaniya — Cerita Kita

Aplikasi web pasangan bergaya vintage pink-putih dengan efek liquid glass.
Dibuat dengan HTML, CSS, dan JavaScript (ES Modules) murni, tanpa build step.

## Fitur

- Hero dan penghitung kebersamaan menuju dan melewati 6 bulan (26 Desember 2026)
- Timeline interaktif 4 fase
- Galeri polaroid dengan filter kategori dan lightbox
- Jurnal hubungan dengan modal baca selengkapnya
- Music player (play/pause, next/prev, seek, shuffle, repeat, volume, filter album)
- Jam digital, quotes acak, dan background yang berubah sesuai jam dan hari
- Pojok Kita: Love Notes, Kapsul Waktu 6 Bulan, reaksi hati, dan pesan pengunjung

## Menjalankan secara lokal

ES Modules tidak bisa berjalan jika `index.html` dibuka langsung (`file://`).
Gunakan server lokal, misalnya:

- VS Code: ekstensi **Live Server**, lalu klik *Go Live*
- Python: `python3 -m http.server 8000`, lalu buka `http://localhost:8000`

## Deploy

Semua path aset relatif (`./assets/...`), jadi aman di sub-path.

- **GitHub Pages:** push ke repo, lalu *Settings → Pages → Deploy from branch → main / root*.
  Hasil: `https://username.github.io/nama-repo/`
- **Netlify:** drag-and-drop folder proyek ke dashboard Netlify, atau hubungkan repo.
  Tidak perlu build command, publish directory cukup `/`.

## Struktur folder

```text
├── index.html
├── css/style.css
├── js/
│   ├── main.js                  # titik masuk, animasi reveal, progress scroll
│   ├── data/                    # semua konten ada di sini
│   │   ├── coupleStory.js       # nama, tanggal, 4 fase, isi kapsul waktu
│   │   ├── galleryData.js       # foto, kategori, tanggal, caption
│   │   ├── journalData.js       # entri jurnal
│   │   ├── playlistData.js      # daftar lagu
│   │   ├── quotesData.js        # kumpulan quotes
│   │   └── themeSchedule.js     # warna per waktu dan aksen per hari
│   └── modules/
│       ├── timeline.js          # counter + timeline
│       ├── gallery.js
│       ├── journal.js
│       ├── musicPlayer.js
│       ├── clockQuotesBg.js
│       ├── interactive.js
│       └── modal.js             # modal bersama
└── assets/
    ├── images/                  # foto-01.jpg, cover-awal.jpg, dst.
    └── audio/                   # lagu-01.mp3, dst.
```

## Mengganti konten

| Ingin mengubah | Edit file |
|---|---|
| Nama, tanggal jadian, cerita 4 fase, surat kapsul waktu | `js/data/coupleStory.js` |
| Foto dan caption | taruh gambar di `assets/images/`, lalu edit `js/data/galleryData.js` |
| Tulisan jurnal | `js/data/journalData.js` |
| Lagu | taruh mp3 di `assets/audio/`, lalu edit `js/data/playlistData.js` |
| Quotes | `js/data/quotesData.js` |
| Warna pagi/siang/sore/malam dan aksen per hari | `js/data/themeSchedule.js` |

Catatan:
- Jika file foto atau cover tidak ditemukan, tampil placeholder gradasi pink.
- Jika file mp3 tidak ditemukan, player menampilkan pesan di bawah judul lagu.
- Gunakan foto berukuran sedang (sekitar 1000 px sisi terpanjang) agar halaman tetap ringan.
- Pastikan kamu punya hak memakai lagu yang diunggah, terutama jika situs dipublikasikan.

## Tentang localStorage

Love Notes, pesan pengunjung, jumlah hati, dan status kapsul waktu disimpan di
`localStorage` browser dengan awalan kunci `nt:`.

- Data hanya ada di browser dan perangkat tersebut, tidak dikirim ke server.
- Pengunjung lain tidak bisa melihat pesan yang kamu tulis, dan sebaliknya.
- Menghapus data situs di browser akan menghapus semuanya.
- Setiap bagian punya tombol "Kosongkan pesan" untuk mereset sebelum pameran.
- Semua teks pengunjung di-escape sebelum ditampilkan.

## Kapsul Waktu

Segel hanya bisa dibuka mulai 26 Desember 2026. Sebelum itu, segel bergoyang.
Tombol "Intip lebih awal" membukanya untuk preview tanpa menyimpan status.
Ubah tanggalnya lewat `milestoneDate` di `coupleStory.js`.

## Background dinamis

- Pagi 05–10, siang 11–14, sore 15–17, malam 18–04.
- Aksen warna berganti per hari (Minggu–Sabtu).
- Tombol kecil di kartu jam dapat memaksa suasana atau hari tertentu untuk preview.

## Catatan privasi

Karena situs ini mungkin dipamerkan, hindari mencantumkan alamat rinci, nomor
telepon, atau informasi sensitif lain di data cerita, jurnal, maupun caption foto.

## Aksesibilitas dan performa

- Teks gelap hangat di atas kartu kaca terang untuk kontras yang jelas.
- Navigasi bisa dioperasikan dengan keyboard, dan ada status `aria-*` pada kontrol utama.
- Animasi hanya memakai `transform`/`translate` dan `opacity`, serta otomatis
  nonaktif saat perangkat memakai *reduced motion*.
- Font Google dimuat dari internet. Tanpa koneksi, tampil font cadangan (serif/sans-serif sistem).
