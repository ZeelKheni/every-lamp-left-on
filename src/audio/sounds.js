// Names of every sound the game may ask for. Pure data; a new sound is added here first, then in effects.js or voices.js.
export const sounds = [
  // asked for by beats, reactions, room and ui
  'soft', 'knock', 'clank', 'giggle', 'hum_mum', 'hum_dad', 'hum_posy', 'keys', 'card', 'page', 'paper', 'lamp', 'pencil', 'yawn',
  'boat_notes', 'thunder', 'kettle', 'gull', 'coins', 'door',
  // the rest of the five voices
  'hum_you', 'hum_gramps', 'murmur_you', 'murmur_mum', 'murmur_dad', 'murmur_posy', 'murmur_gramps', 'snore',
  // one of its own for each thing you can tap
  'handle', 'hook', 'rack', 'drip', 'flame', 'breath', 'sill', 'radiator', 'creak', 'cups', 'bulb', 'rung', 'pebble', 'crackle',
  'squeak', 'leaf', 'rattle', 'block', 'toy_squeak', 'shoe', 'suitcase', 'boat_paper',
  // dragging and pulling, and a birthday passing
  'drag', 'pull', 'sweep', 'hold', 'rub', 'flick', 'globe_tick',
  // the living strip below the room, and things with a different sound in each country
  'low_door', 'low_light', 'low_sign', 'bell', 'floor', 'treasure',
  // small things of the life shapes and cards, and three notes for each shape
  'buzz', 'china', 'tin', 'clock', 'cloth', 'beans', 'sparkle', 'instrument',
  'echo_ring', 'echo_finger', 'echo_tin', 'echo_note', 'echo_tree', 'echo_clock',
];
// While one of these countries is on stage, "door" plays door_us and so on. The UK always plays the plain name.
export const COUNTRIES = ['us', 'it', 'jp'];
export const LOCAL = ['door', 'flame', 'bell', 'floor', 'lamp', 'treasure', 'low_door', 'low_light', 'low_sign', 'gull'];
export const localName = (id, country) => COUNTRIES.includes(country) && LOCAL.includes(id) ? `${id}_${country}` : id;

// What a tap plays. kind and id come from the tap event; asked = the sound the room or reaction suggested.
const OBJECTS = {
  door: 'handle', hook: 'hook', rack: 'rack', frame_marks: 'pencil', lamp: 'lamp', sink: 'drip', cooker: 'flame', kettle: 'kettle', jar: 'coins',
  sill: 'sill', radiator: 'radiator', chair: 'creak', table: 'cups', bulb: 'bulb', ladder: 'rung', loft: 'pebble', wall_right: 'crackle', bed: 'squeak', plant: 'leaf',
};
const PROPS = { shoe_dad: 'shoe', shoes_red: 'shoe', suitcase: 'suitcase', key: 'keys', postcard: 'paper', paper_boat: 'boat_paper',
  phone: 'buzz', cards_old: 'paper', chip: 'china', tin: 'tin', photos: 'paper', instrument: 'instrument', seedling: 'leaf', twig: 'leaf', clock: 'clock', letters: 'page', envelope: 'paper',
  stone: 'block', coat_kin: 'cloth', bag: 'suitcase', glasses: 'keys', cloth_warm: 'cloth', treat: 'china', meal: 'cups', toy: 'rattle', treasure: 'treasure', trowel: 'clank', scarf: 'cloth',
  blanket: 'cloth', basket: 'creak', stocking: 'cloth', playing_cards: 'card', tooth: 'coins', paper_mask: 'crackle', beans: 'beans', rain_doll: 'cloth', sparkler: 'sparkle', small_shoes: 'shoe', stamp_card: 'pencil' };
// In the three new homes: no gulls on the sill, and the strip below answers
const ABROAD = { door: ['door'], sill: ['block', 'gull'], wall_right: ['paper'], treasure: ['treasure'], low_door: ['low_door'], low_light: ['low_light'] };
export function tapSounds({ kind, id, count = 1, sound: asked = 'soft', country }) {
  if (COUNTRIES.includes(country)) {
    if (kind === 'empty') return ['floor'];
    if (kind === 'object' && id === 'low_sign') return count % 2 ? ['low_sign', 'bell'] : ['low_sign'];
    if (kind === 'object' && ABROAD[id]) return ABROAD[id];
  }
  if (kind === 'person') {
    if (asked === 'soft') return [`murmur_${id}`];
    if (asked === 'yawn' && id === 'gramps') return ['snore'];
    return id === 'dad' && asked === 'knock' ? ['knock', 'murmur_dad'] : [asked]; // bumps the beam, then grumbles
  }
  if (kind === 'prop') return [PROPS[id] || asked];
  if (kind === 'object') {
    if (id === 'window') return [asked === 'gull' ? 'gull' : 'breath'];
    if (id === 'chair') return asked === 'keys' ? ['creak', 'keys'] : ['creak'];
    if (id === 'toys') return [asked === 'soft' ? (count % 2 ? 'rattle' : 'toy_squeak') : asked === 'knock' ? 'block' : asked];
    if (OBJECTS[id]) return [OBJECTS[id]];
  }
  return [asked];
}
