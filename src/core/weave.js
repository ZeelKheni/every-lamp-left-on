// The Weaver: turns a seed, a country and what was lived before into one whole life plan. Pure: no DOM, no clock, no Math.random.
import { createRng } from './rng.js';
import { meets } from './store.js';

export const ROLES = ['main', 'grown', 'kin', 'out', 'guest'];
export const KIT_WORDS = ['treat', 'meal', 'toy', 'treasure', 'street'];
export const HISTORY = 5;

export function hash(text) { // FNV-1a with a final mix, so neighbouring seeds share nothing
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
// Every layer has its own stream: new content in one layer never disturbs another.
const stream = (seed, layer) => createRng(hash(`${seed}:${layer}`));

// ---- history: the last five lives, newest first
export const cleanHistory = v => Array.isArray(v) && v.every(l => l && typeof l === 'object' && typeof l.country === 'string' && Array.isArray(l.scenes)) ? v.slice(0, HISTORY) : [];
export const remember = (history, entry) => [entry, ...cleanHistory(history)].slice(0, HISTORY);
export const historyEntry = (w, scenes) => ({ country: w.country, home: w.home, family: w.family, shape: w.shape, want: w.want.id, secret: w.secret, wild: w.wild, scenes: [...scenes] });

// Leaves out what recent lives used. The oldest is forgiven first; the last life only if nothing else exists at all.
function fresh(ids, lives) {
  for (let n = Math.min(lives.length, Math.max(1, Math.min(HISTORY, ids.length - 2))); n > 0; n--) {
    const left = ids.filter(id => !lives.slice(0, n).some(l => l.includes(id)));
    if (left.length) return left;
  }
  return ids;
}

// The country a spin lands on: never the one of the last life.
export function spin(seed, history, content) {
  const last = cleanHistory(history)[0]?.country;
  return stream(seed, 'country').pick(content.weave.countries.filter(c => c !== last));
}

// Who the people are: names, what you call them, looks. Also used by the validator to try every family everywhere.
export function castFamily(seed, { country, family }, content) {
  const { weave: T, kits } = content, kit = kits[country], fam = T.families[family], L = kit.looks;
  const n = stream(seed, 'names'), r = stream(seed, 'looks');
  const roles = { ...fam.roles, ...T.everywhere }, taken = new Set(), names = {}, sex = {}, looks = {};
  const newName = list => { const free = list.filter(x => !taken.has(x)); const x = n.pick(free.length ? free : list); taken.add(x); return x; };
  // A surname belongs to one language group; the family takes its names and calls from there. Neighbours and friends bring their own.
  const tongueOf = name => Object.keys(kit.groups || {}).find(g => kit.groups[g].surname.includes(name)) || null;
  const surname = n.pick(kit.names.surname), language = tongueOf(surname);
  names.you = newName(kit.groups?.[language]?.you || kit.names.you);
  for (const role of ROLES) {
    const p = roles[role];
    sex[role] = p.sex || n.pick(['she', 'he']);
    const own = ['neighbour', 'friend'].includes(p.as) ? n.pick(kit.names.surname.filter(x => x !== surname)) : surname, G = kit.groups?.[tongueOf(own)];
    const first = newName((G?.other || kit.names.other)[sex[role]]);
    const calls = (G?.calls[p.as] || kit.calls[p.as])[sex[role]].map(c => c.replace('{name}', first).replace('{surname}', own));
    const free = calls.filter(c => !Object.values(names).includes(c));
    names[role] = n.pick(free.length ? free : [first]);
  }
  // Skins are listed light to dark; blood relatives stay within one step of main.
  const near = skin => L.skins[Math.max(0, Math.min(L.skins.length - 1, L.skins.indexOf(skin) + r.int(-1, 1)))];
  const make = (role, o) => {
    const p = roles[role], rel = T.relations[p.as], s = sex[role];
    return {
      base: r.pick(rel.bases[s]), skin: o.like ? near(o.like.skin) : r.pick(L.skins),
      hair: rel.old ? L.grey : o.like && r.next() < 0.7 && o.like.hair !== L.grey ? o.like.hair : r.pick(L.hair), style: r.pick(L.styles[s]),
      top: r.pick(L.tops), bottom: r.pick(L.bottoms), extra: r.next() < 0.3 ? r.pick(L.extras[s]) : null, sex: s,
      ...(p.older !== undefined ? { older: p.older } : {}), ...(p.outfit ? { outfit: p.outfit } : {}),
    };
  };
  looks.main = make('main', {});
  for (const role of ['grown', 'kin']) looks[role] = make(role, { like: roles[role].blood ? looks.main : null });
  const parent = fam.freeLooks ? null : roles.grown.as === 'friend' ? looks.main : r.pick([looks.main, looks.grown]);
  const kinder = parent && parent.hair !== L.grey ? parent.hair : r.pick(L.hair);
  looks.you = { base: 'you', skin: parent ? parent.skin : r.pick(L.skins), hair: kinder, style: r.pick(L.youStyles), top: r.pick(L.tops), bottom: r.pick(L.bottoms), extra: null };
  if (roles.kin.twin) looks.kin = { ...looks.you, style: r.pick(L.youStyles.filter(x => x !== looks.you.style)), top: r.pick(L.tops.filter(x => x !== looks.you.top)), sex: sex.kin, older: 0, twin: true };
  for (const role of ['out', 'guest']) looks[role] = make(role, { like: roles[role].blood ? looks.main : null });
  // Two adults of one build never wear the same top.
  const tops = stream(seed, 'tops'), grown = ROLES.filter(role => !roles[role].twin && looks[role].base !== 'kid');
  grown.forEach((role, i) => {
    const worn = grown.slice(0, i).filter(x => looks[x].base === looks[role].base).map(x => looks[x].top), other = L.tops.filter(x => !worn.includes(x));
    if (worn.includes(looks[role].top) && other.length) looks[role].top = tops.pick(other);
  });
  const words = {};
  for (const w of KIT_WORDS) words[w] = n.pick(kit.words[w]);
  return { child: !!fam.child, names, sex, surname, language, looks, words };
}

// The ordinary flags that `needs` can test.
export const weaveFlags = w => ({
  country: w.country, home: w.home, family: w.family, child: w.child, want: w.want?.id, worry: w.worry, secret: w.secret,
  gift: w.gift, difficulty: w.difficulty, shape: w.shape, wild: w.wild || false, branch: 'none', spare: 0,
});
const fits = (needs, w) => meets({ flags: weaveFlags(w), used: [], marks: [], memories: [] }, needs);
export const returnId = (shape, branch) => `${shape}_return_${branch}`;


// How a scene plays. An explore counts as a touch kind of its own.
export const touchKind = card => (card?.form === 'explore' ? 'explore' : card?.touch?.kind || null);
const ORDINARY_MOST = 6; // of 14 scenes; weave.forms.ordinaryMost in tuning.json replaces it
export const ordinaryMost = T => T.forms?.ordinaryMost ?? ORDINARY_MOST;

export function weave(seed, country, history, content) {
  const { weave: T, cards, card } = content;
  const past = cleanHistory(history), lives = key => past.map(l => [l[key]].flat());
  const w = { seed, country };
  const layer = (name, ids) => stream(seed, name).pick(fresh(ids, lives(name)));
  const open = table => Object.keys(table).filter(id => fits(table[id].needs, w));
  const inSlot = (slot, age) => cards.filter(c => c.slot === slot && (age === undefined || c.ages.includes(age)) && fits(c.needs, w)).map(c => c.id);

  const h = stream(seed, 'home');
  w.home = h.pick(Object.keys(T.homes)); w.jar = h.int(...T.homes[w.home].jar);
  w.family = layer('family', open(T.families).filter(f => cards.some(c => c.slot === 'arrival' && c.needs?.family === f)));
  Object.assign(w, castFamily(seed, w, content));
  const want = layer('want', open(T.wants));
  w.want = { id: want, who: stream(seed, 'want_who').pick(T.wants[want].who || ['main', 'grown']) };
  w.worry = stream(seed, 'worry').pick(open(T.worries));
  w.secret = layer('secret', inSlot('secret'));
  const nature = stream(seed, 'nature');
  w.gift = nature.pick(Object.keys(T.gifts)); w.difficulty = nature.pick(Object.keys(T.difficulties));
  w.shape = layer('shape', open(T.shapes).filter(s => [`${s}_early`, returnId(s, 'a'), returnId(s, 'b')].every(id => card[id])));
  const strange = stream(seed, 'wild_chance').next() < T.wildChance ? inSlot('wild') : [];
  w.wild = strange.length ? layer('wild', strange) : null;

  // Scenes, in the order they are lived. A fixed card is known before its neighbours are chosen.
  const slots = Object.entries(T.plan).flatMap(([age, list]) => list.map((slot, i) => ({ age: +age, slot: slot === 'shared' && +age === T.wildAge && w.wild && i === list.lastIndexOf('shared') ? 'wild' : slot })));
  const fixed = ({ slot, age }) => ({ arrival: () => inSlot('arrival', age)[0], early: () => `${w.shape}_early`, secret: () => w.secret, wild: () => w.wild, firstday: () => inSlot('firstday', age)[0], return: () => 'return' })[slot]?.();
  const kindsOf = id => (id === 'return' ? [returnId(w.shape, 'a'), returnId(w.shape, 'b')] : [id]).map(x => touchKind(card[x])).filter(Boolean);
  const formsOf = id => (id === 'return' ? [returnId(w.shape, 'a'), returnId(w.shape, 'b')] : [id]).map(x => card[x]?.form).filter(Boolean);
  // The same form never follows itself. Looks ahead, because a later slot may have one card only.
  const pooled = i => ['shared', 'country'].includes(slots[i].slot);
  // cand = what recent lives have not used; every = all there is, for when the first gives no way through.
  const every = slots.map((s, i) => { const id = fixed(s); return id ? [id] : pooled(i) ? inSlot(s.slot, s.age) : []; });
  const cand = every.map((ids, i) => (pooled(i) ? fresh(ids, lives('scenes')) : ids));
  // Two answers in a row are only avoided, not forbidden: the second then shows its cards at once and is ordinary.
  // Ordinary counts as a form here: neither it nor `answer` may come three times in a row. `was` = what the scenes before leave behind:
  // forms as written, touch kinds, and how the last one and the one before that really play.
  const nextOf = i => (slots[i + 1] && fixed(slots[i + 1])) || null;
  const jars = (i, id, was) => { const n = nextOf(i); return kindsOf(id).some(k => was.kinds.includes(k) || (n && kindsOf(n).includes(k))) || formsOf(id).some(f => was.last.includes(f) || (n && formsOf(n).includes(f))); };
  const silent = (i, id, was) => pooled(i) && !!card[id]?.touch && jars(i, id, was); // it loses its touch, and an answer becomes ordinary
  const playsAs = (i, id, was) => (id === 'return' ? [returnId(w.shape, 'a'), returnId(w.shape, 'b')] : [id]).map(x => (card[x]?.form === 'answer' && silent(i, id, was) ? 'ordinary' : card[x]?.form || 'ordinary'));
  const passed = (i, id, was) => ({ last: formsOf(id), kinds: silent(i, id, was) ? [] : kindsOf(id), one: playsAs(i, id, was), two: was.one });
  const clash = (i, id, was) => formsOf(id).some(f => f !== 'answer' && was.last.includes(f)) || playsAs(i, id, was).some(f => was.one.includes(f) && was.two.includes(f));
  const weight = (i, id, was) => (playsAs(i, id, was).includes('ordinary') ? 1 : 0), memo = new Map();
  // The fewest ordinary scenes from here to the end if `id` plays in slot i; a scene of the last life weighs as much as a hundred. Infinity = no way through.
  const cost = (i, id, was, from) => (clash(i, id, was) ? Infinity : (from === every && pooled(i) && past[0]?.scenes.includes(id) ? 100 : 0) + weight(i, id, was) + least(i + 1, passed(i, id, was), from));
  const least = (i, was, from) => {
    if (i >= slots.length) return 0;
    if (!from[i].length) return least(i + 1, was, from);
    const key = [from === cand, i, was.last, was.kinds, was.one, was.two].join('|');
    if (!memo.has(key)) memo.set(key, Math.min(...from[i].map(id => cost(i, id, was, from))));
    return memo.get(key);
  };
  // If fresh scenes find no way through, another secret may open one; that is better than a scene from the last life.
  const start = { last: [], kinds: [], one: [], two: [] }, at = slots.findIndex(s => s.slot === 'secret'), first = w.secret;
  for (const id of [first, ...fresh(inSlot('secret'), lives('secret')).filter(x => x !== first), first]) {
    memo.clear(); w.secret = id; cand[at] = every[at] = [id];
    if (least(0, start, cand) < Infinity) break;
  }
  // Ordinary scenes are rationed evenly over the life, as far as there are others.
  const pools = slots.filter((_, i) => pooled(i)).length, quota = ordinaryMost(T) - slots.filter((s, i) => !pooled(i) && cand[i].length && !formsOf(cand[i][0]).length).length;
  let pool = 0, plain = 0, all = 0, was = start;
  w.plan = {}; w.off = [];
  const used = [];
  slots.forEach((s, i) => {
    let id = fixed(s);
    if (!id && !['shared', 'country'].includes(s.slot)) return; // not written yet: the slot is skipped
    if (!id) {
      const left = fresh(inSlot(s.slot, s.age).filter(x => !used.includes(x)), lives('scenes'));
      if (!left.length) return;
      const flows = (list, from) => { // within the ration if there is a way, else as near to it as possible
        const costs = list.map(x => all + cost(i, x, was, from)), top = Math.max(ordinaryMost(T), Math.min(...costs));
        return list.filter((_, n) => costs[n] <= top && costs[n] < Infinity);
      };
      const safe = [() => flows(left, cand), () => flows(left, every), () => flows(every[i].filter(x => !used.includes(x)), every), () => left].map(f => f()).find(l => l.length), special = safe.filter(x => formsOf(x).length), full = plain >= Math.ceil(quota * ++pool / pools);
      const calmOf = list => list.filter(x => !jars(i, x, was));
      const calm = full && calmOf(special).length ? calmOf(special) : calmOf(safe);
      id = stream(seed, `scene:${s.age}:${s.slot}`).pick(calm.length ? calm : safe);
      if (!calm.length && card[id].touch) w.off.push(id);
      if (!formsOf(id).length) plain++;
    }
    all += weight(i, id, was); was = passed(i, id, was);
    used.push(id);
    (w.plan[s.age] ||= []).push(id);
  });
  return w;
}
