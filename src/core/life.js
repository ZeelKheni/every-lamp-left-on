// Life simulation. No DOM, no three.js: tests play thousands of lives with this file alone.
import { createRng } from './rng.js';
import { createState, applyChange as applyPlain, meets, closeness, PEOPLE, TRAITS } from './store.js';
import { weaveFlags, historyEntry, returnId, touchKind } from './weave.js';
import { compileCard, closest, fill } from './compile.js';

// Closeness keys in a woven life. The United Kingdom keeps mum, dad, posy, gramps.
export const ROLE_OF = { m: 'main', d: 'grown', p: 'kin', g: 'out' };

// United Kingdom: { beats, tuning, seed, last, saved }. Woven life: { tuning, content, woven or saved }, where content comes
// from assembleWoven() and woven from weave(). Everything a woven life needs is in its state, so it saves like any other.
export function createLife({ beats = [], tuning, seed, last = { pool: [] }, saved = null, woven = null, content = null, lines = content?.lines }) {
  const byId = new Map(beats.map(b => [b.id, b]));
  const w = saved?.woven || woven, W = w && content.weave;
  if (w) seed = w.seed;
  const rng = createRng(saved ? saved.rng : seed);
  const s = saved ? structuredClone(saved) : w ? createWoven() : createState({
    seed, tuning, name: rng.pick(tuning.names), jar: rng.int(...tuning.startJar),
  });
  // A saved half scene must still fit its card
  if (saved?.part) {
    const c = content?.card[s.current], { then, seen } = s.part;
    if (!(then !== undefined ? c?.options[then]?.then : c?.form === 'explore' && seen?.length < c.need && seen.every(i => c.options[i]))) s.part = null;
  }
  const keep = () => { s.rng = rng.state(); };

  function createWoven() {
    const n = createState({ seed, tuning, name: w.names.you, jar: w.jar });
    Object.assign(n, { woven: w, sick: false, reasons: [], touchOff: false, lastTouch: null, closest: 'main', wantState: 0, worryState: 'none' });
    Object.assign(n.flags, weaveFlags(w));
    return n;
  }
  // Spare counts how easy you made the house. It lives with the flags, so `needs` can test it: { "spare": { "min": 1 } }.
  function addSpare(n) { s.flags.spare = Math.max(W.spare.min, Math.min(W.spare.max, s.flags.spare + n)); }
  function applyChange(_, change) {
    applyPlain(s, change, tuning);
    if (tuning.weave && s.health <= tuning.lowHealth) s.sick = true;
  }

  // ---- Health with reasons (every country), then for woven lives: plans that move without you, one line at each birthday
  function healthReasons(age, left) {
    const H = tuning.weave.health, out = [];
    const add = (why, health) => { out.push({ why: H.words[why], health }); applyChange(s, { effects: { health } }); };
    const tired = left > 0 ? 0 : (s.tired = (s.tired || 0) + 1), more = [H.words.worn, ...(H.words.wornAgain || [])];
    out.push({ why: tired ? more[(tired - 1) % more.length] : H.words.rested, health: tired ? -1 : 1 }); applyChange(s, { effects: { health: tired ? -1 : 1 } });
    if (s.jar <= H.coldJar) add('cold', -1);
    if (!w) return out;
    if (w.worry === 'cough' && age === H.coughAge) add('cough', -1);
    if (H.difficultyAges.includes(age)) add(w.difficulty, -1);
    return out;
  }
  // Being low always costs something by the next birthday. If the earache scene cannot come this year (already lived, no free
  // slot, wrong age), you spend a week in bed: the jar pays and the house is tired. You are still pale in the next scene; after it you are well.
  function weekInBed(age) {
    if (!s.sick || !tuning.weave) return;
    const plan = w ? (w.plan[age] || []).map(id => content.card[id]?.slot) : tuning.plan[age] || [];
    const card = w ? content.card.earache : byId.get('earache');
    if (card?.ages.includes(age) && !s.used.includes('earache') && plan.includes(w ? 'shared' : 'pool') && (!w || w.plan[age].some(id => content.card[id]?.slot === 'shared' && !dull(id)))) return;
    s.sick = false; s.inBed = true;
    s.reasons.push({ why: tuning.weave.health.words.bed, health: 0 });
    applyPlain(s, { effects: { mood: -1, jar: w ? -content.kits[w.country].illnessJar : -1 } }, tuning);
    if (w) addSpare(-1);
  }
  function plansMove(age) {
    const line = (key, about) => ({ key, about, text: content.lines[key] ? fill(content.lines[key], w, closest(s)) : '' });
    const worry = W.worries[w.worry];
    if (worry.birthday?.ages.includes(age)) applyChange(s, worry.birthday);
    if (age === 1) { s.worryState = 'on'; return line(`worry.${w.worry}.begin`, 'worry'); }
    if (age === 2 || age === 4) { s.wantState = age / 2; return line(`want.${w.want.id}.${age / 2}`, 'want'); }
    if (age === 3) return line(`sign.${w.shape}.${s.flags.branch}`, 'shape');
    if (age === 5) {
      s.worryState = worry.alwaysEases || s.mood >= W.ease.mood || s.jar >= W.ease.jar ? 'eased' : 'stays';
      return line(`worry.${w.worry}.${s.worryState}`, 'worry');
    }
    s.wantState = s.flags.spare >= W.wantAt ? 'true' : 'away';
    return wantLine();
  }
  // The house answers the way you lived this year: a plate for the kind, a spoon like a medal for the silly, a blanket for the worn out.
  function houseSign(left) {
    const y = s.year || {}, about = left <= 0 && s.health <= 4 ? 'worn' : y.kind >= 2 && y.kind >= (y.silly || 0) ? 'kind' : y.silly >= 2 ? 'silly' : null;
    s.year = {};
    if (!about) return null;
    const n = (s.signs ||= {})[about] = (s.signs[about] || 0) + 1, text = lines?.[`house.${about}.${n}`];
    return text ? { about, text } : null;
  }
  function wantLine() {
    const key = `want.${w.want.id}.${s.wantState}`, heard = `${key}.heard`;
    const use = s.flags.heard && content.lines[heard] ? heard : key;
    return { key: use, about: 'want', text: fill(content.lines[use] || '', w, closest(s)) };
  }
  // Would the earache, played in the place of this card, be the third ordinary scene in a row? Then it waits, or you spend a week in bed.
  function dull(id) {
    const all = Object.values(w.plan).flat(), i = all.indexOf(id), plain = n => { const c = content.card[all[n]]; return !!c && (!c.form || (c.form === 'answer' && w.off.includes(c.id))); };
    return (plain(i - 2) && plain(i - 1)) || (plain(i - 1) && plain(i + 1)) || (plain(i + 1) && plain(i + 2));
  }
  // The card for the next slot. The return waits for the early choice; earache takes the next shared scene once you are ill.
  function wovenId(id) {
    if (id === 'return') return returnId(w.shape, s.flags.branch);
    const ill = !dull(id) && s.sick && !s.used.includes('earache') && content.card.earache?.ages.includes(s.age);
    return ill && content.card[id]?.slot === 'shared' ? 'earache' : id;
  }
  const compiled = { id: null, beat: null };
  function wovenBeat(id) {
    if (!content.card[id]) return undefined;
    if (compiled.id !== id) Object.assign(compiled, { id, beat: compileCard(content.card[id], { woven: w, content, state: s, touchOff: s.touchOff }) });
    return compiled.beat;
  }
  const beatNow = () => (w ? s.current && wovenBeat(s.current) : byId.get(s.current)) || null;

  function drawPool(age, count) {
    const open = beats.filter(b => b.type === 'pool' && b.ages.includes(age) && !s.used.includes(b.id) && meets(s, b.needs));
    const out = [];
    // Once you are ill, the earache comes before anything else.
    const ill = count > 0 && s.sick && beats.find(b => b.id === 'earache' && b.ages.includes(age) && !s.used.includes(b.id));
    if (ill) { if (open.includes(ill)) open.splice(open.indexOf(ill), 1); out.push(ill); }
    while (out.length < count && open.length) {
      // Highest priority first, then beats not seen in the last life, then chance.
      const rank = b => (b.priority || 0) * 10 + (last.pool.includes(b.id) ? 0 : 1);
      const top = Math.max(...open.map(rank));
      const b = rng.pick(open.filter(x => rank(x) === top));
      open.splice(open.indexOf(b), 1);
      out.push(b);
    }
    return out.sort((a, b) => (a.order || 0) - (b.order || 0)).map(b => b.id);
  }

  function planAge(age) {
    if (w) { s.plan = (w.plan[age] || []).filter(id => id === 'return' || content.card[id]); s.slot = 0; return; }
    const slots = tuning.plan[age] || [];
    const pool = drawPool(age, slots.filter(x => x === 'pool').length);
    // Missing beats are skipped, so half-finished content still plays through.
    s.plan = slots.map(x => x === 'pool' ? pool.shift() : x)
      .filter(x => x && (x === 'branch' || byId.has(x)));
    s.slot = 0;
  }

  function startAge() {
    const from = s.age;
    s.age += 1;
    const left = s.puff;
    if (from >= 0) s.reasons = healthReasons(s.age, left);
    const T = tuning.values.puff;
    const refill = tuning.puffRefill[s.age] - (s.health <= tuning.lowHealth ? 1 : 0);
    s.puff = Math.max(1, Math.min(T.max, refill));
    for (const r of tuning.drift) if (r.ages.includes(s.age) && meets(s, r.needs)) applyChange(s, r, tuning);
    const due = s.later.filter(l => l.age <= s.age);
    s.later = s.later.filter(l => l.age > s.age);
    for (const l of due) if (meets(s, l.needs)) applyChange(s, l, tuning);
    if (from >= 0) weekInBed(s.age); // after the Puff of the year: the ill year starts with less
    const line = w && from >= 0 ? plansMove(s.age) : null;
    s.moneyLevel = s.jar <= 3 ? 'low' : s.jar <= 6 ? 'mid' : 'high';
    planAge(s.age);
    return { from, to: s.age, due: due.map(l => l.from), line, reasons: s.reasons || [], sign: from >= 0 ? houseSign(left) : null };
  }

  // Moves to the next beat. Returns { beat, aged } or { end: true }.
  function advance() {
    let aged = null;
    s.current = null;
    while (!s.current) {
      if (s.slot >= s.plan.length) {
        if (s.age >= tuning.lastAge) { s.done = true; s.phase = 'ending'; keep(); return { end: true, aged }; }
        const a = startAge();
        aged = aged ? { ...a, from: aged.from, due: [...aged.due, ...a.due] } : a;
        continue;
      }
      let id = s.plan[s.slot++];
      if (id === 'branch') {
        id = beats.find(b => b.type === 'branch' && b.ages.includes(s.age) && !s.used.includes(b.id) && meets(s, b.needs))?.id;
      }
      if (w && id) { id = wovenId(id); if (!content.card[id]) id = null; }
      if (id) s.current = id;
    }
    if (w) {
      // The same touch kind never comes twice in a row: the second one is cards only.
      const card = content.card[s.current], kind = touchKind(card), answers = card.form === 'answer';
      s.touchOff = !!card.touch && ((w.off.includes(card.id) && s.used.at(-1) !== 'earache') || kind === s.lastTouch || (answers && s.lastForm === 'answer'));
      s.lastForm = answers && s.touchOff ? null : card.form || null;
      s.lastTouch = s.touchOff ? null : kind;
      s.closest = closest(s);
      compiled.id = null;
    }
    s.used.push(s.current);
    s.tapped = [];
    s.part = null;
    s.phase = 'beat';
    keep();
    return { beat: beatNow(), aged };
  }

  // s.part = how far a scene in parts has come: { then: first answer, weight } in a chain, { seen: [spots] } in an explore.
  const turn = () => (s.part?.then === undefined ? null : beatNow().options[s.part.then].then);
  // What is asked right now: { scene, touch, turned?, seen?, need? }
  function now() {
    const beat = beatNow(), t = turn();
    if (t) return { scene: t.scene, touch: null, turned: beat.options[s.part.then] };
    if (beat.form !== 'explore') return { scene: beat.scene, touch: beat.touch || null };
    const seen = s.part?.seen || [];
    return { scene: beat.scene, touch: { ...beat.touch, targets: beat.touch.targets.filter(x => !seen.includes(x.option)) }, seen: seen.length, need: beat.need };
  }
  // In an explore the spots already seen are left out, so use `index`, not the place in the list.
  const options = () => (turn() || beatNow()).options.map((o, index) => ({
    index, label: o.label, cost: o.cost || 0, affordable: (o.cost || 0) <= s.puff,
  })).filter(o => !s.part?.seen?.includes(o.index));

  function take(o, beat) {
    s.puff -= o.cost || 0;
    applyChange(s, o, tuning);
    for (const l of o.later || []) s.later.push({ ...l, from: beat.id });
    if (w && o.spare) addSpare(o.spare);
    if (w && o.loud && w.worry === 'nights') applyChange(s, { effects: { mood: -1 } });
    const y = s.year ||= {};
    if (o.spare > 0 || o.effects?.kind > 0) y.kind = (y.kind || 0) + 1;
    if (o.effects?.bold > 0) y.silly = (y.silly || 0) + 1;
    return Object.entries(o.effects || {}).reduce((n, [k, v]) => n + (PEOPLE[k] || TRAITS.includes(k) ? Math.abs(v) : 0), 0);
  }
  // Answers what is asked. { more: true } = the scene goes on: a chain with `scene` and options(), an explore with the spot's `outcome`.
  // Otherwise the scene is over; the last spot of an explore has its own words in `line`, and `outcome` is what is remembered.
  function choose(index) {
    const beat = beatNow();
    if (!beat || s.phase !== 'beat' || !options().find(o => o.index === index)?.affordable) return null;
    const o = (turn() || beat).options[index], act = o.act || [];
    if (beat.form === 'explore') {
      const seen = [...(s.part?.seen || []), index];
      if (seen.length < beat.need) { s.part = { seen }; keep(); return { more: true, option: o, outcome: o.outcome, act }; }
      const kept = beat.keep === 'first' ? seen[0] : index, k = beat.options[kept];
      finish(beat, k, take(k, beat), { option: kept });
      return { option: k, line: o.outcome, outcome: k.caption, act, spare: k.spare || 0 };
    }
    const weight = take(o, beat);
    if (o.then) {
      s.part = { then: index, weight };
      compiled.id = null; // the second question may be worded by what the first one set
      keep();
      return { more: true, option: o, scene: turn().scene, act, spare: o.spare || 0 };
    }
    finish(beat, o, weight + (s.part?.weight || 0), s.part ? { option: s.part.then, then: index } : { option: index });
    return { option: o, outcome: o.outcome, act, ...(w ? { spare: o.spare || 0 } : {}) };
  }
  function finish(beat, o, weight, picked) {
    if (w && beat.id === 'earache') { // being ill takes from the jar and from their dream
      const K = content.kits[w.country];
      s.sick = false; s.health = Math.max(s.health, W.health.after);
      applyChange(s, { effects: { jar: -K.illnessJar } }); addSpare(-1);
    }
    if (!w && beat.id === 'earache' && tuning.weave) { s.sick = false; applyChange(s, { effects: { jar: -1 } }); s.health = Math.max(s.health, tuning.weave.health.after); }
    if (s.inBed) { s.inBed = s.sick = false; s.health = Math.max(s.health, tuning.weave.health.after); }
    s.part = null;
    s.memories.push({ beat: beat.id, ...picked, age: s.age, tags: o.memory || [], weight, room: roomState(s, beat, tuning), ...(w ? { caption: o.caption || o.outcome } : {}) });
    s.phase = 'outcome';
    keep();
  }

  // The tag at birth. The cards read your name too, so the scene on screen is worked out again.
  function setName(name) { s.name = name; if (w) { w.names.you = s.woven.names.you = name; compiled.id = null; } }

  // First tap on each person in a beat brings you closer.
  function tapPerson(who) {
    const map = w ? ROLE_OF : PEOPLE, key = Object.keys(map).find(k => map[k] === who);
    if (!key || !s.current || s.tapped.includes(who)) return false;
    s.tapped.push(who);
    applyChange(s, { effects: { [key]: 1 } }, tuning);
    return true;
  }

  // Which of the endings this life reached.
  function ending() {
    const { branch, final = 'x' } = s.flags;
    return { id: `${w.shape}_${branch}_${final}`, shape: w.shape, branch, final };
  }
  // Pages: arrival, early act, strongest shared or country scene, secret, return, first day. Then two lines and the choice not made.
  function wovenAlbum() {
    const slot = m => content.card[m.beat].slot, of = (...k) => s.memories.filter(m => k.includes(slot(m)));
    const best = of('shared', 'country').sort((a, b) => b.weight - a.weight).slice(0, 1), e = ending();
    const pages = [...of('arrival', 'early', 'secret', 'return', 'firstday'), ...best].sort((a, b) => s.memories.indexOf(a) - s.memories.indexOf(b));
    return {
      name: s.name, pages, tease: [], closing: tuning.album.closing,
      ending: { ...e, line: fill(content.lines[`ending.${e.shape}.${e.branch}.${e.final}`] || '', w, closest(s)) },
      want: { ...w.want, state: s.wantState, line: wantLine().text },
      turned: { line: content.lines.turned || '', shadow: { shape: w.shape, branch: e.branch === 'a' ? 'b' : 'a' } },
    };
  }

  function album() {
    if (w) return wovenAlbum();
    const fixed = tuning.album.always;
    const mem = id => s.memories.find(m => m.beat === id);
    const extra = s.memories.filter(m => !fixed.includes(m.beat) && !tuning.album.never.includes(m.beat))
      .sort((a, b) => b.weight - a.weight).slice(0, tuning.album.extra);
    const pages = [...fixed.map(mem).filter(Boolean), ...extra].sort((a, b) => s.memories.indexOf(a) - s.memories.indexOf(b));
    const best = Math.max(...TRAITS.map(t => s[t]));
    const tied = TRAITS.filter(t => s[t] === best);
    const trait = tied.includes(s.lastTrait) ? s.lastTrait : tied[0];
    return {
      name: s.name,
      pages: pages.map(m => {
        const b = byId.get(m.beat);
        return { ...m, caption: b.options[m.option].caption || b.options[m.option].outcome };
      }),
      tease: tuning.album.tease.filter(t => meets(s, t.needs) && (!t.trait || t.trait === trait)).map(t => t.line),
      closing: tuning.album.closing,
    };
  }

  return {
    state: s, setName, advance, choose, options, now, tapPerson, album,
    beat: beatNow,
    // Any lived scene again, for the album: beatOf(memory.beat, memory.room.hand)
    beatOf: (id, near) => w ? content.card[id] && compileCard(content.card[id], { woven: w, content, state: { ...s, age: content.card[id].ages.includes(s.age) ? s.age : content.card[id].ages[0], closest: near || s.closest } }) : byId.get(id),
    room: () => roomState(s, beatNow(), tuning),
    hand: () => handHolder(s, tuning),
    ending: () => w ? ending() : null,
    historyEntry: () => w ? historyEntry(w, s.used) : null, // for remember(history, entry) when the life ends
    poolIds: () => s.used.filter(id => byId.get(id)?.type === 'pool'),
  };
}

// Who holds your hand on the first day. Ties go to steps_to, else Mum.
export function handHolder(s, tuning) {
  if (s.woven) return closest(s);
  const from = ['m', 'd', 'p'].filter(k => k !== 'd' || s.flags.shoe !== 'go' || s.d >= tuning.dadAwayHand);
  const best = Math.max(...from.map(k => s[k]));
  const tied = from.filter(k => s[k] === best);
  return PEOPLE[tied.includes(s.flags.steps_to) ? s.flags.steps_to : tied[0]];
}

// The room-state object: the only thing the room, lighting and audio need to know about a life.
export function roomState(s, beat, tuning) {
  const age = Math.max(0, s.age), w = s.woven;
  return {
    scene: beat?.id || null, age, ageStage: ['S0', 'S1', 'S2', 'S2', 'S3', 'S3', 'S4'][age],
    money: s.moneyLevel || 'mid', jar: s.jar,
    branch: s.flags.shoe,
    mood: s.mood >= 1 ? 'warm' : s.mood <= -1 ? 'tense' : 'flat',
    season: beat?.season || 'autumn', time: beat?.time || 'dusk',
    marks: [...s.marks], pencilMarks: s.used.includes('steps') ? age : 0,
    drawing: s.drawing || null,
    pale: s.health <= tuning.lowHealth, flags: { ...s.flags }, hand: handHolder(s, tuning),
    ...(w ? {
      branch: s.flags.branch, country: w.country, home: w.home, family: w.family, looks: w.looks, shape: w.shape, secret: String(w.secret).replace(/^sec_/, ''), // 'read' takes the drawn glasses off in sec_read (pickFigure)
      want: { ...w.want, state: s.wantState }, worry: { id: w.worry, state: s.worryState },
    } : {}),
  };
}

// Staging with its conditions settled, ready for engine.stage(). Works from a room-state alone, so the album can restage.
export function resolveStage(stage, room) {
  const asState = { flags: room.flags, marks: room.marks, age: room.age, used: [], memories: [] };
  const open = x => meets(asState, x.needs);
  return {
    ...stage, props: stage.props || [], enter: (stage.enter || []).filter(open),
    cast: stage.cast.filter(open).map(c => ({ ...c, at: c.hand && room.hand === c.who ? c.hand : c.at })),
  };
}

export const hud = s => ({
  age: Math.max(0, s.age), puff: s.puff, health: s.health, jar: s.jar, close: closeness(s),
});
