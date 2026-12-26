// Pure data (no three.js) so tools can check beats against it. Metres: x right, y up, z 0 = back wall, 3 = front.
export const anchors = {
  // floor spots for people: [x, y, z]; the figure's feet go here
  under_bed: [0.86, 0, 2.5], drawer: [-1.25, 0.62, 1.3], floor_d: [0.05, 0, 2.9], // where the tin hides, and the drawer that will not shut
  door_a: [-0.95, 0, 2.0], door_b: [-1.42, 0, 1.62], lamp_a: [-0.98, 0, 1.15],
  stove_a: [-0.85, 0, 0.78], stove_b: [-0.35, 0, 0.7],
  table_back: [-0.2, 0, 0.76], table_l: [-0.98, 0, 1.72], table_r: [0.6, 0, 1.7], // behind the table, and in front of the side chairs' backs
  window_a: [0.24, 0, 0.6], window_b: [0.7, 0, 0.7], chair_a: [0.66, 0, 1.05],
  floor_a: [-0.5, 0, 2.25], floor_b: [0.02, 0, 2.25], floor_c: [0.36, 0, 2.72],
  bed_a: [0.64, 0, 1.78], wall_a: [1.45, 0, 1.75], loft_a: [0.55, 2.58, 0.75], loft_b: [0.98, 2.58, 0.75],
  // spots for things
  floor_item: [-0.15, 0, 2.6], table_top: [-0.2, 0.725, 1.45], sill_top: [0.79, 1.08, 0.13], shelf_top: [-0.4, 1.62, 0.12],
};
// Tappable objects: an object id is also an anchor, at this point (seats: where a sitting figure's root goes).
export const objects = {
  door: [-1.72, 0, 1.9], hook: [-1.72, 1.5, 2.42], rack: [-1.62, 0, 2.5], frame_marks: [-1.76, 0.9, 1.44], lamp: [-1.4, 0, 1.3],
  sink: [-1.5, 0.92, 0.32], cooker: [-0.95, 0.92, 0.32], kettle: [-0.84, 0.95, 0.28], jar: [-0.4, 1.62, 0.12],
  window: [0.6, 1.5, 0.02], sill: [0.6, 1.08, 0.1], radiator: [0.6, 0.35, 0.14], chair: [1.2, 0, 1.02],
  table: [-0.2, 0, 1.4], bulb: [-0.2, 1.98, 1.4], ladder: [1.64, 0, 1.3], loft: [1.1, 2.58, 0.6], wall_right: [1.79, 0.85, 1.8],
  bed: [1.15, 0.37, 2.3], plant: [1.58, 0, 1.66], toys: [0.38, 0, 2.1],
};
// Loose things a beat can place or move.
export const props = ['shoe_dad', 'shoes_red', 'suitcase', 'key', 'postcard', 'paper_boat'];
// Lasting marks a beat can add with "mark".
export const marks = ['handprints', 'bird', 'drawing', 'drawing_bed', 'drawing_frame', 'drawing_painted', 'taped_card', 'button', 'droopy_plant', 'empty_chair', 'duck', 'pebble'];
