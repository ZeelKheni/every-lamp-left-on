// The whole sound of the game on any audio context, live or offline: levels, limiter, weather, music and one-shots.
import { createKit } from './kit.js';
import { createVoices } from './voices.js';
import { createEffects } from './effects.js';
import { createMusic } from './music.js';
import { createInstruments } from './instruments.js';
import { localName } from './sounds.js';

export const CEILING = 0.84; // -1.5 dBFS. The last curve cannot give more than this
// Evens out how loud each sound seems on a phone speaker (measured by check.mjs)
export const TRIM = {soft:0.82, knock:1.65, clank:0.61, giggle:0.37, hum_mum:0.2, hum_dad:0.43, hum_posy:0.19, keys:2.85, card:0.93, page:1.52, paper:1.97, lamp:1.07, pencil:1.35, yawn:0.63, boat_notes:0.82, thunder:1.8, kettle:1.27, gull:2.02, coins:2, door:1.53, hum_you:0.18, hum_gramps:0.38, murmur_you:0.37, murmur_mum:0.51, murmur_dad:0.6, murmur_posy:0.5, murmur_gramps:0.54, snore:0.45, handle:1.07, hook:2.16, rack:1.05, drip:0.83, flame:1.62, breath:1.74, sill:1.47, radiator:0.64, creak:3.76, cups:2.07, bulb:2.14, rung:1.62, pebble:0.64, crackle:2.09, squeak:3.63, leaf:1.45, rattle:3.43, block:0.67, toy_squeak:1.88, shoe:2.98, suitcase:2.32, boat_paper:1.23, drag:1.93, pull:1.53, sweep:0.93,
  // below: the countries, the hands and the life shapes
  hold:0.41, rub:1.5, flick:1.53, globe_tick:1.53, low_door:1.72, low_light:1.51, low_sign:1.02, bell:1.32, floor:2.34, treasure:1.1, buzz:1.12, china:2, tin:0.88, clock:0.59, cloth:1.45, beans:1.36, sparkle:2.5, instrument:0.48, echo_ring:1.27, echo_finger:1.19, echo_tin:0.92, echo_note:0.82, echo_tree:0.66, echo_clock:1.78,
  door_us:0.94, door_it:0.84, door_jp:0.72, flame_us:1.53, flame_it:1.23, flame_jp:0.88, bell_us:0.4, bell_it:1.68, bell_jp:1.35, floor_us:2.16, floor_it:0.92, floor_jp:1.38, lamp_us:0.78, lamp_it:0.99, lamp_jp:0.88, treasure_us:0.54, treasure_it:2.11, treasure_jp:0.86,
  low_door_us:0.9, low_door_it:1.3, low_door_jp:1.35, low_light_us:1.57, low_light_it:1.24, low_light_jp:0.95, low_sign_us:0.95, low_sign_it:1.24, low_sign_jp:0.88, gull_us:1.53, gull_it:1.78, gull_jp:2.72};

// The street outside, one bed for each pair of seasons. Numbers: [middle Hz, level] for the noise beds;
// events: [name, seconds between, level, only at these hours]. The UK is not here: it keeps its sea, rain and gulls.
const DAY = ['dawn', 'day', 'dusk'], LATE = ['dusk', 'night'];
const STREETS = {
  us: {
    warm: { air: [150, 0.1], far: [260, 0.07], wind: 0.03, rain: 0, events: [['crickets', 0.75, 1, LATE], ['crickets', 1.7, 0.6, ['dawn', 'day']], ['gull', 9, 0.6, DAY], ['slap', 15, 0.6], ['train', 34, 0.7]] },
    cold: { air: [130, 0.12], far: [210, 0.08], wind: 0.2, rain: 0, events: [['train', 19, 1], ['slap', 26, 0.5]] },
  },
  it: {
    warm: { air: [520, 0.06], far: [700, 0.05], wind: 0, rain: 0, events: [['gull', 3.2, 0.7, DAY], ['plates', 6, 0.8], ['scooter', 13, 0.7], ['tower', 31, 0.8]] },
    cold: { air: [480, 0.06], far: [600, 0.05], wind: 0.05, rain: 0.018, events: [['tower', 12, 1], ['plates', 8, 0.8], ['scooter', 21, 0.6]] },
  },
  jp: {
    warm: { air: [900, 0.03], far: [1100, 0.02], wind: 0, rain: 0, events: [['cicada', 4.6, 0.8, DAY], ['eaves', 1.1, 0.5], ['gull', 11, 0.5, DAY], ['crossing', 24, 0.7]] },
    cold: { air: [900, 0.03], far: [1500, 0.03], wind: 0.03, rain: 0.05, events: [['eaves', 0.34, 0.9], ['crossing', 17, 0.8]] },
  },
};
const HOME_BEDS = { air: 230, far: 420 }; // where the UK beds sit
const streetOf = room => STREETS[room?.country]?.[room.season === 'spring' || room.season === 'summer' ? 'warm' : 'cold'];

export function createMix(ctx, rnd = Math.random) {
  const kit = createKit(ctx, rnd), { gain, filter } = kit;
  const glide = (param, x, t, s = 0.6) => { param.cancelScheduledValues(t); param.setTargetAtTime(x, t, s); };

  // buses -> gate (mute) -> low cut -> gentle top -> limiter -> soft ceiling
  const curve = new Float32Array(4097);
  for (let i = 0; i < 4097; i++) { const x = i / 2048 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + (CEILING - 0.6) * Math.tanh((a - 0.6) / (CEILING - 0.6))); }
  const ceiling = ctx.createWaveShaper(); ceiling.curve = curve; ceiling.connect(ctx.destination);
  const limiter = ctx.createDynamicsCompressor(); limiter.connect(gain(0.72, ceiling)); // undoes the limiter's built-in lift
  limiter.threshold.value = -10; limiter.knee.value = 6; limiter.ratio.value = 12; limiter.attack.value = 0.003; limiter.release.value = 0.16;
  const top = filter('highshelf', 4200, 0, limiter); top.gain.value = -5;
  const gate = gain(0, filter('highpass', 85, 0.6, top));

  // A small wooden room
  const ir = ctx.createBuffer(2, ctx.sampleRate * 0.9 | 0, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < d.length; i++) { const s = i / d.length; y += (rnd() * 2 - 1 - y) * (0.5 - s * 0.4); d[i] = y * (1 - s) ** 3 * Math.min(1, i / 200); } }
  const reverb = ctx.createConvolver(); reverb.buffer = ir; reverb.connect(gain(0.5, gate));

  const bus = (v, wet) => { const g = gain(v, gate); if (wet) g.connect(gain(wet, reverb)); return g; };
  const fx = bus(1, 0.22), boat = bus(1, 0.5), duck = bus(1, 0);
  const blur = filter('lowpass', 9000, 0.3, fx); // hearing at birth is muffled
  const musicOut = gain(0, duck); musicOut.connect(gain(0.3, reverb));
  const roomTone = filter('lowpass', 4000, 0.3, duck);

  // Weather beds: noise that never stops, faded in and out
  let beds = null, bedNodes = null, gone = Infinity;
  const startBeds = t => { bedNodes = kit.group(() => makeBeds(t)); };
  function makeBeds(t) {
    const bed = (type, hz, q) => { const g = gain(0, roomTone), f = filter(type, hz, q, g); kit.noise(t, 0, f, true); return { level: g.gain, f }; };
    const sway = (param, hz, depth) => { const o = kit.own(ctx.createOscillator(), Infinity); o.frequency.value = hz; o.connect(gain(depth, param)); o.start(t); };
    beds = { air: bed('bandpass', 230, 0.5), rain: bed('bandpass', 2300, 0.45), patter: bed('bandpass', 620, 0.7), wind: bed('bandpass', 480, 2.2), sea: bed('bandpass', 420, 0.5) };
    sway(beds.wind.f.frequency, 0.11, 170); sway(beds.wind.f.detune, 0.29, 300); sway(beds.sea.f.detune, 0.12, 700);
  }

  const voices = createVoices(kit), tunes = createInstruments(kit), effects = createEffects(kit, voices, tunes), music = createMusic(kit, musicOut, tunes);
  let room = null, musicHeld = false, storm = false, ticks = 0, next = { tick: 0, gull: 0, drop: 0, bucket: 0 }, last = {}, busy = [];

  let street = null, calls = [], ill = false, talk = null;
  const one = (id, out, t, opts) => kit.group(() => effects[id](out, t, opts));

  // An earache: everything goes under water, and comes back quickly while the cloth is held
  function hearing(t) {
    if (!!room?.muffled === ill) return;
    ill = !ill; glide(blur.frequency, ill ? 430 : 9000, t, ill ? 0.12 : 0.18);
  }
  function abroad(t) { // noise beds of the street, or back to the UK's own
    const s = streetOf(room);
    if (room && s !== street) {
      glide(beds.air.f.frequency, s ? s.air[0] : HOME_BEDS.air, t); glide(beds.sea.f.frequency, s ? s.far[0] : HOME_BEDS.far, t);
      calls = (s?.events || []).map(([id, every, v, hours], i) => ({ id, every, v, hours, at: t + 1 + i * 1.9 + rnd() * 1.5 }));
      street = s;
    }
    if (!s) return;
    glide(beds.air.level, s.air[1], t); glide(beds.sea.level, s.far[1], t, 0.9); glide(beds.wind.level, s.wind, t, 0.9);
    if (!storm) { glide(beds.rain.level, s.rain, t, 0.9); glide(beds.patter.level, s.rain, t, 0.9); }
  }
  function levels(t) {
    const s = room?.season, night = room?.time === 'night', rain = !!room && (s === 'autumn' || storm), on = room ? 1 : 0;
    glide(beds.air.level, on * 0.05, t);
    glide(beds.rain.level, rain ? (storm ? 0.075 : 0.042) : 0, t, 0.9);
    glide(beds.patter.level, rain ? (storm ? 0.09 : 0.05) : 0, t, 0.9);
    glide(beds.wind.level, on * (s === 'winter' ? 0.3 : s === 'autumn' ? 0.05 : 0), t, 0.9);
    glide(beds.sea.level, on * (s === 'summer' ? 0.13 : s === 'spring' ? 0.06 : 0), t, 0.9);
    abroad(t);
    glide(roomTone.frequency, room?.muffled ? 300 : { dawn: 2100, day: 5200, dusk: 3000, night: 1700 }[room?.time] || 3600, t, talk ? 0.2 : 0.7);
    const play = room && !room.quiet && !musicHeld;
    glide(musicOut.gain, play ? 0.6 : 0, t, play ? 0.5 : 0.35);
    if (play) music.set(room); else music.stop();
    if (night) next.gull = Infinity; else if (next.gull === Infinity) next.gull = t + 2;
  }

  const mix = {
    ctx,
    ids: Object.keys(effects),
    get room() { return room; },
    get live() { return kit.live; }, // audio nodes now in use besides the fixed desk
    setGate: (on, t = ctx.currentTime) => glide(gate.gain, on ? 1 : 0, t, 0.02),
    setMuffled: (on, t = ctx.currentTime) => glide(blur.frequency, on ? 620 : 9000, t, on ? 0.05 : 0.5),
    holdMusic(on, t = ctx.currentTime) { if (musicHeld !== on) { musicHeld = on; if (beds) levels(t); } },
    setScene(r, t = ctx.currentTime) {
      if (!beds && r) startBeds(t);
      gone = r ? Infinity : room ? t + 8 : gone;
      if (r?.season !== room?.season || r?.time !== room?.time) storm = false;
      if (!room && r) next = { tick: t + 0.6, gull: t + 3, drop: t, bucket: t + 2 };
      room = r; if (beds) { hearing(t); levels(t); }
    },
    // Returns false when the sound was left out: just played, or too many at once
    play(name, opts = {}, t = ctx.currentTime + 0.004) {
      const id = localName(name, opts.country || room?.country), echo = id === 'boat_notes' || id.startsWith('echo_');
      const make = effects[id];
      if (!make || Math.abs(t - (last[id] ?? -9)) < 0.05) return false;
      busy = busy.filter(x => x > t); if (busy.length > 9) return false;
      last[id] = t; busy.push(t + 0.45);
      if (id === 'thunder' && room) { storm = true; levels(t); }
      if (echo) { duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(0.18, t, 0.09); duck.gain.setTargetAtTime(1, t + 2.3, 0.5); }
      kit.group(() => make(id === 'boat_notes' ? boat : gain(TRIM[id] || 1, echo ? boat : blur), t, { age: room?.age, country: room?.country, ...opts }));
      return true;
    },
    // Writes the coming moment: clock, drops, gulls, music. Call often with until a little ahead of now
    pump(until, now = ctx.currentTime) {
      kit.sweep(now);
      if (!room) { if (beds && now > gone) { kit.free(bedNodes); beds = bedNodes = null; street = null; calls = []; } return; } // faded out long ago
      for (const k in next) if (next[k] < now) next[k] = now + 0.02;
      const v = { warm: 0.1, flat: 0.22, tense: 0.75 }[room.mood] * (room.time === 'night' ? 1.3 : 1) * (room.quiet ? 1.5 : 1);
      while (next.tick < until) { one('tick', room.muffled ? roomTone : duck, next.tick, { n: ticks++, v }); next.tick += 1; }
      const rain = storm || (room.season === 'autumn' && !street);
      while (next.drop < until) { if (rain) one('raindrop', roomTone, next.drop, { v: 0.3 + rnd() * 0.7 }); next.drop += 0.08 + rnd() * (storm ? 0.2 : 0.4); }
      const many = { spring: 6, summer: 9, autumn: 24, winter: 40 }[room.season] * (room.time === 'dawn' ? 0.7 : 1);
      while (!street && next.gull < until) { one('farGull', roomTone, next.gull, { v: 0.3 + rnd() * 0.25 }); next.gull += many * (0.6 + rnd() * 0.9); }
      while (next.bucket < until) { if (room.money === 'low') one('bucket', room.muffled ? roomTone : duck, next.bucket, {}); next.bucket += 3.1 + rnd() * 0.5; }
      for (const c of calls) {
        if (c.at < now) c.at = now + 0.02 + rnd() * 0.5;
        while (c.at < until) { if (!c.hours || c.hours.includes(room.time)) one(localName(c.id, room.country), roomTone, c.at, { v: c.v * (0.75 + rnd() * 0.5) }); c.at += c.every * (0.7 + rnd() * 0.6); }
      }
      if (talk) { // two people who think nobody hears them
        if (talk.at < now) talk.at = now + 0.05;
        while (talk.at < until) { const who = talk.who[talk.n++ % talk.who.length]; kit.group(() => effects[`murmur_${who}`](gain((TRIM[`murmur_${who}`] || 1) * 0.6, blur), talk.at, { age: 6 })); talk.at += 1.15 + rnd() * 0.6; }
      }
      if (!room.quiet && !musicHeld) music.pump(now, until);
    },
    laugh: (who, t) => { kit.group(() => voices.laugh(blur, t, who)); },
    // Voices of a talk to overhear, such as ['mum', 'dad'], or null
    overhear(who, t = ctx.currentTime) { talk = who ? { who, n: talk?.n || 0, at: talk?.at ?? t + 0.5 } : null; },
  };
  return mix;
}
