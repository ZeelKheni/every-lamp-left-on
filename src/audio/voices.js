// Five people without words. A buzzing source passes through mouth shapes; pitch, rhythm and mouth size make the person.
const VOWELS = { m: [260, 900, 0.05], u: [330, 850, 0.22], o: [480, 950, 0.4], a: [760, 1250, 0.5], e: [470, 1850, 0.3], i: [310, 2250, 0.22] };
// base Hz, mouth size, vibrato [Hz, depth in cents], breath, level
const PEOPLE = {
  you: { hz: 400, size: 1.35, vib: [6.5, 18], breath: 0.05, v: 0.62 },
  mum: { hz: 218, size: 1.1, vib: [5.4, 14], breath: 0.05, v: 0.8 },
  dad: { hz: 110, size: 0.92, vib: [4.6, 16], breath: 0.04, v: 1.25 },
  posy: { hz: 305, size: 1.24, vib: [6, 10], breath: 0.03, v: 0.68 },
  gramps: { hz: 126, size: 0.96, vib: [4.2, 38], breath: 0.09, v: 1.15 },
};
// A phrase is a list of syllables: [semitones above base, seconds, mouth, gap after]
const MURMURS = {
  you: [[[0, 0.16, 'a', 0.05], [3, 0.2, 'e', 0]], [[2, 0.14, 'u', 0.03], [5, 0.24, 'a', 0]], [[4, 0.3, 'e', 0.04], [0, 0.12, 'a', 0]]],
  mum: [[[3, 0.11, 'e', 0.02], [5, 0.12, 'a', 0.02], [2, 0.11, 'o', 0.03], [0, 0.2, 'm', 0]], [[0, 0.1, 'm', 0.02], [4, 0.13, 'i', 0.03], [3, 0.1, 'a', 0.02], [-1, 0.18, 'o', 0]]],
  dad: [[[0, 0.2, 'o', 0.05], [4, 0.24, 'a', 0.04], [-2, 0.34, 'o', 0]], [[5, 0.26, 'a', 0.06], [2, 0.16, 'u', 0.03], [-1, 0.32, 'm', 0]]],
  posy: [[[0, 0.08, 'e', 0.03], [2, 0.08, 'a', 0.03], [2, 0.08, 'i', 0.03], [7, 0.2, 'a', 0]], [[5, 0.09, 'a', 0.05], [5, 0.09, 'a', 0.05], [1, 0.18, 'o', 0]]],
  gramps: [[[2, 0.3, 'm', 0.14], [0, 0.24, 'o', 0.05], [-3, 0.42, 'm', 0]], [[0, 0.22, 'a', 0.16], [3, 0.3, 'o', 0.06], [-2, 0.36, 'm', 0]]],
};
// Mum hums the family tune; Dad gets the end of it wrong. base here is the G nearest each voice.
const HUMS = {
  you: [392, [[0, 0.3, 'm', 0.04], [4, 0.26, 'm', 0.04], [2, 0.44, 'u', 0]]],
  mum: [196, [[0, 0.3, 'm', 0.02], [4, 0.3, 'm', 0.02], [7, 0.32, 'm', 0.02], [9, 0.46, 'm', 0.02], [7, 0.5, 'm', 0]]],
  dad: [98, [[0, 0.26, 'u', 0.03], [4, 0.26, 'm', 0.03], [7, 0.26, 'u', 0.03], [10, 0.4, 'o', 0.05], [3, 0.24, 'm', 0.03], [5, 0.44, 'o', 0]]],
  posy: [294, [[5, 0.13, 'm', 0.04], [5, 0.13, 'm', 0.04], [9, 0.13, 'u', 0.04], [5, 0.13, 'm', 0.04], [2, 0.3, 'u', 0]]],
  gramps: [131, [[4, 0.42, 'm', 0.1], [2, 0.36, 'm', 0.1], [0, 0.66, 'm', 0]]],
};

export function createVoices(kit) {
  const { ctx, gain, filter } = kit;
  const wave = ctx.createPeriodicWave(new Float32Array(26), Float32Array.from({ length: 26 }, (_, n) => n ? n ** -1.15 : 0));
  function say(out, t, who, hz, phrase, { v = 1, fast = 1 } = {}) {
    const p = PEOPLE[who], total = phrase.reduce((s, x) => s + (x[1] + x[3]) / fast, 0), end = t + total + 0.25;
    const env = gain(0), top = filter('lowpass', 3000, 0.4, out), o = kit.own(ctx.createOscillator(), end);
    env.connect(top); o.setPeriodicWave(wave); env.gain.setValueAtTime(0, t);
    const mix = [1, 0.4].map((l, i) => { const g = gain(l, env), f = filter('bandpass', 400, i ? 5 : 2.2, g); o.connect(f); return { g, f }; });
    const body = filter('lowpass', hz * 2.4, 0.3, gain(0.3, env)); o.connect(body);
    const lfo = kit.own(ctx.createOscillator(), end), depth = gain(p.vib[1], o.detune); lfo.frequency.value = kit.vary(p.vib[0], 0.08); lfo.connect(depth); lfo.start(t); lfo.stop(end);
    const air = filter('bandpass', 1500 * p.size, 0.8, gain(p.breath, env)); kit.noise(t, end, air);
    let at = t;
    phrase.forEach(([semi, dur, mouth, gap], i) => {
      const [f1, f2, l2] = VOWELS[mouth], d = dur / fast, f = hz * 2 ** (semi / 12), slide = i ? 0.028 : 0.001;
      if (i) o.frequency.setTargetAtTime(f, at, slide); else { o.frequency.setValueAtTime(f * 0.95, t); o.frequency.setTargetAtTime(f, t, 0.04); }
      const set = (param, x) => i ? param.setTargetAtTime(x, at, 0.03) : param.setValueAtTime(x, t);
      set(mix[0].f.frequency, f1 * p.size); set(mix[1].f.frequency, f2 * p.size); set(mix[1].g.gain, l2);
      env.gain.setTargetAtTime(p.v * v * (mouth === 'm' ? 0.95 : 0.75), at, 0.022);
      env.gain.setTargetAtTime(gap > 0.025 || i === phrase.length - 1 ? 0 : p.v * v * 0.35, at + d * 0.8, 0.035);
      at += d + gap / fast;
    });
    env.gain.setTargetAtTime(0, at, 0.03);
    o.start(t); o.stop(end);
  }
  const base = (who, age) => who === 'you' ? 430 - age * 17 : who === 'posy' ? 318 - age * 8 : PEOPLE[who].hz;
  return {
    murmur: (out, t, who, { age = 3, v = 1 } = {}) => say(out, t, who, kit.vary(base(who, age), 0.04), kit.pick(MURMURS[who]), { v: v * 0.9, fast: kit.vary(1, 0.06) }),
    hum: (out, t, who, { v = 1 } = {}) => say(out, t, who, HUMS[who][0], HUMS[who][1], { v }),
    giggle(out, t, { age = 3, v = 1 } = {}) {
      const n = 4 + (kit.rnd() * 2 | 0), top = 7 + kit.rnd() * 2;
      say(out, t, 'you', base('you', age), Array.from({ length: n }, (_, i) => [top - i * 1.3 + (i % 2), 0.075 + i * 0.006, i % 2 ? 'e' : 'a', 0.045]), { v: v * 0.95 });
    },
    laugh: (out, t, who, { v = 1 } = {}) => say(out, t, who, base(who, 0) * 1.1, [[5, 0.12, 'a', 0.06], [4, 0.12, 'a', 0.06], [2, 0.13, 'a', 0.06], [0, 0.2, 'o', 0]], { v }),
    yawn(out, t, { age = 3 } = {}) {
      kit.brush(out, t, 700, 0.05, 0.35, 0.1, 0.25, { to: 1500 });
      say(out, t + 0.4, 'you', base('you', age) * 0.82, [[3, 0.22, 'a', 0.01], [5, 0.3, 'a', 0.01], [1, 0.25, 'o', 0.01], [-5, 0.32, 'u', 0]], { v: 0.7 });
    },
    snore(out, t) {
      for (let i = 0; i < 7; i++) kit.hiss(out, t + i * 0.085, 330 + i * 22, 0.1 + i * 0.022, 0.11, { a: 0.03, q: 2 });
      kit.brush(out, t + 0.95, 900, 0.1, 0.12, 0.1, 0.4, { q: 1.5, to: 500 });
      say(out, t + 1.75, 'gramps', 150, [[4, 0.12, 'm', 0.03], [0, 0.22, 'm', 0]], { v: 0.8 });
    },
  };
}
