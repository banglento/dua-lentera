// Dua Lentera — program penyerahan entry make.fun (Node 22+, hanya pustaka standar).
//
// Game-nya sendiri adalah folder game/ di samping berkas ini: berkas statis polos
// yang dibuka peramban desktop tanpa langkah build dan tanpa permintaan jaringan.
// Program ini menyalin game/ dan screenshots/ ke folder keluaran grader (/output,
// atau MAKEFUN_OUTPUT_DIR di luar grader) lalu menulis dossier.json dengan
// buildDossier dari vendor/makefun-game.ts — ringkasan yang dibaca juri.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Jalankan game secara lokal dengan `node serve.ts`, lalu buka http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Jaga-jaga: jangan pernah membersihkan folder entry itu sendiri bila
// MAKEFUN_OUTPUT_DIR keliru menunjuk ke sini.
if (join(out) === join(here) || join(out) === join(here, '.')) {
  console.error('main.ts: MAKEFUN_OUTPUT_DIR menunjuk ke folder entry; berhenti.');
  process.exit(1);
}

// Bersihkan ISI folder keluaran, jangan foldernya sendiri: di grader folder itu
// bisa jadi mount point yang tidak boleh dihapus (menghapusnya memicu EACCES),
// sedangkan isinya aman dibersihkan supaya tidak ada sisa run sebelumnya.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Batas dossier dari scorer: teks yang ditampilkan dibatasi 160 KiB; sisanya
// menolak entry yang memang akan ditolak scorer (lebih dari 4 screenshot atau
// satu screenshot di atas 256 KiB; game/ di atas 993 entri atau 48 MiB total;
// path di dalam game/ di atas 1000 byte).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json ditulis ke ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier berhenti pada penolakan pertamanya; cetak pesannya apa adanya
  // supaya run lokal menunjukkan persis apa yang harus diperbaiki sebelum submit.
  console.error(`main.ts: dossier.json tidak ditulis: ${err.message}`);
  process.exitCode = 1;
}
