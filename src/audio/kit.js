// Small synthesis kit shared by effects, voices and music. Works on a live or an offline audio context.
// Every sound starts and ends at zero, with an attack of 4 ms or more, so nothing clicks.
export const midi = n => 440 * 2 ** ((n - 69) / 12);

export function createKit(ctx, rnd = Math.random) {
  const len = ctx.sampleRate * 3 | 0, white = ctx.createBuffer(1, len, ctx.sampleRate), data = white.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = rnd() * 2 - 1;

  // Nodes made inside group() belong together: when the last source has ended they are all taken apart.
  // Nodes made outside a group stay for good.
  const groups = new Set(); let open = null;
  const own = (node, end = 0) => { if (open) { open.nodes.push(node); open.end = Math.max(open.end, end); } return node; };
  function group(make) { const was = open, g = open = { nodes: [], end: 0 }; try { make(); } finally { open = was; groups.add(g); } return g; }
  function free(g) { for (const n of g.nodes) { n.stop?.(); n.disconnect(); } groups.delete(g); }
  const sweep = now => { for (const g of groups) if (g.end + 0.3 < now) free(g); };

  const gain = (v, out) => { const g = own(ctx.createGain()); g.gain.value = v; if (out) g.connect(out); return g; };
  const filter = (type, hz, q, out) => { const f = own(ctx.createBiquadFilter()); f.type = type; f.frequency.value = hz; f.Q.value = q; if (out) f.connect(out); return f; };
  function noise(t, end, out, loop = false) {
    const s = own(ctx.createBufferSource(), loop ? Infinity : end); s.buffer = white; s.loop = true;
    s.connect(out); s.start(t, rnd() * 2.5); if (!loop) s.stop(end);
    return s;
  }
  // Fast rise, natural fall
  function strike(t, v, a, d, out) {
    const g = gain(0, out), p = g.gain, end = t + a + d + 0.012;
    p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + a); p.exponentialRampToValueAtTime(v * 0.001, t + a + d); p.linearRampToValueAtTime(0, end);
    return [g, end];
  }
  // Rise, hold, fall
  function swell(t, v, a, h, r, out) {
    const g = gain(0, out), p = g.gain, end = t + a + h + r;
    p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + a); p.linearRampToValueAtTime(v, t + a + h); p.linearRampToValueAtTime(0, end);
    return [g, end];
  }
  function osc(type, hz, t, end, out, to, glide) {
    const o = own(ctx.createOscillator(), end + 0.01); if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type);
    o.frequency.setValueAtTime(hz, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + (glide || end - t));
    o.connect(out); o.start(t); o.stop(end + 0.01);
    return o;
  }
  const kit = {
    ctx, rnd, own, group, free, sweep, get live() { let n = 0; for (const g of groups) n += g.nodes.length; return n; },
    gain, filter, noise, strike, swell, osc,
    pick: list => list[rnd() * list.length | 0],
    vary: (x, by) => x * (1 + (rnd() * 2 - 1) * by),
    ping(out, t, hz, v, d, { a = 0.005, type = 'sine', to, glide } = {}) {
      const [g, end] = strike(t, v, a, d, out); osc(type, hz, t, end, g, to, glide);
    },
    hiss(out, t, hz, v, d, { a = 0.006, type = 'bandpass', q = 1, to } = {}) {
      const [g, end] = strike(t, v, a, d, out), f = filter(type, hz, q, filter('lowpass', Math.min(5200, Math.max(hz, to || 0) * 1.7), 0.3, g)); // the second filter takes the hiss off
      if (to) { f.frequency.setValueAtTime(hz, t); f.frequency.exponentialRampToValueAtTime(to, end); }
      noise(t, end, f);
    },
    brush(out, t, hz, v, a, h, r, { type = 'bandpass', q = 1, to } = {}) {
      const [g, end] = swell(t, v, a, h, r, out), f = filter(type, hz, q, filter('lowpass', Math.min(5200, Math.max(hz, to || 0) * 1.7), 0.3, g)); // the second filter takes the hiss off
      if (to) { f.frequency.setValueAtTime(hz, t); f.frequency.exponentialRampToValueAtTime(to, end); }
      noise(t, end, f);
    },
    // partials: [ratio, level, length]
    bell(out, t, hz, v, d, partials) { for (const [r, l, s] of partials) kit.ping(out, t, hz * r, v * l, d * s, { a: 0.004 }); },
  };
  return kit;
}
