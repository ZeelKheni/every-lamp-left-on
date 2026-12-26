// Checks every beat, the tuning, the content modules, and the cards, kits, places and act words of woven lives. Prints file, field and problem; exits 1 if there are any.
// node tools/validate.mjs [extra-beat-file.json ...]
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, beatFiles } from './serve.mjs';
import { checkBeats, checkTuning, checkWoven, castings } from '../src/core/schema.js';
import { compileCard } from '../src/core/compile.js';
import { weaveFlags } from '../src/core/weave.js';
import { readWoven } from './simulate.mjs';
import { views, FX, project } from '../src/engine/views.js';

const problems = [];
const bad = (file, field, message) => problems.push({ file, field, message });
const load = async p => { try { return await import(p); } catch (e) { bad(p.replace('../', ''), '(module)', e.message); return null; } };
const json = async (file, shown) => { try { return JSON.parse(await readFile(file, 'utf8')); } catch (e) { bad(shown, '(json)', e.message); return null; } };

const room = await load('../content/room/data.js'), chars = await load('../content/characters/index.js');
const anim = await load('../content/animation/index.js'), snd = await load('../src/audio/sounds.js');
await load('../content/room/index.js');

if (room) for (const kind of ['anchors', 'objects']) for (const [id, p] of Object.entries(room[kind])) {
  const ok = Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
  if (!ok) bad('content/room/data.js', `${kind}.${id}`, 'must be [x, y, z] in metres');
  else if (Math.abs(p[0]) > 1.85 || p[1] < 0 || p[1] > 4.2 || p[2] < 0 || p[2] > 3) bad('content/room/data.js', `${kind}.${id}`, `${p} is outside the room`);
}

const STANDARD = ['body', 'head', 'face', 'legL', 'shinL', 'legR', 'shinR', 'armL', 'foreL', 'armR', 'foreR'];
const partIds = new Set(['root']);
if (chars) {
  const F = 'content/characters';
  for (const [id, f] of Object.entries(chars.figures)) {
    const seen = new Set();
    if (!(f.height > 20 && f.height < 220)) bad(F, `${id}.height`, 'centimetres, 20 to 220');
    f.parts.forEach((p, i) => {
      const at = `${id}.parts[${i}](${p.id})`;
      if (seen.has(p.id)) bad(F, at, 'part id is used twice');
      if (p.parent && !seen.has(p.parent)) bad(F, `${at}.parent`, `"${p.parent}" must be listed before it`);
      seen.add(p.id); partIds.add(p.id);
      for (const [k, n] of [['pivot', 2], ['box', 4]]) if (!Array.isArray(p[k]) || p[k].length !== n || !p[k].every(Number.isFinite)) bad(F, `${at}.${k}`, `needs ${n} numbers`);
      if (!Number.isFinite(p.z)) bad(F, `${at}.z`, 'needs a number');
      if (p.moods) { for (const m of chars.moods) if (!p.moods[m]) bad(F, `${at}.moods.${m}`, 'is missing'); } else if (!p.svg) bad(F, `${at}.svg`, 'is missing');
      for (const s of p.moods ? Object.values(p.moods) : [p.svg || '']) if (/<(image|script|foreignObject|use)|href=|url\(\s*['"]?(?!#)/i.test(s)) bad(F, `${at}.svg`, 'no outside images, scripts or links');
    });
    for (const s of STANDARD) if (!seen.has(s)) bad(F, `${id}.parts`, `standard part "${s}" is missing`);
    for (const h of ['handL', 'handR']) if (!f.grips?.[h] || !seen.has(f.grips[h].part)) bad(F, `${id}.grips.${h}`, 'needs { part, at }');
    for (const [o, parts] of Object.entries(f.outfits || {})) for (const p of Object.keys(parts)) if (!seen.has(p)) bad(F, `${id}.outfits.${o}.${p}`, 'no such part');
  }
  for (const who of chars.people) for (let age = 0; age <= 6; age++) if (!chars.pickFigure(who, age, { flags: {}, marks: [] })) bad(F, `pickFigure(${who}, ${age})`, 'returned nothing');
}
if (anim) {
  const F = 'content/animation';
  for (const [id, c] of Object.entries(anim.clips)) {
    if (!(c.dur > 0)) bad(F, `${id}.dur`, 'seconds above 0');
    for (const [part, keys] of Object.entries(c.tracks || {})) {
      if (chars && !partIds.has(part)) bad(F, `${id}.tracks.${part}`, 'no figure has this part');
      if (!keys.length) bad(F, `${id}.tracks.${part}`, 'has no keys');
      keys.forEach(([t, v], i) => {
        if (!(t >= 0 && t <= c.dur) || (i && t < keys[i - 1][0])) bad(F, `${id}.tracks.${part}[${i}]`, 'time is out of order or past the end');
        for (const k of Object.keys(v)) if (!['r', 'x', 'y', 'sx', 'sy'].includes(k) || !Number.isFinite(v[k])) bad(F, `${id}.tracks.${part}[${i}].${k}`, 'only numbers r, x, y, sx, sy');
      });
    }
  }
  for (const who of chars?.people || []) {
    if (anim.reactions[who]?.length !== 3) bad(F, `reactions.${who}`, 'needs exactly 3');
    for (const [i, r] of (anim.reactions[who] || []).entries()) {
      if (!anim.clips[r.clip] || anim.clips[r.clip].loop) bad(F, `reactions.${who}[${i}].clip`, 'needs a clip that does not loop');
      if (snd && !snd.sounds.includes(r.sound)) bad(F, `reactions.${who}[${i}].sound`, `"${r.sound}" is not in src/audio/sounds.js`);
    }
  }
}

const tuning = await json(path.join(ROOT, 'content/tuning.json'), 'content/tuning.json');
if (tuning) problems.push(...checkTuning(tuning, 'content/tuning.json'));
const records = [];
const files = [...(await beatFiles()).map(f => [path.join(ROOT, 'content/beats', f), 'content/beats/' + f]), ...process.argv.slice(2).map(f => [path.resolve(f), f])];
for (const [file, shown] of files) {
  const list = await json(file, shown);
  if (list && !Array.isArray(list)) bad(shown, '(root)', 'must be a list of beats');
  else for (const beat of list || []) records.push({ file: shown, beat });
}
if (room && chars && anim && snd) problems.push(...checkBeats(records, {
  anchors: Object.keys(room.anchors), objects: Object.keys(room.objects), props: room.props, marks: room.marks,
  clips: Object.keys(anim.clips), moods: chars.moods, people: chars.people, outfits: chars.outfits, views: Object.keys(views), fx: FX, sounds: snd.sounds,
}));
if (tuning) for (const { file, beat } of records) if (beat?.id && !tuning.catalogue[beat.id]) bad(file, `${beat.id}.id`, 'is not in tuning.json catalogue');

// Everything the player must touch has to be on screen, above the text panel.
function reachable(beat, file, spots, people, props) {
  if (beat.form) { // things to choose between must not lie under one finger
    const seen = beat.touch.targets?.map(t => ({ id: t.id, at: spots[beat.stage.cast.find(c => c.who === t.id)?.at || beat.stage.props?.find(p => p.id === t.id)?.at || t.id] })).filter(x => x.at).map(x => ({ id: x.id, ...project(beat.stage.view, x.at) })) || [];
    seen.forEach((a, i) => { for (const b of seen.slice(i + 1)) if (Math.hypot((a.x - b.x) * 390, (a.y - b.y) * 844) < 60) bad(file, `${beat.id}.touch`, `"${a.id}" and "${b.id}" are too close together in view "${beat.stage.view}" for a finger`); });
  }
  for (const id of [...(beat.touch.targets || []).map(t => t.id), beat.touch.item, beat.touch.surface].filter(Boolean)) {
    const at = beat.stage.cast.find(c => c.who === id)?.at || beat.stage.props?.find(p => p.id === id)?.at || id;
    if (people.includes(at) || props.includes(at)) { bad(file, `${beat.id}.touch`, `"${id}" is not placed by stage`); continue; }
    if (!spots[at]) continue; // in somebody's hand
    const s = project(beat.stage.view, spots[at]);
    if (s.x < 0.06 || s.x > 0.94 || s.y < 0.07 || s.y > 0.66) bad(file, `${beat.id}.touch`, `"${id}" is off screen or under the text in view "${beat.stage.view}" (x ${s.x.toFixed(2)}, y ${s.y.toFixed(2)})`);
  }
}
if (room) for (const { file, beat } of records) if (beat?.touch && views[beat.stage?.view]) reachable(beat, file, { ...room.anchors, ...room.objects }, chars?.people || [], room.props);

// Woven lives. Extra files on the command line that hold cards: put them in content/cards/ and run again.
let woven = null;
if (tuning && !problems.length) {
  try {
    const { content, known, wovenRoom } = await readWoven();
    woven = { content, ...checkWoven(content, known) };
    problems.push(...woven.problems);
    if (!woven.problems.length) for (const card of content.cards) if (card.touch || card.form === 'explore') {
      const w = castings(content).find(w => (!card.needs?.country || card.needs.country === w.country) && (!card.needs?.family || card.needs.family === w.family) && (!card.needs?.child || w.child));
      const state = { age: card.ages[0], m: 50, d: 50, p: 50, flags: { ...weaveFlags(w), ...card.needs }, used: [], marks: [], memories: [] };
      const beat = compileCard(card, { woven: w, content, state });
      if (views[beat.stage.view]) reachable(beat, content.from[`card:${card.id}`], { ...wovenRoom.anchors, ...wovenRoom.objects }, known.people, known.props);
    }
  } catch (e) { bad('content (woven lives)', '(check)', e.stack.split('\n').slice(0, 2).join(' ')); }
}

for (const p of problems) console.log(`${p.file}  ${p.field}  ${p.message}`);
const missing = tuning ? Object.keys(tuning.catalogue).filter(id => !records.some(r => r.beat?.id === id)) : [];
console.log(`${problems.length ? 'FAILED' : 'OK'}: ${records.length} beats, ${problems.length} problems. Not written yet: ${missing.join(', ') || 'none'}`);
if (woven) { console.log(`Woven lives: ${woven.content.cards.length} cards tried with every family, country and home`); for (const n of woven.notes) console.log('  ' + n); }
process.exit(problems.length ? 1 : 0);
