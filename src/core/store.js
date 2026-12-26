// Life state: plain JSON only, so it saves, loads and tests without graphics.
export const PEOPLE = { m: 'mum', d: 'dad', p: 'posy', g: 'gramps' };
export const TRAITS = ['bold', 'kind', 'curious'];
export const NUMBERS = ['puff', 'health', 'jar', 'mood', 'm', 'd', 'p', 'g', ...TRAITS];

export function createState({ seed, name, jar, tuning }) {
  const s = {
    seed, rng: seed, name, age: -1, slot: 0, plan: [], current: null, phase: 'beat', done: false,
    flags: { shoe: 'none' }, marks: [], used: [], later: [], memories: [], lastTrait: null,
  };
  for (const k of NUMBERS) s[k] = tuning.values[k].start;
  s.jar = jar;
  return s;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// change = { effects?: {number: add}, set?: {flag: value}, mark?: [ids], unmark?: [ids] }
export function applyChange(state, change, tuning) {
  for (const [k, add] of Object.entries(change.effects || {})) {
    const r = tuning.values[k];
    state[k] = clamp(state[k] + add, r.min, r.max);
    if (add > 0 && TRAITS.includes(k)) state.lastTrait = k;
  }
  Object.assign(state.flags, change.set || {});
  for (const id of change.mark || []) if (!state.marks.includes(id)) state.marks.push(id);
  if (change.unmark) state.marks = state.marks.filter(id => !change.unmark.includes(id));
}

// needs: every key must hold. Value is an exact match, or {min,max} for a number.
// Special keys: beat (id already lived), memory (tag), mark, any: [needs...], not: needs.
export function meets(state, needs) {
  return Object.entries(needs || {}).every(([k, want]) => {
    if (k === 'any') return want.some(n => meets(state, n));
    if (k === 'not') return !meets(state, want);
    if (k === 'beat') return state.used.includes(want);
    if (k === 'mark') return state.marks.includes(want);
    if (k === 'memory') return state.memories.some(m => m.tags.includes(want));
    const have = NUMBERS.includes(k) || k === 'age' ? state[k] : state.flags[k];
    if (want && typeof want === 'object') return have >= (want.min ?? -Infinity) && have <= (want.max ?? Infinity);
    return want === false ? !have : have === want;
  });
}

export const closeness = s => Math.round((s.m + s.d + s.p + s.g) / 40);
