// Animation clips. Pure data once loaded.
//
// CLIP NAMES FOR WRITERS. Use them as a `pose` in cast or a `clip` in steps. All loop, all are drawn facing right.
//   standing   idle_you idle_mum idle_dad idle_posy idle_gramps (please use these, each stands differently)
//              idle (anyone)   quiet (sad scenes: head low, half the movement)
//   resting    sit (on a chair)   sit_gramps   sit_kid   kneel   kneel_kid
//              sit_floor (legs out: rug, mattress)   sit_floor_tot (you at 1)   hold (cradles something)
//              lie (on the back, age 2 and up)   lie_tot (age 1)   cot (baby, age 0)
//   floor      crawl (baby, age 0)   crawl_big (age 2 and up)   crawl_tot (age 1)
//   moving     walk (Mum, anyone) walk_dad walk_gramps walk_posy   toddle (age 1)   hop (one foot)   drag (pulls a load behind)
//   acting     reach talk laugh hug tie (a lace; adults) tie_kid shake (head: no) look_away wave yawn startle
//              lean dance sing growl lift (Mum or Dad seated, lifts a child onto the knee, then holds)
// Endings _gramps _kid _tot fit those legs to the floor exactly. For you at age 1, sit_floor, lie and crawl_big sink: use _tot.
// hug, reach, lean and lift act towards the side the person faces. Give `mood` too: clips do not change the face.
// Tap reactions (played by the engine, not for beats): you_giggle you_look you_wave  mum_blow mum_pencil mum_hum
//   dad_beam dad_spoon dad_moustache  posy_salute posy_pebble posy_tongue  gramps_keys gramps_brow gramps_nap
import { poses } from './poses.js';
import { acts } from './acts.js';
import { words } from './words.js';
import { reactionClips, reactions } from './reactions.js';

export const clips = { ...poses, ...acts, ...words, ...reactionClips };
export { reactions };
