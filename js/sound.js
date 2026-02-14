// Web Audio API retro beeps

let audioCtx = null;
let enabled = true;

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(freq, duration = 0.08, type = 'square', volume = 0.1) {
  if (!enabled) return;
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Audio not available
  }
}

export const sound = {
  setEnabled(val) {
    enabled = val;
  },

  isEnabled() {
    return enabled;
  },

  keypress() {
    playTone(800, 0.03, 'square', 0.05);
  },

  enter() {
    playTone(600, 0.06, 'square', 0.08);
  },

  success() {
    playTone(523, 0.1, 'square', 0.1);
    setTimeout(() => playTone(659, 0.1, 'square', 0.1), 100);
    setTimeout(() => playTone(784, 0.15, 'square', 0.1), 200);
  },

  error() {
    playTone(200, 0.15, 'sawtooth', 0.1);
  },

  flip() {
    playTone(440, 0.05, 'sine', 0.08);
  },

  navigate() {
    playTone(1000, 0.04, 'square', 0.06);
  },

  complete() {
    playTone(523, 0.12, 'square', 0.1);
    setTimeout(() => playTone(659, 0.12, 'square', 0.1), 120);
    setTimeout(() => playTone(784, 0.12, 'square', 0.1), 240);
    setTimeout(() => playTone(1047, 0.2, 'square', 0.12), 360);
  },
};
