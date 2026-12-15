// Gambar prosedural tiga scene Dua Lentera. Semua digambar dengan canvas 2D:
// langit gradasi senja, bintang, bangunan, perahu, pohon, lentera menyala,
// pantulan air. Panel kiri digambar apa adanya; panel kanan menerima himpunan
// id perbedaan aktif dan mengubah tepat elemen-elemen itu — tidak lebih.
//
// drawScene(ctx, levelId, changed, t)
//   changed: Set berisi id perbedaan yang diterapkan (panel kanan), atau
//            Set kosong untuk panel kiri.
//   t: waktu animasi dalam detik (kedip lentera, kunang-kunang, riak air).

import { PANEL_W, PANEL_H } from './levels.js';

// RNG deterministik kecil supaya bintang/daun sama persis di kedua panel.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sky(ctx, top, mid, low, horizon) {
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, horizon);
}

function stars(ctx, seed, count, maxY, t) {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * maxY;
    const r = 0.7 + rand() * 1.5;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
    ctx.globalAlpha = tw * (0.35 + rand() * 0.65);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// Lentera kertas oval dengan rusuk, tutup, dan rumbai. Warna badan bisa
// diganti untuk perbedaan "warna berubah".
function lantern(ctx, x, y, scale, body, t, phase = 0) {
  const flicker = 0.82 + 0.18 * Math.sin(t * 7 + phase * 2.3) * Math.sin(t * 3.1 + phase);
  glow(ctx, x, y, 46 * scale, body, 0.34 * flicker);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const g = ctx.createRadialGradient(-4, -6, 2, 0, 0, 22);
  g.addColorStop(0, '#fff3c4');
  g.addColorStop(0.45, body);
  g.addColorStop(1, shade(body, -38));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,10,0.35)';
  ctx.lineWidth = 1;
  for (const dx of [-11, -5.5, 0, 5.5, 11]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.abs(dx) + 0.1, 21, 0, -Math.PI / 2, Math.PI / 2, dx < 0);
    ctx.stroke();
  }
  ctx.fillStyle = '#5b3418';
  ctx.fillRect(-7, -25, 14, 5);
  ctx.fillRect(-7, 20, 14, 5);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.6;
  for (const dx of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(dx, 25);
    ctx.lineTo(dx + Math.sin(t * 2 + phase) * 1.5, 36);
    ctx.stroke();
  }
  ctx.restore();
}

// Gelapkan/terangkan warna hex #rrggbb sebesar amt (-255..255).
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt);
  const g = clamp(((n >> 8) & 0xff) + amt);
  const b = clamp((n & 0xff) + amt);
  return `rgb(${r},${g},${b})`;
}

function stringLights(ctx, x0, y0, x1, y1, sag, colors, t, specialIndex = -1, specialColor = null) {
  const n = colors.length;
  ctx.strokeStyle = 'rgba(40,20,30,0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const x = x0 + (x1 - x0) * u;
    const y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const x = x0 + (x1 - x0) * u;
    const y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag;
    ctx.strokeStyle = 'rgba(40,20,30,0.8)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 8);
    ctx.stroke();
    const color = i === specialIndex && specialColor ? specialColor : colors[i];
    lantern(ctx, x, y + 26, 0.72, color, t, i * 1.3);
  }
}

function roof(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 8, y);
  ctx.lineTo(x + w / 2, y - h);
  ctx.lineTo(x + w + 8, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const u = i / 5;
    ctx.beginPath();
    ctx.moveTo(x - 8 + (w + 16) * u, y);
    ctx.lineTo(x + w / 2, y - h);
    ctx.stroke();
  }
}

function windowLit(ctx, x, y, w, h, lit, color = '#ffd98a') {
  ctx.fillStyle = '#3a2438';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  if (lit) glow(ctx, x + w / 2, y + h / 2, 30, color, 0.35);
  ctx.fillStyle = lit ? color : '#241a30';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(58,36,56,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

function cat(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e88b3a';
  // badan duduk
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // kepala + telinga
  ctx.beginPath();
  ctx.arc(10, -15, 11, 0, Math.PI * 2);
  ctx.fill();
  for (const dx of [2, 17]) {
    ctx.beginPath();
    ctx.moveTo(dx - 4, -22);
    ctx.lineTo(dx, -32);
    ctx.lineTo(dx + 5, -21);
    ctx.closePath();
    ctx.fill();
  }
  // garis belang
  ctx.strokeStyle = '#c96a24';
  ctx.lineWidth = 2.4;
  for (const dx of [-9, -2, 5]) {
    ctx.beginPath();
    ctx.moveTo(dx, -12);
    ctx.lineTo(dx - 2, 2);
    ctx.stroke();
  }
  // ekor melengkung bergerak pelan
  ctx.strokeStyle = '#e88b3a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-15, 8);
  ctx.quadraticCurveTo(-30, 4, -28, -12 + Math.sin(t * 2.2) * 3);
  ctx.stroke();
  // mata terpejam puas
  ctx.strokeStyle = '#5b3418';
  ctx.lineWidth = 1.8;
  for (const dx of [6, 15]) {
    ctx.beginPath();
    ctx.arc(dx, -15, 2.6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function crate(ctx, x, y, fruitColor) {
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x - 34, y - 6, 68, 34);
  ctx.strokeStyle = '#6b4222';
  ctx.lineWidth = 2;
  for (const dy of [4, 14, 24]) {
    ctx.beginPath();
    ctx.moveTo(x - 34, y + dy);
    ctx.lineTo(x + 34, y + dy);
    ctx.stroke();
  }
  ctx.strokeRect(x - 34, y - 6, 68, 34);
  const rand = rng(77);
  for (let i = 0; i < 9; i++) {
    const fx = x - 24 + (i % 5) * 12 + rand() * 3;
    const fy = y - 12 - Math.floor(i / 5) * 9 + rand() * 2;
    ctx.fillStyle = fruitColor;
    ctx.beginPath();
    ctx.arc(fx, fy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(fx - 2, fy - 2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f7a3a';
    ctx.beginPath();
    ctx.ellipse(fx + 2, fy - 7, 3.4, 1.8, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- Level 1: Pasar Lentera ----------
function drawPasar(ctx, changed, t) {
  sky(ctx, '#2b2350', '#7a3b63', '#e8835a', 400);
  stars(ctx, 11, 70, 170, t);

  // Bulan di kanan atas: penuh di kiri, sabit di kanan.
  glow(ctx, 468, 64, 74, '#ffe9b0', 0.4);
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath();
  ctx.arc(468, 64, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(230,205,150,0.55)';
  for (const [dx, dy, r] of [[-9, -6, 5], [8, 9, 4], [12, -11, 3]]) {
    ctx.beginPath();
    ctx.arc(468 + dx, 64 + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (changed.has('bulan')) {
    // Tutup sebagian bulan dengan warna langit setempat -> sabit.
    const g = ctx.createLinearGradient(0, 30, 0, 100);
    g.addColorStop(0, '#372a5e');
    g.addColorStop(1, '#6d3860');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(486, 56, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // Siluet atap jauh.
  ctx.fillStyle = '#46305c';
  const randFar = rng(5);
  for (let x = -10; x < PANEL_W; x += 62) {
    const h = 52 + randFar() * 46;
    ctx.fillRect(x, 268 - h, 58, h + 40);
    roof(ctx, x, 268 - h, 58, 20, '#3a2750');
  }

  // Deretan lentera gantung; yang kedua dari kiri berubah warna.
  stringLights(ctx, 18, 66, 330, 92, 34,
    ['#ff9d4d', '#e5484d', '#ffd166', '#ff7a59', '#f4a261'],
    t, 1, changed.has('lentera-teal') ? '#2ec4b6' : null);
  stringLights(ctx, 300, 84, 548, 60, 26,
    ['#ffd166', '#ff7a59', '#e5484d', '#ff9d4d'], t);

  // Bangunan kanan dengan jendela loteng.
  ctx.fillStyle = '#5d3a5e';
  ctx.fillRect(348, 196, 128, 128);
  roof(ctx, 348, 196, 128, 34, '#8a3b4d');
  windowLit(ctx, 380, 196, 24, 28, !changed.has('jendela'));
  windowLit(ctx, 428, 240, 24, 28, true);
  windowLit(ctx, 364, 262, 20, 24, true, '#ffc4a3');
  ctx.fillStyle = '#472a49';
  ctx.fillRect(414, 282, 34, 42);

  // Papan nama kios tengah dengan bintang.
  ctx.fillStyle = '#4a2c50';
  ctx.fillRect(238, 210, 128, 114);
  roof(ctx, 238, 210, 128, 26, '#6d3550');
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(258, 128, 88, 46);
  ctx.strokeStyle = '#5b3418';
  ctx.lineWidth = 3;
  ctx.strokeRect(258, 128, 88, 46);
  ctx.fillStyle = '#ffe3a3';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LENTERA', 302, 148);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('pasar malam', 302, 166);
  if (!changed.has('bintang-papan')) {
    ctx.fillStyle = '#ffd166';
    starPath(ctx, 302, 124, 10, 4.4);
    ctx.fill();
  }
  ctx.strokeStyle = '#3a2438';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(272, 174);
  ctx.lineTo(272, 196);
  ctx.moveTo(332, 174);
  ctx.lineTo(332, 196);
  ctx.stroke();
  windowLit(ctx, 262, 238, 26, 30, true);
  windowLit(ctx, 316, 238, 26, 30, true, '#ffd98a');
  lantern(ctx, 302, 300, 0.9, '#ff9d4d', t, 4);

  // Kios kiri dengan tenda bergaris.
  ctx.fillStyle = '#54335c';
  ctx.fillRect(28, 252, 150, 76);
  const stripeA = changed.has('tenda') ? '#2a9d8f' : '#e5484d';
  // Kanopi miring bergaris dengan tepi bergelombang.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(16, 254);
  ctx.lineTo(30, 222);
  ctx.lineTo(176, 222);
  ctx.lineTo(190, 254);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#f6e3c5' : stripeA;
    ctx.fillRect(14 + i * 20, 218, 20, 40);
  }
  ctx.fillStyle = 'rgba(70,25,40,0.20)';
  ctx.fillRect(14, 244, 180, 14);
  ctx.restore();
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#f6e3c5' : stripeA;
    ctx.beginPath();
    ctx.arc(26 + i * 19.4, 254, 9.7, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(58,36,56,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 254);
  ctx.lineTo(30, 222);
  ctx.lineTo(176, 222);
  ctx.lineTo(190, 254);
  ctx.stroke();
  // Barang dagangan di meja kios.
  const goods = ['#ffd166', '#ff7a59', '#2ec4b6', '#f4a261', '#e5484d', '#a7c957'];
  goods.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(52 + i * 21, 292, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#6b4222';
  ctx.fillRect(34, 302, 138, 10);
  lantern(ctx, 52, 336, 0.8, '#ffd166', t, 2);
  lantern(ctx, 160, 336, 0.8, '#ff7a59', t, 6);

  // Tanah pasar + batu jalan.
  const ground = ctx.createLinearGradient(0, 324, 0, 400);
  ground.addColorStop(0, '#4a2f4a');
  ground.addColorStop(1, '#2e1e38');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 324, PANEL_W, 76);
  const randStone = rng(31);
  ctx.fillStyle = 'rgba(255,220,180,0.10)';
  for (let i = 0; i < 42; i++) {
    ctx.beginPath();
    ctx.ellipse(randStone() * PANEL_W, 332 + randStone() * 62, 12 + randStone() * 16, 4 + randStone() * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  glow(ctx, 280, 360, 240, '#ff9d4d', 0.10);

  crate(ctx, 214, 352, changed.has('jeruk') ? '#9b5de5' : '#f4842c');
  crate(ctx, 500, 358, '#a7c957');
  if (!changed.has('kucing')) cat(ctx, 452, 348, t);
}

function starPath(ctx, x, y, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// ---------- Level 2: Dermaga Senja ----------
function boat(ctx, x, y, scale, sailColor, hullColor, t, phase) {
  const bob = Math.sin(t * 1.3 + phase) * 2.4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  // tiang + layar
  ctx.strokeStyle = '#4a2c1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -92);
  ctx.stroke();
  ctx.fillStyle = sailColor;
  ctx.beginPath();
  ctx.moveTo(3, -90);
  ctx.quadraticCurveTo(52, -54, 5, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(74,44,26,0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = shade(sailColor.startsWith('#') ? sailColor : '#f6e3c5', -26);
  ctx.beginPath();
  ctx.moveTo(-3, -84);
  ctx.quadraticCurveTo(-30, -50, -4, -12);
  ctx.closePath();
  ctx.fill();
  // badan perahu
  ctx.fillStyle = hullColor;
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(48, 0);
  ctx.lineTo(34, 20);
  ctx.lineTo(-30, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,210,0.85)';
  ctx.fillRect(-46, -4, 94, 5);
  ctx.restore();
}

function drawDermaga(ctx, changed, t) {
  sky(ctx, '#33255c', '#93506b', '#f2a65a', 252);
  stars(ctx, 23, 46, 130, t);

  // Matahari rendah + pijarnya.
  glow(ctx, 150, 222, 130, '#ffb35c', 0.55);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(150, 222, 34, 0, Math.PI * 2);
  ctx.fill();

  // Burung camar: tiga di kiri, dua di kanan.
  ctx.strokeStyle = '#2e2145';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  const birds = [[392, 66], [428, 82], [462, 60]];
  birds.forEach(([bx, by], i) => {
    if (i === 1 && changed.has('burung')) return;
    const flap = Math.sin(t * 5 + i * 2) * 3;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 6, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 6, bx + 13, by + flap);
    ctx.stroke();
  });

  // Bukit jauh.
  ctx.fillStyle = '#4c3468';
  ctx.beginPath();
  ctx.moveTo(0, 252);
  ctx.quadraticCurveTo(120, 196, 250, 244);
  ctx.quadraticCurveTo(360, 282, 470, 238);
  ctx.quadraticCurveTo(530, 216, 560, 240);
  ctx.lineTo(560, 252);
  ctx.closePath();
  ctx.fill();

  // Laut.
  const sea = ctx.createLinearGradient(0, 252, 0, 400);
  sea.addColorStop(0, '#7a4a6b');
  sea.addColorStop(0.35, '#4a3568');
  sea.addColorStop(1, '#2b2350');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 252, PANEL_W, 148);
  // Jalur pantulan matahari.
  const randRefl = rng(41);
  for (let i = 0; i < 34; i++) {
    const y = 258 + i * 4.1;
    const w = 14 + i * 1.7 + randRefl() * 22;
    const x = 150 + Math.sin(t * 2 + i) * 5 + (randRefl() - 0.5) * i * 1.2;
    ctx.fillStyle = `rgba(255,190,110,${0.5 - i * 0.011})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Riak umum.
  ctx.strokeStyle = 'rgba(220,210,255,0.20)';
  ctx.lineWidth = 1.6;
  const randRipple = rng(53);
  for (let i = 0; i < 26; i++) {
    const x = randRipple() * PANEL_W;
    const y = 262 + randRipple() * 128;
    const w = 12 + randRipple() * 26;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 2.4, x + w, y);
    ctx.stroke();
  }

  // Menara suar kanan-tengah dengan bendera + lampu.
  ctx.fillStyle = '#5d3a5e';
  ctx.beginPath();
  ctx.moveTo(306, 292);
  ctx.lineTo(318, 168);
  ctx.lineTo(342, 168);
  ctx.lineTo(354, 292);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6e3c5';
  ctx.beginPath();
  ctx.moveTo(313, 224);
  ctx.lineTo(347, 224);
  ctx.lineTo(350, 252);
  ctx.lineTo(310, 252);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2438';
  ctx.fillRect(312, 150, 36, 20);
  roof(ctx, 312, 150, 36, 16, '#8a3b4d');
  const lampColor = changed.has('jendela-menara') ? '#ff5964' : '#ffd98a';
  glow(ctx, 330, 196, 44, lampColor, 0.5);
  ctx.fillStyle = lampColor;
  ctx.beginPath();
  ctx.arc(330, 196, 9, 0, Math.PI * 2);
  ctx.fill();
  // Tiang bendera.
  ctx.strokeStyle = '#3a2438';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(330, 134);
  ctx.lineTo(330, 100);
  ctx.stroke();
  ctx.fillStyle = changed.has('bendera') ? '#2a9d8f' : '#e5484d';
  ctx.beginPath();
  const wave = Math.sin(t * 4) * 2.4;
  ctx.moveTo(330, 100);
  ctx.quadraticCurveTo(346, 103 + wave, 358, 108 + wave);
  ctx.quadraticCurveTo(346, 114 + wave, 330, 117);
  ctx.closePath();
  ctx.fill();
  windowLit(ctx, 322, 262, 16, 20, true);

  // Perahu utama kiri (layar berubah) + perahu kecil jauh.
  boat(ctx, 150, 282, 1.05, changed.has('layar') ? '#4d96ff' : '#f6e3c5', '#7a3b4d', t, 0);
  boat(ctx, 452, 268, 0.55, '#ffd166', '#4a3568', t, 2.2);
  lantern(ctx, 150, 236, 0.55, '#ff9d4d', t, 1);

  // Dermaga kayu bawah.
  ctx.fillStyle = '#5b3a26';
  ctx.fillRect(196, 322, 364, 12);
  ctx.strokeStyle = '#472a1a';
  ctx.lineWidth = 2;
  for (let x = 210; x < 560; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 322);
    ctx.lineTo(x, 334);
    ctx.stroke();
  }
  for (const px of [224, 300, 392, 480, 540]) {
    ctx.fillStyle = '#4a2e1e';
    ctx.fillRect(px, 334, 11, 52);
  }
  // Tiang lentera dermaga (hilang di kanan).
  ctx.strokeStyle = '#3a2438';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(262, 322);
  ctx.lineTo(262, 266);
  ctx.stroke();
  if (!changed.has('lentera-dermaga')) lantern(ctx, 262, 252, 0.85, '#ff7a59', t, 3);
  // Peti + tali di dermaga.
  crate(ctx, 420, 292, '#f4842c');
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(472, 316, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(472, 316, 7, 0, Math.PI * 2);
  ctx.stroke();

  // Pelampung kanan bawah.
  const buoy = changed.has('pelampung') ? '#ffd166' : '#e5484d';
  ctx.save();
  ctx.translate(524, 314 + Math.sin(t * 1.8) * 2);
  ctx.fillStyle = buoy;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6e8';
  ctx.fillRect(-15, -4, 30, 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 17, 22, 4.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Ikan melompat kiri bawah.
  if (!changed.has('ikan')) {
    const jump = Math.abs(Math.sin(t * 1.6)) * 7;
    ctx.save();
    ctx.translate(96, 326 - jump);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#7fd1c0';
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(-29, -9);
    ctx.lineTo(-29, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d2b3a';
    ctx.beginPath();
    ctx.arc(11, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(96, 338, 24, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// ---------- Level 3: Taman Kunang-Kunang ----------
function tree(ctx, x, y, scale, trunk, leafA, leafB, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = trunk;
  ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-4, -56, 2, -104);
  ctx.stroke();
  ctx.lineWidth = 7;
  for (const [dx, dy] of [[-42, -128], [38, -134], [-16, -152], [22, -158]]) {
    ctx.beginPath();
    ctx.moveTo(2, -96);
    ctx.quadraticCurveTo(dx / 2, -118, dx, dy);
    ctx.stroke();
  }
  const rand = rng(seed);
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const r = rand() * 52;
    const cx = Math.cos(a) * r;
    const cy = -140 + Math.sin(a) * r * 0.62;
    ctx.fillStyle = i % 2 ? leafA : leafB;
    ctx.beginPath();
    ctx.arc(cx, cy, 17 + rand() * 15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTaman(ctx, changed, t) {
  sky(ctx, '#1d2b4a', '#2f4a63', '#5e7a6b', 400);
  stars(ctx, 37, 90, 200, t);

  // Bulan sabit tetap di kedua panel (bukan perbedaan di level ini).
  glow(ctx, 150, 66, 62, '#d8ecff', 0.35);
  ctx.fillStyle = '#eef6ff';
  ctx.beginPath();
  ctx.arc(150, 66, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#26395e';
  ctx.beginPath();
  ctx.arc(164, 58, 20, 0, Math.PI * 2);
  ctx.fill();

  // Pepohonan latar.
  tree(ctx, 512, 300, 0.92, '#2c2438', '#274a44', '#356355', 91);
  tree(ctx, 40, 306, 0.8, '#2c2438', '#22423e', '#2f5a4e', 97);
  tree(ctx, 96, 318, 1.06, '#3a2a30', '#2f5a4e', '#3f7a5e', 101);

  // Burung hantu di cabang pohon kiri.
  if (!changed.has('burung-hantu')) {
    ctx.save();
    ctx.translate(96, 132);
    ctx.fillStyle = '#8a6a4a';
    ctx.beginPath();
    ctx.ellipse(0, 4, 15, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.ellipse(0, 10, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const dx of [-11, 11]) {
      ctx.fillStyle = '#8a6a4a';
      ctx.beginPath();
      ctx.moveTo(dx - 4, -12);
      ctx.lineTo(dx, -22);
      ctx.lineTo(dx + 5, -11);
      ctx.closePath();
      ctx.fill();
    }
    for (const dx of [-6.5, 6.5]) {
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath();
      ctx.arc(dx, -6, 5.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1d2b3a';
      ctx.beginPath();
      ctx.arc(dx, -6, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8a13a';
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(3, 0);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Tanah taman.
  const ground = ctx.createLinearGradient(0, 292, 0, 400);
  ground.addColorStop(0, '#2f5a4e');
  ground.addColorStop(1, '#1d3a34');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 292, PANEL_W, 108);
  // Rerumputan.
  const randGrass = rng(61);
  ctx.strokeStyle = 'rgba(140,220,170,0.4)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 90; i++) {
    const x = randGrass() * PANEL_W;
    const y = 300 + randGrass() * 94;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 2, y - 7, x + 4 + randGrass() * 3, y - 10);
    ctx.stroke();
  }

  // Kolam kiri bawah + pantulan bulan.
  const pond = ctx.createRadialGradient(150, 322, 8, 150, 322, 118);
  pond.addColorStop(0, '#3d6a8a');
  pond.addColorStop(1, '#24455e');
  ctx.fillStyle = pond;
  ctx.beginPath();
  ctx.ellipse(150, 324, 122, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,230,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(150, 324, 122, 40, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (!changed.has('pantulan')) {
    for (let i = 0; i < 7; i++) {
      const y = 302 + i * 6.4;
      const w = 34 - Math.abs(i - 3) * 5 + Math.sin(t * 2.4 + i) * 3;
      ctx.fillStyle = `rgba(225,242,255,${0.55 - Math.abs(i - 3) * 0.08})`;
      ctx.beginPath();
      ctx.ellipse(150 + Math.sin(t * 1.8 + i * 1.3) * 4, y, w / 2, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Teratai.
  for (const [lx, ly] of [[86, 338], [214, 314], [196, 344]]) {
    ctx.fillStyle = '#3f8a5e';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 15, 6, 0, 0.3, Math.PI * 1.85);
    ctx.fill();
  }
  ctx.fillStyle = '#ffb7c9';
  ctx.beginPath();
  ctx.ellipse(86, 332, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Jembatan lengkung tengah.
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(330, 356, 96, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.strokeStyle = '#6b4222';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(330, 356, 112, Math.PI * 1.14, Math.PI * 1.86);
  ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * (1.14 + (i / 6) * 0.72);
    const x1 = 330 + Math.cos(a) * 98;
    const y1 = 356 + Math.sin(a) * 98;
    const x2 = 330 + Math.cos(a) * 112;
    const y2 = 356 + Math.sin(a) * 112;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  lantern(ctx, 252, 272, 0.7, '#ffd166', t, 5);
  lantern(ctx, 408, 272, 0.7, '#ff9d4d', t, 8);

  // Lentera batu tengah bawah: cahaya kuning -> ungu.
  const stoneGlow = changed.has('lentera-batu') ? '#b388ff' : '#ffd98a';
  glow(ctx, 300, 282, 52, stoneGlow, 0.5);
  ctx.fillStyle = '#6b7280';
  ctx.fillRect(292, 300, 16, 34);
  ctx.fillRect(284, 332, 32, 8);
  ctx.fillStyle = '#596270';
  ctx.beginPath();
  ctx.moveTo(282, 268);
  ctx.lineTo(300, 252);
  ctx.lineTo(318, 268);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = stoneGlow;
  ctx.fillRect(288, 270, 24, 22);
  ctx.strokeStyle = '#454d5c';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(288, 270, 24, 22);
  ctx.beginPath();
  ctx.moveTo(300, 270);
  ctx.lineTo(300, 292);
  ctx.stroke();

  // Rumpun bunga kiri bawah: merah muda -> biru.
  const flower = changed.has('bunga') ? '#6ab0ff' : '#ff8fab';
  const randFlower = rng(71);
  for (let i = 0; i < 14; i++) {
    const x = 140 + randFlower() * 78;
    const y = 336 + randFlower() * 30;
    ctx.strokeStyle = '#3f7a5e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y + 9);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = flower;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Jamur kanan bawah: kecil -> besar.
  const mush = changed.has('jamur') ? 1.75 : 1;
  ctx.save();
  ctx.translate(470, 366);
  ctx.scale(mush, mush);
  ctx.fillStyle = '#f2e3c9';
  ctx.fillRect(-6, -16, 12, 17);
  ctx.fillStyle = '#e5484d';
  ctx.beginPath();
  ctx.arc(0, -15, 19, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff6e8';
  for (const [dx, dy, r] of [[-9, -23, 3.4], [4, -29, 4], [11, -20, 2.8]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Jamur pendamping kecil tetap.
  ctx.save();
  ctx.translate(508, 372);
  ctx.scale(0.62, 0.62);
  ctx.fillStyle = '#f2e3c9';
  ctx.fillRect(-6, -16, 12, 17);
  ctx.fillStyle = '#f4842c';
  ctx.beginPath();
  ctx.arc(0, -15, 19, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Kupu-kupu tengah kanan.
  if (!changed.has('kupu')) {
    const fx = 404 + Math.sin(t * 1.4) * 7;
    const fy = 150 + Math.cos(t * 2.1) * 6;
    const flap = 0.45 + 0.55 * Math.abs(Math.sin(t * 9));
    ctx.save();
    ctx.translate(fx, fy);
    ctx.fillStyle = '#c39bff';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 10 * flap, -5, 11 * flap, 7, s * -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(s * 8 * flap, 6, 8 * flap, 5.4, s * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3a2a50';
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Kunang-kunang: tersebar + satu gerombolan kanan atas yang bisa hilang.
  const randFly = rng(83);
  for (let i = 0; i < 30; i++) {
    const bx = randFly() * PANEL_W;
    const by = 90 + randFly() * 240;
    const x = bx + Math.sin(t * 0.9 + i * 2.1) * 9;
    const y = by + Math.cos(t * 1.2 + i * 1.4) * 7;
    const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + i * 1.9));
    glow(ctx, x, y, 11, '#ffe97a', 0.55 * pulse);
    ctx.fillStyle = `rgba(255,244,170,${pulse})`;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!changed.has('kunang')) {
    const randCluster = rng(89);
    for (let i = 0; i < 16; i++) {
      const bx = 452 + (randCluster() - 0.5) * 76;
      const by = 96 + (randCluster() - 0.5) * 62;
      const x = bx + Math.sin(t * 1.3 + i * 2.7) * 6;
      const y = by + Math.cos(t * 1.6 + i) * 5;
      const pulse = 0.5 + 0.5 * Math.abs(Math.sin(t * 2.8 + i * 2.2));
      glow(ctx, x, y, 14, '#ffe97a', 0.7 * pulse);
      ctx.fillStyle = `rgba(255,248,190,${0.6 + pulse * 0.4})`;
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

const SCENES = { pasar: drawPasar, dermaga: drawDermaga, taman: drawTaman };

export function drawScene(ctx, levelId, changed, t) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  SCENES[levelId](ctx, changed, t);
  // Vignette lembut supaya panel terasa seperti lukisan.
  const v = ctx.createRadialGradient(
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42,
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.95,
  );
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(10,6,24,0.28)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
