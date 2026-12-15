// Bunyi Dua Lentera: semua disintesis WebAudio, tanpa berkas suara eksternal.
// Konteks audio baru dibuat pada interaksi pertama (kebijakan autoplay
// peramban), jadi tidak ada bunyi sebelum pemain menyentuh apa pun.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

// Ketemu: dua nada naik seperti lonceng kecil; combo menaikkan nadanya.
export function soundFound(combo = 0) {
  const base = 660 * Math.pow(2, Math.min(combo, 6) / 12);
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.09, 0.3, 'sine', 0.16);
  tone(base * 2, 0.09, 0.18, 'triangle', 0.06);
}

// Salah: dengung rendah pendek.
export function soundWrong() {
  tone(196, 0, 0.22, 'triangle', 0.14);
  tone(147, 0.05, 0.26, 'triangle', 0.12);
}

// Petunjuk: gemerincing tiga nada.
export function soundHint() {
  tone(880, 0, 0.16, 'sine', 0.12);
  tone(1174, 0.08, 0.16, 'sine', 0.12);
  tone(1568, 0.16, 0.24, 'sine', 0.1);
}

// Menang level: arpeggio pentatonik hangat.
export function soundWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'sine', 0.15));
  tone(262, 0, 0.7, 'triangle', 0.07);
}

// Waktu habis: nada turun pelan.
export function soundLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.34, 'triangle', 0.12));
}

// Klik tombol UI.
export function soundClick() {
  tone(740, 0, 0.08, 'triangle', 0.07);
}
