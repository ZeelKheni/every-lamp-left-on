// The whole interface, from title to album.
// Every waiting method returns a promise. clear() takes the screen away and leaves old promises unanswered.
// Hook classes (.title .panel .card .dim .album) are removed the moment a screen starts to leave, so only live controls carry them.
import * as art from './art.js';
import { createGlobe } from './globe.js';

const HOOKS = ['title', 'panel', 'card', 'dim', 'album', 'globe'];
// Seconds without a touch before the ghost hand shows the gesture, over and over: SHOW seconds, REST seconds.
const GHOST_AFTER = 3, GHOST_SHOW = 1.8, GHOST_REST = 0.5;
// In a scene without cards they come up after the time to read scene and hint, and then this long without a touch.
const CARDS_AFTER = 6;
const words = text => String(text || '').trim().split(/\s+/).filter(Boolean).length;
const readTime = (...texts) => 3 + texts.reduce((n, t) => n + words(t), 0) * 0.3; // seconds
// Real milliseconds before a new question takes an answer, so a tap or key meant for the last screen cannot choose.
const SETTLE = 600, SETTLE_AFTER_TOUCH = 850, SETTLE_AGAIN = 450, SETTLE_MOST = 1400;

export function createUI({ root, bus, time, settings, locate, reducedMotion }) {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const pic = (html, cls) => { const e = el('span', cls); e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; return e; };
  const hidden = text => el('span', 'sr', text);
  const sound = id => bus.emit('sound', { id });
  const again = (e, cls) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
  function button(cls, kids, fn, noise = 'soft') {
    const b = el('button', cls); b.type = 'button'; b.append(...[].concat(kids));
    b.addEventListener('click', e => { again(b, 'hit'); if (noise) sound(noise); fn(e); });
    return b;
  }

  const marks = el('div', 'marks'), leaving = el('div', 'leaving'), hudBox = el('div', 'hud'), layer = el('div', 'layer'), over = el('div', 'layer over'), live = el('div', 'sr');
  leaving.inert = true; leaving.setAttribute('aria-hidden', 'true'); live.setAttribute('aria-live', 'polite');
  root.append(marks, leaving, hudBox, layer, over, live);
  root.style.setProperty('--t', 1 / time.scale);
  const ms = s => s * 1000 / time.scale;
  const refreshMotion = () => root.classList.toggle('calm', !!reducedMotion());
  refreshMotion();

  // ---- one timer for the screen; it stands still while the settings sheet is open
  let timer = null;
  const run = () => { if (timer) { timer.from = performance.now(); timer.id = setTimeout(() => { const f = timer.fn; timer = null; f(); }, timer.left); } };
  const hold = () => { if (timer) { clearTimeout(timer.id); timer.left -= performance.now() - timer.from; } };
  const after = (s, fn) => { stopTimer(); timer = { fn, left: ms(s) }; if (!sheet) run(); };
  const stopTimer = () => { if (timer) clearTimeout(timer.id); timer = null; };

  let birthday = null; // the ring of a birthday line: { ring, id, panel }
  let touch = null, askId = null, options = null, onKey = null, sheet = null, sweep = 0;
  function clear() {
    stopTimer(); touch = null; birthday = null; options = null; onKey = null;
    marks.querySelectorAll('.ring,.ghost').forEach(x => x.remove());
    if (!layer.firstChild) return;
    clearTimeout(sweep);
    leaving.replaceChildren(...layer.childNodes);
    for (const h of HOOKS) leaving.querySelectorAll('.' + h).forEach(x => x.classList.remove(h));
    sweep = setTimeout(() => leaving.replaceChildren(), leaving.querySelector('.tt') ? ms(2.2) : ms(0.45));
  }
  function show(screen, first) {
    clear(); layer.append(screen);
    if (!sheet) (first || screen.querySelector('button'))?.focus({ preventScroll: true });
    return screen;
  }
  function panel(extra = '') {
    const p = el('div', 'panel pn ' + extra), inner = el('div', 'in');
    p.append(inner); p.inner = inner; p.setAttribute('role', 'group');
    return p;
  }
  let lineNo = 0;
  function sceneLine(p, text) { const l = el('p', 'line', text); l.id = 'ui-line-' + lineNo++; p.setAttribute('aria-labelledby', l.id); return l; }

  // ---- when the finger or key last went down
  let lastDown = -1e9, fingerDown = false, keyDown = null;
  addEventListener('pointerdown', () => { lastDown = performance.now(); fingerDown = true; }, true);
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { fingerDown = false; }, true);
  addEventListener('keydown', e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) keyDown = performance.now(); }, true);
  addEventListener('keyup', () => setTimeout(() => { keyDown = null; }, 0), true); // Space clicks on the way up, after this
  let gate = null; // of the newest question: { from, at, settled }
  function openGate(cards, now) {
    const from = performance.now(), mine = { from, at: now ? from : from + (fingerDown || from - lastDown < 400 ? SETTLE_AFTER_TOUCH : SETTLE) };
    gate = mine;
    mine.settled = new Promise(done => {
      if (now) return done();
      cards.classList.add('soon'); cards.setAttribute('aria-busy', 'true');
      Object.assign(cards.style, { opacity: 0.45, filter: 'saturate(.4)', transition: 'opacity 160ms, filter 160ms' });
      (function look() {
        const left = mine.at - performance.now();
        if (left > 0) return setTimeout(look, left);
        cards.classList.remove('soon'); cards.removeAttribute('aria-busy'); cards.style.opacity = cards.style.filter = '';
        done();
      })();
    });
    return mine;
  }

  // ---- keyboard: Tab as usual, arrows move between buttons, holding Enter never answers twice
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    root.classList.add('keys'); wake();
    if (touch?.waiting && !sheet) { touch.reveal(); e.preventDefault(); (layer.querySelector('.card') || layer.querySelector('button'))?.focus({ preventScroll: true }); return; } // the key that asks for buttons presses none
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return; }
    if (e.key === 'Escape' && sheet) { closeSheet(); return; }
    const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (e.key.toLowerCase() === 's' && !e.repeat && !sheet && onKey?.('s')) { e.preventDefault(); return; }
    const list = [...(sheet ? over : layer).querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent && !(b.closest('[inert]') && layer.contains(b)));
    if (sheet && e.key === 'Tab') { const end = e.shiftKey ? list[0] : list.at(-1); if (document.activeElement === end || !over.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? list.at(-1) : list[0]).focus(); } return; }
    if (!dir) { if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body && list.length) { e.preventDefault(); list[0].focus(); } return; }
    e.preventDefault();
    if (!sheet && onKey?.(e.key)) return;
    if (list.length) list[(list.indexOf(document.activeElement) + dir + list.length * 2) % list.length].focus();
  });
  root.parentElement.addEventListener('pointerdown', e => {
    root.classList.remove('keys'); wake();
    if (touch && !root.contains(e.target)) touch.fold(true);
  }, true);

  // ---- marks over the scene: tap answers, rings, ghost hand
  const put = (e, p) => { e.style.transform = `translate(${p.x}px,${p.y}px)`; };
  bus.on('tap', p => {
    wake();
    const b = el('i', p.kind === 'empty' ? 'dust' : 'stitches');
    for (let i = 0; i < (p.kind === 'empty' ? 5 : 3); i++) b.append(el('b'));
    put(b, p); marks.append(b); setTimeout(() => b.remove(), 450);
  });
  bus.on('gesture', p => {
    wake();
    if (p.kind === 'pull' && touch) touch.progress(p.step, p.of);
  });
  function wake() { if (touch) { touch.idle = performance.now(); touch.rest = 0; if (touch.ghost) { touch.ghost.remove(); touch.ghost = null; } } }
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0], out: [0.25, 1] };
  function ghostPath(t) { // where the hand goes, as a function of 0..1
    const to = locate(t.ids[t.round % t.ids.length]); if (!to) return null; // every answer gets its turn
    if (t.kind === 'drag') { const from = locate(t.item); return from ? k => ({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k }) : () => to; }
    if (t.kind === 'pull') { const d = DIRS[t.dir] || DIRS.down; return k => ({ x: to.x + d[0] * 70 * k, y: to.y + d[1] * 70 * k }); }
    if (t.kind === 'rub') return k => ({ x: to.x + Math.sin(k * Math.PI * 6) * 38, y: to.y + Math.sin(k * Math.PI * 3) * 8 });
    if (t.kind === 'flick') { // a short aim, then away
      const from = locate(t.item) || to, there = t.picks ? to : { x: from.x + 100, y: from.y }, far = Math.hypot(there.x - from.x, there.y - from.y) || 1, reach = Math.min(1, 130 / far);
      return k => { const e = k < 0.45 ? -0.12 * Math.sin(k / 0.45 * Math.PI) : ((k - 0.45) / 0.55) ** 0.6; return { x: from.x + (there.x - from.x) * reach * e, y: from.y + (there.y - from.y) * reach * e }; };
    }
    if (t.kind === 'draw') return k => ({ x: to.x - 55 + 110 * k, y: to.y + Math.sin(k * 9.4) * 26 });
    return () => to;
  }
  (function follow(now) {
    requestAnimationFrame(follow);
    if (birthday) { // stays on its thing while the camera moves; not there while the thing is out of the picture or under the text
      const p = locate(birthday.id), low = birthday.panel.getBoundingClientRect().top - root.getBoundingClientRect().top;
      const seen = !!p && p.x > 24 && p.x < root.clientWidth - 24 && p.y > 84 && p.y < low - 24;
      birthday.ring.hidden = !seen; if (seen) put(birthday.ring, p);
    }
    if (!touch) return;
    if (fingerDown) touch.idle = now;
    for (let i = 0; i < touch.rings.length; i++) { const p = locate(touch.ids[i]); if (!p) continue; put(touch.rings[i], p); const says = touch.rings[i].querySelector('.says'); if (says) { const half = says.offsetWidth / 2 + 6; says.style.marginLeft = `${Math.max(half, Math.min(root.clientWidth - half, p.x)) - p.x}px`; } } // a word never leaves the screen
    if (touch.ghost) {
      const k = Math.min(1, (now - touch.ghostFrom) / ms(GHOST_SHOW)), e = k < 0.15 ? 0 : k > 0.85 ? 1 : (k - 0.15) / 0.7;
      put(touch.ghost, touch.path(reducedMotion() ? 1 : e * e * (3 - 2 * e)));
      if (k >= 1) { touch.ghost.remove(); touch.ghost = null; touch.rest = now; touch.round++; }
    } else if (!sheet && now - touch.idle > ms(GHOST_AFTER) && now - touch.rest > ms(GHOST_REST)) {
      touch.path = ghostPath(touch);
      if (touch.path) { touch.ghost = pic(art.hand(), 'ghost ' + touch.kind); touch.ghostFrom = now; put(touch.ghost, touch.path(0)); marks.append(touch.ghost); }
    }
    if (touch.waiting && !sheet) {
      if (now - touch.idle > ms(CARDS_AFTER)) touch.showHint();
      if (now - Math.max(touch.idle, touch.read) > ms(CARDS_AFTER)) touch.reveal();
    }
  })(0);

  // ---- top strip
  const stat = (key, name) => { const e = el('span', 'stat ' + key), i = pic('', 'ic'), n = el('b'), s = hidden(''); n.setAttribute('aria-hidden', 'true'); e.append(i, n, s); return { e, i, n, s, name }; };
  const age = el('span', 'age'), stats = { puff: stat('puff', 'Puff'), health: stat('health', 'Health'), jar: stat('jar', 'Jar'), close: stat('close', 'Close') };
  const soundButton = button('hb', '', () => flip('sound'), null);
  const tag = button('tag', [pic(art.gear()), hidden('Settings')], () => openSheet(), 'paper');
  hudBox.append(age, ...Object.values(stats).map(s => s.e), soundButton, tag);
  hudBox.hidden = true;
  let last = null;
  const DRAW = { health: art.face, jar: art.jar, close: art.lamp };
  function setHud(h) {
    hudBox.hidden = false;
    age.textContent = h.age === 0 ? 'Baby' : h.age === 1 ? '1 year' : `${h.age} years`;
    const news = [];
    for (const [k, s] of Object.entries(stats)) {
      const v = h[k], was = last?.[k];
      if (v === was) continue;
      if (k === 'puff') s.i.innerHTML = [0, 1, 2].map(i => `<span class="${was > v && i >= v && i < was ? 'spent' : was < v && i >= was && i < v ? 'fresh' : ''}">${art.cloud(i < v)}</span>`).join('');
      else { s.i.innerHTML = DRAW[k](v); s.n.textContent = v; }
      s.s.textContent = `${s.name} ${v} of ${k === 'puff' ? 3 : 10}. `;
      if (was !== undefined) { s.e.classList.remove('up', 'down'); again(s.e, v > was ? 'up' : 'down'); news.push(`${s.name} ${v}`); }
    }
    if (news.length) live.textContent = news.join(', ');
    last = { ...h };
  }

  // ---- settings
  const isOn = { sound: () => !!settings.sound, quality: () => settings.quality === 'lite' || tier === 'lite', reducedMotion: () => !!reducedMotion(), simpleTouch: () => !!settings.simpleTouch };
  let tier = null, sheetAt = 0;
  function flip(key) {
    const on = !isOn[key]();
    if (key === 'quality') tier = on ? 'lite' : 'full';
    bus.emit('setting', { key, value: key === 'quality' ? tier : on });
    refreshMotion(); paint(); sound('soft');
  }
  function paint() {
    soundButton.replaceChildren(pic(art.speaker(settings.sound)), hidden('Sound')); soundButton.setAttribute('aria-pressed', String(!!settings.sound));
    sheet?.querySelectorAll('[role=switch]').forEach(b => b.setAttribute('aria-checked', String(isOn[b.dataset.key]())));
  }
  paint();
  bus.on('quality', p => { tier = p.tier; paint(); });
  bus.on('setting', () => paint());
  function openSheet() {
    if (sheet) return;
    hold(); wake(); sheetAt = performance.now();
    const row = (key, name, note) => { const b = button('row', [el('span', 'name', name), el('span', 'note', note), pic('<i></i>', 'switch')], () => flip(key), null); b.dataset.key = key; b.setAttribute('role', 'switch'); return b; };
    const box = el('div', 'box'), title = el('h2', '', 'Settings'); title.id = 'ui-set';
    box.append(title, row('sound', 'Sound', 'Rain, humming, small noises'), row('quality', 'Simple mode', 'Easier on older phones'), row('reducedMotion', 'Less motion', 'Calm fades, no swinging'), row('simpleTouch', 'Simple touch', 'Answer with buttons, at once'), button('main', 'Back to the room', closeSheet));
    sheet = el('div', 'shade'); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', title.id);
    sheet.append(box); sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
    over.replaceChildren(sheet); layer.inert = hudBox.inert = true;
    paint(); box.querySelector('button').focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheet) return;
    if (touch) touch.read = Math.max(touch.read, sheetAt) + performance.now() - sheetAt;
    const s = sheet; sheet = null; layer.inert = hudBox.inert = false;
    s.inert = true; s.classList.add('bye'); setTimeout(() => s.remove(), ms(0.2));
    wake(); run(); if (settings.simpleTouch) touch?.reveal();
    (layer.querySelector('button') || tag).focus({ preventScroll: true });
  }

  // ---- question cards
  const pips = n => { const s = el('span', 'pips'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = art.cloud(true).repeat(n); return s; };
  function yawn(i) {
    const c = options?.[i]; if (!c) return;
    again(c, 'yawning'); again(stats.puff.e, 'tired'); live.textContent = 'You yawn. Not enough Puff.';
  }
  let shownFor = null; // the scene whose buttons have come up
  let yawned = { at: -1e9 };
  bus.on('yawned', p => { yawned = { option: p.option, at: performance.now() }; yawn(p.option); });

  function ask(view) {
    return new Promise(done => {
      const t = view.touch, replay = askId === view.id && performance.now() - yawned.at < 200;
      const form = t ? view.form : null, explore = form === 'explore', quiet = form === 'quiet';
      // Answer, explore and quiet show no buttons at first. They are there all the same, for screen readers and keys.
      const waiting = ['answer', 'explore', 'quiet'].includes(form) && !replay && !settings.simpleTouch && !root.classList.contains('keys') && !(view.again && shownFor === view.id);
      const p = panel((t ? 'touching' : '') + (replay || view.again ? ' still' : '') + (waiting ? ' waiting' : '') + (form ? ' f-' + form : '')), cards = el('div', 'cards n' + view.options.length), mine = openGate(cards, replay || view.again), line = sceneLine(p, view.scene);
      // Impatient tapping puts the answer off a little, up to a limit.
      p.addEventListener('pointerdown', () => { const now = performance.now(); if (now < mine.at) mine.at = Math.max(mine.at, Math.min(now + SETTLE_AGAIN, mine.from + SETTLE_MOST)); }, true);
      let pressed = null; // the card a finger went down on after the panel settled
      const early = (b, e) => e.detail > 0 ? pressed !== b : performance.now() < mine.at || (keyDown !== null && keyDown < mine.at);
      const made = view.options.map((o, n) => {
        const b = button('card cd' + (o.affordable ? '' : ' dim dm'), el('span', 'label', o.label), e => {
          if (early(b, e)) { sound('soft'); b.animate([{ translate: '0 0' }, { translate: '0 3px' }, { translate: '0 0' }], 200); return; }
          if (o.affordable) sound('card');
          if (!o.affordable) return bus.emit('yawn', { option: o.index });
          b.classList.add('picked'); done(o.index);
        }, null);
        b.addEventListener('pointerdown', () => { pressed = performance.now() >= mine.at ? b : null; });
        b.style.setProperty('--n', n);
        if (o.cost) b.append(pips(o.cost), hidden(`, costs ${o.cost} Puff`));
        if (!o.affordable) { b.append(pic(art.sleepy(), 'zz'), hidden(', too tired for this')); b.setAttribute('aria-disabled', 'true'); }
        return b;
      });
      cards.append(...made);
      let next = null;
      if (t) {
        const fold = el('div', 'folder'), hint = button('hint', [el('span', '', t.hint), pic('', 'steps'), pic(art.chevron(), 'chev')], () => next.fold(!p.classList.contains('folded'), true), 'paper');
        fold.append(line);
        // The quiet way to the buttons, for whoever cannot or will not gesture.
        const call = waiting ? button('call', [pic('<i></i><i></i>', 'two'), hidden('Show the answers as buttons')], () => { next.reveal(); made[0].focus({ preventScroll: true }); }, null) : null;
        const row = el('div', 'hintrow'); row.append(hint); if (call && !quiet) row.append(call);
        p.inner.append(fold, row, cards);
        next = {
          kind: t.kind, ids: t.ids, picks: t.picks, idle: performance.now(), read: performance.now() + ms(readTime(view.scene, t.hint)), call, rest: 0, round: 0, ghost: null, waiting,
          item: t.item || (view.id === 'shoe' ? 'shoe_dad' : 'you'), dir: t.dir || (/push|down/i.test(t.hint) ? 'down' : 'out'),
          rings: t.ids.map(() => el('i', 'ring')),
          showHint() { if (quiet && !p.classList.contains('hinting')) p.classList.add('hinting'); }, // words only, no button
          reveal() {
            if (!next.waiting) return;
            next.waiting = false; call?.remove(); shownFor = view.id; p.classList.remove('waiting'); fit();
            if (!quiet) again(p, 'grown'); sound('paper');
          },
          fold(on, byHand) { if (explore || quiet) return; if (byHand) stopTimer(); p.classList.toggle('folded', on); hint.setAttribute('aria-expanded', String(!on)); },
          progress(step, of) { hint.querySelector('.steps').innerHTML = Array.from({ length: of }, (_, i) => `<i class="${i < step ? 'on' : ''}"></i>`).join(''); },
        };
        // What an answer costs is seen on its ring, because there is no card to say it.
        if (form === 'answer') t.ids.forEach((_, n) => { const o = view.options.find(o => o.index === t.picks[n]), says = el('span', 'says'); if (t.words?.[n]) says.append(el('span', '', t.words[n])); if (o?.cost) says.append(pips(o.cost)); if (says.firstChild) next.rings[n].append(says); if (o && !o.affordable) next.rings[n].classList.add('tired'); });
        if (explore) { hint.disabled = true; next.progress(view.seen || 0, view.need); hint.append(hidden(`${view.seen || 0} of ${view.need}`)); }
        if (quiet) { fold.classList.add('sr'); hint.disabled = true; live.textContent = view.scene; }
        next.fold(replay);
      } else p.inner.append(line, cards);
      show(p, made[0]);
      if (quiet && next?.call) layer.append(next.call);
      const fit = () => { // a long word does not fit side by side: then two and one on a short screen, else one below the other
        const wide = () => made.some(b => b.firstChild.scrollWidth > b.clientWidth - 8);
        if (!t || explore || !wide()) return;
        if (made.length === 3 && root.clientHeight < 700) { cards.classList.add('pair'); if (!wide()) return; cards.classList.remove('pair'); }
        cards.classList.add('stack');
      };
      if (!waiting) fit();
      if (waiting) p.addEventListener('focusin', e => { if (e.target.classList.contains('card')) next.reveal(); }); // Tab, or an arrow that aims
      if (view.again) live.textContent = view.scene;
      askId = view.id; options = {}; view.options.forEach((o, n) => { options[o.index] = made[n]; });
      if (next) {
        touch = next; if (!waiting) shownFor = view.id; marks.append(...next.rings);
        if (!replay) after(3 + view.scene.split(' ').length * 0.3, () => touch === next && next.fold(true)); // time to read, then clear the view
      }
      if (replay) yawn(yawned.option); else if (!view.again && !quiet) sound('paper');
    });
  }

  // ---- album
  let again1 = 'Another life';
  function lastLines(s, { ending, want }) {
    s.classList.add('lasts');
    s.append(el('p', 'byhand', ending.line));
    if (want?.line) s.append(pic(art.want(want.id, want.state), 'wish'), el('p', 'byhand', want.line));
  }
  function whatTurned(s, { turned, closing }) {
    s.classList.add('tease');
    if (turned) s.append(pic(art.turned(turned.shadow), 'wallpic'), el('p', 'byhand', turned.line));
    if (closing) s.append(el('p', 'closing', closing));
  }
  function album(book) {
    hudBox.hidden = true;
    return new Promise(done => {
      const ends = book.ending ? [lastLines, whatTurned] : null; // a woven life closes with its two lines and the choice not made
      again1 = 'Another life';
      const total = book.pages.length + (ends ? ends.length : Math.max(1, book.tease.length));
      const screen = el('div', 'album al'), bk = el('div', 'book'), row = el('div', 'turns');
      const count = el('span', 'count');
      const prev = button('round', [pic(art.arrow(true)), hidden('Page back')], () => go(-1), null), next = button('main', ['Next page', pic(art.arrow())], () => go(1), null);
      row.append(prev, count, next); screen.append(bk, row);
      let i = 0, sheetNow = null, closing = null;
      function page(n) {
        const s = el('section', 'page'); s.tabIndex = -1;
        const b = book.pages[n];
        if (b) {
          const top = el('h2', '', n === 0 && book.name ? book.name : b.age === 0 ? 'The first year' : b.age === 1 ? 'Age 1' : `Age ${b.age}`), photo = el('div', 'photo' + (n % 2 ? ' odd' : '')), img = el('img');
          img.src = b.image; img.alt = ''; img.draggable = false;
          photo.append(img, el('i', 'tack a'), el('i', 'tack b'));
          if (n === book.pages.length - 1 && !ends) photo.append(pic(art.inset(), 'inset'));
          s.append(top, photo, el('p', 'cap', b.caption), pic(art.doodle(b.beat, n), 'margin'));
        } else if (ends) ends[n - book.pages.length](s, book);
        else {
          const text = book.tease[n - book.pages.length];
          s.classList.add('tease');
          if (text) { s.append(pic(art.frosted(text), 'glass'), el('p', 'cap', text)); }
          if (n === total - 1) s.append(el('p', 'closing', book.closing));
        }
        return s;
      }
      function go(step) {
        const to = i + step;
        if (to < 0 || to >= total) return;
        bk.querySelectorAll('.turn').forEach(x => x.remove());
        i = to; const old = sheetNow, fresh = page(i);
        if (step) sound('page');
        if (step < 0) { fresh.classList.add('back'); old.after(fresh); old.inert = true; const o = old; setTimeout(() => o.remove(), ms(0.45)); o.classList.add('under'); bk.querySelectorAll('.under').forEach(x => { if (x !== o) x.remove(); }); }
        else { bk.append(fresh); if (old) { bk.append(old); old.inert = true; old.className += ' turn'; setTimeout(() => old.remove(), ms(0.45)); } }
        sheetNow = fresh;
        count.textContent = `${i + 1} / ${total}`; prev.disabled = i === 0;
        if (i === total - 1) {
          closing ||= [button('main', again1, () => done('again')), button('second', 'Look at the room', () => done('look'))];
          row.classList.add('end'); row.replaceChildren(prev, ...closing); closing[0].focus({ preventScroll: true });
        } else if (row.classList.contains('end')) { row.classList.remove('end'); row.replaceChildren(prev, count, next); next.focus({ preventScroll: true }); }
        if (step) live.textContent = fresh.textContent;
      }
      let from = null;
      bk.addEventListener('pointerdown', e => { from = { x: e.clientX, y: e.clientY }; });
      bk.addEventListener('pointerup', e => {
        if (!from) return;
        const dx = e.clientX - from.x, dy = e.clientY - from.y; from = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1); else if (Math.hypot(dx, dy) < 10) go(1);
      });
      go(0); show(screen, next);
      onKey = k => k === 'ArrowRight' ? (i < total - 1 && go(1), true) : k === 'ArrowLeft' ? (go(-1), true) : false;
      live.textContent = sheetNow.textContent; sound('page');
    });
  }

  const globes = createGlobe({ el, pic, hidden, button, sound, show, panel, live, ms, root, isLite: () => settings.quality === 'lite' || tier === 'lite', isCalm: () => !!reducedMotion(), setKey: fn => { onKey = fn; } });

  return {
    clear, refreshMotion, setHud, ask, album,
    globe(view) { hudBox.hidden = true; last = null; askId = null; return globes.globe(view); },
    globeLand(country) { hudBox.hidden = true; return globes.globeLand(country); },
    settled: () => gate ? gate.settled : Promise.resolve(), // when the newest question starts to take answers
    whisper(text) { live.textContent = text; }, // a quiet scene without words on screen
    message(text) { const f = el('div', 'full'); f.setAttribute('role', 'alert'); f.append(el('p', 'note-card', text)); show(f); },
    title({ canContinue, lastShoe }) {
      hudBox.hidden = true; last = null; askId = null;
      return new Promise(done => {
        const f = el('div', 'title tt'), other = { stay: 'bring', go: 'hide' }[lastShoe];
        let gone = false;
        const pick = what => { if (gone) return; gone = true; f.classList.add('lit'); done(what); };
        f.innerHTML = art.titleScene(other);
        f.prepend(el('h1', 'sr', 'Every Lamp Left On'));
        const on = canContinue ? 'continue' : 'new', stop = what => e => { e.stopPropagation(); pick(what); };
        const theLamp = button('thelamp', hidden(canContinue ? 'The lamp' : 'Tap the lamp to begin'), stop(on), null);
        const foot = el('div', 'foot');
        if (canContinue) foot.append(button('main', 'Carry on', stop('continue'), null), button('plain', 'Start a new life', stop('new'), null));
        else { const p = el('p', '', 'Tap the lamp'); p.setAttribute('aria-hidden', 'true'); foot.append(p); }
        f.append(theLamp, foot);
        f.onclick = () => pick(on);
        show(f, canContinue ? foot.firstChild : theLamp);
      });
    },
    nameTag({ name, names }) {
      return new Promise(done => {
        const p = panel('naming'), text = el('span', 'nm', name);
        const band = button('band', [hidden('Name: '), text, hidden('. Tap for another name')], () => {
          name = names[(names.indexOf(name) + 1) % names.length]; text.textContent = name; again(text, 'swap'); again(band, 'swing'); live.textContent = name;
        }, 'paper');
        p.inner.append(sceneLine(p, "They've agreed on a name. Mostly."), band, el('p', 'small', 'Tap the tag for another name.'), button('main', [pic(art.tick()), 'That one'], () => done(name), 'card'));
        show(p, band); sound('paper');
      });
    },
    // Moves on at a tap or after `seconds`; the stitches along the bottom show how long is left.
    outcome(text, seconds) {
      seconds = Math.max(seconds, 1.5 + words(text) * 0.4); // enough at 150 words a minute
      return new Promise(done => {
        const p = panel('result'), b = button('line said', [el('span', '', text), pic('<i></i>', 'thread')], done);
        b.style.setProperty('--s', seconds); p.inner.append(b);
        show(p, b); after(seconds, done);
      });
    },
    // line: words, or { text, at } with `at` = a thing in the room to ring. reasons: why Health moved, shown by the apple face.
    ageChange({ age: n, seconds, line = null, reasons = [], sign = null }) {
      return new Promise(done => {
        const end = () => { clear(); done(); }, words2 = typeof line === 'string' ? line : line?.text || '';
        const p = panel('older'), title = el('span', 'big', n === 1 ? 'You are 1' : `You are ${n}`), b = button('grow', [pic(art.doorframe(n), 'post'), title], end);
        if (words2 || reasons.length || sign) {
          const side = el('span', 'side'), sum = reasons.reduce((a, r) => a + r.health, 0), now = last?.health ?? 5, was = Math.max(0, Math.min(10, now - sum));
          b.classList.add('told'); title.replaceWith(side); side.append(title);
          if (reasons.length) {
            const apple = pic(art.face(was), 'apple'), list = el('span', 'whys');
            reasons.forEach((r, i) => { const w = el('span', 'why', ''); w.style.setProperty('--n', i); w.append(pic(art.nudge(r.health > 0)), el('span', '', r.why), hidden(r.health > 0 ? ', Health up. ' : ', Health down. ')); list.append(w); });
            const box = el('span', 'health-why'); box.append(apple, list); side.append(box);
            setTimeout(() => { apple.innerHTML = art.face(now); apple.classList.add(now >= was ? 'redder' : 'paler'); }, ms(1.3));
          }
          if (words2) { const l = el('span', 'told-line', words2); b.append(l); }
          if (sign) { const l = el('span', 'told-line house', ''); l.append(pic(art.houseSign(sign.about), 'keep'), el('span', '', sign.text)); b.append(l); } // the house answers how you lived
          seconds = Math.max(seconds, Math.min(14, 1.5 + words(`${words2} ${sign?.text || ''} ${reasons.map(r => r.why).join(' ')}`) * 0.4)); // time to read it all
        }
        p.inner.append(b); show(p, b); after(seconds, end); sound('pencil');
        if (line?.at) { const ring = el('i', 'ring'); ring.hidden = true; marks.append(ring); birthday = { ring, id: line.at, panel: p }; }
      });
    },
    // Free tapping after the ending. Resolves when the player leaves.
    lookAround() { return new Promise(done => { const p = panel('looking'); p.inner.append(button('main', again1, done)); show(p); }); },
  };
}
