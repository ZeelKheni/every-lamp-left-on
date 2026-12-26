// Sound for the game, all made in code.
// This file listens to the game and looks after the browser: first tap, mute, hiding the page. mix.js makes the sound.
import { sounds, tapSounds } from './sounds.js';
import { createMix } from './mix.js';

const AHEAD = 0.45; // seconds written in advance, so a slow frame does not leave a hole

export function createAudio({ bus, settings }) {
  let ctx = null, mix = null, scene = null, timer = 0, sleep = 0, asked = 0, phase = '', beat = '', introAt = [];
  // People of a woven life sound like the body they have
  const LIKE = { small: 'mum', tall: 'dad', round: 'gramps', kid: 'posy', you: 'you' };
  const voice = id => LIKE[scene?.looks?.[id]?.base] || id;
  // Both parents talk behind the earache, unclear until the cloth is held. While it is held the scene is quiet, not muffled
  const listen = () => { if (mix) { const on = scene?.muffled || (scene?.quiet && beat === 'earache'); mix.overhear(on ? (scene.looks ? ['main', 'grown'].map((id, i) => scene.looks[id] ? voice(id) : ['mum', 'dad'][i]) : ['mum', 'dad']) : null); } };
  const wanted = () => !!settings.sound && !document.hidden;

  // One place decides if the context runs. Muted or hidden: fade, then stop it, which also saves battery.
  function sync() {
    if (!ctx) return;
    clearTimeout(sleep);
    const on = wanted(); mix.setGate(on);
    if (on) { if (ctx.state !== 'running') { asked = performance.now(); Promise.resolve(ctx.resume()).catch(() => {}); } }
    else sleep = setTimeout(() => { if (!wanted() && ctx.state === 'running') Promise.resolve(ctx.suspend()).catch(() => {}); }, 160);
  }
  function unlock() { // must be called inside a tap
    try {
      if (!ctx) {
        const Context = window.AudioContext || window.webkitAudioContext;
        ctx = new Context({ latencyHint: 'interactive' }); mix = createMix(ctx);
        mix.holdMusic(phase === 'title' || phase === 'intro');
        listen(); mix.setScene(scene);
        timer = setInterval(pump, 110);
      }
      sync();
    } catch (e) { console.warn('No sound:', e); ctx = mix = null; clearInterval(timer); }
  }
  function pump() {
    if (ctx.state !== 'running') return;
    mix.pump(ctx.currentTime + AHEAD);
    while (introAt.length && introAt[0][0] < ctx.currentTime + AHEAD) { const [t, what] = introAt.shift(); if (what === 'laugh') mix.laugh('dad', t); else mix.play(what, {}, t); }
  }
  function play(id, opts) {
    if (!mix || !wanted()) return;
    if (ctx.state !== 'running' && performance.now() - asked > 700) return; // still blocked: do not save up a burst
    mix.play(id, opts);
  }

  // The globe ticks with "pebble", which is a long rolling sound in the room
  bus.on('sound', p => play(phase === 'globe' && p.id === 'pebble' ? 'globe_tick' : p.id, { far: p.id === 'boat_notes' && beat === 'shoe' && phase === 'outcome' && scene?.branch === 'stay' }));
  bus.on('tap', p => tapSounds({ ...p, id: p.kind === 'person' ? voice(p.id) : p.id, country: scene?.country }).forEach(id => play(id, { n: p.count })));
  bus.on('gesture', p => { if (p.step >= 0) play(['pull', 'hold', 'rub', 'flick'].includes(p.kind) ? p.kind : 'drag', { n: p.step }); });
  bus.on('beat', p => { beat = p.id; });
  bus.on('age', p => { if (p.age > 0) play('sweep'); });
  bus.on('phase', p => {
    phase = p.phase; introAt = [];
    if (phase === 'ending' && scene?.quiet) { scene = { ...scene, quiet: false }; mix?.setScene(scene); } // the album has music
    if (!mix) return;
    mix.holdMusic(phase === 'title' || phase === 'intro'); // first notes when the name is chosen
    mix.setMuffled(phase === 'intro');
    if (phase === 'intro') introAt = [[0.8, 'kettle'], [2.6, 'murmur_mum'], [3.5, 'murmur_dad'], [4.4, 'laugh'], [5.6, 'murmur_posy'], [6.8, 'murmur_gramps'], [8.4, 'hum_mum']].map(([s, id]) => [ctx.currentTime + s, id]);
  });

  // Phones may stop the sound for a call, a lock or another app; coming back or the next tap starts it again.
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  for (const e of ['pointerup', 'click', 'keydown']) document.addEventListener(e, () => { if (ctx && ctx.state !== 'running') sync(); }, true);

  return {
    play, unlock,
    setSound(on) { settings.sound = on; sync(); },
    setScene(room) { scene = room; listen(); mix?.setScene(room); }, // room-state object, the same with quiet:true, or null (title)
  };
}
export { sounds };
