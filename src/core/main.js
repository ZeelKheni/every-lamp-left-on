// Start-up. Address options for tests: ?seed=5 &fast=20 (time scale) &quality=full|lite &motion=reduced &fresh=1
import { createBus } from './bus.js';
import { createSave } from './save.js';
import { loadContent, loadWoven } from './content.js';
import { createDirector } from './director.js';
import { createEngine } from '../engine/index.js';
import { createUI } from '../ui/index.js';
import { createAudio } from '../audio/index.js';

const q = new URLSearchParams(location.search);
const root = document.getElementById('ui'), canvas = document.getElementById('scene');
const say = text => { root.innerHTML = '<div class="full"><p></p></div>'; root.querySelector('p').textContent = text; };

function hasWebGL() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } }

async function boot() {
  if (!hasWebGL()) return say('This game needs WebGL 2, and this browser has it switched off or does not support it.');
  const bus = createBus();
  const save = createSave(q.has('fresh') ? null : undefined);
  const settings = save.loadSettings();
  if (q.get('quality')) settings.quality = q.get('quality');
  if (q.get('motion') === 'reduced') settings.reducedMotion = true;
  const time = { scale: Math.max(0.1, Number(q.get('fast')) || 1) };
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = () => settings.reducedMotion ?? media.matches;

  const [content, woven] = await Promise.all([loadContent(), loadWoven().catch(e => { console.warn('woven lives are off:', e); return null; })]);
  for (const p of [...content.problems, ...(woven?.problems || [])]) console.warn(`content: ${p.file} ${p.field}: ${p.message}`);
  const audio = createAudio({ bus, settings });
  const engine = await createEngine({ canvas, bus, content, time, settings, reducedMotion });
  const ui = createUI({ root, bus, time, settings, reducedMotion, locate: id => engine.screenOf(id) });
  media.addEventListener('change', () => ui.refreshMotion());
  bus.on('setting', ({ key, value }) => {
    settings[key] = value;
    if (key === 'sound') audio.setSound(value);
    if (key === 'quality') engine.setTier(value === 'lite' ? 'lite' : 'full');
    if (key === 'reducedMotion') ui.refreshMotion();
    save.saveSettings(settings);
  });
  const seed = q.has('seed') ? Number(q.get('seed')) >>> 0 : null;
  const director = createDirector({ engine, ui, audio, bus, save, content, woven, time, fixedSeed: seed });

  window.__game = {
    get state() { const l = director.g.life; return { ...(l ? structuredClone(l.state) : {}), phase: director.g.phase, asked: l && l.state.current ? l.options() : [], room: l && l.state.current ? l.room() : null, stats: engine.stats() }; },
    get beat() { const b = director.g.life?.beat(); return b ? structuredClone(b) : null; }, // the scene on screen, with everybody's name filled in
    jump: director.jump, tryTouch: director.tryTouch, addCards: director.addCards,
    choose: director.choose,
    tap: id => engine.tapId(id),
    setSeed: n => { director.g.seed = n >>> 0; director.jump('title'); },
    screenOf: id => engine.screenOf(id),
    // Planned content that is not there yet, stand-ins, and content left out because it is broken.
    missing: () => ({ standIns: [...(woven?.stubs || [])], woven: woven?.problems || [], beats: Object.keys(content.tuning.catalogue).filter(id => !content.beats.some(b => b.id === id)), problems: content.problems }),
    bus,
  };
  director.begin();
}
boot().catch(e => { console.error(e); say('The game could not start. Please reload.'); });
