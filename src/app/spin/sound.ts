/**
 * The wheel's sounds, synthesised with Web Audio (no audio files to load). Every call is safe on a device
 * without audio: it just stays quiet.
 */

let ctx: AudioContext | null = null;
let out: AudioNode | null = null;
let noise: AudioBuffer | null = null;

function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    // A limiter keeps the fanfare and applause from clipping when they overlap
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.connect(ctx.destination);
    out = limit;
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { c: ctx, out: out!, noise: noise! };
}

let failed = false;
const safe = (play: () => void) => () => {
  if (failed) return;
  try {
    play();
  } catch (e) {
    failed = true; // log once, then stay quiet instead of failing on every tick
    console.error("Spin sounds unavailable", e);
  }
};

/** A note with a quick attack and a decay. `bend` slides the pitch to that many Hz by the end. */
function note(freq: number, at: number, dur: number, gain: number, type: OscillatorType, opts: { bend?: number; wobble?: number; cutoff?: number } = {}) {
  const { c, out } = audio();
  const t = c.currentTime + at;
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (opts.bend) o.frequency.linearRampToValueAtTime(opts.bend, t + dur);
  if (opts.wobble) {
    // Vibrato: a slow oscillator nudging the pitch
    const lfo = c.createOscillator();
    const depth = c.createGain();
    lfo.frequency.value = 6;
    depth.gain.value = opts.wobble;
    lfo.connect(depth).connect(o.frequency);
    lfo.start(t);
    lfo.stop(t + dur);
  }
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  g.gain.setValueAtTime(gain, t + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node: AudioNode = o;
  if (opts.cutoff) {
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = opts.cutoff;
    node = node.connect(f);
  }
  node.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** A burst of filtered noise: clicks, claps and whooshes */
function burst(at: number, dur: number, gain: number, type: BiquadFilterType, freq: number, toFreq?: number) {
  const { c, out, noise } = audio();
  const t = c.currentTime + at;
  const src = c.createBufferSource();
  src.buffer = noise;
  const f = c.createBiquadFilter();
  f.type = type;
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(freq, t);
  if (toFreq) f.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.01, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
}

export const sounds = {
  /** The wooden peg flicking past the pointer */
  tick: safe(() => {
    burst(0, 0.035, 0.35, "bandpass", 2600 + Math.random() * 600);
    note(900, 0, 0.03, 0.04, "square");
  }),

  /** A whoosh as the wheel takes off */
  whoosh: safe(() => burst(0, 0.7, 0.25, "bandpass", 300, 2400)),

  /** Fanfare, sparkles and a round of applause */
  win: safe(() => {
    // Ta-da: three quick notes up, then a held major chord
    [392, 523, 659].forEach((f, i) => note(f, i * 0.12, 0.16, 0.12, "sawtooth", { cutoff: 2800 }));
    [523, 659, 784, 1047].forEach((f) => note(f, 0.38, 1.3, 0.07, "sawtooth", { cutoff: 3200, wobble: 4 }));
    note(131, 0.38, 1.3, 0.12, "triangle");
    // Sparkles on top
    for (let i = 0; i < 10; i++) note(1800 + Math.random() * 1800, 0.45 + i * 0.09, 0.18, 0.04, "sine");
    // Applause: lots of tiny claps that swell and fade
    for (let i = 0; i < 70; i++) {
      const at = 0.4 + Math.random() * 1.8;
      const swell = Math.sin(((at - 0.4) / 1.8) * Math.PI);
      burst(at, 0.05, 0.05 + 0.15 * swell, "bandpass", 1200 + Math.random() * 1600);
    }
  }),

  /** Sad trombone: wah, wah, wah, waaah */
  sorry: safe(() => {
    const opts = { cutoff: 1100 };
    note(294, 0, 0.42, 0.14, "sawtooth", { ...opts, bend: 285 });
    note(277, 0.45, 0.42, 0.14, "sawtooth", { ...opts, bend: 268 });
    note(262, 0.9, 0.42, 0.14, "sawtooth", { ...opts, bend: 253 });
    note(247, 1.35, 1.2, 0.14, "sawtooth", { ...opts, bend: 233, wobble: 7 });
  }),

  /** Something went wrong: a soft low thud */
  miss: safe(() => note(160, 0, 0.35, 0.12, "triangle", { bend: 110 })),
};
