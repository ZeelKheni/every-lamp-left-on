// Which figure to draw for a person at your age. Pure strings and numbers, no DOM.
// draw.js = shapes, figure.js = skeleton, joints and moods, adults.js and children.js = the people.
import { mum, dad, gramps } from './adults.js';
import { you, bundle, crawler, posy } from './children.js';
import { person, forget, yourStyles } from './person.js';

export { person, forget };
export { skins, hairs, styles, yourStyles, tops, bottoms, extras, bases, faces, dress } from './person.js';
export { outfits as wardrobe } from './outfits.js';

export const people = ['you', 'mum', 'dad', 'posy', 'gramps'];
export const moods = ['neutral', 'happy', 'sad', 'talk', 'asleep']; // asleep = closed eyes; any act that sets a mood wakes them
// coat: Dad sea coat, Posy winter coat, Gramps outdoor coat. bus: Dad. baby: Mum holding you. torch: Posy.
// school: accepted for `you`; the age 6 figure already wears it. A person without the outfit keeps their own clothes.
export const outfits = ['coat', 'school', 'bus', 'baby', 'torch'];

// Figures are drawn the first time they are asked for, then kept.
export const figures = {};
const add = (id, make, o = {}) => { let f; Object.defineProperty(figures, id, { enumerable: true, get: () => f || (f = make({ id, ...o })) }); };

add('mum', mum); add('mum_4', mum, { grey: true }); add('mum_5', mum, { grey: true, tired: true });
add('dad', dad); add('dad_stay', dad, { wide: 1.07 }); add('dad_go', dad, { beard: true });
add('gramps', gramps); add('gramps_4', gramps, { thin: 0.95, stoop: 1 }); add('gramps_5', gramps, { thin: 0.91, stoop: 2 });
for (const age of [5, 8, 11]) for (const p of ['', '_plait']) for (const k of ['', '_keys']) add(`posy_${age}${p}${k}`, posy, { age, plait: !!p, keys: !!k });
for (const pale of ['', '_pale']) {
  add('you_0' + pale, bundle, { pale: !!pale }); add('you_0_crawl' + pale, crawler, { pale: !!pale }); add('you_1' + pale, you, { stage: 'toddler', pale: !!pale });
  add('you_3' + pale, you, { stage: 'small', pale: !!pale });
  for (const h of ['', '_hair']) { add('you_5' + h + pale, you, { stage: 'big', hair: !!h, pale: !!pale }); for (const pair of ['none', 'stay', 'go']) add(`you_6_${pair}${h}${pale}`, you, { stage: 'school', pair, hair: !!h, pale: !!pale }); }
}

// A figure with one of its outfits put on for good; the school bag is a thing in the room (pack_us, pack_it, pack_jp).
const worn = new WeakMap();
function wearing(def, outfit) {
  const swap = def.outfits[outfit]; if (!swap) return def;
  if (!worn.has(def)) worn.set(def, { ...def, id: `${def.id}_${outfit}`, parts: def.parts.map(p => swap[p.id] && p.id !== 'bag' ? { ...p, svg: swap[p.id] } : p) });
  return worn.get(def);
}

// age is YOUR age. room carries what else changes the drawing: branch, money, season, pale and flags hair, plait, shoe.
export function pickFigure(who, age, room = {}) {
  // Woven lives: room.looks[who] = { base, skin, hair, style, top, ... } from the Weaver, room.country = whose wardrobe.
  // look.age (adults) or look.older (children) = age when you are born, so everybody grows older with you. A twin has { base: 'you', twin: true }.
  const look = room.looks && room.looks[who];
  if (look) {
    const mine = look.base === 'you', own = room.looks.you || {}, { age: at, older, sex, outfit, ...rest } = look;
    if (sex === 'she' && rest.extra === 'moustache') rest.extra = 'glasses';
    if (rest.twin && rest.style === own.style) rest.style = yourStyles[(yourStyles.indexOf(own.style) + 1) % yourStyles.length];
    // The glasses are the story: broken on the floor, or lost on top of the head (room.secret).
    if ((who === 'main' && room.shape === 'finger' && room.branch === 'b' && age >= 5) || (who === 'grown' && room.secret === 'read' && age >= 5)) rest.extra = [].concat(rest.extra ?? []).filter(x => x !== 'glasses');
    const def = person({ country: room.country, ...rest, age: mine ? age : (at ?? (look.base === 'kid' ? older ?? 5 : look.base === 'round' || look.hair >= 5 ? 64 : 32)) + age,
      ...(mine ? { pale: room.pale && who === 'you' || undefined, cut: room.flags?.hair && who === 'you' || undefined, crawl: age < 1 && room.season === 'summer' || undefined }
        : look.base === 'kid' ? {} : { baby: { skin: own.skin, hair: own.hair } }) });
    return mine && age >= 6 ? wearing(def, 'school') : def; // at six the only day out is the first school day
  }
  const f = room.flags || {}, branch = f.shoe && f.shoe !== 'none' ? f.shoe : room.branch || 'none', pale = room.pale ? '_pale' : '';
  if (who === 'you') {
    if (age < 1) return figures[(room.season === 'summer' ? 'you_0_crawl' : 'you_0') + pale]; // summer is when you crawl
    if (age < 2) return figures['you_1' + pale];
    if (age < 4) return figures['you_3' + pale];
    return figures[(age < 6 ? 'you_5' : `you_6_${branch === 'stay' || branch === 'go' ? branch : 'none'}`) + (f.hair ? '_hair' : '') + pale];
  }
  if (who === 'posy') return figures[`posy_${age < 3 ? 5 : age < 5 ? 8 : 11}${f.plait ? '_plait' : ''}${branch === 'go' && age >= 2 ? '_keys' : ''}`];
  if (who === 'mum') return figures[age >= 5 || (age >= 4 && room.money === 'low') ? 'mum_5' : age >= 4 ? 'mum_4' : 'mum'];
  if (who === 'dad') return figures[age < 2 || branch === 'none' ? 'dad' : 'dad_' + branch];
  if (who === 'gramps') return figures[age >= 5 ? 'gramps_5' : age >= 4 ? 'gramps_4' : 'gramps'];
}
