// Logika permainan Dua Lentera: tiga level cari-perbedaan, dua panel canvas
// berdampingan. Klik di panel mana pun untuk menandai; penanda keyboard bisa
// digerakkan dengan panah dan ditandai dengan Enter. Semua keadaan permainan
// ada di berkas ini; gambarnya digambar scene.js, bunyinya audio.js.

import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { drawScene } from './scene.js';
import {
  setMuted, isMuted, soundFound, soundWrong, soundHint, soundWin, soundLose, soundClick,
} from './audio.js';

const $ = (id) => document.getElementById(id);
const canvasLeft = $('canvas-left');
const canvasRight = $('canvas-right');
const ctxLeft = canvasLeft.getContext('2d');
const ctxRight = canvasRight.getContext('2d');

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  levelScore: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 180,
  playing: true,
  finished: false,
  hintId: null,
  hintUntil: 0,
  wrongMark: null, // { panel, x, y, until }
  cursor: { panel: 'right', x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  completed: new Set(),
  totalScore: 0,
  scoreAtStart: 0,
};

function level() {
  return LEVELS[state.levelIndex];
}

function remaining() {
  return level().differences.length - state.found.size;
}

function setMessage(text, bad = false) {
  const el = $('message');
  el.textContent = text;
  el.classList.toggle('bad', bad);
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  $('sisa').textContent = `Sisa: ${remaining()}`;
  $('level-name').textContent = `${state.levelIndex + 1}. ${level().name}`;
  $('time').textContent = fmtTime(state.timeLeft);
  $('time-card').classList.toggle('warn', state.timeLeft <= 30 && state.playing);
  $('score').textContent = String(state.score);
  $('combo').textContent = `×${state.combo}`;
  $('hint').textContent = `💡 Petunjuk (${state.hintsLeft})`;
  $('hint').disabled = state.hintsLeft <= 0 || !state.playing;
  for (const side of ['left', 'right']) {
    const dots = $(`dots-${side}`);
    dots.innerHTML = '';
    level().differences.forEach((d) => {
      const dot = document.createElement('span');
      dot.className = 'dot' + (state.found.has(d.id) ? ' on' : '');
      dots.appendChild(dot);
    });
  }
  document.querySelectorAll('#level-buttons button').forEach((btn, i) => {
    btn.classList.toggle('active', i === state.levelIndex);
    btn.textContent = `${i + 1}. ${LEVELS[i].name}${state.completed.has(i) ? ' ✓' : ''}`;
  });
}

function startLevel(index, keepScore = false) {
  state.levelIndex = index;
  state.found = new Set();
  state.combo = 0;
  state.bestCombo = 0;
  state.mistakes = 0;
  state.hintsLeft = level().hints;
  state.hintsUsed = 0;
  state.timeLeft = level().time;
  state.playing = true;
  state.finished = false;
  state.levelScore = 0;
  if (!keepScore) state.score = state.scoreAtStart;
  else state.scoreAtStart = state.score;
  state.hintId = null;
  state.wrongMark = null;
  state.cursor = { panel: 'right', x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
  $('overlay').classList.remove('show');
  setMessage(`${level().name} — ${level().subtitle}. Temukan ${level().differences.length} perbedaan!`);
  refreshHud();
}

function addScore(points) {
  state.score += points;
  state.levelScore += points;
}

function markAt(panel, x, y) {
  if (!state.playing || state.finished) return;
  const hit = level().differences.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (hit) {
    state.found.add(hit.id);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = 100 + (state.combo - 1) * 25;
    addScore(points);
    if (state.hintId === hit.id) state.hintId = null;
    soundFound(state.combo);
    setMessage(`Ketemu! ${hit.label} (+${points}) — sisa ${remaining()} lagi.`);
    refreshHud();
    if (remaining() === 0) finishLevel(true);
    return;
  }
  // Klik salah: combo putus, skor dan waktu berkurang, panel bergoyang.
  state.combo = 0;
  state.mistakes += 1;
  addScore(-50);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMark = { panel, x, y, until: performance.now() + 650 };
  const panelEl = panel === 'left' ? $('panel-left') : $('panel-right');
  panelEl.classList.remove('shake');
  void panelEl.offsetWidth; // mulai ulang animasi goyang
  panelEl.classList.add('shake');
  soundWrong();
  setMessage('Bukan di situ! −50 poin, −5 detik.', true);
  refreshHud();
  if (state.timeLeft <= 0) finishLevel(false);
}

function useHint() {
  if (!state.playing || state.finished || state.hintsLeft <= 0) return;
  const unfound = level().differences.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2600;
  addScore(-100);
  soundHint();
  setMessage('Petunjuk: lingkaran berdenyut menandai satu perbedaan (−100 poin).');
  refreshHud();
}

function starsFor() {
  if (state.mistakes === 0 && state.hintsUsed === 0) return 3;
  if (state.mistakes <= 3 && state.hintsUsed <= 1) return 2;
  return 1;
}

function finishLevel(won) {
  state.playing = false;
  state.finished = true;
  const last = state.levelIndex === LEVELS.length - 1;
  if (won) {
    const timeBonus = Math.ceil(state.timeLeft) * 2;
    addScore(timeBonus);
    state.completed.add(state.levelIndex);
    state.totalScore = state.score;
    soundWin();
    const stars = starsFor();
    $('sheet-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    $('sheet-title').textContent = last ? 'Semua Lentera Menyala!' : `${level().name} Selesai!`;
    $('sheet-text').textContent = last
      ? 'Ketiga level tuntas. Mata yang tajam untuk senja yang pelan-pelan padam.'
      : `Semua ${level().differences.length} perbedaan ketemu. Bonus waktu +${timeBonus}.`;
    $('sheet-score').textContent = `Skor total: ${state.score}`;
    $('sheet-detail').textContent =
      `Level ini ${state.levelScore} poin · combo terbaik ×${state.bestCombo} · ` +
      `salah klik ${state.mistakes} · petunjuk dipakai ${state.hintsUsed}`;
    $('sheet-next').textContent = last ? '↺ Main dari Awal' : 'Level Berikutnya →';
  } else {
    soundLose();
    $('sheet-stars').textContent = '☆☆☆';
    $('sheet-title').textContent = 'Senja Keburu Padam';
    $('sheet-text').textContent =
      `Waktu habis di ${level().name} dengan ${remaining()} perbedaan belum ketemu. ` +
      'Coba lagi — lentera tidak ke mana-mana.';
    $('sheet-score').textContent = `Skor: ${state.score}`;
    $('sheet-detail').textContent =
      `Ketemu ${state.found.size} dari ${level().differences.length} · salah klik ${state.mistakes}`;
    $('sheet-next').textContent = '↺ Coba Level Ini Lagi';
  }
  refreshHud();
  // Jeda sebentar supaya penanda terakhir terlihat sebelum lembar menang.
  setTimeout(() => $('overlay').classList.add('show'), won ? 650 : 250);
}

// ---------- Menggambar penanda di atas scene ----------
function drawMarkers(ctx, panel, now) {
  for (const d of level().differences) {
    if (!state.found.has(d.id)) continue;
    const pulse = 1 + Math.sin(now / 320) * 0.045;
    ctx.save();
    ctx.strokeStyle = '#7dff9a';
    ctx.lineWidth = 3.4;
    ctx.shadowColor = 'rgba(80,255,140,0.85)';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(d.x, d.y, Math.min(d.r, 34) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#7dff9a';
    ctx.beginPath();
    ctx.arc(d.x + Math.min(d.r, 34) * 0.72, d.y - Math.min(d.r, 34) * 0.72, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#14401f';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    const cx = d.x + Math.min(d.r, 34) * 0.72;
    const cy = d.y - Math.min(d.r, 34) * 0.72;
    ctx.beginPath();
    ctx.moveTo(cx - 4.5, cy);
    ctx.lineTo(cx - 1, cy + 3.6);
    ctx.lineTo(cx + 5, cy - 3.8);
    ctx.stroke();
    ctx.restore();
  }

  if (state.hintId && now < state.hintUntil) {
    const d = level().differences.find((x) => x.id === state.hintId);
    if (d && !state.found.has(d.id)) {
      const phase = (now % 900) / 900;
      ctx.save();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3.6;
      ctx.shadowColor = 'rgba(255,209,102,0.9)';
      ctx.shadowBlur = 12;
      ctx.setLineDash([9, 7]);
      ctx.lineDashOffset = -now / 28;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 30 + phase * 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(d.x, d.y, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (state.wrongMark && state.wrongMark.panel === panel && now < state.wrongMark.until) {
    const { x, y } = state.wrongMark;
    ctx.save();
    ctx.strokeStyle = '#ff5964';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255,89,100,0.8)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 13);
    ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13);
    ctx.lineTo(x - 13, y + 13);
    ctx.stroke();
    ctx.restore();
  }

  if (state.cursor.visible && state.cursor.panel === panel && state.playing) {
    const { x, y } = state.cursor;
    ctx.save();
    ctx.strokeStyle = '#ffe3a3';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (const [dx, dy] of [[0, -25], [0, 25], [-25, 0], [25, 0]]) {
      ctx.moveTo(x + dx * 0.68, y + dy * 0.68);
      ctx.lineTo(x + dx, y + dy);
    }
    ctx.stroke();
    ctx.fillStyle = '#ffe3a3';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.playing && !state.finished) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      refreshHud();
      finishLevel(false);
    } else if (Math.ceil(state.timeLeft) !== Number($('time').dataset.sec || -1)) {
      $('time').dataset.sec = String(Math.ceil(state.timeLeft));
      refreshHud();
    }
  }
  const t = now / 1000;
  const changed = new Set(level().differences.map((d) => d.id));
  drawScene(ctxLeft, level().id, new Set(), t);
  drawScene(ctxRight, level().id, changed, t);
  drawMarkers(ctxLeft, 'left', now);
  drawMarkers(ctxRight, 'right', now);
  requestAnimationFrame(frame);
}

// ---------- Masukan ----------
function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

canvasLeft.addEventListener('pointerdown', (e) => {
  const p = panelPoint(canvasLeft, e);
  state.cursor = { panel: 'left', x: p.x, y: p.y, visible: false };
  markAt('left', p.x, p.y);
});
canvasRight.addEventListener('pointerdown', (e) => {
  const p = panelPoint(canvasRight, e);
  state.cursor = { panel: 'right', x: p.x, y: p.y, visible: false };
  markAt('right', p.x, p.y);
});

$('hint').addEventListener('click', useHint);
$('restart').addEventListener('click', () => { soundClick(); startLevel(state.levelIndex); });
$('sound').addEventListener('click', () => {
  const nowMuted = setMuted(!isMuted());
  $('sound').textContent = nowMuted ? '🔇 Senyap' : '🔊 Suara';
  if (!nowMuted) soundClick();
});
$('sheet-next').addEventListener('click', () => {
  soundClick();
  if (!state.completed.has(state.levelIndex) && state.finished && remaining() > 0) {
    startLevel(state.levelIndex);
  } else if (state.levelIndex >= LEVELS.length - 1) {
    state.totalScore = 0;
    state.score = 0;
    state.scoreAtStart = 0;
    state.completed.clear();
    startLevel(0);
  } else {
    startLevel(state.levelIndex + 1, true);
  }
});
$('sheet-replay').addEventListener('click', () => {
  soundClick();
  state.totalScore = 0;
  state.score = 0;
  state.scoreAtStart = 0;
  state.completed.clear();
  startLevel(0);
});

const levelButtons = $('level-buttons');
LEVELS.forEach((lv, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = `${i + 1}. ${lv.name}`;
  btn.addEventListener('click', () => { soundClick(); startLevel(i); });
  levelButtons.appendChild(btn);
});

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'r') { startLevel(state.levelIndex); return; }
  if (key === 'm') { $('sound').click(); return; }
  if (['1', '2', '3'].includes(key)) { startLevel(Number(key) - 1); return; }
  const step = e.shiftKey ? 42 : 14;
  const c = state.cursor;
  if (key === 'arrowleft') { c.visible = true; c.x -= step; }
  else if (key === 'arrowright') { c.visible = true; c.x += step; }
  else if (key === 'arrowup') { c.visible = true; c.y -= step; }
  else if (key === 'arrowdown') { c.visible = true; c.y += step; }
  else if (key === 'tab') {
    e.preventDefault();
    c.visible = true;
    c.panel = c.panel === 'left' ? 'right' : 'left';
    return;
  } else if (key === 'enter' && c.visible) {
    markAt(c.panel, c.x, c.y);
    return;
  } else {
    return;
  }
  e.preventDefault();
  // Penanda menyeberang panel bila digeser melewati tepi.
  if (c.x < 0 && c.panel === 'right') { c.panel = 'left'; c.x += PANEL_W; }
  if (c.x > PANEL_W && c.panel === 'left') { c.panel = 'right'; c.x -= PANEL_W; }
  c.x = Math.max(0, Math.min(PANEL_W, c.x));
  c.y = Math.max(0, Math.min(PANEL_H, c.y));
});

// Level awal bisa dipilih lewat ?level=2 (dipakai untuk screenshot).
const params = new URLSearchParams(location.search);
const startAt = Math.min(LEVELS.length, Math.max(1, Number(params.get('level')) || 1)) - 1;
startLevel(startAt);
requestAnimationFrame(frame);

// Pegangan baca-saja untuk playtest otomatis: keadaan + posisi perbedaan.
window.__duaLentera = {
  state: () => ({
    level: state.levelIndex + 1,
    levelName: level().name,
    found: [...state.found],
    remaining: remaining(),
    score: state.score,
    combo: state.combo,
    mistakes: state.mistakes,
    hintsLeft: state.hintsLeft,
    hintId: state.hintId,
    timeLeft: Math.round(state.timeLeft),
    playing: state.playing,
    finished: state.finished,
  }),
  differences: () => level().differences.map((d) => ({ ...d })),
};
