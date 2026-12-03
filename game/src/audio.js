// Letterfall sound: tiny WebAudio bleeps, no audio files, no network.
// Every sound is one oscillator + one gain envelope. Muted until the first
// user gesture creates the AudioContext (browsers block sound before that).

let audioCtx = null;
let muted = false;

function ensureCtx() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

function tone(freq, dur, type, vol, when = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const sfx = {
  unlock() {
    ensureCtx();
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted() {
    return muted;
  },
  /** A letter lands in the tray. */
  catch() {
    tone(660, 0.09, 'sine', 0.12);
    tone(990, 0.07, 'sine', 0.08, 0.04);
  },
  /** A falling letter is clicked but the tray is full. */
  full() {
    tone(220, 0.08, 'square', 0.05);
  },
  /** A valid word scores. Pitch climbs with the combo. */
  valid(combo) {
    const base = 523 + Math.min(combo, 8) * 30;
    tone(base, 0.1, 'triangle', 0.14);
    tone(base * 1.25, 0.1, 'triangle', 0.14, 0.07);
    tone(base * 1.5, 0.16, 'triangle', 0.14, 0.14);
  },
  /** Not a word: a low buzz. */
  invalid() {
    tone(160, 0.16, 'sawtooth', 0.09);
    tone(110, 0.2, 'sawtooth', 0.08, 0.05);
  },
  /** A letter hits the floor and is lost. */
  drop() {
    tone(140, 0.12, 'sine', 0.1);
  },
  /** Every 5th valid word: a little rising arpeggio. */
  levelUp() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'triangle', 0.13, i * 0.08));
  },
  /** The round ends. */
  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.13));
  },
  /** Last 10 seconds: a soft tick each second. */
  tick() {
    tone(880, 0.05, 'sine', 0.06);
  },
};
