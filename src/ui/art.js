// Every drawing used by the interface, as inline SVG strings. All of it is ours.
const INK = '#3A2A24', SHADE = '#2B1B22';
const svg = (box, inner, cls = '') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${inner}</svg>`;
const line = (d, w = 2, c = INK, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const shape = (d, fill, w = 2, c = INK) => `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const icon = (inner, cls) => svg('0 0 24 24', inner, cls);
const to01 = v => Math.max(0, Math.min(1, v / 10));

// ---- icons
const CLOUD = 'M6 18.5C2.6 18.5 1.6 14 4.8 12.6C4.4 8.6 9.4 7 11.4 9.6C14 6.4 19.4 8 18.8 12C22.6 12.4 22.4 18.5 18.6 18.5Z';
export const cloud = on => icon(shape(CLOUD, on ? '#A9C6D6' : 'none', 2, on ? INK : '#8C7A6A') + (on ? line('M8 14.6C9.6 13.2 11 14 11 15.2', 1.5) : ''), on ? 'cloud on' : 'cloud');
export function face(health) {
  const well = to01(health), mouth = health >= 7 ? 'M8 14.4Q12 18.6 16 14.4' : health >= 4 ? 'M9 15.4Q12 16.8 15 15.4' : 'M9 16.6Q12 14.6 15 16.6';
  return icon(shape('M12 2.6C18.4 2.6 21 7.4 21 12.2C21 17.6 17 21.4 12 21.4S3 17.6 3 12.2C3 7.4 5.6 2.6 12 2.6Z', '#D9AE86')
    + `<g fill="#C8564A" opacity="${(well * 0.95).toFixed(2)}"><circle cx="6.6" cy="13.6" r="2.7"/><circle cx="17.4" cy="13.6" r="2.7"/></g>`
    + `<circle cx="8.8" cy="10.4" r="1.4" fill="${INK}"/><circle cx="15.2" cy="10.4" r="1.4" fill="${INK}"/>` + line(mouth, 1.8) + line('M10.4 2.8C11 5 14 5 13.6 3.4', 1.8));
}
export function jar(level) {
  const top = 20 - to01(level) * 11.5;
  return icon(shape('M6.4 7H17.6C20 9.4 19.8 20 17.8 21.4H6.2C4.2 20 4 9.4 6.4 7Z', '#E3ECE6')
    + (level > 0 ? `<path d="M5.4 ${top.toFixed(1)}Q12 ${(top - 1.8).toFixed(1)} 18.6 ${top.toFixed(1)}L17.6 20.4H6.4Z" fill="#C9A24A"/>` + line(`M8 ${(top + 2).toFixed(1)}h3M13 ${(top + 1.4).toFixed(1)}h3`, 1.3) : '')
    + shape('M6.6 2.8H17.4V6.6H6.6Z', '#7E9FA0'));
}
export function lamp(level) {
  const v = to01(level);
  return icon(`<path d="M3 13.5L1 22H23L21 13.5Z" fill="#FFB45A" opacity="${(v * 0.75).toFixed(2)}"/>`
    + shape('M8 3H16.2Q17.4 3.2 18 5L21 13.4H3L6 5Q6.8 3 8 3Z', v > 0.35 ? '#E8762D' : '#B98B6C') + line('M12 13.6V21M8 21.4H16'));
}
export const speaker = on => icon(shape('M3 9.4H7L12.4 4.6V19.4L7 14.6H3Z', '#7E9FA0') + (on ? line('M15.6 9.2Q17.6 12 15.6 14.8M18.4 6.4Q22 12 18.4 17.6') : line('M16 9.4L21.4 14.8M21.4 9.4L16 14.8')));
export const gear = () => icon(`<circle cx="12" cy="12" r="8.3" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="3.6 2.92"/><circle cx="12" cy="12" r="5.6" fill="#C9A24A" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="12" r="1.7" fill="${INK}"/>`);
export const tick = () => icon(line('M4 13.4C6.4 15 8 17 9 19.4C11.4 13 15 8 20.4 4.6', 3.2, 'currentColor'));
export const arrow = back => icon(`<g ${back ? 'transform="matrix(-1 0 0 1 24 0)"' : ''}>${line('M4 12.4C9 11.4 14 11.6 19.4 12M13.6 6C15 9 17 11 19.6 12C17 13.2 15 15 14 18', 2.6, 'currentColor')}</g>`);
export const chevron = () => icon(line('M5 15C8 13 10.4 10.8 12 8.4C13.6 10.8 16 13 19 15', 2.6, 'currentColor'));
export const sleepy = () => svg('0 0 32 32', shape('M16 4C24 4 28 10 28 17S23 29 16 29S4 24 4 17S8 4 16 4Z', '#D9AE86') + line('M8 14Q10.6 16.4 13 14M19 14Q21.4 16.4 24 14')
  + `<ellipse class="mouth" cx="16" cy="22" rx="3.4" ry="4.4" fill="#5A2A2A" stroke="${INK}" stroke-width="2"/>` + line('M14 4.4C14.6 8 19 7.6 18 5'), 'sleepy');
export const hand = () => svg('0 0 64 64', shape('M27 7C31.4 6 34 9 34 13V29C41 28 52 30 54 38C56 48 51 60 38 60H28C20 59 17 50 10 41C6 36 11 31 16 34L22 39V13C22 10 23.6 7.8 27 7Z', '#F1E2C6', 3)
  + line('M34 30V38M43 31.4V38', 2.4) + line('M27 55H42', 2.4, '#8C6A4A', 'stroke-dasharray="4 4"'), 'hand');

// ---- the shoe and the toddler: one drawing, reused at every size
const SHOE = 'M3 24C1 14 2 7 6 4.6C10 3.4 15 4 17 6C19 12 24 14 31 15C38 16 41 20 40 26H3.4Z';
const shoe = c => shape(SHOE, c || '#7B4526', 2, c || INK) + (c ? '' : line('M2.6 26.6H40.4', 3.4) + line('M17 8L12.6 10.4M19 11.6L14.8 14M22.4 14.4L18.6 17.4', 1.8, '#F1E2C6') + line('M29 16.4C27.6 19 28 22 29 24.6', 1.6, '#F1E2C6', 'stroke-dasharray="2.6 2"'));
function toddler(flat, held = shoe(flat)) { // 80 x 100, dragging the shoe (or something else) to the right
  const c = (x, y) => flat || x, o = flat || INK;
  return shape('M27 78L25 95H36L37 80M41 80L43 95H54L49 76', c('#E6DCC8'), 2, o)
    + shape('M29 47C21 58 19 72 22 82C32 87 46 87 54 82C56 70 52 56 46 47Z', c('#E0A526'), 2, o)
    + shape('M45 53C53 56 58 63 64 71L59 76C52 71 46 66 42 60Z', c('#E0A526'), 2, o)
    + shape('M37 14C50 14 56 23 55 33C54 44 47 50 37 50S20 44 19 33C18 23 25 14 37 14Z', c('#B5825C'), 2, o)
    + shape('M19 33C13 27 17 19 22 18C21 10 31 7 35 10C40 4 50 8 50 14C57 15 58 23 55 27C50 20 45 24 41 20C36 25 30 20 27 25C25 30 22 28 19 33Z', c('#33241F'), 2, o)
    + (flat ? '' : `<ellipse cx="42" cy="34" rx="1.9" ry="2.8" fill="#2A1714"/><ellipse cx="51" cy="34" rx="1.6" ry="2.8" fill="#2A1714"/>` + line('M44 41Q47.6 44 51 41', 2))
    + `<g transform="translate(57 68)">${held}</g>`;
}
export const inset = () => svg('0 0 106 106', `<path d="M0 0H106V106H0Z" fill="#BFD0F0"/><path d="M0 86H106V106H0Z" fill="#B08A6C"/><path d="M0 85H106" stroke="${INK}" stroke-width="2"/>` + `<g transform="translate(2 4)">${toddler()}</g>`);

// ---- title: stroke letters with a stitch line inside
const LETTERS = {
  E: [16, 'M15 0H2.4Q0 0 0 2.4V27.6Q0 30 2.4 30H16M0 15H12'], V: [18, 'M0 0C2 11 5 22 9 30C13 22 16 11 18 0'], R: [17, 'M0 30V0H7.6Q16 0 16 8T7.6 16H0M8 16C11 19 14 24 17 30'],
  Y: [18, 'M0 0C2 6 5 11 9 15C13 11 16 6 18 0M9 15V30'], L: [15, 'M0 0V27.6Q0 30 2.4 30H15'], A: [19, 'M0 30C4 21 7 11 9.5 0C12 11 15 21 19 30M4 20H15'],
  M: [22, 'M0 30C1 20 2 10 2.4 0C5 8 8 14 11 19C14 14 17 8 19.6 0C20 10 21 20 22 30'], P: [16, 'M0 30V0H7.6Q16 0 16 8.6T7.6 17.2H0'], F: [15, 'M0 30V2.4Q0 0 2.4 0H15M0 15H11'],
  T: [18, 'M0 0H18M9 0V30'], O: [21, 'M10.5 0C-3.5 0 -3.5 30 10.5 30S24.5 0 10.5 0Z'], N: [18, 'M0 30V0C6 10 12 20 18 30V0'],
};
function word(text, cx, y, seed) {
  const gap = 8.4; let x = 0; const out = [];
  [...text].forEach((ch, i) => { if (ch === ' ') { x += 8; return; } const [w, d] = LETTERS[ch]; out.push([x, w, d, ((i * 7 + seed) % 5 - 2) * 0.8]); x += w + gap; });
  x -= gap;
  return `<g transform="translate(${cx - x / 2} ${y})">` + out.map(([lx, w, d, r]) => `<g transform="translate(${lx} 0) rotate(${r} ${w / 2} 15)">${line(d, 5.4, '#FFE3B0')}${line(d, 1.5, '#8A4B22', 'stroke-dasharray="3.4 3"')}</g>`).join('') + '</g>';
}
const kneeler = `<path d="M50 34C60 30 70 36 69 46C68 54 62 57 58 57C74 64 80 84 78 108H26C24 101 30 97 42 98L45 84L22 80C17 78 18 73 23 73L44 74C42 66 44 60 50 57C42 52 42 38 50 34Z" fill="${SHADE}"/>`;
const radiator = `<g fill="${SHADE}">${[0, 14, 28, 42].map(x => `<rect x="${x}" y="44" width="10" height="58" rx="5"/>`).join('')}<rect x="0" y="52" width="52" height="5"/><rect x="0" y="88" width="52" height="5"/></g>`;
// other = the way it did not go last time: 'hide' | 'bring' | null
export function titleScene(other) {
  const shadow = !other ? '' : `<g class="other"><ellipse cx="288" cy="596" rx="118" ry="82" fill="url(#ui-wall)"/><g transform="translate(200 548)"><g transform="scale(.92)">${toddler(SHADE)}</g><g transform="translate(${other === 'hide' ? '98 -10' : '86 -14'})">${other === 'hide' ? radiator : `<g transform="matrix(1 0 0 1 0 0)">${kneeler}</g>`}</g></g></g>`;
  return svg('0 0 390 844', `<defs>
    <radialGradient id="ui-pool"><stop offset="0" stop-color="#FFB45A" stop-opacity=".85"/><stop offset=".3" stop-color="#E8762D" stop-opacity=".42"/><stop offset=".65" stop-color="#8A3B22" stop-opacity=".16"/><stop offset="1" stop-color="#17131A" stop-opacity="0"/></radialGradient>
    <radialGradient id="ui-wall"><stop offset="0" stop-color="#E8762D"/><stop offset=".55" stop-color="#C4602A" stop-opacity=".8"/><stop offset="1" stop-color="#8A3B22" stop-opacity="0"/></radialGradient>
    <linearGradient id="ui-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8762D"/><stop offset="1" stop-color="#FFB45A"/></linearGradient></defs>
    <g class="pool"><ellipse cx="164" cy="536" rx="236" ry="216" fill="url(#ui-pool)"/></g>${shadow}
    ${word('EVERY LAMP', 195, 262, 1)}${word('LEFT ON', 195, 312, 3)}
    <g class="rim${other ? ' late' : ''}">${line('M292 652C286 634 294 616 312 613C322 612 330 615 335 621M290 634C280 630 278 620 271 617M299 612C300 594 322 590 328 606M311 612V607M294 653H322', 2.6, '#B4472F')}</g>
    <g class="lamp">${line('M165 566C164 596 166 626 165 652', 6, '#5C3826')}${shape('M136 662C140 650 190 650 194 662Z', '#6F4A34', 3, '#2A1714')}
    <path d="M134 476Q138 466 150 466H184Q194 467 197 477L222 558Q222 566 212 566H116Q107 566 108 557Z" fill="url(#ui-shade)" stroke="#5C2A1A" stroke-width="3" stroke-linejoin="round"/>
    ${line('M118 555H211', 2, '#F1E2C6', 'stroke-dasharray="8 5"')}<path d="M174 500L196 497L200 520L178 523Z" fill="#B9685A" stroke="#F1E2C6" stroke-width="2" stroke-dasharray="4 3"/></g>`, 'art');
}

// ---- age change: a piece of doorframe with every pencil mark so far
const TALL = [0, 30, 52, 70, 88, 105, 122]; // px above the lowest mark's floor, by age
export function doorframe(age) {
  const y = a => 158 - TALL[Math.max(0, Math.min(6, a))];
  const old = Array.from({ length: Math.max(0, age - 1) }, (_, i) => line(`M34 ${y(i + 1)}Q50 ${y(i + 1) - 1.4} 64 ${y(i + 1) + 0.6}`, 2, '#6A5648')).join('');
  return svg('0 0 120 170', `<path d="M22 0H96V170H22Z" fill="#F4E9DA"/><path d="M96 0H112V170H96Z" fill="#D8C6AC"/><path d="M22 0H30V170H22Z" fill="#E4D4BC"/>` + line('M22 0V170M96 0V170M112 0V170', 2) + line('M82 20C80 60 84 110 81 156', 1.4, '#D3C0A2')
    + old + line(`M32 ${y(age)}Q54 ${y(age) - 2.4} 78 ${y(age) + 0.8}`, 3.4, INK, 'class="newmark" pathLength="1"')
    + `<g class="pencil" style="--y:${y(age)}px"><path d="M0 0L5 -11L31 -37L38 -30L12 -4Z" fill="#5B83A8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M0 0L5 -11L12 -4Z" fill="#F1E2C6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>`, 'frame');
}

// ---- album: pencil doodles and the shapes behind frosted glass
const DOODLES = {
  arrive: 'M14 8H28L34 24H8ZM21 24V38M14 38H28M4 30L8 28M38 28L42 31',
  shoe: 'M4 28H42L36 38H11ZM22 28V6M24 8C32 12 35 18 35 24H24M3 43C8 40 12 46 17 43S26 46 31 43S38 46 43 43',
  fernside: 'M13 5C21 5 23 17 14 18S4 6 13 5M14 18L18 42M18 41L26 39M16 32L23 30',
  radiator_s: 'M7 32C4 20 6 12 11 10L20 12C22 20 27 22 36 24C42 26 42 32 40 34H8ZM20 14L15 17M23 19L18 22',
  toosmall_g: 'M7 32C4 20 6 12 11 10L20 12C22 20 27 22 36 24C42 26 42 32 40 34H8ZM15 22C20 16 26 18 30 22',
  star: 'M23 5L28 17L41 18L31 26L34 39L23 32L12 39L15 26L5 18L18 17Z',
  bird: 'M4 28C8 14 24 14 28 22L38 14C40 28 32 38 20 37C12 37 6 34 4 28ZM14 24V25M18 37V44M24 36V43M4 28L-1 30',
  leaf: 'M8 40C4 20 18 6 40 6C42 26 30 40 12 36M8 42C14 30 22 20 32 14',
};
export function doodle(id, i) { const d = DOODLES[id] || DOODLES[['star', 'bird', 'leaf'][i % 3]]; return svg('-3 0 50 48', line(d, 2, '#5C4638'), 'doodle'); }

function person(x, h, o = {}) { // feet at y 214
  const y = 214 - h, w = h * 0.17, r = h * 0.085, a = o.arm || [0.9, 0.62], b = o.arm2 || [-0.9, 0.62];
  const arm = ([dx, dy]) => `<path d="M${x + Math.sign(dx) * w * 0.55} ${y + h * 0.27}Q${x + dx * w * 1.1} ${y + h * 0.36} ${x + dx * w * 1.25} ${y + h * dy}" fill="none" stroke="${SHADE}" stroke-width="${h * 0.062}" stroke-linecap="round"/>`;
  return `<g><ellipse cx="${x + (o.lean || 0)}" cy="${y + r * 1.25}" rx="${r}" ry="${r * 1.25}"/><path d="M${x - w * 0.62} ${y + h * 0.27}Q${x} ${y + h * 0.15} ${x + w * 0.62} ${y + h * 0.27}L${x + w * 0.72} ${y + h * 0.6}H${x - w * 0.72}Z"/>
  <path d="M${x - w * 0.66} ${y + h * 0.56}H${x - w * 0.02}L${x - w * 0.16} 214H${x - w * 0.62}ZM${x + w * 0.02} ${y + h * 0.56}H${x + w * 0.68}L${x + w * 0.62} 214H${x + w * 0.16}Z"/>${arm(a)}${arm(b)}</g>`;
}
const SHAPES = [
  [/boat/i, `<path d="M150 30H286V138H150Z" fill="none" stroke="${SHADE}" stroke-width="7"/><path d="M184 112H254L244 128H194ZM210 112V88H232V112M218 88V72H226V88"/>${person(92, 176, { lean: -5 })}${person(38, 146)}`],
  [/suitcase/i, `${person(132, 170, { arm: [1.5, 0.52] })}<path d="M156 118H232V178H156Z"/><path d="M180 118V104H208V118" fill="none" stroke="${SHADE}" stroke-width="7"/><path d="M34 214V52H84" fill="none" stroke="${SHADE}" stroke-width="7"/>`],
  [/key|door/i, `<path d="M156 24H262V214H156Z" fill="none" stroke="${SHADE}" stroke-width="9"/><path d="M168 36H214V202H168Z" opacity=".35"/><circle cx="172" cy="124" r="7"/>${person(98, 164, { arm: [2, 0.42] })}`],
  [/dare/i, `<path d="M0 214V150H120V214Z"/><g transform="translate(0 -64)">${person(88, 118, { arm: [1.6, 0.1], arm2: [-1.6, 0.14] })}</g>${person(236, 132, { arm2: [-2.3, 0.2] })}`],
  [/need/i, `${person(110, 160, { arm: [2.2, 0.46], lean: 5 })}<path d="M190 214C184 176 196 150 214 150C234 150 246 178 244 214Z"/><circle cx="212" cy="138" r="16"/><path d="M198 172Q182 158 164 146" fill="none" stroke="${SHADE}" stroke-width="10" stroke-linecap="round"/>`],
  [/hide/i, `${person(112, 158, { arm: [1.7, 0.5], lean: -4 })}<path d="M140 118H176V146H140Z"/><path d="M158 118V146M140 130H176" stroke="#C9D8D6" stroke-width="4"/>${person(238, 138)}`],
];
export function frosted(text) {
  const hit = SHAPES.find(([re]) => re.test(text));
  return svg('0 0 300 220', `<g fill="${SHADE}">${hit ? hit[1] : person(150, 160)}</g>`, 'shape');
}

// ---- the globe's cards: one home in each country at dusk, in a round frame (120 x 120)
const LIT = '#FFC869', SKY = { us: ['#7E6A86', '#F2B27C'], it: ['#8A6A80', '#F4A878'], jp: ['#77708F', '#EDB0A0'], uk: ['#5E6480', '#D99A7C'] };
const lit = (x, y, w, h, cross = true) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${LIT}" stroke="${INK}" stroke-width="2"/>` + (cross ? line(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`, 1.4) : '');
const box = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
const HOME = {
  // wooden house, wide porch, screen door, pole and wires
  us: line('M0 33Q50 45 120 26M0 40Q50 52 120 33', 1.2, '#4A3A44') + line('M103 20V96M96 27H110', 3, '#4A3A44') + shape('M22 54L56 27L90 54Z', '#5F6E66') + box(66, 28, 8, 14, '#8F4636') + box(26, 54, 60, 40, '#B7C3BD') + line('M27 61H85M27 68H85', 1, '#8FA09A') + lit(49, 37, 14, 12)
    + shape('M16 66L24 57H88L96 66Z', '#6B7A72') + lit(32, 72, 17, 14) + box(56, 70, 13, 24, '#3F6A45') + lit(58, 73, 9, 8, false) + line('M20 66V94M44 66V72M74 66V94M92 66V94', 3, '#F2E8D8') + line('M74 86H92M78 86V94M83 86V94M88 86V94', 1.8, '#F2E8D8') + box(14, 94, 84, 6, '#94826F'),
  // tall plaster house, shutters, clay roof, washing over the street, a scooter
  it: box(76, 34, 40, 72, '#C98A62') + lit(88, 48, 11, 15) + shape('M22 32L48 19L80 32Z', '#B4552F') + box(26, 32, 50, 72, '#E3B07E') + [[33, 41], [57, 41], [33, 65]].map(([x, y]) => lit(x, y, 11, 15) + box(x - 5, y, 5, 15, '#5D7350') + box(x + 11, y, 5, 15, '#5D7350')).join('')
    + shape('M54 104V80Q61 69 68 80V104Z', '#7A4A34') + line('M53 63H73M55 63V70M61 63V70M67 63V70M72 63V70M53 70H73', 1.6) + line('M76 71Q94 80 116 69', 1.4) + shape('M82 74H90V84H82Z', '#F1E2C6', 1.4) + shape('M94 76H100L102 88H93Z', '#B4552F', 1.4) + shape('M105 73H112V82H105Z', '#8FA9C4', 1.4)
    + `<g transform="translate(14 2)"><circle cx="20" cy="101" r="4.4" fill="#5E5048" stroke="${INK}" stroke-width="2.4"/><circle cx="38" cy="101" r="4.4" fill="#5E5048" stroke="${INK}" stroke-width="2.4"/>${line('M20 100L17 86H13M20 97H31L34 90H42', 3.4, '#8FB3B4')}</g>`,
  // two floors under tiled roofs, paper screens, a step, wires
  jp: line('M0 26Q60 42 120 22M0 33Q60 49 120 29', 1.2, '#4A4058') + line('M14 14V100M6 22H22M8 29H20', 3, '#4A4058') + box(42, 42, 48, 20, '#D9C6A6') + lit(50, 46, 32, 12, false) + line('M58 46V58M66 46V58M74 46V58M50 52H82', 1.3) + shape('M32 43Q42 38 48 27H84Q90 38 100 43Z', '#4A5670') + line('M44 38H88M49 32H83', 1.2, '#7C8AA6')
    + box(32, 68, 70, 30, '#A07C60') + shape('M22 69Q32 65 36 58H96Q100 65 112 69Z', '#4A5670') + line('M36 64H99', 1.2, '#7C8AA6') + lit(38, 73, 36, 25, false) + line('M47 73V98M56 73V98M65 73V98M38 81H74M38 89H74', 1.3) + box(80, 74, 15, 24, '#6F4A34') + shape('M79 74H96V82L91 81L87.500 83L84 81L79 82Z', '#C8553A', 1.6) + box(76, 98, 23, 5, '#8D8A86') + shape('M104 98C98 88 106 78 110 82C118 82 118 94 113 98Z', '#4E6B4A'),
  // a brick terrace over a shop with its lamp on
  uk: box(-4, 40, 34, 66, '#8E5A4A') + box(90, 40, 34, 66, '#96604E') + lit(8, 52, 11, 14) + shape('M22 42L60 16L98 42Z', '#5A5560') + box(76, 16, 10, 20, '#8F4636') + line('M79 16V11M83 16V11', 2.4, '#C98A62') + box(26, 42, 68, 64, '#A5614D') + shape('M38 47H66V67H38Z', '#F4E9DA') + lit(41, 50, 22, 14) + lit(73, 50, 12, 15)
    + box(26, 72, 68, 7, '#C9A46A') + line('M34 75.500H86', 1.6, INK, 'stroke-dasharray="6 3"') + lit(32, 82, 34, 18, false) + line('M49 82V100', 1.6) + box(72, 82, 14, 24, '#3F625E') + lit(75, 85, 8, 8, false) + line('M38 98H46M53 98H60', 2.6, '#7B4526'),
};
let homes = 0; // every picture needs its own ids: a hidden one would blank the rest
export function home(id) {
  const [a, b] = SKY[id] || SKY.uk, key = HOME[id] ? id : 'uk', n = 'ui-home-' + homes++;
  return svg('0 0 120 120', `<defs><linearGradient id="${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".8" stop-color="${b}"/></linearGradient><clipPath id="${n}-c"><circle cx="60" cy="60" r="56"/></clipPath></defs><g clip-path="url(#${n}-c)"><path d="M0 0H120V120H0Z" fill="url(#${n})"/><path d="M0 100Q60 96 120 100V120H0Z" fill="#5E5048"/>${HOME[key]}</g>
    <circle cx="60" cy="60" r="56" fill="none" stroke="#C9A24A" stroke-width="6"/><circle cx="60" cy="60" r="59" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="60" cy="60" r="53" fill="none" stroke="${INK}" stroke-width="1.6"/>`);
}

// ---- birthdays: which way a reason moved you
export const nudge = up => icon(shape(up ? 'M12 4L20 13H15.4V20H8.6V13H4Z' : 'M12 20L4 11H8.600V4H15.400V11H20Z', up ? '#D9705E' : '#D8D4D0', 2));

// ---- album end: what somebody wanted, came true or put away (100 x 80)
const TIED = line('M20 46C40 40 62 52 82 44M50 28C48 40 54 54 50 68M50 46C42 36 36 40 50 46C64 36 66 42 50 46', 2.2, '#8A3B22');
const WANT = {
  w_stall: ['M18 34H82L76 20H24ZM22 34V70M78 34V70M22 52H78V70H22ZM32 34Q36 42 40 34Q46 42 50 34Q56 42 60 34Q66 42 70 34M34 52C32 44 42 44 42 52M54 52C54 42 66 44 64 52', 'M16 44H84V52H16ZM26 52V62M74 52V62M28 44V34H38V44M46 44V30H58V44M64 44V36H74V44'],
  w_exam: ['M20 16H80V66H20ZM27 23H73V59H27ZM36 34H64M36 42H64M42 50H50M60 52L58 62L62 59L66 62L64 52', 'M24 62H78V52H24ZM28 52H74V42H28ZM22 42H70V32H22Z'],
  w_song: ['M50 14C58 14 59 28 50 28S42 14 50 14M46 28H54L52 46H48ZM50 46V68M38 70H62M16 26L26 32M84 26L74 32M18 54L28 50M82 54L72 50', 'M22 36C34 28 66 28 78 36C84 46 84 58 78 66C64 72 36 72 22 66C16 56 16 46 22 36M36 42L40 50L48 51L42 56L44 64L36 60'],
  w_sister: ['M20 14H80V68H20ZM38 32C44 32 44 42 38 42S32 32 38 32M61 30C67 30 67 41 61 41S55 30 61 30M28 62C28 48 46 46 49 56C52 45 70 44 73 62', 'M18 26H82V64H18ZM18 26L50 48L82 26'],
  w_garden: ['M34 54H66L62 72H38ZM50 54C48 42 52 34 50 26M50 44C40 44 34 38 34 32C44 32 50 36 50 44M50 38C58 38 66 32 66 26C56 26 50 30 50 38M50 26C42 22 44 10 50 14C56 10 58 22 50 26M38 62H62', 'M32 44H68L63 70H37ZM29 36H71V44H29Z'],
  w_drive: ['M14 56C14 46 20 44 28 43L38 28H62L74 43C84 44 88 48 87 57H14ZM30 57C30 66 42 66 42 57M62 57C62 66 74 66 74 57M50 28V43M30 43H72', 'M30 18H64V56H30ZM36 18V56M44 30H57M44 37H57M22 62H78M28 62V74M72 62V74'],
};
// What the house leaves for you at a birthday: a covered plate, a spoon like a medal, a folded blanket.
export const houseSign = about => svg('0 0 64 64', {
  kind: shape('M6 46C16 52 48 52 58 46L54 51C44 56 20 56 10 51Z', '#C9D6D2') + shape('M12 45C12 27 22 18 32 18S52 27 52 45C42 49 22 49 12 45Z', '#E9C77B') + shape('M28 17C28 11 36 11 36 17Z', '#D9705E') + line('M22 34C24 28 27 25 31 24', 2.4, '#FFF3D6'),
  silly: line('M32 4V8M24 6L30 18M40 6L34 18', 4, '#D9705E') + shape('M32 16C39 16 41 23 39 29C38 32 35 33 34 36L35 57C35 61 29 61 29 57L30 36C29 33 26 32 25 29C23 23 25 16 32 16Z', '#C4CBD0') + line('M29 22C28 25 28 27 30 29', 2.2, '#FFFFFF'),
  worn: shape('M8 40C8 34 14 32 20 32H48C54 32 57 36 57 42V50C57 54 54 55 50 55H14C10 55 8 53 8 49Z', '#7E9FA0') + shape('M10 30C10 24 14 22 20 22H46C52 22 55 25 55 30C55 34 52 35 48 35H16C12 35 10 33 10 30Z', '#A9C6D6') + line('M14 45H52M18 28H46', 2.4, '#FFF3D6') + line('M16 55V59M24 55V59M32 55V59M40 55V59M48 55V59', 2.4, '#7E9FA0'),
}[about] || '');
export function want(id, state) {
  const [yes, no] = WANT[id] || WANT.w_garden, won = state === 'true';
  return svg('0 0 100 80', (won ? '<ellipse cx="50" cy="42" rx="50" ry="38" fill="#FFB45A" opacity=".38"/>' : '') + line(won ? yes : no, 2.6, '#5C4638') + (won ? line('M8 20L12 26M92 20L88 26M50 2V7', 2.4, '#C77A2B') : id === 'w_exam' || id === 'w_sister' ? TIED : ''), 'wanted');
}

// ---- the choice you did not make: you, small, with that object, as a shadow on the wall (300 x 220, feet at 196)
const S = SHADE, hole = '#D98B45', blob = (d, more = '') => `<path d="${d}" fill="${S}" stroke="${S}" stroke-width="3" stroke-linejoin="round" ${more}/>`, stroke = (d, w = 7, c = S) => line(d, w, c);
const you = (x, k = 1.15, flip) => `<g transform="translate(${flip ? x + 80 * k : x} ${196 - 95 * k}) scale(${flip ? -k : k} ${k})">${toddler(S, '')}</g>`;
const big = (x, h, o) => `<g fill="${S}" transform="translate(0 -18)">${person(x, h, o)}</g>`;
const TURNED = {
  ring: { a: you(88) + blob('M170 148L182 124L193 129L182 154Z') + stroke('M200 118Q210 124 206 136M210 108Q226 120 219 142', 5), b: you(56) + blob('M150 196C142 170 154 158 190 160C232 156 246 168 240 196Z') + blob('M196 162L204 136L217 140L210 164Z') + stroke('M224 128Q234 134 230 146', 5) },
  finger: { a: you(54) + stroke('M124 172L156 158', 9) + big(226, 128, { arm: [1.2, .5], arm2: [-1.3, .45] }) + stroke('M206 82L190 192', 6) + blob('M180 180H202L206 196H176Z'), b: you(96) + stroke('M150 146Q170 152 140 158', 10) + blob('M202 196L206 176L218 184L226 170L234 196Z') + blob('M252 196L256 184L270 196Z') + blob('M54 196L62 180L76 196Z') },
  tin: { a: you(48) + blob('M136 152H284V166H136ZM144 166H154V196H144ZM268 166H278V196H268Z') + blob('M142 152C160 132 200 142 280 140V152Z') + blob('M164 176H196V196H164Z'), b: you(54) + blob('M126 146H156V168H126ZM123 140H159V146H123Z') + big(214, 172, { arm2: [-1.9, .5], lean: -5 }) },
  note: { a: you(62) + blob('M142 118H286V134H142ZM156 134H276V148H156ZM264 148H278V196H264ZM158 148H168V196H158ZM206 80H262L258 118H210Z') + [176, 190, 204, 218, 232, 246, 260].map(x => stroke(`M${x} 136V146`, 3, hole)).join(''), b: you(104, 1) + blob('M66 194V172Q120 160 176 172L238 178V194Z', 'transform="translate(0 2)"') + stroke('M132 176Q146 164 158 176', 5, hole) },
  tree: { a: you(40, .95) + blob('M186 196C196 160 190 130 176 108L190 102L204 124L208 88H222L220 126L240 100L250 108C230 134 226 160 238 196Z') + blob('M150 104C120 96 126 60 152 62C150 28 200 16 214 36C240 14 282 36 270 62C298 72 288 108 258 106C236 120 176 122 150 104Z'), b: you(54) + stroke('M128 172L152 126', 6) + blob('M118 176L132 180L124 197L112 190Z') + blob('M176 158H284V168H176ZM184 168H194V196H184ZM266 168H276V196H266ZM176 132H284V142H176Z') + stroke('M188 132V160M272 132V160', 6) },
  clock: { a: you(62) + blob('M176 196V80Q176 44 210 40Q244 44 244 80V196Z') + `<circle cx="210" cy="78" r="21" fill="${hole}"/>` + stroke('M210 78V64M210 78L220 84', 4) + `<path d="M196 116H224V178H196Z" fill="${hole}"/>` + stroke('M210 116V156', 4) + `<circle cx="210" cy="160" r="9" fill="${S}"/>`, b: you(94) + stroke('M124 138Q100 128 112 112M158 144Q184 126 166 112', 10) + `<path d="M206 196V80Q206 46 238 44Q270 46 270 80V196" fill="none" stroke="${S}" stroke-width="4" stroke-dasharray="10 8"/>` },
};
export function turned({ shape: id, branch } = {}) {
  return svg('0 0 300 220', `<defs><radialGradient id="ui-turned" cx=".45" cy=".5" r=".75"><stop offset="0" stop-color="#FFC06A"/><stop offset=".55" stop-color="#E08F48"/><stop offset="1" stop-color="#8A4A34"/></radialGradient></defs><path d="M0 0H300V220H0Z" fill="url(#ui-turned)"/><path d="M0 197H300V220H0Z" fill="#6F4030"/><path d="M0 196H300" stroke="#5C2A1A" stroke-width="3"/><g class="cast" opacity=".88">${TURNED[id]?.[branch] || you(105)}</g>`, 'turned');
}
