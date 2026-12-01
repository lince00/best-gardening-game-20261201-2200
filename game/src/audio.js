// Efek suara sintetis WebAudio — tanpa file audio, tanpa network.
export function createAudio() {
  let ctx = null, muted = false;
  const ac = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };
  function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = 0) {
    if (muted) return;
    const c = ac(); if (!c) return;
    try {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, c.currentTime + when);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + when + dur);
      g.gain.setValueAtTime(vol, c.currentTime + when);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + when + dur);
      o.connect(g); g.connect(c.destination);
      o.start(c.currentTime + when); o.stop(c.currentTime + when + dur + 0.02);
    } catch { /* abaikan */ }
  }
  function noise(dur, vol = 0.08, when = 0) {
    if (muted) return;
    const c = ac(); if (!c) return;
    try {
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = c.createBufferSource(); s.buffer = buf;
      const g = c.createGain(); g.gain.value = vol;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800;
      s.connect(f); f.connect(g); g.connect(c.destination);
      s.start(c.currentTime + when);
    } catch { /* abaikan */ }
  }
  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    plant() { tone(420, 0.09, 'triangle', 0.10); tone(640, 0.08, 'triangle', 0.08, 0.06); },
    water() { noise(0.28, 0.10); tone(900, 0.2, 'sine', 0.04, 0, 500); },
    harvest() { tone(660, 0.1, 'triangle', 0.11); tone(880, 0.12, 'triangle', 0.11, 0.08); tone(1320, 0.14, 'sine', 0.08, 0.16); },
    coin() { tone(988, 0.08, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, 0.07); },
    buy() { tone(520, 0.08, 'triangle', 0.09); tone(780, 0.1, 'triangle', 0.09, 0.06); },
    error() { tone(160, 0.16, 'sawtooth', 0.07, 0, 110); },
    day() { [523, 659, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.08, i * 0.07)); },
    rain() { noise(0.5, 0.06); },
    pest() { tone(300, 0.1, 'square', 0.05, 0, 520); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.10, i * 0.11)); },
  };
}
