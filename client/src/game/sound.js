// Lightweight sound engine using the Web Audio API — everything here
// is generated on the fly, so there are no audio files to host or
// download. Preferences (muted / music on-off) persist in localStorage.

let ctx = null;
let muted = localStorage.getItem('snakeMuted') === 'true';
let musicOn = localStorage.getItem('snakeMusicOn') !== 'false'; // default: on
let musicTimer = null;
let musicStep = 0;

function getContext() {
  if (!ctx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioContextClass();
  }
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
  return ctx;
}

function beep({ freq = 440, duration = 0.1, type = 'square', volume = 0.15, startDelay = 0 }) {
  if (muted) return;
  const audioCtx = getContext();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  const t0 = audioCtx.currentTime + startDelay;
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export function playEat() {
  beep({ freq: 660, duration: 0.08, type: 'square', volume: 0.18 });
}

export function playStageUp() {
  [523, 659, 784].forEach((freq, i) => {
    beep({ freq, duration: 0.12, type: 'triangle', volume: 0.16, startDelay: i * 0.09 });
  });
}

export function playGameOver() {
  [392, 330, 262].forEach((freq, i) => {
    beep({ freq, duration: 0.18, type: 'sawtooth', volume: 0.15, startDelay: i * 0.12 });
  });
}

export function playWin() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    beep({ freq, duration: 0.14, type: 'triangle', volume: 0.18, startDelay: i * 0.1 });
  });
}

const MUSIC_NOTES = [261.6, 329.6, 392.0, 329.6, 261.6, 196.0, 261.6, 329.6];

export function startMusic() {
  if (!musicOn || muted || musicTimer) return;
  getContext();
  musicTimer = setInterval(() => {
    if (muted || !musicOn) return;
    const freq = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
    beep({ freq, duration: 0.35, type: 'sine', volume: 0.05 });
    musicStep += 1;
  }, 420);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = value;
  localStorage.setItem('snakeMuted', String(value));
  if (muted) stopMusic();
  else if (musicOn) startMusic();
}

export function isMusicOn() {
  return musicOn;
}

export function setMusicOn(value) {
  musicOn = value;
  localStorage.setItem('snakeMusicOn', String(value));
  if (value && !muted) startMusic();
  else stopMusic();
}

// Must be called from within a user gesture handler (click/tap/keydown)
// the first time — browsers block audio until the user has interacted
// with the page at least once.
export function primeAudio() {
  getContext();
}