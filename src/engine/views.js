// Pure data. A view shows `width` metres across the screen at the `look` point, whatever the phone's shape.
// The look point sits 35% down the screen: the middle of the space between the top strip and the text panel.
export const LOOK_AT_SCREEN_Y = 0.35;
// yaw = degrees the camera stands to the right of the look point, pitch = degrees above it
const from = (look, width, { yaw = 0, pitch = 6, dist = 8 } = {}) => {
  const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180, r = n => +n.toFixed(3);
  return { pos: [r(look[0] + dist * Math.sin(a) * Math.cos(b)), r(look[1] + dist * Math.sin(b)), r(look[2] + dist * Math.cos(a) * Math.cos(b))], look, width };
};
export const views = {
  wide: from([0, 1.5, 1.2], 3.95, { pitch: 5, dist: 9.5 }),
  lamp: from([-0.95, 1.1, 1.3], 1.95, { yaw: 8 }),
  door: from([-0.8, 1.05, 1.7], 2.6, { yaw: 30, pitch: 7 }),
  stove: from([-0.7, 1.15, 0.6], 2.1),
  table: from([-0.15, 1.1, 1.3], 2.3, { pitch: 8 }),
  window: from([0.55, 1.15, 0.6], 2.1),
  floor: from([0.05, 0.85, 1.9], 2.8, { pitch: 13 }),
  bed: from([0.85, 0.9, 2.1], 2.1, { yaw: -8, pitch: 9 }),
  wall: from([1.6, 0.95, 1.8], 1.7, { yaw: -45, pitch: 6, dist: 7 }),
  street: from([0, -0.9, 3], 3.9, { pitch: 5, dist: 9 }), // the lower strip: people at low_a and low_b
  // Woven lives: second and third cameras for the places below. `low` = a child's height, `high` = from a cupboard, `side` = past somebody's shoulder.
  street_door: from([-0.35, -1.0, 3], 2.3, { yaw: 12, pitch: 1, dist: 5 }), street_side: from([-0.2, -0.7, 3], 2.75, { yaw: 37, pitch: 8, dist: 7 }), street_house: from([0, 0.25, 3], 4.45, { yaw: -12, pitch: 3, dist: 11 }),
  cradle_side: from([0.5, 0.8, 1.8], 2.0, { yaw: -38, pitch: 19, dist: 7 }), cradle_high: from([0.55, 0.86, 2.2], 1.95, { yaw: 16, pitch: 20 }),
  lap_side: from([0.5, 1.0, 1.79], 1.8, { yaw: -35, pitch: 8, dist: 6 }), lap_high: from([0.62, 1.1, 2.0], 2.1, { yaw: -16, pitch: 20 }),
  table_low: from([-0.28, 1.15, 1.35], 2.2, { yaw: 20, pitch: 1, dist: 5 }), table_high: from([0.03, 1.1, 1.37], 2.4, { yaw: -20, pitch: 20 }),
  hall_side: from([-0.22, 1.25, 1.38], 2.25, { yaw: 35, pitch: 5, dist: 7 }), hall_high: from([0.29, 1.6, 1.31], 2.95, { yaw: -22, pitch: 19, dist: 9 }),
  play_side: from([0.11, 1.0, 1.86], 2.05, { yaw: 33, pitch: 18, dist: 7 }), play_low: from([0.01, 0.85, 1.9], 2.0, { pitch: 1, dist: 5 }),
  ring_side: from([-0.07, 1.25, 1.83], 2.35, { yaw: -28, pitch: 2, dist: 6 }), ring_high: from([-0.2, 1.05, 1.86], 2.2, { yaw: -8, pitch: 21 }), ring_top: from([-0.1, 1.14, 1.85], 2.5, { pitch: 28 }), ring_right: from([-0.1, 1.1, 1.85], 2.5, { yaw: 9, pitch: 16, dist: 7 }),
  stove_low: from([-0.95, 1.0, 0.72], 1.8, { yaw: 28, pitch: 1, dist: 5 }), stove_high: from([-0.8, 1.0, 0.6], 2.3, { yaw: 10, pitch: 21 }),
  visit_side: from([-0.36, 1.1, 1.4], 2.7, { yaw: 30, pitch: 5, dist: 7 }), visit_high: from([-0.02, 1.5, 1.2], 3.4, { yaw: -12, pitch: 18, dist: 9 }),
  leave_low: from([-0.55, 1.1, 1.65], 2.3, { yaw: 9, pitch: 1, dist: 5 }), leave_high: from([-0.55, 0.8, 1.6], 2.2, { yaw: 38, pitch: 20, dist: 7 }),
  window_low: from([0.55, 1.05, 0.6], 1.9, { yaw: 8, pitch: 1, dist: 5 }), window_high: from([0.52, 1.1, 0.59], 2.3, { yaw: 4, pitch: 20 }),
  near_high: from([-0.33, 0.85, 2.1], 2.6, { yaw: -20, pitch: 22 }), step_low: from([-0.17, -1.15, 2.88], 1.95, { yaw: 12, pitch: 1, dist: 5 }), step_side: from([-0.24, -1.1, 2.88], 2.05, { yaw: 38, pitch: 9, dist: 6 }),
  wall_low: from([1.4, 0.95, 1.63], 1.8, { yaw: -36, pitch: 1, dist: 5 }), wall_high: from([1.4, 0.85, 1.62], 1.8, { yaw: -48, pitch: 18, dist: 6 }),
  near: from([-0.12, 0.62, 2.2], 2.95, { pitch: 16 }), // low and close: somebody lying on the floor, a thing between you
  step: from([-0.3, -1.2, 2.9], 2.1, { pitch: 11 }), // the step at the front door, close
  loft: from([0.95, 3.0, 0.6], 1.95, { pitch: 3 }),
};
// Used by the engine alone: the lamp on the title page, and the faces at birth.
export const TITLE = from([-1.22, 2.69, 1.3], 2.2, { pitch: 0 });
export const BIRTH = from([0, 1.35, 2.3], 0.84, { pitch: 0, dist: 7 });
// The places of content/blocking.json, known by their own view and where you are, and the cameras each may use in a woven life.
// `must` = room things that cards of this place ask you to touch. src/engine/check-views.mjs tries them all.
export const STAGINGS = {
  cradle: { view: 'bed', you: ['bed'], views: ['bed', 'cradle_side', 'cradle_high'], must: ['bed'] },
  lap: { view: 'bed', you: ['chair_a'], views: ['bed', 'lap_side', 'lap_high'], must: [] },
  table_full: { view: 'table', you: ['floor_c'], views: ['table', 'table_low', 'table_high'], must: ['table_top'] },
  table_low_voices: { view: 'wide', you: ['bed'], views: ['wide', 'hall_side', 'hall_high'], must: [] },
  floor_play: { view: 'floor', you: ['floor_b'], views: ['floor', 'play_side', 'play_low'], must: ['floor_item'] },
  floor_ring: { view: 'floor', you: ['floor_c'], views: ['floor', 'ring_side', 'ring_high', 'ring_right', 'ring_top'], must: ['floor_item'] },
  stove_pair: { view: 'stove', you: ['table_l'], views: ['stove', 'stove_low', 'stove_high'], must: ['sink', 'cooker', 'table_top'] },
  door_visit: { view: 'wide', you: ['floor_c'], views: ['wide', 'visit_side', 'visit_high'], must: ['bed', 'floor_item'] },
  door_leave: { view: 'door', you: ['floor_c'], views: ['door', 'leave_low', 'leave_high'], must: ['floor_item'] },
  window_watch: { view: 'window', you: ['sill', 'window_b'], views: ['window', 'window_low', 'window_high'], must: ['window', 'sill_top'] },
  wall_work: { view: 'wall', you: ['bed', 'wall_a'], views: ['wall', 'wall_low', 'wall_high'], must: ['wall_right'] },
  street: { view: 'street', you: ['low_b'], views: ['street_door', 'street_side', 'street_house'], must: ['low_door'] },
  step: { view: 'step', you: ['low_b'], views: ['step', 'step_low', 'step_side'], must: ['low_step'] }, // cards that ask for these two by name
  near: { view: 'near', you: ['floor_c', 'floor_b'], views: ['near', 'near_high'], must: ['floor_item'] },
};
// One-shot scene effects a beat can ask for with { "fx": ... }
export const FX = ['echo', 'lampflare', 'thunder', 'lightsout', 'lightson', 'dooropen'];

// Where a point in the room lands on a phone screen (0..1 from the top left), for a view at rest. Used to check content without a browser.
export function project(name, p, aspect = 390 / 844) {
  const v = views[name] || name, sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const f = sub(v.look, v.pos), dist = Math.hypot(...f), fwd = f.map(x => x / dist);
  const rl = Math.hypot(fwd[2], fwd[0]), right = [-fwd[2] / rl, 0, fwd[0] / rl];
  const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
  const d = sub(p, v.pos), k = dist / dot(d, fwd) / v.width;
  return { x: 0.5 + dot(d, right) * k, y: LOOK_AT_SCREEN_Y - dot(d, up) * k * aspect };
}
