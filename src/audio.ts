// Tiny synthesized sound effects (no audio assets). The context is created on
// the first user gesture, as browsers require.
let ac: AudioContext | null = null;
let enabled = true;
let noiseBuf: AudioBuffer | null = null;
const last: Record<string, number> = {};

function ready(key: string, gap: number): AudioContext | null {
  if (!enabled || !ac || ac.state !== 'running') return null;
  const t = ac.currentTime;
  if (t - (last[key] ?? -1) < gap) return null;    // avoid stacking identical sounds
  last[key] = t;
  return ac;
}

function tone(a: AudioContext, f0: number, f1: number, dur: number, vol: number, type: OscillatorType = 'sine') {
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(a: AudioContext, dur: number, vol: number, freq: number, type: BiquadFilterType = 'lowpass') {
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, Math.floor(a.sampleRate * 0.4), a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
  s.buffer = noiseBuf;
  f.type = type;
  f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f);
  f.connect(g);
  g.connect(a.destination);
  s.start(t);
  s.stop(t + dur + 0.02);
}

export const sfx = {
  unlock() {
    try {
      if (!ac) {
        const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
        const Ctor = w.AudioContext ?? w.webkitAudioContext;
        if (Ctor) ac = new Ctor();
      }
      if (ac && ac.state === 'suspended') void ac.resume();
    } catch {
      ac = null;   // audio unavailable: the game simply stays silent
    }
  },
  setEnabled(v: boolean) { enabled = v; },
  hit(v: number) {
    const a = ready('hit', 0.012);
    if (!a) return;
    const g = 0.05 + 0.3 * v;
    tone(a, 2300 + 900 * v, 1500, 0.035, g, 'triangle');
    noise(a, 0.03, g * 0.8, 3200, 'highpass');
  },
  rail(v: number) {
    const a = ready('rail', 0.03);
    if (!a) return;
    tone(a, 150, 70, 0.11, 0.1 + 0.3 * v);
    noise(a, 0.06, 0.05 + 0.1 * v, 500);
  },
  pocket() {
    const a = ready('pocket', 0.05);
    if (!a) return;
    tone(a, 110, 45, 0.3, 0.4);
    noise(a, 0.28, 0.25, 420);
  },
  cue(v: number) {
    const a = ready('cue', 0.05);
    if (!a) return;
    tone(a, 700, 260, 0.06, 0.2 + 0.3 * v, 'triangle');
    noise(a, 0.04, 0.15 + 0.2 * v, 1800, 'bandpass');
  },
};
