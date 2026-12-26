// Notes for the family tune, one small instrument per recipe: (out, start, note, level, ring, seconds held).
// Each country plays the same tune on two of them; the UK keeps the felt piano for everything.
import { midi } from './kit.js';

export function createInstruments(kit) {
  const { ping, hiss, brush, strike, swell, osc, filter } = kit;
  // A plucked string: bright at first, dark as it rings. bright = how many overtones the pluck has
  const pluck = (out, t, hz, v, d, bright) => {
    const [g, end] = strike(t, v, 0.005, d, out), f = filter('lowpass', hz * bright, 0.8, g);
    f.frequency.setValueAtTime(Math.min(5200, hz * bright), t); f.frequency.exponentialRampToValueAtTime(hz * 1.2, t + d * 0.5);
    osc('sawtooth', hz, t, end, f);
  };
  const play = {
    felt(out, t, n, v, d) {
      const hz = midi(n);
      ping(out, t, hz, v, d, { a: 0.012 }); ping(out, t, hz * 2.001, v * 0.3, d * 0.6, { a: 0.012 }); ping(out, t, hz * 3.003, v * 0.1, d * 0.3, { a: 0.01 });
    },
    upright(out, t, n, v, d) { // two strings a hair apart, and the hammer
      const hz = midi(n);
      ping(out, t, hz * 1.002, v * 0.62, d * 0.8, { a: 0.006, type: 'triangle' }); ping(out, t, hz * 0.998, v * 0.5, d, { a: 0.006, type: 'triangle' });
      ping(out, t, hz * 2.004, v * 0.42, d * 0.5); ping(out, t, hz * 4.02, v * 0.07, d * 0.2); hiss(out, t, 900, v * 0.5, 0.035, { q: 0.7 });
    },
    accordion(out, t, n, v, d, held = d) { // two reeds beating against each other
      const hz = midi(n), [g, end] = swell(t, v * 0.5, 0.05, Math.max(0.05, held - 0.12), 0.16, out), f = filter('lowpass', 3400, 0.4, filter('highpass', 420, 0.5, g));
      osc('sawtooth', hz * 0.997, t, end, f); osc('sawtooth', hz * 1.004, t, end, f);
    },
    guitar: (out, t, n, v, d) => pluck(out, t, midi(n), v * 1.5, Math.min(d, 1.3), 5),
    strings(out, t, n, v, d) { pluck(out, t, midi(n), v * 1.7, Math.min(d, 0.95), 11); hiss(out, t, 1500, v * 0.8, 0.03, { q: 1.2 }); },
    wooden(out, t, n, v, d) { const hz = midi(n); ping(out, t, hz, v * 1.5, Math.min(d, 0.55)); ping(out, t, hz * 3.93, v * 0.3, 0.09); },
    brushes(out, t, at) { if (at) { brush(out, t, 2300, 0.075, 0.03, 0.02, 0.13, { q: 0.6 }); hiss(out, t, 1500, 0.05, 0.04); } else { brush(out, t, 1700, 0.05, 0.12, 0.1, 0.3, { q: 0.6 }); ping(out, t, 92, 0.13, 0.16); } },
  };
  const bands = {
    uk: { lead: play.felt, comp: play.felt },
    us: { lead: play.upright, comp: play.upright, beat: play.brushes },
    it: { lead: play.accordion, comp: play.guitar },
    jp: { lead: play.strings, comp: play.wooden },
  };
  return { ...play, band: country => bands[country] || bands.uk };
}
