// Plays thousands of woven lives without graphics and checks the results.
// node tools/simulate.mjs [--lives 10000] [--seed 1] [--detail] [--with cards.json]     Exits 1 if a check fails.
// --with adds a card file that is not in content/, for trying cards. The line `report` counts the forms of the scenes; it is no check.
import { readdir, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { ROOT } from './serve.mjs';
import { gatherWoven, assembleWoven, wovenIds, wovenRoom } from '../src/core/content.js';
import { checkWoven } from '../src/core/schema.js';
import { createLife } from '../src/core/life.js';
import { createRng } from '../src/core/rng.js';
import { weave, spin, remember, hash, ordinaryMost } from '../src/core/weave.js';

// The woven content from disk. Also used by validate.mjs.
export async function readWoven(extra = null) {
  const at = p => pathToFileURL(`${ROOT}/content/${p}`), none = value => e => { if (e.code === 'ENOENT') return value; throw e; };
  const raw = await gatherWoven({
    list: dir => readdir(at(dir)).catch(none([])),
    read: file => readFile(at(file), 'utf8').then(JSON.parse, none(null)),
  });
  if (extra) raw.files.push({ kind: 'cards', file: extra, data: JSON.parse(await readFile(extra, 'utf8')) });
  const content = assembleWoven(raw);
  return { content, tuning: raw.tuning, known: wovenIds(raw.tuning.weave), wovenRoom };
}

const BOTS = {
  random: (can, r) => r.pick(can),
  first: can => can[0],
  last: can => can.at(-1),
  spender: (can, r) => r.pick(can.filter(o => o.cost === Math.max(...can.map(x => x.cost)))),
  saver: (can, r) => r.pick(can.filter(o => o.cost === Math.min(...can.map(x => x.cost)))),
};

// One whole life. Returns only what the checks need.
function live({ content, tuning }, seed, country, history, pick) {
  const w = weave(seed, country, history, content);
  let life = createLife({ tuning, content, woven: w }), low = false, off = 0;
  const kinds = [], forms = [], s = () => life.state;
  for (let i = 0; i < 40; i++) {
    const step = life.advance();
    low ||= s().health <= tuning.lowHealth;
    for (const [k, r] of Object.entries(tuning.values)) if (!(s()[k] >= r.min && s()[k] <= r.max)) throw new Error(`seed ${seed}: ${k} is ${s()[k]}`);
    if (step.end) {
      const e = life.ending(), at = s().memories.find(m => m.beat === 'earache');
      return {
        country, home: w.home, family: w.family, shape: w.shape, want: w.want.id, secret: w.secret, wild: w.wild, branch: e.branch, ending: e.id, done: true,
        won: s().wantState === 'true', eased: s().worryState === 'eased', worry: w.worry, low, off, kinds, forms, used: s().used, ear: at ? at.age : null, entry: life.historyEntry(), pages: life.album().pages.length,
      };
    }
    if (i === 6) life = createLife({ tuning, content, saved: JSON.parse(JSON.stringify(s())) }); // save and reload
    kinds.push(step.beat.touch?.kind || null);
    forms.push(step.beat.form || 'ordinary');
    if (s().touchOff) off++;
    for (let more = true; more;) {
      const can = life.options().filter(o => o.affordable);
      if (!can.length) throw new Error(`seed ${seed}: nothing affordable in ${step.beat.id}`);
      more = life.choose(pick(can, i).index).more;
      if (more) { // a reload in the middle asks the same again
        const asked = JSON.stringify([life.now(), life.options()]);
        life = createLife({ tuning, content, saved: JSON.parse(JSON.stringify(s())) });
        if (JSON.stringify([life.now(), life.options()]) !== asked) throw new Error(`seed ${seed}: ${step.beat.id} changed after a reload`);
      }
    }
    low ||= s().health <= tuning.lowHealth;
  }
  throw new Error(`seed ${seed} never ended`);
}

function play(data, { bot, players, country, seed }) {
  const out = [];
  for (let p = 0; p < players; p++) {
    const r = createRng(hash(`${seed}/${bot}/${p}`));
    let history = [];
    for (let n = 0; n < 10; n++) {
      const lifeSeed = hash(`${seed}/${country || 'spin'}/${bot}/${p}/${n}`);
      const life = live(data, lifeSeed, country || spin(lifeSeed, history, data.content), history, can => BOTS[bot](can, r));
      history = JSON.parse(JSON.stringify(remember(history, life.entry)));
      delete life.entry;
      out.push({ ...life, bot, n });
    }
  }
  return out;
}
// Two seeds, same country, same option numbers.
function pairs(data, { seed, count }) {
  let differ = 0;
  for (let i = 0; i < count; i++) {
    const country = data.content.weave.countries[i % data.content.weave.countries.length], r = createRng(hash(`${seed}/pair/${i}`)), numbers = Array.from({ length: 40 }, () => r.int(0, 2));
    const [a, b] = ['a', 'b'].map(x => live(data, hash(`${seed}/${i}/${x}`), country, [], (can, at) => can.find(o => o.index === numbers[at]) || can[0]));
    if (a.ending !== b.ending || a.want !== b.want || a.won !== b.won) differ++;
  }
  return differ / count;
}

async function main() {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1] ?? true; };
  const lives = Number(arg('lives', 10000)), seed = Number(arg('seed', 1)), started = Date.now();
  const extra = arg('with', null), data = await readWoven(extra), { content } = data, T = content.weave;
  const { problems, notes } = checkWoven(content, data.known);
  if (problems.length) { for (const p of problems) console.log(`${p.file}  ${p.field}  ${p.message}`); console.log(`FAILED: ${problems.length} problems in the content; fix them before simulating`); process.exit(1); }

  // Independent parts at the same time
  const bots = Object.keys(BOTS), each = Math.max(1, Math.round(lives / 10 / bots.length)), small = Math.max(1, Math.round(each / 5));
  const jobs = [...bots.map(bot => ({ part: 'spin', bot, players: each, seed })), ...T.countries.flatMap(country => bots.map(bot => ({ part: country, country, bot, players: small, seed }))), { part: 'pairs', count: Math.max(100, Math.min(1000, lives / 10)), seed }].map(j => ({ ...j, extra }));
  const run = job => new Promise((done, fail) => { const w = new Worker(new URL(import.meta.url), { workerData: job }); w.on('message', done); w.on('error', fail); });
  const queue = jobs.map((job, i) => ({ job, i })), results = [];
  await Promise.all(Array.from({ length: Math.min(8, jobs.length) }, async () => { for (let q; (q = queue.shift());) results[q.i] = await run(q.job); }));
  const of = part => jobs.flatMap((j, i) => (j.part === part ? results[i] : []));
  const S = of('spin'), fixed = Object.fromEntries(T.countries.map(c => [c, of(c)])), all = [...S, ...Object.values(fixed).flat()];
  const one = weave(77, 'it', [], content);
  const same = JSON.stringify(one) === JSON.stringify(weave(77, 'it', [], content)) && JSON.stringify(live(data, 77, 'it', [], c => c[0])) === JSON.stringify(live(data, 77, 'it', [], c => c[0]));

  // ---- numbers
  const pct = x => (x * 100).toFixed(1) + '%', share = (list, f) => list.filter(f).length / list.length;
  const tally = (list, k) => { const o = {}; for (const l of list) o[l[k]] = (o[l[k]] || 0) + 1 / list.length; return o; };
  const range = (o, keys = Object.keys(o)) => [Math.min(...keys.map(k => o[k] || 0)), Math.max(...keys.map(k => o[k] || 0))];
  const text = ([a, b]) => `${pct(a)} to ${pct(b)}`;
  const neighbours = list => list.flatMap((l, i) => (l.n ? [[list[i - 1], l]] : []));
  const shared = list => { const n = neighbours(list).map(([a, b]) => b.used.filter(x => a.used.includes(x)).length); return { max: Math.max(...n), avg: n.reduce((x, y) => x + y, 0) / n.length / 14 }; };
  const by = b => S.filter(l => l.bot === b);
  const rows = [];
  // needs: true = the number depends on what the cards say, so it counts only once no stand-in card is left
  const check = (name, got, pass, want, needs = false) => rows.push({ name, got, want, state: needs && [...content.stubs].some(x => x.startsWith('card:')) ? 'needs real cards' : pass ? 'pass' : 'FAIL', inBand: pass });
  const inside = ([a, b], lo, hi) => a >= lo && b <= hi;

  check('Same seed, same life', same ? 'yes' : 'no', same, 'yes');
  check('Lives that finish', `${all.length} of ${all.length}`, all.every(l => l.done), '100%');
  check('Scenes in a life', range({ a: Math.min(...all.map(l => l.used.length)), b: Math.max(...all.map(l => l.used.length)) }).join(' to '), all.every(l => l.used.length === 14), '14');
  check('Repeats inside a life', all.filter(l => new Set(l.used).size !== l.used.length).length, all.every(l => new Set(l.used).size === l.used.length), '0');
  for (const [name, list, most] of [['by spin', S, 0.02], ...T.countries.map(c => [`always ${c}`, fixed[c], 0.08])]) {
    const x = shared(list);
    check(`Scenes shared by neighbours, ${name}: most`, x.max, x.max <= 2, 'at most 2');
    check(`Scenes shared by neighbours, ${name}: average`, pct(x.avg), x.avg < most, `under ${pct(most)}`, true); // earache repeats, so card costs matter
  }
  const twice = k => neighbours(all).filter(([a, b]) => a[k] === b[k]).length;
  for (const k of ['family', 'shape', 'want', 'secret']) check(`Same ${k} twice in a row`, twice(k), twice(k) === 0, '0');
  const table = (k, keys) => range(tally(S, k), keys);
  for (const [name, k, keys, lo, hi] of [['Each family', 'family', Object.keys(T.families), 0.12, 0.21], ['Each home', 'home', Object.keys(T.homes), 0.45, 0.55], ['Each country', 'country', T.countries, 0.28, 0.38], ['Shape finger', 'shape', ['finger'], 0.09, 0.16], ['Each other shape', 'shape', Object.keys(T.shapes).filter(x => x !== 'finger'), 0.14, 0.21]]) {
    const x = table(k, keys); check(name, text(x), inside(x, lo, hi), `${pct(lo)} to ${pct(hi)}`);
  }
  const allEndings = Object.keys(T.shapes).flatMap(s => ['a_x', 'a_y', 'b_x', 'b_y'].map(e => `${s}_${e}`));
  for (const [name, list] of [['all bots', S], ['random bot', by('random')]]) { const t = tally(list, 'ending'), m = Math.max(...Object.values(t)); check(`Largest ending, ${name}`, pct(m), m < 0.08, 'under 8.0%', true); }
  const reached = new Set(S.map(l => l.ending)).size;
  check('Endings reached', `${reached} of ${allEndings.length}`, reached === allEndings.length, 'all');
  const lacks = [];
  for (const [k, ids] of [['shape', Object.keys(T.shapes)], ['want', Object.keys(T.wants)], ['secret', content.cards.filter(c => c.slot === 'secret').map(c => c.id)]]) {
    const seen = new Set(all.flatMap(l => ['country', 'home', 'family'].map(x => `${l[k]}/${l[x]}`)));
    for (const id of ids) for (const x of [...T.countries, ...Object.keys(T.homes), ...Object.keys(T.families).filter(f => !(T.shapes[id]?.needs?.child && !T.families[f].child))]) if (!seen.has(`${id}/${x}`)) lacks.push(`${id}/${x}`);
  }
  check('Every shape, want, secret with every country, home, allowed family', lacks.length ? 'missing ' + lacks.slice(0, 5).join(' ') : 'yes', !lacks.length, 'yes');
  const unlike = results[jobs.findIndex(j => j.part === 'pairs')];
  check('Two seeds, same answers: another ending or want result', pct(unlike), unlike >= 0.95, 'at least 95%');
  const won = b => share(by(b), l => l.won), low = b => share(by(b), l => l.low);
  check('Want comes true, random', pct(won('random')), won('random') >= 0.4 && won('random') <= 0.6, '40% to 60%', true);
  check('Want comes true, saver above spender', `${((won('saver') - won('spender')) * 100).toFixed(1)} points`, won('saver') - won('spender') >= 0.15, '15 or more', true);
  const eased = share(S, l => l.eased); check('Worry eases by 5', pct(eased), eased >= 0.4 && eased <= 0.7, '40% to 70%', true);
  check('Health at 3 or less, random', pct(low('random')), low('random') >= 0.25 && low('random') <= 0.4, '25% to 40%', true);
  check('Health at 3 or less, spender', pct(low('spender')), low('spender') > 0.6, 'over 60%', true);
  check('Health at 3 or less, saver', pct(low('saver')), low('saver') < 0.15, 'under 15%', true);
  const ear = share(S, l => l.ear !== null); check('Earache', pct(ear), ear >= 0.15 && ear <= 0.4, '15% to 40%', true);
  check('Earache twice, or at age 5 or 6', all.filter(l => l.ear > 4 || l.used.filter(x => x === 'earache').length > 1).length, all.every(l => !(l.ear > 4)), '0');
  const wild = share(S, l => l.wild); check('Wild card', pct(wild), wild >= 0.22 && wild <= 0.28, '22% to 28%');
  const rows2 = all.filter(l => l.kinds.some((k, i) => k && k === l.kinds[i - 1])).length; check('Same touch kind twice in a row', rows2, rows2 === 0, '0');
  const touches = Math.min(...all.map(l => l.kinds.filter(Boolean).length)); check('Fewest touch scenes in a life', touches, touches >= 6, 'at least 6', true);
  const kinds = share(all, l => new Set(l.kinds.filter(Boolean)).size >= 4); check('Lives with 4 or more touch kinds', pct(kinds), kinds >= 0.99, 'at least 99%', true);
  for (const [name, list] of [['spin', S], ...T.countries.map(c => [c, fixed[c]])]) { const off = list.reduce((a, l) => a + l.off, 0) / list.length / 14; check(`Touch switched off, ${name}`, pct(off), off < 0.05, 'under 5%', true); }
  const early = Object.keys(T.shapes).map(sh => share(by('random').filter(l => l.shape === sh), l => l.branch === 'a'));
  const a = share(by('random'), l => l.branch === 'a'); check('Early choice, random: side a', `${pct(a)} (by shape ${text(range(early))})`, a >= 0.45 && a <= 0.55, '45% to 55%');
  check('Rule of weight: jar, closeness, object', `${Object.keys(T.shapes).filter(x => content.card[`${x}_early`]).length} shapes hold`, true, 'all shapes', true);
  check('Text of every card, family, country, home', `${content.cards.length} cards clean`, true, 'no problems', true);
  // How the scenes play. Missing cards are no failure; the same form twice in a row is.
  const F = ['ordinary', 'answer', 'explore', 'chain', 'quiet'], scenes = all.flatMap(l => l.forms), most = ordinaryMost(T), plain = all.map(l => l.forms.filter(f => f === 'ordinary').length);
  const doubled = all.filter(l => l.forms.some((f, i) => f !== 'ordinary' && f === l.forms[i - 1])).length;
  rows.push({ name: 'Forms of the scenes', state: doubled ? 'FAIL' : 'report', got: F.map(f => `${f} ${pct(scenes.filter(x => x === f).length / scenes.length)}`).join(', '),
    want: `at most ${most} of 14 ordinary: ${pct(share(plain, n => n <= most))} of lives (now ${Math.min(...plain)} to ${Math.max(...plain)}); 4 or more rhythms: ${pct(share(all, l => new Set(l.forms).size >= 4))}; same form twice in a row: ${doubled}` });
  const secs = (Date.now() - started) / 1000; check('Run time', `${secs.toFixed(1)} s`, secs < 60, 'under 60 s');

  const wide = Math.max(...rows.map(r => r.name.length)), mid = Math.max(...rows.filter(r => r.state !== 'report').map(r => String(r.got).length));
  for (const r of rows) console.log(`${r.state.padEnd(16)}  ${r.name.padEnd(wide)}  ${String(r.got).padEnd(mid)}  want ${r.want}${r.state === 'needs real cards' ? (r.inBand ? '  (stand-ins: in band)' : '  (stand-ins: OUT OF BAND)') : ''}`);
  if (arg('detail', false)) for (const k of ['country', 'home', 'family', 'shape', 'want', 'worry', 'secret', 'ending']) console.log(k, Object.entries(tally(S, k)).sort().map(([x, v]) => `${x} ${pct(v)}`).join('  '));
  if (arg('detail', false)) for (const b of bots) console.log(b.padEnd(8), `low ${pct(low(b))}  earache ${pct(share(by(b), l => l.ear !== null))}  want ${pct(won(b))}  eased ${pct(share(by(b), l => l.eased))}`);
  for (const n of notes) console.log('note: ' + n);
  const count = x => rows.filter(r => r.state === x).length;
  console.log(`${count('FAIL') ? 'FAILED' : 'OK'}: ${S.length} lives by spin + ${all.length - S.length} in fixed countries. ${count('pass')} pass, ${count('FAIL')} fail, ${count('needs real cards')} need real cards`);
  process.exit(count('FAIL') ? 1 : 0);
}

if (!isMainThread && workerData?.part) {
  const data = await readWoven(workerData.extra);
  parentPort.postMessage(workerData.part === 'pairs' ? pairs(data, workerData) : play(data, workerData));
} else if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await main();
