// Turns a scene card into today's beat record, so the director and the engine see nothing new.
import { meets } from './store.js';
import { ROLES } from './weave.js';

export const PRONOUNS = { he: { she: 'she', he: 'he' }, his: { she: 'her', he: 'his' }, him: { she: 'her', he: 'him' } };
export const TOKEN = /\{([A-Za-z]+)(?:\.([a-z]+))?\}/g;
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);

// Who is closest to you. Ties go to main, then grown.
export function closest(s) {
  const top = Math.max(s.m, s.d, s.p);
  return s.m === top ? 'main' : s.d === top ? 'grown' : 'kin';
}
// {main} {main.he} {main.his} {main.him} {Main.he} {closest} {you} and kit words such as {treat}. An unknown token stays, so the validator sees it.
export function fill(text, w, near = 'main') {
  return String(text).replace(TOKEN, (all, name, form) => {
    const low = name.charAt(0).toLowerCase() + name.slice(1), role = low === 'closest' ? near : low === 'dreamer' ? w.want?.who : low; // dreamer: whoever holds the want
    const v = form ? PRONOUNS[form]?.[w.sex[role]] : w.names[role] ?? w.words[role];
    return v === undefined ? all : low === name ? v : cap(v);
  });
}
// A text is one string, or a list [{ needs, text }, ..., { text }]: the first that fits today is used.
export const textOf = (v, state) => Array.isArray(v) ? v.find(x => meets(state, x.needs))?.text : v;

const AWAY_AT = 'door_a'; // where somebody who is `away` comes in
// Clips are drawn for particular legs. Writers use the plain name; this picks the one that fits the person.
const FIT = {
  small: { idle: 'idle_mum' }, tall: { idle: 'idle_dad', walk: 'walk_dad' }, round: { idle: 'idle_gramps', walk: 'walk_gramps', sit: 'sit_gramps' },
  kid: { idle: 'idle_posy', walk: 'walk_posy', sit: 'sit_kid', kneel: 'kneel_kid', tie: 'tie_kid' },
  you0: { idle: 'idle_you', walk: 'crawl', sit: 'cot', sit_floor: 'cot', lie: 'cot', kneel: 'cot' },
  you1: { idle: 'idle_you', walk: 'toddle', sit_floor: 'sit_floor_tot', lie: 'lie_tot', kneel: 'sit_floor_tot', crawl: 'crawl_tot' },
  you: { idle: 'idle_you', walk: 'walk_posy', sit: 'sit_kid', kneel: 'kneel_kid', crawl: 'crawl_big', tie: 'tie_kid' },
};
const fitClip = (clip, base, age) => (FIT[base === 'you' ? (age === 0 ? 'you0' : age === 1 ? 'you1' : 'you') : base] || {})[clip] || clip;

// state: the life (or anything `meets` can read). touchOff: cards only.
export function compileCard(card, { woven: w, content, state, touchOff = false }) {
  const kit = content.kits[w.country], place = content.blocking[card.place], near = state.closest || closest(state);
  const age = Math.max(0, state.age ?? card.ages[0]);
  const say = (path, v) => { const t = textOf(card.lines?.[w.country]?.[path] ?? v, state); return t === undefined ? undefined : fill(t, w, near); };

  // Letters and roles. "B": "grown sad" casts grown with a sad face; "B": "grown sad idle" also stands them up; "away" keeps them out until an act shows them.
  const cast = {}, faces = {}, poses = {};
  for (const [letter, text] of Object.entries(card.who || {})) {
    const [a, b, c] = text.split(' ');
    if (letter === 'you') { faces.you = a; continue; }
    const role = a === 'closest' ? near : a;
    if (!Object.values(cast).includes(role)) { cast[letter] = role; if (b) faces[role] = b; if (c) poses[role] = c; }
  }
  const id = x => x === 'object' ? card.object : x === 'closest' ? near : cast[x] || x;
  const clip = (c, who) => c && fitClip(c, who === 'you' ? 'you' : w.looks[who]?.base, age);
  const entries = place.cast.filter(c => c.role === 'you' || cast[c.role]);
  const spot = {};
  const stageCast = entries.map(({ role, near: beside, ...c }) => {
    const who = role === 'you' ? 'you' : cast[role];
    spot[who] = beside;
    const own = poses[who], away = own === 'away';
    if (away) Object.assign(c, { at: AWAY_AT, hide: true });
    const sitting = away ? 'idle' : own ? own : c.pose === 'sit' && (kit.floorSeats || []).includes(c.at) ? 'sit_floor' : c.pose || 'idle';
    const outfit = c.outfit || w.looks[who]?.outfit;
    return { who, ...c, pose: clip(sitting, who), ...(faces[who] || c.mood ? { mood: faces[who] || c.mood } : {}), ...(outfit ? { outfit } : {}) };
  });
  const props = [...(place.props || [])];
  const own = (card.props || []).some(p => p.id === card.object && !String(p.at).includes('.')); // the card says itself where its object lies
  if (card.object && place.object && !own && !content.objects.includes(card.object)) props.push({ id: card.object, at: place.object });

  // `at`: a letter or role with .handR .handL or .head, or a point in the room.
  const at = v => { const [a, grip] = String(v).split('.'); return grip ? `${id(a)}.${grip}` : v; };
  for (const p of card.props || []) if (!String(p.at).includes('.') || entries.some(c => (c.role === 'you' ? 'you' : cast[c.role]) === at(p.at).split('.')[0])) props.push({ id: p.id, at: at(p.at) });

  // Act words: "who word [whom]" becomes that word's steps. Raw steps pass through with letters replaced.
  const step = (s, who, whom) => {
    const swap = v => v === '$who' ? who : v === '$whom' ? whom : v === '$object' ? card.object : v;
    const o = { ...s };
    if (o.who) o.who = id(swap(o.who));
    if (o.prop) o.prop = id(swap(o.prop));
    if (o.to) {
      const [a, hand] = String(o.to).split('.'), b = id(swap(a));
      o.to = hand ? b && `${b}.${hand}` : spot[b] ?? (b === 'you' || ROLES.includes(b) ? undefined : b); // walk beside a person, never into them
      if (!o.to) delete o.to;
    }
    if (o.clip) o.clip = clip(o.clip, o.who);
    return ('who' in s && !o.who) || ('prop' in s && (!o.prop || !o.to)) || Object.keys(o).every(k => k === 'who' || k === 'wait') ? null : o;
  };
  const acts = list => (list || []).flatMap(a => {
    if (typeof a !== 'string') return [step(a)];
    const [who, word, whom] = a.split(' ');
    return (content.actwords[word] || []).map(s => step(s, id(who), whom && id(whom)));
  }).filter(Boolean);

  const option = (o, path) => {
    const { label, outcome, caption, act, cost = 0, at: spotId, then, ...rest } = o;
    const easy = [o.tag].flat().includes(content.weave.gifts[w.gift]?.tag);
    const text = caption && say(`${path}.caption`, caption);
    return {
      ...rest, label: say(`${path}.label`, label), cost: Math.max(0, cost - (easy ? 1 : 0)), ...(outcome === undefined ? {} : { outcome: say(`${path}.outcome`, outcome) }), ...(text ? { caption: text } : {}), act: acts(act),
      ...(spotId ? { at: id(spotId) } : {}), ...(then ? { then: { scene: say(`${path}.then.scene`, then.scene), options: then.options.map((x, j) => option(x, `${path}.then.options.${j}`)) } } : {}),
    };
  };
  const options = card.options.map((o, i) => option(o, `options.${i}`));
  const beat = {
    id: card.id, ages: card.ages, type: 'fixed', season: card.season, time: card.time, scene: say('scene', card.scene),
    stage: { view: card.view || place.view, cast: stageCast, props, enter: acts([...(place.enter || []), ...(card.enter || [])]) }, options,
  };
  const t = card.touch;
  if (t && !touchOff) {
    beat.touch = { ...t, hint: say('touch.hint', t.hint) };
    if (t.scene) beat.touch.scene = say('touch.scene', t.scene);
    if (t.item) beat.touch.item = id(t.item);
    if (t.targets) beat.touch.targets = t.targets.map(x => ({ ...x, id: id(x.id) }));
    if (t.act) beat.touch.act = acts(t.act);
  }
  // Forms. An `answer` whose touch is switched off is an ordinary scene.
  if (card.form && !(card.form === 'answer' && !beat.touch)) beat.form = card.form;
  if (beat.form === 'explore') { beat.need = card.need; beat.keep = card.keep; beat.touch = { kind: 'explore', hint: say('hint', card.hint), targets: options.map((o, i) => ({ id: o.at, option: i })) }; }
  if (beat.form === 'quiet') beat.watch = card.watch || 4;
  if (card.after) beat.after = { ...card.after, act: acts(card.after.act) };
  return beat;
}
