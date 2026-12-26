// The notes below never change; tunes.band() says which two instruments play them in each country.
// "Every Lamp": an original slow waltz in G. It opens on the ferry's three rising notes (G B D), so the boat is in the family tune.
// warm = tune, waltz chords and pad. flat = the tune alone, thin and high, with long rests. tense = no tune, one low open chord now and then.
import { midi } from './kit.js';

const TUNE = [ // one bar each: [beat, note, beats long]
  [[0, 67, 1], [1, 71, 1], [2, 74, 1]], [[0, 76, 2], [2, 74, 1]], [[0, 72, 1.5], [1.5, 71, 0.5], [2, 69, 1]], [[0, 74, 3]],
  [[0, 71, 1], [1, 67, 1], [2, 71, 1]], [[0, 72, 2], [2, 76, 1]], [[0, 74, 1], [1, 72, 1], [2, 69, 1]], [[0, 69, 3]],
  [[0, 67, 1], [1, 71, 1], [2, 74, 1]], [[0, 78, 2], [2, 74, 1]], [[0, 76, 1.5], [1.5, 74, 0.5], [2, 72, 1]], [[0, 75, 2], [2, 72, 1]],
  [[0, 74, 1], [1, 71, 1], [2, 67, 1]], [[0, 69, 2], [2, 66, 1]], [[0, 67, 3]], [],
  [], [], [], [], // four bars of rest for the tune
];
const CHORDS = [ // bass, then two or three upper notes
  [43, 59, 62], [47, 62, 67], [48, 60, 64], [50, 57, 62, 66], [52, 59, 64], [48, 60, 67], [45, 60, 64], [50, 60, 66],
  [43, 59, 62], [47, 62, 66], [48, 60, 64], [48, 60, 63], [50, 59, 62], [50, 60, 66], [43, 59, 62], [43, 59, 64],
  [48, 60, 64], [47, 59, 62], [45, 60, 64], [50, 60, 66],
];
const PACE = { dawn: 0.78, day: 0.7, dusk: 0.76, night: 0.9 }; // seconds per beat

export function createMusic(kit, out, tunes) {
  const { ctx } = kit;
  const tone = kit.filter('lowpass', 2600, 0.3, out);
  let band = tunes.band('uk');
  const note = (t, n, v, d, held) => band.lead(tone, t, n, v, d, held), under = (t, n, v, d) => band.comp(tone, t, n, v, d);
  const pad = (t, n, v, d) => { const [g, end] = kit.swell(t, v, d * 0.35, d * 0.25, d * 0.5, tone); kit.osc('triangle', midi(n) * 1.002, t, end, g); kit.osc('triangle', midi(n) * 0.998, t, end, g); };
  let beat = 0, next = -1, scene = null;
  function step(t, len) {
    const bar = Math.floor(beat / 3), at = beat % 3, b = bar % 20, again = Math.floor(bar / 20) % 2, chord = CHORDS[b], night = scene.time === 'night';
    const tune = TUNE[b].filter(n => Math.floor(n[0]) === at);
    if (scene.mood === 'warm') {
      band.beat?.(tone, t, at);
      for (const [p, n, d] of tune) { note(t + (p - at) * len, n, 0.17, d * len + 1.1, d * len); if (again && b < 8) note(t + (p - at) * len, n + 12, 0.035, d * len + 0.6, d * len); }
      if (at === 0) { under(t, chord[0], 0.12, 1.9); under(t, chord[0] + 12, 0.045, 1.4); if (!night) pad(t, chord[1], 0.016, len * 4); pad(t, chord[chord.length - 1], 0.014, len * 4); }
      else chord.slice(1).forEach((n, i) => under(t + i * 0.018, n, night ? 0.03 : 0.045, 1));
    } else if (scene.mood === 'tense') {
      if (beat % 24 === 0) { pad(t, 50, 0.035, len * 9); pad(t + 0.4, 57, 0.022, len * 8); }
    } else if (b % 8 < 4) for (const [p, n, d] of tune) note(t + (p - at) * len, n + (night ? 0 : 12), 0.075, d * len + 1.3, d * len);
  }
  return {
    set(room) { scene = room; band = tunes.band(room.country); tone.frequency.setTargetAtTime(room.muffled ? 380 : { dawn: 2200, day: 3000, dusk: 2400, night: 1500 }[room.time] || 2400, ctx.currentTime, 0.7); },
    stop() { next = -1; beat = 0; },
    pump(now, until) {
      if (!scene) return;
      if (next < now) next = now + (next < 0 ? 1.2 : 0.05); // first notes after a breath; also catches up after a stall
      while (next < until) { const len = PACE[scene.time] || 0.76; kit.group(() => step(next, len)); next += len; beat++; }
    },
  };
}
