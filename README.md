[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) [![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/banglento/dua-lentera/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) [![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/banglento/dua-lentera/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# 🏮 Dua Lentera

Dua gambar senja yang nyaris sama, digantung berdampingan seperti sepasang
lentera. Di tiap level ada **7 perbedaan** yang bersembunyi — lentera yang
berubah warna, kucing yang pergi, bulan yang jadi sabit — dan tugasmu
menemukan semuanya sebelum senja padam.

Tiga level, semuanya digambar prosedural dengan canvas (tanpa satu pun berkas
gambar): **Pasar Lentera** dengan kios dan papan namanya, **Dermaga Senja**
dengan perahu dan menara suar, dan **Taman Kunang-Kunang** dengan kolam,
jembatan lengkung, dan burung hantu yang mengawasi. Lentera berkedip,
kunang-kunang beterbangan, air beriak — kedua gambar hidup, tapi hanya satu
yang berubah.

## Cara main

- **Klik** perbedaan di gambar mana pun — asli atau pasangan, sama saja.
  Penanda hijau muncul di kedua gambar dan penghitung **Sisa** berkurang.
- Klik yang benar beruntun menaikkan **combo**: 100 poin, lalu +25 untuk
  tiap sambungan combo.
- **Klik salah** memutus combo, mengurangi 50 poin dan 5 detik, dan panelnya
  bergoyang dengan tanda silang merah.
- **Petunjuk** (3 per level) melingkari satu perbedaan yang belum ketemu
  dengan denyut emas, seharga 100 poin.
- Tiap level **3 menit**. Selesaikan untuk bonus waktu dan bintang 1–3
  (tanpa salah klik dan tanpa petunjuk = tiga bintang), lalu lanjut ke level
  berikutnya sampai ketiga lentera menyala.

Tombol: **H** petunjuk · **R** ulangi level · **1–3** pilih level ·
**Panah** gerakkan penanda keyboard (menyeberang panel di tepinya, **Tab**
pindah panel) · **Enter** tandai di penanda · **M** suara nyala/senyap.

## Fitur

- 3 level × 7 perbedaan terdefinisi data (posisi, radius toleransi, jenis
  perubahan: warna, objek hilang, ukuran, pola, cahaya) — data dan gambar
  membaca id yang sama, jadi tidak pernah bergeser sendiri-sendiri.
- Scene prosedural kaya detail: langit gradasi, bintang berkelip, lentera
  kertas berusuk dengan pijar berkedip, atap dan jendela menyala, pantulan
  matahari dan bulan di air, perahu bergoyang, kunang-kunang berdenyut.
- Timer, skor, combo, petunjuk terbatas berpenalti, progres titik per level,
  layar menang per level + total akhir, bintang, dan ulangi.
- Bunyi WebAudio yang disintesis langsung (ketemu, salah, petunjuk, menang)
  tanpa berkas suara; tanpa permintaan jaringan sama sekali.
- Antarmuka Bahasa Indonesia, judul dan penghitung sisa besar terbaca dari
  thumbnail.

## Menjalankan

Tidak ada langkah build dan tidak ada dependensi — game adalah berkas statis
polos di `game/`. Sajikan secara lokal:

```sh
node serve.ts
# buka http://localhost:8080
```

atau buka `game/index.html` lewat server statis apa pun. Tambahkan
`?level=2` atau `?level=3` untuk langsung melompat ke level itu.

Untuk menyerahkan entry (menyalin `game/` + `screenshots/` dan menulis
`dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Struktur

- `game/index.html` — halaman + gaya antarmuka
- `game/src/levels.js` — data tiga level dan 21 perbedaan
- `game/src/scene.js` — gambar prosedural ketiga scene
- `game/src/main.js` — logika permainan, penanda, masukan mouse + keyboard
- `game/src/audio.js` — bunyi WebAudio
- `main.ts` — program penyerahan entry (dossier via `vendor/makefun-game.ts`)
- `serve.ts` — server statis lokal untuk `game/`
- `screenshots/` — empat tangkapan layar render asli peramban

Lisensi MIT — lihat `LICENSE`.
