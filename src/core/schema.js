// The one place that knows what valid content looks like. Used by tools/validate.mjs and by the game at start.
// Every problem is { file, field, message }.
import { NUMBERS } from './store.js';
import { ROLES, KIT_WORDS, castFamily, weaveFlags, returnId } from './weave.js';
import { compileCard, fill, TOKEN, PRONOUNS } from './compile.js';

export const LIMITS = { scene: 22, label: 6, outcome: 16, caption: 16, hint: 8, tease: 16, spot: 8 };
export const FORMS = ['answer', 'explore', 'chain', 'quiet'];
export const TYPES = ['fixed', 'pool', 'branch'];
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const TIMES = ['dawn', 'day', 'dusk', 'night'];
export const TOUCH = ['tap', 'drag', 'pull', 'draw', 'hold', 'rub', 'flick'];
const SPECIAL = ['any', 'not', 'beat', 'mark', 'memory', 'age'];
const KEYS = {
  beat: ['id', 'ages', 'type', 'needs', 'priority', 'order', 'season', 'time', 'scene', 'stage', 'touch', 'options', 'after', 'note', 'form', 'need', 'keep', 'watch'],
  stage: ['view', 'cast', 'props', 'enter'],
  cast: ['who', 'at', 'pose', 'mood', 'face', 'look', 'outfit', 'hand', 'hide', 'needs'],
  touch: ['kind', 'item', 'targets', 'dir', 'times', 'surface', 'seconds', 'hint', 'skip', 'scene', 'act', 'early', 'reveal'], // skip: the card for people who cannot pull; scene: new words once the touch is done
  option: ['label', 'cost', 'effects', 'set', 'mark', 'unmark', 'later', 'memory', 'outcome', 'caption', 'act', 'spare', 'tag', 'loud', 'at', 'then'],
  then: ['scene', 'options'],
  later: ['age', 'needs', 'effects', 'set', 'mark', 'unmark'],
  card: ['id', 'slot', 'ages', 'needs', 'season', 'time', 'place', 'view', 'who', 'object', 'props', 'scene', 'lines', 'touch', 'options', 'enter', 'after', 'loose', 'note', 'form', 'need', 'keep', 'watch', 'hint'],
  blocking: ['view', 'cast', 'object', 'props', 'enter', 'note'],
  blockingCast: ['role', 'at', 'near', 'pose', 'mood', 'face', 'look', 'outfit', 'hand', 'needs'],
  step: ['who', 'clip', 'to', 'face', 'mood', 'hide', 'prop', 'fx', 'sound', 'view', 'wait', 'needs'],
};
export const words = t => String(t).trim().split(/\s+/).filter(Boolean).length;

// known: { anchors, objects, props, marks, clips, moods, people, outfits, views, fx, sounds } each an array of ids
export function checkBeat(beat, file, known) {
  const out = [];
  const id = beat && beat.id ? beat.id : '(no id)';
  const bad = (field, message) => out.push({ file, field: `${id}.${field}`, message });
  if (!beat || typeof beat !== 'object') return [{ file, field: '(root)', message: 'beat is not an object' }];
  const keys = (o, kind, at) => {
    for (const k of Object.keys(o)) if (!KEYS[kind].includes(k)) bad(at ? `${at}.${k}` : k, `unknown field; allowed: ${KEYS[kind].join(', ')}`);
  };
  const oneOf = (v, list, at) => { if (!list.includes(v)) bad(at, `"${v}" is not one of: ${list.length > 40 ? list.slice(0, 40).join(', ') + ' ...' : list.join(', ')}`); };
  const text = (v, limit, at) => {
    if (typeof v !== 'string' || !v.trim()) bad(at, 'text is missing');
    else if (words(v) > LIMITS[limit]) bad(at, `${words(v)} words, limit is ${LIMITS[limit]}`);
  };
  const num = (v, lo, hi, at) => { if (!Number.isInteger(v) || v < lo || v > hi) bad(at, `must be a whole number ${lo} to ${hi}`); };
  const list = (v, at) => { if (v === undefined) return []; if (Array.isArray(v)) return v; bad(at, 'must be a list'); return []; };
  const place = (v, at) => {
    // An anchor, an object id, or "<person>.handL" / "<person>.handR"
    const [who, hand] = String(v).split('.');
    if (hand) { oneOf(who, known.people, at); oneOf(hand, ['handL', 'handR', 'head'], at); } else oneOf(v, [...known.anchors, ...known.objects], at);
  };
  const needs = (n, at) => {
    for (const [k, v] of Object.entries(n || {})) {
      if (k === 'any') list(v, `${at}.any`).forEach((x, i) => needs(x, `${at}.any[${i}]`));
      else if (k === 'not') needs(v, `${at}.not`);
      else if ((NUMBERS.includes(k) || k === 'age') && typeof v !== 'number' && !(v && (v.min !== undefined || v.max !== undefined))) bad(`${at}.${k}`, 'use a number or {"min":..,"max":..}');
      else if (!SPECIAL.includes(k) && !NUMBERS.includes(k) && known.flags && !known.flags.includes(k)) bad(`${at}.${k}`, `flag is never set by any beat`);
    }
  };
  const change = (c, at) => {
    for (const [k, v] of Object.entries(c.effects || {})) {
      oneOf(k, NUMBERS, `${at}.effects.${k}`);
      if (!Number.isInteger(v)) bad(`${at}.effects.${k}`, 'must be a whole number');
    }
    list(c.mark, `${at}.mark`).forEach((m, i) => oneOf(m, known.marks, `${at}.mark[${i}]`));
    list(c.unmark, `${at}.unmark`).forEach((m, i) => oneOf(m, known.marks, `${at}.unmark[${i}]`));
  };
  const steps = (v, at) => list(v, at).forEach((s, i) => {
    const p = `${at}[${i}]`;
    keys(s, 'step', p);
    if (!s.who && !s.prop && !s.fx && !s.sound && !s.view) bad(p, 'needs one of who, prop, fx, sound, view');
    if (s.who) oneOf(s.who, known.people, `${p}.who`);
    if (s.clip) oneOf(s.clip, known.clips, `${p}.clip`);
    if (s.mood) oneOf(s.mood, known.moods, `${p}.mood`);
    if (s.to) place(s.to, `${p}.to`);
    if (s.prop) oneOf(s.prop, known.props, `${p}.prop`);
    if (s.fx) oneOf(s.fx, known.fx, `${p}.fx`);
    if (s.sound) oneOf(s.sound, known.sounds, `${p}.sound`);
    if (s.view) oneOf(s.view, known.views, `${p}.view`);
    if (s.wait !== undefined && !(s.wait >= 0 && s.wait <= 5)) bad(`${p}.wait`, 'seconds, 0 to 5');
    needs(s.needs, `${p}.needs`);
  });

  keys(beat, 'beat', '');
  if (!/^[a-z][a-z0-9_]*$/.test(beat.id || '')) bad('id', 'must be lower case letters, digits or _');
  if (!list(beat.ages, 'ages').length) bad('ages', 'must be a list of ages, such as [2]');
  list(beat.ages, 'ages').forEach((a, i) => num(a, 0, 6, `ages[${i}]`));
  oneOf(beat.type, TYPES, 'type');
  oneOf(beat.season, SEASONS, 'season');
  oneOf(beat.time, TIMES, 'time');
  text(beat.scene, 'scene', 'scene');
  needs(beat.needs, 'needs');

  const st = beat.stage;
  if (!st) bad('stage', 'is missing');
  else {
    keys(st, 'stage', 'stage');
    oneOf(st.view, known.views, 'stage.view');
    if (!list(st.cast, 'stage.cast').length) bad('stage.cast', 'needs at least one person');
    list(st.cast, 'stage.cast').forEach((c, i) => {
      const p = `stage.cast[${i}]`;
      keys(c, 'cast', p);
      oneOf(c.who, known.people, `${p}.who`);
      place(c.at, `${p}.at`);
      oneOf(c.pose || 'idle', known.clips, `${p}.pose`);
      if (c.mood) oneOf(c.mood, known.moods, `${p}.mood`);
      if (c.outfit) oneOf(c.outfit, known.outfits, `${p}.outfit`);
      if (c.face) oneOf(c.face, ['left', 'right'], `${p}.face`);
      if (c.hand) place(c.hand, `${p}.hand`);
      needs(c.needs, `${p}.needs`);
      for (const k of Object.keys(c.needs || {})) if (NUMBERS.includes(k)) bad(`${p}.needs.${k}`, 'staging may test only flags, marks and age');
    });
    list(st.props, 'stage.props').forEach((c, i) => { oneOf(c.id, known.props, `stage.props[${i}].id`); place(c.at, `stage.props[${i}].at`); });
    steps(st.enter, 'stage.enter');
  }

  const opts = list(beat.options, 'options'), form = beat.form;
  const [least, most] = { explore: [3, 5], quiet: [1, 1] }[form] || [2, 3];
  if (opts.length < least || opts.length > most) bad('options', form === 'quiet' ? 'a quiet scene has exactly 1 option: what happens' : `needs ${least} to ${most} options`);
  const option = (o, i, p, second) => {
    keys(o, 'option', p);
    text(o.label, 'label', `${p}.label`);
    if (o.then) {
      if (second || form !== 'chain') bad(`${p}.then`, second ? 'one level only' : 'needs "form": "chain" on the card');
      if (o.outcome !== undefined) bad(`${p}.outcome`, 'leave it out: "then.scene" is what the player reads next');
      keys(o.then, 'then', `${p}.then`); text(o.then.scene, 'scene', `${p}.then.scene`);
      const next = list(o.then.options, `${p}.then.options`);
      if (next.length !== 2) bad(`${p}.then.options`, 'needs exactly 2 options');
      if (!next.some(x => !x.cost)) bad(`${p}.then.options`, 'one option must cost 0 Puff');
      next.forEach((x, j) => option(x, j, `${p}.then.options[${j}]`, true));
    } else text(o.outcome, form === 'explore' ? 'spot' : 'outcome', `${p}.outcome`);
    if (o.at !== undefined && form !== 'explore') bad(`${p}.at`, 'only a spot of an explore has a place');
    if (o.caption !== undefined) text(o.caption, 'caption', `${p}.caption`);
    if (o.cost !== undefined) num(o.cost, 0, 3, `${p}.cost`);
    change(o, p);
    list(o.later, `${p}.later`).forEach((l, j) => { keys(l, 'later', `${p}.later[${j}]`); num(l.age, 0, 6, `${p}.later[${j}].age`); needs(l.needs, `${p}.later[${j}].needs`); change(l, `${p}.later[${j}]`); });
    list(o.memory, `${p}.memory`).forEach((m, j) => { if (!/^[a-z_]+$/.test(m)) bad(`${p}.memory[${j}]`, 'one lower case word'); });
    steps(o.act, `${p}.act`);
  };
  if (opts.length && !opts.some(o => !o.cost)) bad('options', 'one option must cost 0 Puff');
  opts.forEach((o, i) => option(o, i, `options[${i}]`));

  const t = beat.touch;
  if (t?.kind === 'explore') t.targets.forEach((x, i) => oneOf(x.id, [...known.people, ...known.objects, ...known.anchors, ...known.props], `options[${i}].at`)); // made by compileCard
  else if (t) {
    keys(t, 'touch', 'touch');
    oneOf(t.kind, TOUCH, 'touch.kind');
    text(t.hint, 'hint', 'touch.hint');
    if (t.skip !== undefined) { text(t.skip, 'label', 'touch.skip'); if (t.kind !== 'pull') bad('touch.skip', 'only a pull has a skip card'); }
    if (t.scene !== undefined) { text(t.scene, 'scene', 'touch.scene'); if (['tap', 'drag'].includes(t.kind) || t.targets) bad('touch.scene', 'only a touch that comes before the cards shows words afterwards'); }
    if (['drag', 'pull'].includes(t.kind)) oneOf(t.item, [...known.props, ...known.people], 'touch.item');
    const direct = ['tap', 'drag'].includes(t.kind), fresh = ['hold', 'rub', 'flick'].includes(t.kind);
    if (fresh && t.item) oneOf(t.item, [...known.props, ...known.people, ...known.objects], 'touch.item');
    if (fresh && !t.item && !t.targets) bad('touch', `${t.kind} needs an item or targets`);
    if (t.kind === 'flick' && !t.item) bad('touch.item', 'a flick needs the thing that flies');
    if (t.kind === 'hold') {
      if (!(t.seconds >= 0.8 && t.seconds <= 2.5)) bad('touch.seconds', 'seconds, 0.8 to 2.5');
      if (t.early !== undefined && t.early !== 'nothing' && !opts[t.early]) bad('touch.early', '"nothing" or an option number');
    } else if (t.early !== undefined) bad('touch.early', 'only a hold can end early');
    if (t.reveal !== undefined) { if (t.kind !== 'rub') bad('touch.reveal', 'only a rub reveals'); else oneOf(t.reveal, [...known.props, ...known.objects], 'touch.reveal'); }
    if (direct || (fresh && t.targets)) {
      if (!list(t.targets, 'touch.targets').length) bad('touch.targets', 'needs at least one target');
      list(t.targets, 'touch.targets').forEach((x, i) => {
        oneOf(x.id, [...known.people, ...known.objects, ...known.anchors, ...known.props], `touch.targets[${i}].id`);
        if (!opts[x.option]) bad(`touch.targets[${i}].option`, `there is no option ${x.option}`);
      });
    }
    if (t.kind === 'pull') { oneOf(t.dir, ['up', 'down', 'left', 'right', 'out'], 'touch.dir'); num(t.times, 1, 5, 'touch.times'); }
    if (t.kind === 'draw') { oneOf(t.surface, known.objects, 'touch.surface'); num(t.seconds, 3, 12, 'touch.seconds'); }
    steps(t.act, 'touch.act');
  }
  if (beat.after) { if (!(beat.after.quiet > 0)) bad('after.quiet', 'seconds of silence'); steps(beat.after.act, 'after.act'); }
  return out;
}

export function checkBeats(records, known) {
  const flags = new Set(['shoe']);
  for (const { beat } of records) for (const o of beat?.options || []) for (const c of [o, ...(o.later || [])]) Object.keys(c.set || {}).forEach(k => flags.add(k));
  const seen = new Map();
  const out = [];
  for (const { beat, file } of records) {
    out.push(...checkBeat(beat, file, { ...known, flags: [...flags] }));
    if (seen.has(beat?.id)) out.push({ file, field: `${beat.id}.id`, message: `already used in ${seen.get(beat.id)}` });
    seen.set(beat?.id, file);
  }
  return out;
}

export function checkTuning(t, file, known) {
  const out = [];
  const bad = (field, message) => out.push({ file, field, message });
  for (const k of NUMBERS) {
    const r = t.values?.[k];
    if (!r || ![r.min, r.max, r.start].every(Number.isFinite)) bad(`values.${k}`, 'needs numbers min, max, start');
    else if (r.start < r.min || r.start > r.max) bad(`values.${k}.start`, 'is outside min..max');
  }
  if (!Array.isArray(t.names) || !t.names.length) bad('names', 'needs at least one name');
  if (!Array.isArray(t.startJar) || t.startJar.length !== 2) bad('startJar', 'must be [low, high]');
  if (!Number.isInteger(t.lastAge)) bad('lastAge', 'must be a whole number');
  if (!Array.isArray(t.puffRefill) || t.puffRefill.length <= t.lastAge) bad('puffRefill', 'needs one number for every age');
  for (let a = 0; a <= t.lastAge; a++) {
    if (!Array.isArray(t.plan?.[a])) bad(`plan.${a}`, 'needs a list of beat ids, "pool" or "branch"');
    else t.plan[a].forEach((x, i) => { if (!['pool', 'branch'].includes(x) && !t.catalogue?.[x]) bad(`plan.${a}[${i}]`, `"${x}" is not in catalogue`); });
  }
  for (const k of ['lowHealth', 'dadAwayHand']) if (!Number.isFinite(t[k])) bad(k, 'must be a number');
  for (const k of ['outcomeSeconds', 'ageChangeSeconds', 'ghostHandSeconds', 'introClearSeconds']) if (!(t.timing?.[k] > 0)) bad(`timing.${k}`, 'must be seconds above 0');
  (t.drift || []).forEach((d, i) => Object.keys(d.effects || {}).forEach(k => { if (!NUMBERS.includes(k)) bad(`drift[${i}].effects.${k}`, 'unknown value'); }));
  if (!Array.isArray(t.drift)) bad('drift', 'must be a list');
  if (!Array.isArray(t.album?.always) || !Array.isArray(t.album?.never) || !Array.isArray(t.album?.tease) || !t.album?.closing) bad('album', 'needs always, never, extra, tease, closing');
  (t.album?.tease || []).forEach((x, i) => { if (words(x.line || '') > LIMITS.tease || !x.line) bad(`album.tease[${i}].line`, `must be 1 to ${LIMITS.tease} words`); });
  return out;
}

// ---- Woven lives: cards, kits, blocking, act words, lines, and the weave part of tuning.
export const SLOTS = ['arrival', 'shared', 'early', 'country', 'secret', 'return', 'firstday', 'wild', 'earache'];
export const PLACES = ['cradle', 'lap', 'table_full', 'table_low_voices', 'floor_play', 'floor_ring', 'stove_pair', 'door_visit', 'door_leave', 'window_watch', 'wall_work', 'night_bed', 'street'];
export const ACT_WORDS = ['hug', 'laugh', 'turn_away', 'give', 'take', 'run_to', 'sit', 'search', 'leave', 'wake', 'dance', 'hush', 'cheer', 'point', 'hide_low'];
const LINE_LIMIT = { ending: 16, turned: 16 }; // every other line is a birthday line of 12
const KIT_WORD_SLOTS = ['shared', 'earache'];

// Every text of a card, with its path as used in "lines". A text may be a list of variants.
// Every option with its path: also the ones of a second question.
const everyOption = card => (card.options || []).flatMap((o, i) => [[`options.${i}`, o], ...(o.then?.options || []).map((x, j) => [`options.${i}.then.options.${j}`, x])]);
// What a way through the card sets, first and second answer together.
const waysOf = card => card.options.flatMap(o => (o.then ? (o.then.options || []).map(x => ({ ...o.set, ...x.set })) : [{ ...o.set }]));
function textsOf(card) {
  const out = [['scene', card.scene, 'scene']], t = card.touch;
  if (card.hint) out.push(['hint', card.hint, 'hint']);
  if (t?.hint) out.push(['touch.hint', t.hint, 'hint']);
  if (t?.scene) out.push(['touch.scene', t.scene, 'scene']);
  for (const [path, o] of everyOption(card)) {
    if (o.then) out.push([`${path}.then.scene`, o.then.scene, 'scene']);
    for (const k of ['label', 'outcome', 'caption']) if (k === 'label' || (k === 'outcome' && !o.then) || o[k] !== undefined) out.push([`${path}.${k}`, o[k], k === 'outcome' && card.form === 'explore' ? 'spot' : k]);
  }
  return out;
}
const tokens = text => [...String(text).matchAll(TOKEN)];
const cost = text => words(text) + tokens(text).length; // a token counts as two words
const plain = v => (Array.isArray(v) ? v.map(x => x?.text) : [v]);

// Everything needed to try cards with real people: one family, in one country and home, both ways round for he and she.
export function castings(content) {
  const T = content.weave, out = [];
  for (const country of T.countries) if (content.kits[country]) for (const home of Object.keys(T.homes)) for (const family of Object.keys(T.families)) {
    const seen = new Set();
    for (let seed = 1; seed < 40 && seen.size < 6; seed++) {
      const cast = castFamily(seed, { country, home, family }, content), fresh = ['main', 'grown', 'kin'].map(r => r + cast.sex[r]).filter(x => !seen.has(x));
      if (!fresh.length) continue;
      fresh.forEach(x => seen.add(x));
      out.push({ seed, country, home, family, gift: 'none', want: { who: 'main' }, ...cast });
    }
  }
  return out;
}

// The form of a scene: how it plays.
function checkForm(card, bad) {
  const { form, touch: t, slot, options } = card, late = ['arrival', 'early', 'return', 'earache'].includes(slot);
  for (const [k, only] of [['need', 'explore'], ['keep', 'explore'], ['hint', 'explore'], ['watch', 'quiet']]) if (card[k] !== undefined && form !== only) bad(k, `only for "form": "${only}"`);
  if (form === undefined) return;
  if (!FORMS.includes(form)) return bad('form', `"${form}" is not one of: ${FORMS.join(', ')}; leave it out for an ordinary scene`);
  if (late && ['explore', 'quiet'].includes(form)) bad('form', `"${slot}" needs a real choice: use answer${slot === 'early' || slot === 'return' ? ' or chain' : ''}`);
  if (form === 'chain' && ['arrival', 'earache'].includes(slot)) bad('form', `"${slot}" may be ordinary or answer`);
  if (form === 'answer') {
    if (!t?.targets || !['tap', 'drag', 'flick'].includes(t.kind)) bad('touch', 'an answer needs a tap, drag or flick with targets');
    else options.forEach((o, i) => { if (!t.targets.some(x => x.option === i)) bad('touch.targets', `option ${i} has no target; without cards nobody can pick it`); });
  }
  if (form === 'explore') {
    if (t) bad('touch', 'an explore has none: write "at" on every option');
    if (!card.hint) bad('hint', 'say what to do, such as "Have a look round."');
    if (![2, 3].includes(card.need)) bad('need', 'how many spots end the scene: 2 or 3');
    if (!['first', 'last'].includes(card.keep)) bad('keep', '"first" or "last": which spot is remembered');
    options.forEach((o, i) => {
      if (!o.at) bad(`options[${i}].at`, 'where the spot is: a letter, a role, "object", a prop or a room object');
      if (o.cost) bad(`options[${i}].cost`, 'a spot costs nothing');
      if (!o.caption) bad(`options[${i}].caption`, 'the closing line and the album line if this spot is remembered');
    });
    if (new Set(options.map(o => o.at)).size !== options.length) bad('options', 'two spots are at the same place');
  }
  if (form === 'chain' && !options.some(o => o.then)) bad('options', 'a chain needs "then" on at least one option');
  if (form === 'quiet') {
    if (options[0]?.cost) bad('options[0].cost', 'a quiet scene costs nothing');
    if (t?.targets?.some(x => x.option !== 0)) bad('touch.targets', 'every target has "option": 0');
    if (t?.scene || t?.act) bad('touch', 'no "scene" or "act" here: what happens goes into options[0].act');
    if (t?.kind === 'draw') bad('touch.kind', 'any touch but draw');
    if (card.watch !== undefined && !(card.watch >= 3 && card.watch <= 8)) bad('watch', 'seconds, 3 to 8');
  }
}

export function checkCard(card, file, known, content, casts) {
  const out = [], T = content.weave, id = card?.id || '(no id)';
  const bad = (field, message) => out.push({ file, field: `${id}.${field}`, message });
  if (!card || typeof card !== 'object') return [{ file, field: '(root)', message: 'card is not an object' }];
  for (const k of Object.keys(card)) if (!KEYS.card.includes(k)) bad(k, `unknown field; allowed: ${KEYS.card.join(', ')}`);
  if (!SLOTS.includes(card.slot)) bad('slot', `"${card.slot}" is not one of: ${SLOTS.join(', ')}`);
  if (!Array.isArray(card.ages) || !card.ages.length) { bad('ages', 'must be a list of ages, such as [2]'); return out; }
  if (!Array.isArray(card.options)) { bad('options', 'needs 2 or 3 options'); return out; }
  if (!content.blocking[card.place]) { bad('place', `"${card.place}" is not in blocking.json; written: ${Object.keys(content.blocking).join(', ')}`); return out; }

  // Slot, ages and needs
  const slotAt = a => T.plan[a]?.includes(card.slot) || (card.slot === 'wild' && a === T.wildAge) || (card.slot === 'earache' && T.plan[a]?.includes('shared'));
  for (const a of card.ages) if (!slotAt(a)) bad('ages', `age ${a} has no "${card.slot}" slot in tuning.weave.plan`);
  for (const k of Object.keys(card.needs || {})) if (!['any', 'not', ...Object.keys(T.flags)].includes(k)) bad(`needs.${k}`, `a card may need only what the Weaver decides: ${Object.keys(T.flags).join(', ')}. Use text variants for the rest`);
  for (const [k, v] of Object.entries(card.needs || {})) if (T.flags[k] && typeof v !== 'object' && !T.flags[k].includes(v)) bad(`needs.${k}`, `"${v}" is not one of: ${T.flags[k].join(', ')}`);
  const must = { arrival: 'family', early: 'shape', return: 'shape', country: 'country', firstday: 'country' }[card.slot];
  if (must && !card.needs?.[must]) bad('needs', `"${card.slot}" needs { "${must}": .. }`);
  const setsOf = k => waysOf(card).map(x => x[k]);
  checkForm(card, bad);
  if (card.slot === 'early') { if (id !== `${card.needs?.shape}_early`) bad('id', 'must be <shape>_early'); if (!['a', 'b'].every(x => setsOf('branch').includes(x))) bad('options', 'one option sets "branch":"a", another "branch":"b"'); }
  if (card.slot === 'return') {
    if (id !== returnId(card.needs?.shape, card.needs?.branch)) bad('id', 'must be <shape>_return_<branch>, with needs shape and branch');
    if (!['x', 'y'].every(x => setsOf('final').includes(x)) || setsOf('final').some(x => !['x', 'y'].includes(x))) bad('options', 'every option sets "final" to "x" or "y", and both are used');
  }
  if (['early', 'return'].includes(card.slot) && everyOption(card).some(([, o]) => o.cost)) bad('options', 'early and return options cost 0 Puff');
  if (card.slot === 'wild' && card.touch) bad('touch', 'wild cards are cards only');
  if (card.slot === 'arrival' && card.touch?.kind !== 'tap') bad('touch', 'an arrival is a tap on faces');

  // People
  const place = content.blocking[card.place], letters = place.cast.map(c => c.role);
  const roles = [];
  for (const [k, v] of Object.entries(card.who || {})) {
    if (!letters.includes(k)) bad(`who.${k}`, `place "${card.place}" has only: ${letters.join(', ')}`);
    const [role, mood, pose, more] = k === 'you' ? ['you', v] : String(v).split(' ');
    if (more || (pose && pose !== 'away' && !known.clips.includes(pose))) bad(`who.${k}`, `"${v}": write role, mood, then a clip or "away"`);
    if (k !== 'you' && ![...ROLES, 'closest'].includes(role)) bad(`who.${k}`, `"${role}" is not one of: ${ROLES.join(', ')}, closest`);
    if (mood && !known.moods.includes(mood)) bad(`who.${k}`, `"${mood}" is not one of: ${known.moods.join(', ')}`);
    if (roles.includes(role)) bad(`who.${k}`, `${role} is here twice`);
    roles.push(role);
  }
  if (card.object && ![...known.props, ...known.objects].includes(card.object)) bad('object', `"${card.object}" is no prop or object; add it to tuning.weave.props, or use: ${T.props.join(', ')}`);
  if (card.view !== undefined && !known.views.includes(card.view)) bad('view', `"${card.view}" is not one of: ${known.views.join(', ')}`);
  if (card.props !== undefined && !Array.isArray(card.props)) { bad('props', 'must be a list of { "id", "at" }'); return out; }
  (card.props || []).forEach((p, i) => {
    for (const k of Object.keys(p)) if (!['id', 'at'].includes(k)) bad(`props[${i}].${k}`, 'unknown field; allowed: id, at');
    if (!known.props.includes(p.id)) bad(`props[${i}].id`, `"${p.id}" is no prop; add it to tuning.weave.props`);
    const [who, grip] = String(p.at).split('.');
    if (grip ? !(who === 'you' || roles.includes(who) || card.who?.[who]) || !['handL', 'handR', 'head'].includes(grip) : ![...known.anchors, ...known.objects].includes(p.at)) bad(`props[${i}].at`, `"${p.at}": write a letter or role of this scene with .handL, .handR or .head, or a point in the room`);
  });
  for (const [path, o] of everyOption(card)) {
    if (o.spare !== undefined && ![-1, 1].includes(o.spare)) bad(`${path}.spare`, 'must be 1 or -1');
    if (o.effects?.spare !== undefined) bad(`${path}.effects.spare`, 'write "spare": 1 on the option itself');
    for (const tag of [o.tag || []].flat()) if (!Object.values(T.gifts).some(g => g.tag === tag)) bad(`${path}.tag`, `"${tag}" is not one of: ${Object.values(T.gifts).map(g => g.tag).join(', ')}`);
  }
  const acts = (list, at) => (list || []).forEach((a, i) => {
    if (typeof a !== 'string') return;
    const [who, word, whom, more] = a.split(' '), p = `${at}[${i}]`;
    if (!content.actwords[word]) bad(p, `"${word}" is not in actwords.json; written: ${Object.keys(content.actwords).join(', ')}`);
    if (more) bad(p, 'write "who word" or "who word whom"');
    for (const x of [who, whom]) if (x && x !== 'you' && !roles.includes(x) && !card.who?.[x]) bad(p, `"${x}" is not in this scene`);
  });
  acts(card.enter, 'enter'); acts(card.touch?.act, 'touch.act'); acts(card.after?.act, 'after.act');
  for (const [path, o] of everyOption(card)) acts(o.act, `${path}.act`);

  // Text: every variant and every country line, with every family in every home
  const texts = textsOf(card), paths = texts.map(t => t[0]);
  for (const [c, lines] of Object.entries(card.lines || {})) {
    if (!T.countries.includes(c)) bad(`lines.${c}`, `"${c}" is not one of: ${T.countries.join(', ')}`);
    for (const [path, v] of Object.entries(lines)) {
      const at = texts.find(t => t[0] === path);
      if (!at) bad(`lines.${c}.${path}`, `is not one of: ${paths.join(', ')}`); else texts.push([path, v, at[2], c]);
    }
  }
  const loose = card.loose || [];
  for (const [path, v, kind, only] of texts) {
    const at = only ? `lines.${only}.${path}` : path;
    if (Array.isArray(v) && (!v.length || v.at(-1).needs)) bad(at, 'the last variant must have no needs');
    for (const x of Array.isArray(v) ? v : []) for (const k of Object.keys(x.needs || {})) if (!['any', 'not', 'age', 'mark', 'memory', 'beat', ...NUMBERS, ...known.flags].includes(k)) bad(at, `needs "${k}": this flag is never set`);
    for (const text of plain(v)) {
      if (typeof text !== 'string' || !text.trim()) { bad(at, 'text is missing'); continue; }
      if (cost(text) > LIMITS[kind]) bad(at, `${cost(text)} words, limit is ${LIMITS[kind]} (a token counts as two)`);
      let kitWords = 0;
      for (const [all, name, form] of tokens(text)) {
        const low = name[0].toLowerCase() + name.slice(1);
        if (KIT_WORDS.includes(low)) kitWords++;
        else if (![...ROLES, 'closest', 'you'].includes(low)) bad(at, `${all} is not a token`);
        if (form && (!PRONOUNS[form] || KIT_WORDS.includes(low) || low === 'you')) bad(at, `${all}: write .he, .his or .him after a person`);
      }
      if (kitWords && !KIT_WORD_SLOTS.includes(card.slot)) bad(at, 'kit words are for shared scenes only');
      if (kitWords > 1) bad(at, 'at most one kit word in a line');
      const bare = text.replace(TOKEN, '').match(/\b(he|she|his|hers?|him|himself|herself)\b/gi)?.filter(x => !loose.includes(x.toLowerCase()));
      if (bare?.length) bad(at, `"${bare[0]}" may be wrong for this family: write {main.he}, or list it in "loose" if it means somebody outside the cast`);
      const missing = new Set();
      for (const w of casts) if (!only || w.country === only) for (const near of /closest/i.test(text) ? ['main', 'grown', 'kin'] : ['main']) {
        const full = fill(text, w, near);
        if (/[{}]|undefined|null/.test(full) || !full.trim()) missing.add(`${w.country}/${w.family}: ${full}`);
        else if (words(full) > LIMITS[kind]) missing.add(`${w.country}/${w.family}: ${words(full)} words when filled in, limit is ${LIMITS[kind]}`);
      }
      if (missing.size) bad(at, [...missing][0]);
    }
  }
  if (out.length) return out;

  // The finished beat must pass today's rules, for each family in each home
  const told = new Set();
  for (const w of casts) {
    if ((card.needs?.country && card.needs.country !== w.country) || (card.needs?.family && card.needs.family !== w.family) || (card.needs?.child && !w.child)) continue;
    const state = { ...Object.fromEntries(NUMBERS.map(k => [k, 5])), age: card.ages[0], flags: { ...weaveFlags(w), ...card.needs }, used: [], marks: [], memories: [] };
    for (const near of ['main', 'grown', 'kin']) for (const p of checkBeat(compileCard(card, { woven: w, content, state: { ...state, closest: near } }), file, known)) {
      const key = p.field + p.message;
      if (!told.has(key)) { told.add(key); out.push({ ...p, message: `${p.message} (${w.country}, ${w.family}, home ${w.home})` }); }
    }
  }
  return out;
}

export function checkKit(kit, file, id, T, stub) {
  const out = [], bad = (field, message) => out.push({ file, field: `${id}.${field}`, message });
  const many = (v, n, at) => { if (!Array.isArray(v) || !v.length) bad(at, 'must be a list'); else if (!stub && v.length < n) bad(at, `has ${v.length}, needs at least ${n}`); else if (new Set(v).size !== v.length) bad(at, 'has the same entry twice'); };
  if (kit.id !== id) bad('id', `must be "${id}"`);
  many(kit.names?.you, 12, 'names.you'); many(kit.names?.surname, 8, 'names.surname');
  for (const s of ['she', 'he']) many(kit.names?.other?.[s], 8, `names.other.${s}`);
  for (const x of [kit.names?.you, kit.names?.surname, kit.names?.other?.she, kit.names?.other?.he].flat()) if (x && words(x) !== 1) bad('names', `"${x}": one word each`);
  for (const rel of Object.keys(T.relations)) for (const s of ['she', 'he']) {
    const list = kit.calls?.[rel]?.[s];
    if (!Array.isArray(list) || !list.length) bad(`calls.${rel}.${s}`, 'needs at least one way to call this person');
    else for (const c of list) if (words(c) > 2 || /\{(?!name\}|surname\})/.test(c)) bad(`calls.${rel}.${s}`, `"${c}": two words at most, and only {name} or {surname}`);
  }
  const grouped = Object.values(kit.groups || {}).flatMap(g => g.surname || []);
  if (kit.groups) for (const x of kit.names?.surname || []) if (grouped.filter(y => y === x).length !== 1) bad('groups', `surname "${x}" must be in exactly one group`);
  for (const [g, v] of Object.entries(kit.groups || {})) {
    many(v.you, 4, `groups.${g}.you`); many(v.surname, 1, `groups.${g}.surname`);
    for (const s of ['she', 'he']) {
      many(v.other?.[s], 3, `groups.${g}.other.${s}`);
      for (const [rel, n] of [['parent', 2], ['grandparent', 1], ['youngrelative', 1]]) { many(v.calls?.[rel]?.[s], n, `groups.${g}.calls.${rel}.${s}`); for (const c of v.calls?.[rel]?.[s] || []) if (words(c) > 2 || /\{(?!name\})/.test(c)) bad(`groups.${g}.calls.${rel}.${s}`, `"${c}": two words at most, and only {name}`); }
    }
    for (const x of [v.you, v.surname, v.other?.she, v.other?.he].flat()) if (x && words(x) !== 1) bad(`groups.${g}`, `"${x}": one word each`);
  }
  for (const s of ['she', 'he']) if (kit.calls?.parent?.[s]?.length < 2) bad(`calls.parent.${s}`, 'needs two different words, for two mothers or two fathers');
  for (const w of KIT_WORDS) { many(kit.words?.[w], 1, `words.${w}`); for (const x of kit.words?.[w] || []) if (words(x) > 2) bad(`words.${w}`, `"${x}": two words at most`); }
  const L = kit.looks || {};
  for (const [k, n] of [['skins', 8], ['hair', 5], ['tops', 2], ['bottoms', 1], ['youStyles', 2]]) many(L[k], n, `looks.${k}`);
  if (L.tops?.length < 2 || L.youStyles?.length < 2) bad('looks', 'tops and youStyles need two entries, so twins can differ');
  for (const s of ['she', 'he']) { many(L.styles?.[s], 3, `looks.styles.${s}`); many(L.extras?.[s], 1, `looks.extras.${s}`); }
  if (L.grey === undefined) bad('looks.grey', 'which hair colour is grey');
  if (!(kit.illnessJar >= 1 && kit.illnessJar <= 3)) bad('illnessJar', 'coins an illness costs, 1 to 3');
  for (const h of Object.keys(T.homes)) if (!kit.homes?.[h]) bad(`homes.${h}`, 'is missing');
  return out;
}

// Problems stop the build; notes say what is still a stand-in or not written.
export function checkWoven(content, known) {
  const T = content.weave, out = [...content.problems], notes = [];
  const bad = (file, field, message) => out.push({ file, field, message });
  const F = 'content/tuning.json';
  for (const k of ['countries', 'homes', 'families', 'everywhere', 'relations', 'wants', 'worries', 'gifts', 'difficulties', 'shapes', 'plan', 'flags', 'props', 'health', 'spare', 'ease']) if (!T?.[k]) bad(F, `weave.${k}`, 'is missing');
  if (out.length && !T?.relations) return { problems: out, notes };
  for (const [f, v] of Object.entries(T.families)) for (const r of ['main', 'grown', 'kin']) if (!T.relations[v.roles?.[r]?.as]) bad(F, `weave.families.${f}.${r}`, `"as" must be one of: ${Object.keys(T.relations).join(', ')}`);
  for (const [id, s] of Object.entries(T.shapes)) if (!s.object?.a || !s.object?.b || !['jar', 'time'].includes(s.trade)) bad(F, `weave.shapes.${id}`, 'needs object.a, object.b (large, seen in the wide view) and trade "jar" or "time"');
  for (const w of Object.values(T.worries)) for (const k of Object.keys(w.birthday?.effects || {})) if (!NUMBERS.includes(k)) bad(F, 'weave.worries', `unknown value ${k}`);

  for (const c of T.countries) if (!content.kits[c]) bad(`content/kits/${c}/kit.json`, '(file)', 'is missing'); else out.push(...checkKit(content.kits[c], content.from[`kit:${c}`], c, T, content.stubs.has(`kit:${c}`)));
  for (const [id, b] of Object.entries(content.blocking)) {
    const at = content.from[`place:${id}`], places = [...known.anchors, ...known.objects];
    for (const k of Object.keys(b)) if (!KEYS.blocking.includes(k)) bad(at, `${id}.${k}`, `unknown field; allowed: ${KEYS.blocking.join(', ')}`);
    if (!known.views.includes(b.view)) bad(at, `${id}.view`, `"${b.view}" is not one of: ${known.views.join(', ')}`);
    if (!PLACES.includes(id)) bad(at, id, `is not one of: ${PLACES.join(', ')}`);
    if (!b.cast?.some(c => c.role === 'you')) bad(at, `${id}.cast`, 'must place "you"');
    if (b.object && !places.includes(b.object)) bad(at, `${id}.object`, `"${b.object}" is no anchor or object`);
    (b.cast || []).forEach((c, i) => {
      for (const k of Object.keys(c)) if (!KEYS.blockingCast.includes(k)) bad(at, `${id}.cast[${i}].${k}`, `unknown field; allowed: ${KEYS.blockingCast.join(', ')}`);
      if (!['you', 'A', 'B', 'C'].includes(c.role)) bad(at, `${id}.cast[${i}].role`, 'must be you, A, B or C');
      for (const k of ['at', 'near']) if (c[k] && !places.includes(c[k])) bad(at, `${id}.cast[${i}].${k}`, `"${c[k]}" is no anchor or object`);
      if (!c.near) bad(at, `${id}.cast[${i}].near`, 'name the anchor where somebody stops who walks to this person');
    });
  }
  for (const [word, steps] of Object.entries(content.actwords)) {
    const at = content.from[`word:${word}`];
    if (!ACT_WORDS.includes(word)) bad(at, word, `is not one of: ${ACT_WORDS.join(', ')}`);
    if (!Array.isArray(steps) || !steps.length) bad(at, word, 'needs a list of steps');
    else steps.forEach((s, i) => { for (const k of Object.keys(s)) if (!KEYS.step.includes(k)) bad(at, `${word}[${i}].${k}`, 'unknown field'); if (s.clip && !known.clips.includes(s.clip)) bad(at, `${word}[${i}].clip`, `"${s.clip}" is not a clip`); if (s.wait > 2) bad(at, `${word}[${i}].wait`, 'an act ends within 2 seconds'); });
  }
  if (out.length) return { problems: out, notes };

  const casts = castings(content), flags = new Set([...Object.keys(T.flags), 'heard', 'final', 'spare']);
  for (const c of content.cards) for (const [, o] of everyOption(c || {})) for (const x of [o, ...(o.later || [])]) Object.keys(x.set || {}).forEach(k => flags.add(k));
  const all = { ...known, flags: [...flags] };
  for (const c of content.cards) out.push(...checkCard(c, content.from[`card:${c?.id}`], all, content, casts));

  // Lines: every birthday, ending and result has its words, and they fit
  const wanted = ['turned', ...Object.keys(T.worries).flatMap(w => ['begin', 'eased', 'stays'].map(k => `worry.${w}.${k}`)),
    ...Object.keys(T.wants).flatMap(w => ['1', '2', 'true', 'away'].map(k => `want.${w}.${k}`)),
    ...['kind', 'silly', 'worn'].flatMap(k => [1, 2, 3].map(n => `house.${k}.${n}`)),
    ...Object.keys(T.shapes).filter(s => content.card[`${s}_early`]).flatMap(s => ['a', 'b'].flatMap(b => [`sign.${s}.${b}`, `ending.${s}.${b}.x`, `ending.${s}.${b}.y`]))];
  for (const k of wanted) if (!content.lines[k]) bad('content/cards', `lines.${k}`, 'is missing');
  for (const [k, text] of Object.entries(content.lines)) {
    const limit = LINE_LIMIT[k.split('.')[0]] || 12, at = content.from[`line:${k}`];
    if (!wanted.includes(k.replace(/\.heard$/, ''))) bad(at, `lines.${k}`, 'no such line is ever shown');
    if (typeof text !== 'string' || !text.trim()) { bad(at, `lines.${k}`, 'text is missing'); continue; }
    if (cost(text) > limit) bad(at, `lines.${k}`, `${cost(text)} words, limit is ${limit} (a token counts as two)`);
    if (casts.some(w => /[{}]/.test(fill(text, w)))) bad(at, `lines.${k}`, 'has a token that is never filled');
  }

  // The rule of weight and enough cards for every slot
  for (const [id, s] of Object.entries(T.shapes)) {
    const card = content.card[`${id}_early`];
    if (!card) { notes.push(`shape ${id}: not written`); continue; }
    const at = content.from[`card:${id}_early`], side = b => card.options.find(o => o.set?.branch === b)?.effects || {}, [a, b] = [side('a'), side('b')];
    if (s.trade === 'jar' && !(a.jar * b.jar < 0 && [a, b].every(x => [2, 3].includes(Math.abs(x.jar))))) bad(at, `${id}_early.options`, 'the two sides must move jar by 2 or 3 in opposite directions');
    for (const [k, x] of [['a', a], ['b', b]]) if (!['m', 'd', 'p', 'g'].some(q => x[q] >= 8)) bad(at, `${id}_early.options`, `side ${k} must give 8 or more closeness to somebody`);
  }
  // Age 5 and 6 are fixed: secret, return, first day. Two of the same form there would follow each other.
  const formed = slot => content.cards.filter(c => c.slot === slot && c.form && c.form !== 'answer');
  for (const [first, second] of [['secret', 'return'], ['return', 'firstday']]) for (const a of formed(first)) for (const b of formed(second)) if (a.form === b.form) bad(content.from[`card:${b.id}`], `${b.id}.form`, `${a.id} is also "${a.form}" and can come right before it; change one of them`);
  const reach = (slot, age, w) => content.cards.filter(c => c.slot === slot && c.ages.includes(age) && ['country', 'family', 'home'].every(k => !c.needs?.[k] || c.needs[k] === w[k]) && !(c.needs?.child && !w.child));
  const gaps = new Set();
  for (const w of casts) for (const [age, list] of Object.entries(T.plan)) for (const slot of new Set(list)) {
    if (['early', 'return'].includes(slot)) continue;
    const n = reach(slot, +age, w).length, least = ['shared', 'country', 'secret'].includes(slot) ? 2 : 1;
    if (n < least) gaps.add(`${slot} at age ${age} in ${w.country}, home ${w.home}, family ${w.family}: ${n} cards, needs ${least}`);
    if (['arrival', 'firstday'].includes(slot) && n > 1) gaps.add(`${slot} in ${w.country}, family ${w.family}: ${n} cards, only the first is ever used`);
  }
  // One card of every pool can follow anything, so the same form never has to come twice in a row.
  for (const w of casts) for (const [age, list] of Object.entries(T.plan)) for (const slot of new Set(list)) if (['shared', 'country'].includes(slot)) {
    const pool = reach(slot, +age, w);
    if (pool.length && pool.every(c => c.form && c.form !== 'answer')) gaps.add(`${slot} at age ${age} in ${w.country}: one of ${pool.map(c => c.id).join(', ')} must be ordinary or an answer`);
  }
  for (const g of gaps) bad('content/cards', '(coverage)', g);
  if (!content.card.earache) bad('content/cards', 'earache', 'is missing');
  const stub = kind => [...content.stubs].filter(x => x.startsWith(kind + ':')).map(x => x.slice(kind.length + 1));
  for (const [kind, name] of [['card', 'cards'], ['kit', 'kits'], ['line', 'lines'], ['place', 'places'], ['word', 'act words']]) if (stub(kind).length) notes.push(`${stub(kind).length} ${name} are still stand-ins from dummy.json${stub(kind).length <= 15 ? ': ' + stub(kind).join(', ') : ''}`);
  for (const [list, have, name] of [[PLACES, content.blocking, 'places'], [ACT_WORDS, content.actwords, 'act words']]) { const left = list.filter(x => !have[x]); if (left.length) notes.push(`${name} not written: ${left.join(', ')}`); }
  return { problems: out, notes };
}
