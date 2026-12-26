// Loads the JSON content and gathers the content modules. In the built file the JSON is already in window.__CONTENT__.
import * as room from '../../content/room/index.js';
import { anchors as kitPoints, objects as kitThings } from '../../content/kits/it/room.js'; // the strip below is the same in every kit
import * as characters from '../../content/characters/index.js';
import * as animation from '../../content/animation/index.js';
import { views, FX } from '../engine/views.js';
import { sounds } from '../audio/sounds.js';
import { ROLES } from './weave.js';
import { checkBeats, checkTuning, checkWoven } from './schema.js';

const json = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };

export async function loadContent() {
  let raw = window.__CONTENT__;
  if (!raw) {
    const files = await json('content/beats/manifest.json'); // made by tools/serve.mjs from the folder listing
    const [tuning, ...lists] = await Promise.all([json('content/tuning.json'), ...files.map(f => json('content/beats/' + f))]);
    raw = { tuning, beats: files.flatMap((file, i) => lists[i].map(beat => ({ file, beat }))) };
  }
  const known = knownIds({ room, characters, animation, views, FX, sounds });
  // A bad beat is reported and left out; the game itself keeps running.
  const problems = [...checkTuning(raw.tuning, 'tuning.json', known), ...checkBeats(raw.beats, known)];
  const broken = new Set(problems.map(p => p.field.split('.')[0]));
  return { room, characters, animation, tuning: raw.tuning, beats: raw.beats.map(r => r.beat).filter(b => !broken.has(b.id)), problems };
}

export const knownIds = ({ room, characters, animation, views, FX, sounds }) => ({
  anchors: Object.keys(room.anchors), objects: Object.keys(room.objects), props: room.props, marks: room.marks,
  clips: Object.keys(animation.clips), moods: characters.moods, people: characters.people, outfits: characters.outfits,
  views: Object.keys(views), fx: FX, sounds,
});

// ---- woven lives (us, it, jp). Not used by the United Kingdom.
// Reads the files. io = { list(folder) -> names, read(path) -> object or null if there is no such file }, paths from content/.
// Tools give it the disk; build.mjs and serve.mjs can use the same call to make window.__CONTENT__.woven and content/woven.json.
export async function gatherWoven(io) {
  const raw = { tuning: await io.read('tuning.json'), files: [] };
  const add = async (kind, file, id) => {
    try { const data = await io.read(file); if (data) raw.files.push({ kind, file: 'content/' + file, id, data }); } catch (e) { raw.files.push({ kind: 'broken', file: 'content/' + file, message: e.message }); }
  };
  for (const f of (await io.list('cards')).filter(f => f.endsWith('.json')).sort()) await add(f === 'dummy.json' ? 'dummy' : 'cards', 'cards/' + f);
  for (const id of raw.tuning.weave.countries) { await add('kit', `kits/${id}/kit.json`, id); await add('cards', `kits/${id}/scenes.json`); }
  await add('blocking', 'blocking.json'); await add('actwords', 'actwords.json');
  return raw;
}

// One object for weave(), compileCard() and createLife(). A real file replaces the stand-in of the same id in cards/dummy.json.
export function assembleWoven(raw, objects = Object.keys(wovenRoom.objects)) {
  const c = { weave: raw.tuning.weave, kits: {}, blocking: {}, actwords: {}, lines: {}, card: {}, cards: [], from: {}, stubs: new Set(), problems: [], objects };
  const put = (kind, table, id, v, file, dummy) => {
    const key = `${kind}:${id}`;
    if (c.from[key] && !c.stubs.has(key)) { c.problems.push({ file, field: `${id}.id`, message: `already used in ${c.from[key]}` }); return; }
    table[id] = v; c.from[key] = file;
    if (dummy) c.stubs.add(key); else c.stubs.delete(key);
  };
  const cards = (data, file, dummy) => {
    const list = Array.isArray(data) ? data : data.cards || [];
    for (const x of list) put('card', c.card, x?.id, x, file, dummy);
    for (const [k, v] of Object.entries(data.lines || {})) put('line', c.lines, k, v, file, dummy);
  };
  const table = (kind, to, data, file, dummy) => { for (const [k, v] of Object.entries(data || {})) if (k !== 'note') put(kind, to, k, v, file, dummy); };
  for (const f of [...raw.files].sort((a, b) => (b.kind === 'dummy') - (a.kind === 'dummy'))) {
    if (f.kind === 'broken') c.problems.push({ file: f.file, field: '(json)', message: f.message });
    if (f.kind === 'dummy') { cards(f.data, f.file, true); table('kit', c.kits, f.data.kits, f.file, true); table('place', c.blocking, f.data.blocking, f.file, true); table('word', c.actwords, f.data.actwords, f.file, true); }
    if (f.kind === 'cards') cards(f.data, f.file);
    if (f.kind === 'kit') put('kit', c.kits, f.id, f.data, f.file);
    if (f.kind === 'blocking') table('place', c.blocking, f.data, f.file);
    if (f.kind === 'actwords') table('word', c.actwords, f.data, f.file);
  }
  c.cards = Object.values(c.card);
  return c;
}

// Every home has the same names for places and things: today's room without the loft, plus the lower strip.
const strip = o => Object.fromEntries(Object.entries(o).filter(([k]) => !/loft|ladder|hook|rack|frame_marks|radiator/.test(k)));
const below = o => Object.fromEntries(['low_a', 'low_b', 'low_step', 'low_door', 'low_light', 'low_sign'].filter(k => o[k]).map(k => [k, o[k]]));
export const wovenRoom = {
  anchors: { ...strip(room.anchors), ...below(kitPoints) },
  objects: { ...strip(room.objects), treasure: [-0.4, 1.62, 0.12], ...below(kitThings) },
};
export const wovenIds = weave => {
  const k = knownIds({ room, characters, animation, views, FX, sounds });
  return { ...k, anchors: Object.keys(wovenRoom.anchors), objects: Object.keys(wovenRoom.objects), people: ['you', ...ROLES], props: [...new Set([...k.props, ...weave.props])], views: [...new Set([...k.views.filter(v => v !== 'loft'), 'street'])] };
};

// For the director. Broken cards are reported and left out, as beats are.
export async function loadWoven() {
  const c = assembleWoven(window.__CONTENT__?.woven || await json('content/woven.json'));
  const { problems } = checkWoven(c, wovenIds(c.weave));
  const broken = new Set(problems.map(p => p.field.split('.')[0]));
  for (const id of broken) delete c.card[id];
  c.cards = Object.values(c.card);
  return { ...c, problems };
}
