// Runs the game: title, globe, birth, beats, ageing, ending. It is the only file that talks to every other part.
import { createLife, resolveStage, hud } from './life.js';
import { meets } from './store.js';
import { randomSeed } from './rng.js';
import { wovenIds } from './content.js';
import { checkWoven } from './schema.js';
import { spin, weave, weaveFlags, remember } from './weave.js';

const STOP = Symbol('stopped');

// `woven` = the content of us, it and jp from loadWoven(), or null: then only the United Kingdom can be played.
export function createDirector({ engine, ui, audio, bus, save, content, woven = null, time, fixedSeed }) {
  const { tuning, beats } = content;
  const FIRST_ANSWER = { pull: 'Do it', hold: 'Hold on', rub: 'Rub', flick: 'Flick it' };
  const slotOf = id => g.life?.state.woven ? woven.card[id]?.slot : null;
  const T = tuning.timing;
  const g = { phase: 'loading', life: null, seed: fixedSeed };
  let run = 0;            // goes up on every jump or restart; older flows then stop at their next step
  let answer = null;      // resolves the current question

  // Every wait goes through here, so an abandoned flow can never touch the screen again.
  const flow = id => async p => { const v = await p; if (id !== run) throw STOP; return v; };
  const pause = s => new Promise(r => setTimeout(r, s * 1000 / time.scale));
  const setPhase = p => { g.phase = p; bus.emit('phase', { phase: p, beat: g.life?.state.current || null }); };
  const showHud = () => { const h = hud(g.life.state); ui.setHud(h); bus.emit('state', { hud: h }); };
  const openSteps = steps => (steps || []).filter(s => meets(g.life.state, s.needs));

  function start(fn) {
    const id = ++run;
    answer = null;
    engine.stopGesture(); engine.finishMoves(); ui.clear();
    fn(flow(id)).catch(e => { if (e !== STOP) { console.error(e); if (id === run) ui.message('Something broke. Reload to carry on from your last moment.'); } });
  }
  const persist = () => save.saveLife(g.life.state);

  // Every spin draws a new seed; a fixed seed (tests) counts on from the given one.
  const newSeed = (n = 0) => g.seed == null ? randomSeed() : (g.seed + n) >>> 0;
  function newLife(saved, country = 'uk', seed = newSeed()) {
    g.life = saved?.woven ? createLife({ tuning, content: woven, saved })
      : !saved && country !== 'uk' ? createLife({ tuning, content: woven, woven: weave(seed, country, save.loadHistory(), woven) })
        : createLife({ beats, tuning, seed: saved ? saved.seed : seed, saved, last: save.loadLast(), lines: woven?.lines });
  }
  // A life saved with scenes that no longer exist cannot be carried on.
  function savedLife() {
    const s = save.loadLife(), known = id => !id || id === 'return' || (s.woven ? !!woven.card[id] : id === 'branch' || beats.some(b => b.id === id));
    if (!s || (s.woven && !woven?.kits[s.woven.country])) return null;
    return [s.current, ...(s.plan || []), ...(s.used || [])].every(known) ? s : null;
  }

  // The globe: a tapped window is that country, a spin leaves it to chance.
  async function whereToBeBorn(on, canContinue) {
    const countries = [...woven.weave.countries.filter(id => woven.kits[id]).map(id => ({ id, name: woven.kits[id].name, note: woven.kits[id].note || '' })), { id: 'uk', name: 'United Kingdom', note: 'One family: the Tarrants.' }];
    const isCountry = id => countries.some(c => c.id === id);
    let pick = await on(ui.globe ? ui.globe({ countries, canContinue }) : plainGlobe(countries));
    if (pick === 'continue') return { again: true };
    for (let n = 0; ; n++) {
      const seed = newSeed(n), country = isCountry(pick) ? pick : spin(seed, save.loadHistory(), woven);
      pick = await on(ui.globeLand ? ui.globeLand(country) : null); // shows the country; 'spin' = try again
      if (pick !== 'spin') return { country, seed };
    }
  }
  const plainGlobe = countries => ui.ask({ id: 'globe', scene: 'Where will you be born?', touch: null, options: [...countries.map((c, index) => ({ index, label: c.name, cost: 0, affordable: true })), { index: countries.length, label: 'Spin', cost: 0, affordable: true }] }).then(i => countries[i]?.id || 'spin');

  async function setTheRoom(on, instant) {
    const beat = g.life.beat(), room = g.life.room();
    engine.setRoom(room); audio.setScene(beat.id === 'earache' ? { ...room, muffled: true } : room);
    await on(engine.stage({ ...resolveStage(beat.stage, room), touch: beat.touch }, { instant }));
    return beat;
  }

  async function title(on, fromAlbum = false) {
    setPhase('title');
    audio.setScene(null);
    const saved = savedLife();
    let pick = null;
    if (!fromAlbum || !woven || !ui.globe) { // the lamp in the dark; after an album the globe comes at once
      pick = await on(ui.title({ canContinue: !!saved && !(woven && ui.globe), lastShoe: save.loadLast().shoe }));
      audio.unlock();
      bus.emit('sound', { id: 'lamp' });
    }
    let born = { country: 'uk' };
    if (pick === 'continue') born = { again: true };
    else if (woven) { setPhase('globe'); born = await on(whereToBeBorn(on, !!saved)); ui.clear(); }
    if (born.again) { newLife(saved); return beatsLoop(on, saved.phase === 'beat' && saved.current); }
    const first = !save.loadHistory().length && save.loadLast().shoe === 'none';
    newLife(null, born.country, born.seed);
    const s = g.life.state;
    g.life.advance();
    await setTheRoom(on, true);
    ui.clear(); // the title must not cover the faces
    setPhase('intro');
    await on(engine.intro(first ? T.introClearSeconds : 2));
    setPhase('name');
    const others = s.woven ? Object.entries(s.woven.names).filter(([k]) => k !== 'you').map(([, v]) => v) : [];
    const names = s.woven ? (woven.kits[s.woven.country].groups?.[s.woven.language]?.you || woven.kits[s.woven.country].names.you).filter(n => !others.some(o => o.includes(n))) : tuning.names;
    g.life.setName(await on(ui.nameTag({ name: s.name, names })));
    persist();
    return beatsLoop(on, true);
  }

  async function beatsLoop(on, resume) {
    for (;;) {
      if (g.life.state.done) return ending(on);
      if (!resume) {
        const next = g.life.advance();
        if (next.aged && next.aged.from >= 0) {
          setPhase('ageing');
          bus.emit('age', { age: g.life.state.age, due: next.aged.due });
          if (!next.end) await setTheRoom(on);
          showHud();
          await on(ui.ageChange({ age: g.life.state.age, seconds: T.ageChangeSeconds, line: next.aged.line?.text ? { ...next.aged.line, at: next.aged.line.about } : null, reasons: next.aged.reasons, sign: next.aged.sign }));
        }
        persist();
        if (next.end) return ending(on);
      }
      resume = false;
      await playBeat(on);
      persist();
    }
  }

  async function playBeat(on) {
    const life = g.life, id = run;
    ui.clear();
    const beat = await setTheRoom(on);
    showHud();
    bus.emit('beat', { id: beat.id, age: life.state.age, touch: beat.touch?.kind || null });
    setPhase('enter');
    // The return of a life shape has its echo: sound dips, three notes, a shadow. Cards need not ask for it.
    const form = beat.form || null, never = new Promise(() => {});
    let now = life.now(), t = now.touch, scene = now.scene;
    const direct = !!t?.targets, pulls = !!t && !direct && t.kind !== 'draw' && form !== 'quiet';
    const enter = openSteps(resolveStage(beat.stage, life.room()).enter);
    const echo = slotOf(beat.id) === 'return' && ![...enter, ...(beat.touch?.act || [])].some(s => s.fx === 'echo') ? [{ fx: 'echo' }] : [];
    engine.act(now.turned ? openSteps(now.turned.act) : pulls ? enter : [...enter, ...echo]); // plays under the scene line; never blocks

    const shown = t => t && { kind: t.kind === 'explore' ? 'tap' : t.kind, hint: t.hint, ids: t.targets ? t.targets.map(x => x.id) : [t.item || (t.surface === 'table' ? 'table_top' : t.surface)], picks: t.targets?.map(x => x.option), words: t.targets?.map(x => x.word), item: t.item, dir: t.dir };
    const question = (touch, options = life.options(), more = {}) => {
      const picks = [ui.ask({ id: beat.id, scene, options, touch: shown(touch), form, ...more })];
      picks.push(new Promise(r => { answer = r; }));
      return picks;
    };
    // A drag starts at once. A tap answers only when the cards do, so a leftover tap cannot choose.
    let open = false;
    const gesture = (t, soon) => {
      const go = () => open && id === run ? engine.startGesture(t.kind === 'explore' ? { ...t, kind: 'tap' } : t).then(r => r || never) : never;
      return ['tap', 'explore'].includes(t.kind) && !soon ? ui.settled().then(go) : go();
    };
    let chosen = null, result = null;
    if (form === 'quiet') { // no words until it is over
      setPhase(t ? 'touch' : 'ask'); open = true;
      if (t) { const picks = question(t); await on(Promise.race([...picks, gesture(t)])); }
      else { ui.whisper(scene); await on(Promise.race([pause(beat.watch), new Promise(r => { answer = r; })])); }
      open = false; chosen = 0;
    } else if (t && !direct) { // these come first, then the cards rise. One card does the pull, hold, rub or flick for you; a drawing can be skipped by answering.
      const pull = t.kind !== 'draw';
      setPhase('touch');
      const first = await on(Promise.race([engine.startGesture(t), ...question(t, pull ? [{ index: 'pull', label: t.skip || FIRST_ANSWER[t.kind], cost: 0, affordable: true }] : undefined)]));
      answer = null;
      engine.stopGesture();
      if (typeof first?.option === 'number') chosen = first.option; // let go early, and the card says that is an answer
      if (typeof first === 'number') chosen = first; // a drawing skipped by its card, or choose() from a test
      if (chosen === null || pull) { // whatever ended a pull, its reveal always plays, with no cards up
        if (first?.strokes) life.state.drawing = first.strokes;
        ui.clear();
        await on(engine.act([...openSteps(t.act), ...(pull ? echo : [])]));
        scene = t.scene || scene;
      }
      t = null;
    }
    // An ordinary scene goes round once. A chain asks a second time, an explore once for every spot.
    for (let again = false; !result || result.more; ) {
      while (chosen === null) {
        setPhase('ask');
        const picks = question(t, life.options(), { seen: life.now().seen, need: now.need, again }), touch = t;
        open = true;
        if (touch) picks.push(gesture(touch, again).then(r => r.option));
        const i = await on(Promise.race(picks)).finally(() => { open = false; });
        const o = life.options().find(o => o.index === i);
        if (o?.affordable) chosen = i; else if (o) yawn(i);
      }
      answer = null;
      engine.stopGesture();
      result = life.choose(chosen);
      persist();
      bus.emit('choice', { beat: beat.id, option: chosen });
      if (!result.more) break;
      chosen = null; now = life.now(); t = now.touch;
      if (form === 'explore') { again = true; scene = result.outcome; engine.act(openSteps(result.act)); continue; }
      setPhase('turn'); // the scene turns: what you said is played, then you are asked again
      ui.clear(); showHud();
      engine.setRoom(life.room());
      if (result.spare) engine.pulseWant(result.spare);
      await on(engine.act(openSteps(result.act)));
      scene = result.scene;
    }
    setPhase('outcome');
    ui.clear(); showHud();
    engine.setRoom(life.room());
    audio.setScene(life.room());
    if (result.spare) engine.pulseWant(result.spare); // their dream glows, or droops
    await on(Promise.all([engine.act(openSteps(result.act)), result.line && ui.outcome(result.line, 2.6)]));
    await on(ui.outcome(result.outcome, T.outcomeSeconds));
    if (beat.after) {
      setPhase('quiet');
      ui.clear();
      audio.setScene({ ...life.room(), quiet: true });
      await on(Promise.all([engine.act(openSteps(beat.after.act)), pause(beat.after.quiet)]));
    }
  }
  function yawn(option) { bus.emit('sound', { id: 'yawn' }); bus.emit('yawned', { option }); }
  bus.on('yawn', p => yawn(p.option));
  // While you hold, the room listens: no music, and in the earache the world is clear until you let go.
  bus.on('gesture', p => {
    if (p.kind !== 'hold' || !g.life?.state.current || !['ask', 'touch'].includes(g.phase)) return;
    const room = g.life.room(), ill = g.life.state.current === 'earache';
    audio.setScene(p.step === 0 ? { ...room, quiet: true } : ill ? { ...room, muffled: true } : room);
  });

  async function ending(on) {
    setPhase('ending');
    const book = g.life.album();
    if (g.life.state.woven) save.saveHistory(remember(save.loadHistory(), g.life.historyEntry()));
    else save.saveLast({ pool: g.life.poolIds(), shoe: g.life.state.flags.shoe });
    if (book.ending && !ui.globe) book.tease = [book.ending.line, book.want.line, book.turned.line].filter(Boolean);
    save.clearLife();
    ui.clear();
    const lastRoom = g.life.state.memories.at(-1)?.room;
    for (const p of book.pages) {
      const b = g.life.beatOf(p.beat, p.room.hand);
      p.image = await on(engine.picture({ room: p.room, stage: resolveStage(b.stage, p.room) }));
    }
    const pick = await on(ui.album(book));
    if (pick === 'look') {
      setPhase('look');
      const b = g.life.beatOf(g.life.state.used.at(-1), lastRoom.hand);
      engine.setRoom(lastRoom);
      await on(engine.stage(resolveStage({ ...b.stage, view: 'wide' }, lastRoom)));
      await on(ui.lookAround());
    }
    return title(on, true);
  }

  // Test door. target = 'title' | 'ending' | beat id, or
  // { beat, age?, at?: 'ask'|'outcome', option?, set?: {number or flag: value}, marks?: [ids], room?: {branch, mood, money, season, time} }
  // For a woven life add country: 'it', and family, home, shape, want, worry or secret if they matter; `beat` is then a card id.
  function jump(target) {
    const j = typeof target === 'string' ? { beat: target } : target;
    if (j.beat === 'title') { start(title); return true; }
    if (j.country && j.country !== 'uk') return jumpWoven(j);
    if (j.beat === 'ending') {
      if (!g.life) newLife(null);
      const l = g.life;
      while (!l.state.done) { if (l.state.phase === 'beat' && l.state.current) l.choose(l.options().find(o => o.affordable).index); l.advance(); }
      start(ending); return true;
    }
    const beat = beats.find(b => b.id === j.beat);
    if (!beat) return false;
    newLife(null);
    const s = g.life.state, r = j.room || {};
    const age = j.age ?? beat.ages[0];
    for (const [k, v] of Object.entries({ ...(typeof beat.needs?.shoe === 'string' ? { shoe: beat.needs.shoe } : {}), ...(r.branch ? { shoe: r.branch } : {}), ...j.set })) if (k in s && k !== 'flags') s[k] = v; else s.flags[k] = v;
    if (r.mood) s.mood = { warm: 1, flat: 0, tense: -2 }[r.mood];
    if (r.money) s.jar = { low: 2, mid: 5, high: 8 }[r.money];
    s.age = age; s.moneyLevel = s.jar <= 3 ? 'low' : s.jar <= 6 ? 'mid' : 'high';
    s.marks = j.marks || []; s.puff = j.set?.puff ?? 3;
    s.current = beat.id; s.used.push(beat.id); s.tapped = []; s.slot = 0;
    const slots = tuning.plan[age], at = slots.indexOf(beat.type === 'fixed' ? beat.id : beat.type);
    s.plan = slots.slice(at + 1).filter(x => x === 'branch' || beats.some(b => b.id === x));
    if (r.season || r.time) { const real = g.life.room; g.life.room = () => ({ ...real(), ...(r.season && { season: r.season }), ...(r.time && { time: r.time }) }); }
    start(on => { showHud(); return beatsLoop(on, true); });
    if (j.at === 'outcome') answerFor(j.option || 0);
    return true;
  }
  function jumpWoven(j) {
    const card = woven?.card[j.beat], { branch, difficulty, gift, ...needs } = card?.needs || {};
    const want = { ...needs, ...Object.fromEntries(['family', 'home', 'shape', 'want', 'worry', 'secret'].filter(k => j[k] !== undefined).map(k => [k, j[k]])) };
    if (!woven?.kits[j.country] || (j.beat && j.beat !== 'start' && !card) || (needs.country && needs.country !== j.country)) return false;
    let w = null;
    for (let n = 0; n < 4000 && !w; n++) { const x = weave((j.seed ?? g.seed ?? 1) + n, j.country, [], woven); if (meets({ flags: weaveFlags(x), used: [], marks: [], memories: [] }, want)) w = x; }
    if (!w) return false;
    g.life = createLife({ tuning, content: woven, woven: w });
    const s = g.life.state;
    if (!card) { g.life.advance(); start(on => beatsLoop(on, true)); return true; }
    s.age = (j.age ?? card.ages[0]) - 1; s.puff = 1;
    s.flags.branch = j.room?.branch || (typeof branch === 'string' ? branch : s.age >= 1 ? 'a' : 'none');
    if (j.room?.money) s.jar = { low: 2, mid: 5, high: 8 }[j.room.money];
    s.sick = card.id === 'earache';
    w.plan[s.age + 1] = s.woven.plan[s.age + 1] = [card.id]; g.life.advance();
    if (s.age >= 2) s.wantState = s.age >= 6 ? 'true' : s.age >= 4 ? 2 : 1;
    for (const [k, v] of Object.entries(j.set || {})) if (k in s && k !== 'flags') s[k] = v; else s.flags[k] = v;
    if (j.room?.mood) s.mood = { warm: 1, flat: 0, tense: -2 }[j.room.mood];
    start(on => { showHud(); return beatsLoop(on, true); });
    if (j.at === 'outcome') answerFor(j.option || 0);
    return true;
  }
  function choose(i) { if (!answer || !g.life?.options().find(o => o.index === i)?.affordable) return false; answer(i); return true; }
  // Answers until the scene is over; after the first answer the first one you can pay.
  function answerFor(option) {
    const off = bus.on('phase', p => {
      if (p.phase === 'outcome') off();
      if (p.phase === 'ask' || p.phase === 'touch') setTimeout(() => choose(option) || choose(g.life.options().find(o => o.affordable)?.index), 0);
    });
  }

  bus.on('tap', p => { if (p.kind === 'person' && g.life && ['ask', 'touch', 'enter'].includes(g.phase) && g.life.tapPerson(p.id)) showHud(); });
  // For tests: any touch on a plain scene in the American home, with main, grown, you and a tin.
  function tryTouch(touch) {
    newLife(null, 'us');
    const s = g.life.state, at = (who, at, face) => ({ who, at, pose: 'idle', face });
    g.life.advance();
    const beat = { id: s.current, ages: [0], season: 'spring', time: 'day', scene: 'A plain room.', stage: { view: 'wide', cast: [at('you', 'floor_b', 'right'), at('main', 'door_a', 'right'), at('grown', 'bed_a', 'left')], props: [{ id: 'tin', at: 'floor_c' }], enter: [] }, touch, options: ['One', 'Two'].map(label => ({ label, cost: 0, outcome: label, act: [] })) };
    g.life.beat = () => beat; g.life.now = () => ({ scene: beat.scene, touch }); g.life.options = () => beat.options.map((o, index) => ({ index, label: o.label, cost: 0, affordable: true }));
    g.life.choose = i => { s.memories.push({ beat: beat.id, option: i, tags: [] }); return { option: beat.options[i], outcome: 'Done.', act: [], spare: 1 }; };
    start(on => playBeat(on));
  }
  // For tests and writers: more cards, checked like the others, in the same format as a card file. Returns the problems.
  function addCards(cards) {
    const all = { ...woven, card: { ...woven.card }, from: { ...woven.from }, problems: [] };
    for (const c of cards) { all.card[c.id] = c; all.from[`card:${c.id}`] = 'added'; }
    all.cards = Object.values(all.card);
    const problems = checkWoven(all, wovenIds(woven.weave)).problems;
    if (!problems.length) Object.assign(woven, { card: all.card, cards: all.cards, from: all.from });
    return problems;
  }
  return { g, tryTouch, addCards, begin: () => start(title), jump, choose };
}
