// Sample-based pool audio.
//
// The effects are recorded-style one-shots in /public/sounds: phenolic ball
// clicks, a timber-and-rubber cushion thud, a ball dropping into the return,
// and a leather cue tip. Each playback is lightly randomised in pitch, level
// and stereo position so repeated collisions never sound machine-gunned, and
// a short convolution tail places the table in a large, quiet room.
//
// The context is created on the first user gesture, as browsers require. If a
// sample has not decoded yet (or the files cannot be fetched at all) a compact
// synthesiser stands in, so the table is never silent.

type SampleName =
  | "ball-hit-1"
  | "ball-hit-2"
  | "ball-hit-3"
  | "ball-hit-4"
  | "ball-hit-5"
  | "ball-hit-6"
  | "ball-hit-7"
  | "ball-hit-8"
  | "cushion"
  | "pocket"
  | "cue-strike"
  | "ui-tick";

const SAMPLE_NAMES: SampleName[] = [
  "ball-hit-1",
  "ball-hit-2",
  "ball-hit-3",
  "ball-hit-4",
  "ball-hit-5",
  "ball-hit-6",
  "ball-hit-7",
  "ball-hit-8",
  "cushion",
  "pocket",
  "cue-strike",
  "ui-tick",
];

let ac: AudioContext | null = null;
let master: GainNode | null = null;
let wet: GainNode | null = null;
let enabled = true;
let loading = false;
let armed = false; // a user gesture has unlocked audio

const buffers = new Map<SampleName, AudioBuffer>();
const last: Record<string, number> = {};

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/** A plausible hall: exponentially decaying noise, gently low-passed. */
function roomImpulse(a: AudioContext): AudioBuffer {
  const seconds = 0.85;
  const length = Math.floor(a.sampleRate * seconds);
  const buffer = a.createBuffer(2, length, a.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    let smooth = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const decay = Math.pow(1 - t, 2.6);
      smooth = smooth * 0.72 + (Math.random() * 2 - 1) * 0.28;
      data[i] = smooth * decay;
    }
  }
  return buffer;
}

function context(): AudioContext | null {
  if (!enabled) return null;
  if (!ac) {
    try {
      const w = window as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const Ctor = w.AudioContext ?? w.webkitAudioContext;
      if (!Ctor) return null;
      ac = new Ctor();
      master = ac.createGain();
      master.gain.value = 0.85;
      master.connect(ac.destination);

      const convolver = ac.createConvolver();
      convolver.buffer = roomImpulse(ac);
      wet = ac.createGain();
      wet.gain.value = 0.14;
      wet.connect(convolver);
      convolver.connect(master);
    } catch {
      ac = null; // audio unavailable: the game simply stays silent
      master = null;
      wet = null;
    }
  }
  if (ac && ac.state === "suspended") void ac.resume();
  return ac && ac.state === "running" ? ac : null;
}

async function loadSamples(a: AudioContext) {
  if (loading) return;
  loading = true;
  await Promise.allSettled(
    SAMPLE_NAMES.map(async (name) => {
      try {
        const response = await fetch(`/sounds/${name}.wav`);
        if (!response.ok) return;
        const bytes = await response.arrayBuffer();
        const decoded = await a.decodeAudioData(bytes);
        buffers.set(name, decoded);
      } catch {
        // Keep the synthesiser fallback for this voice.
      }
    }),
  );
}

type PlayOptions = {
  gain?: number;
  rate?: number;
  pan?: number;
  key?: string;
  gap?: number;
  /** Low-pass ceiling in Hz: softer collisions lose their top end. */
  tone?: number;
};

function playSample(name: SampleName, options: PlayOptions = {}) {
  const a = context();
  if (!a || !master) return false;
  const buffer = buffers.get(name);
  if (!buffer) return false;

  const key = options.key ?? name;
  const now = a.currentTime;
  if (options.gap !== undefined && now - (last[key] ?? -1) < options.gap)
    return true;
  last[key] = now;

  const source = a.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = options.rate ?? 1;

  const gain = a.createGain();
  gain.gain.value = options.gain ?? 0.7;

  if (options.tone) {
    // Phenolic click: a hard hit is bright and instantaneous, a soft one is a
    // duller, lower report. Rolling the top off by impact strength gives the
    // samples the dynamics a sampled loop alone cannot.
    const filter = a.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = clamp(options.tone, 400, 16000);
    filter.Q.value = 0.4;
    source.connect(filter);
    filter.connect(gain);
  } else {
    source.connect(gain);
  }
  if (a.createStereoPanner) {
    const panner = a.createStereoPanner();
    panner.pan.value = clamp(options.pan ?? 0, -1, 1);
    gain.connect(panner);
    panner.connect(master);
    if (wet) panner.connect(wet);
  } else {
    gain.connect(master);
    if (wet) gain.connect(wet);
  }

  source.start(now);
  return true;
}

// ---------------------------------------------------------------------------
// Fallback synthesis (used until the samples are decoded).
// ---------------------------------------------------------------------------

let noiseBuffer: AudioBuffer | null = null;

function fallbackNoise(a: AudioContext) {
  if (!noiseBuffer) {
    noiseBuffer = a.createBuffer(
      1,
      Math.floor(a.sampleRate * 0.4),
      a.sampleRate,
    );
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

function tone(
  f0: number,
  f1: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine",
) {
  const a = context();
  if (!a || !master) return;
  const osc = a.createOscillator();
  const gain = a.createGain();
  const now = a.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(f0, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function noise(
  duration: number,
  volume: number,
  frequency: number,
  type: BiquadFilterType = "lowpass",
) {
  const a = context();
  if (!a || !master) return;
  const source = a.createBufferSource();
  const filter = a.createBiquadFilter();
  const gain = a.createGain();
  const now = a.currentTime;
  source.buffer = fallbackNoise(a);
  filter.type = type;
  filter.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  source.start(now);
  source.stop(now + duration + 0.02);
}

// Eight takes of the same phenolic click, recorded-style: a hard, glassy snap
// with a 10 ms body and almost nothing after it. Variants differ by a few
// percent in pitch and in where the second micro-contact lands.
const BALL_VOICES: SampleName[] = [
  "ball-hit-1",
  "ball-hit-2",
  "ball-hit-3",
  "ball-hit-4",
  "ball-hit-5",
  "ball-hit-6",
  "ball-hit-7",
  "ball-hit-8",
];

export const sfx = {
  /** Create or resume the audio context. Must be called from a user gesture. */
  unlock() {
    armed = true;
    const a = context();
    if (a) void loadSamples(a);
  },
  setEnabled(value: boolean) {
    enabled = value;
    if (!value && master && ac)
      master.gain.setTargetAtTime(0, ac.currentTime, 0.01);
    else if (value && master && ac)
      master.gain.setTargetAtTime(0.85, ac.currentTime, 0.01);
    // Only spin the context back up once a gesture has unlocked audio.
    if (value && armed) this.unlock();
  },
  /**
   * Ball on ball. `v` is 0..1 impact strength, `pan` places it across the table.
   * A soft roll is a dull, short tick; a break is a bright crack with a little
   * rubbery body under it.
   */
  hit(v: number, pan?: number) {
    const strength = clamp(v, 0, 1);
    if (strength < 0.015) return;
    const voice = BALL_VOICES[Math.floor(Math.random() * BALL_VOICES.length)];
    const played = playSample(voice, {
      key: "hit",
      gap: 0.007,
      // Steep curve: light taps stay out of the way, hard hits really crack.
      gain: 0.08 + 0.72 * Math.pow(strength, 0.9),
      // Pitch drifts a little with force, the way real balls brighten.
      rate: rand(0.965, 1.035) * (0.97 + 0.075 * strength),
      // Only the very soft contacts lose their top end.
      tone: 5200 + 9800 * Math.pow(strength, 0.55),
      pan: pan === undefined ? rand(-0.28, 0.28) : clamp(pan, -1, 1),
    });
    if (!played) {
      tone(
        2500 + 1200 * strength,
        1900,
        0.028,
        0.05 + 0.32 * strength,
        "triangle",
      );
      noise(0.022, 0.05 + 0.3 * strength, 3600, "highpass");
    }
  },
  /** Cushion contact. */
  rail(v: number) {
    const strength = clamp(v, 0, 1);
    const played = playSample("cushion", {
      key: "rail",
      gap: 0.028,
      gain: 0.12 + 0.5 * Math.pow(strength, 0.8),
      rate: rand(0.93, 1.06),
      pan: rand(-0.4, 0.4),
    });
    if (!played) {
      tone(150, 70, 0.11, 0.1 + 0.3 * strength);
      noise(0.06, 0.05 + 0.1 * strength, 500);
    }
  },
  /** Ball falling into a pocket. */
  pocket() {
    const played = playSample("pocket", {
      gain: 0.78,
      rate: rand(0.95, 1.05),
      pan: rand(-0.25, 0.25),
    });
    if (!played) {
      tone(110, 45, 0.3, 0.4);
      noise(0.28, 0.25, 420);
    }
  },
  /** Leather tip meeting the cue ball. */
  cue(v: number) {
    const strength = clamp(v, 0, 1);
    const played = playSample("cue-strike", {
      gain: 0.28 + 0.42 * strength,
      rate: rand(0.96, 1.05),
      pan: rand(-0.15, 0.15),
    });
    if (!played) {
      tone(700, 260, 0.06, 0.2 + 0.3 * strength, "triangle");
      noise(0.04, 0.15 + 0.2 * strength, 1800, "bandpass");
    }
  },
  /** Quiet interface tick for buttons and navigation. */
  ui() {
    const played = playSample("ui-tick", {
      gain: 0.12,
      rate: rand(0.97, 1.06),
      pan: rand(-0.2, 0.2),
    });
    if (!played) noise(0.01, 0.02, 2600, "highpass");
  },
};
