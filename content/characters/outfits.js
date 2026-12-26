// Clothes as data: two home outfits per body, one coat, and your first day, for each country.
// Ordinary present-day clothes. Nothing here knows about skin, home, money or family shape.
// Top colours come in threes (cs), so two neighbours in the same outfit do not match. `extra` is only a suggestion: a look can say otherwise.
// Indoors: Japan socks (shoes stay on the entry step), Italy slippers, US socks or trainers. Outdoor shoes belong to the coat.
// To confirm with a reader from each country: US shoes indoors; the blue school smock in Italy; cover colour and shorts on the first day in Japan.
export const YOURS = '#E0A526'; // mustard: only `you` may wear it
export const TWIN = '#6F7FC0';  // your twin's colour: far from mustard in hue and in brightness, also for colour-blind players

const sock = c => ({ kind: 'socks', c }), slip = c => ({ kind: 'slippers', c }), train = c => ({ kind: 'trainers', c }), boot = c => ({ kind: 'boots', c }), shoes = c => ({ kind: 'shoes', c });
const jeans = { kind: 'trousers', c: '#4F6580' };

export const outfits = {
  us: {
    small: { home: [
      { top: { kind: 'hoodie', cs: ['#A8564A', '#5E8078', '#8A7396'] }, bottom: jeans, feet: sock('#D9CDB8') },
      { top: { kind: 'shirt', pat: 'check', roll: true, cs: ['#5F7FA0', '#A4604C', '#6F8A62'], c2: '#D9CDB8' }, bottom: { kind: 'trousers', c: '#5C5148' }, feet: train('#7F93A0') } ],
      coat: { kind: 'puffer', cs: ['#4A6478', '#8C4A44', '#5B7058'], feet: boot('#6B4A3C') } },
    tall: { home: [
      { top: { kind: 'tee', pat: 'band', cs: ['#5E7F6E', '#94504A', '#4F6B8A'] }, bottom: jeans, feet: train('#8B8F92') },
      { top: { kind: 'jumper', cs: ['#8C4F46', '#55708A', '#6E7D5C'] }, bottom: { kind: 'trousers', c: '#6A5F52' }, feet: sock('#8D9AA0') } ],
      coat: { kind: 'puffer', cs: ['#3F5566', '#6A5A48', '#6B4350'], feet: boot('#5C4438') } },
    round: { home: [
      { top: { kind: 'vest', cs: ['#6E7F62', '#8A5A4C', '#5D7490'], c2: '#DCD3C2' }, bottom: { kind: 'trousers', c: '#5B6068' }, feet: slip('#7A4B5A') },
      { top: { kind: 'shirt', pat: 'check', cs: ['#8E5A52', '#54758A', '#7C7A5A'], c2: '#CDBBA2' }, bottom: { kind: 'trousers', c: '#5C5148' }, feet: train('#8B8F92') } ],
      coat: { kind: 'rain', cs: ['#6B7A66', '#5A6C84', '#7E6A5C'], feet: shoes('#5C4438') } },
    kid: { home: [
      { top: { kind: 'tee', pat: 'stripes', cs: ['#5F8FA8', '#B5605A', '#6F9470'], c2: '#E6DCC8' }, bottom: jeans, feet: train('#B25B50') },
      { top: { kind: 'hoodie', cs: ['#7A9A6E', '#8878A8', '#B06A56'] }, bottom: { kind: 'shorts', c: '#5B6472' }, feet: sock('#E6DCC8') } ],
      coat: { kind: 'puffer', cs: ['#4F86A0', '#B0524C', '#77609A'], feet: boot('#5A6072') } },
    you: { home: [
      { top: { kind: 'tee', pat: 'sun', cs: [YOURS], c2: '#F1E2C6' }, bottom: jeans, feet: sock('#D9CDB8') },
      { top: { kind: 'tee', pat: 'stripes', cs: ['#D9CDB8'], c2: '#7F9DAE' }, bottom: { kind: 'dungarees', c: YOURS }, feet: sock('#A85C4A') } ],
      coat: { kind: 'puffer', cs: [YOURS], feet: boot('#5A6072') },
      first: { kind: 'backpack', top: { kind: 'tee', pat: 'stripes', c: '#D9CDB8', c2: '#A8564A' }, bottom: jeans, feet: train('#A8564A'), bag: YOURS } },
  },
  it: {
    small: { home: [
      { top: { kind: 'tunic', pat: 'dots', cs: ['#6F8468', '#A8604E', '#5E7A90'], c2: '#E6DCC8' }, bottom: { kind: 'trousers', c: '#4E4A50' }, feet: slip('#A8604E') },
      { top: { kind: 'jumper', cs: ['#D3C6AE', '#8F5A62', '#64808A'] }, bottom: { kind: 'skirt', c: '#6B5A50', tights: '#4A4650' }, feet: slip('#6E7D5C') } ],
      coat: { kind: 'wool', cs: ['#8A6A52', '#56687A', '#6E4A50'], c2: '#C9BBA2', feet: boot('#4E3830') } },
    tall: { home: [
      { top: { kind: 'shirt', roll: true, cs: ['#C9D2D2', '#8FA3B0', '#C4A08C'] }, bottom: { kind: 'trousers', c: '#4C5666' }, feet: slip('#5C5148') },
      { top: { kind: 'cardigan', cs: ['#7A6A52', '#4F6B72', '#7E4C48'], c2: '#E0D6C4' }, bottom: { kind: 'trousers', c: '#59564E' }, feet: slip('#4F6B72') } ],
      coat: { kind: 'wool', cs: ['#4A5260', '#6A5848', '#4E5C4E'], c2: '#A8766A', feet: shoes('#5C4030') } },
    round: { home: [
      { top: { kind: 'cardigan', cs: ['#8C5A50', '#5F7686', '#6F7A58'], c2: '#DCD3C2' }, bottom: { kind: 'skirt', c: '#5A5660', tights: '#8A7A6C' }, feet: slip('#7A4B5A') },
      { top: { kind: 'vest', cs: ['#5E6F5A', '#7C5A4C', '#5A6478'], c2: '#CBD2D0' }, bottom: { kind: 'trousers', c: '#5C5148' }, feet: slip('#6B4A3C') } ],
      coat: { kind: 'wool', cs: ['#6A5E54', '#50606A', '#74505A'], c2: '#8D9AA0', feet: shoes('#4A3830') } },
    kid: { home: [
      { top: { kind: 'jumper', pat: 'band', cs: ['#5A7A94', '#A85E50', '#64856A'], c2: '#E6DCC8' }, bottom: jeans, feet: slip('#A85E50') },
      { top: { kind: 'shirt', cs: ['#B9C8CC', '#D0A898', '#A9BC9E'] }, bottom: { kind: 'skirt', c: '#54657C', tights: '#D9CDB8' }, feet: slip('#64856A') } ],
      coat: { kind: 'puffer', cs: ['#6E7F58', '#9C4F4A', '#4E6A86'], feet: train('#8B8F92') } },
    you: { home: [
      { top: { kind: 'jumper', cs: [YOURS] }, bottom: { kind: 'trousers', c: '#6B7F8C' }, feet: sock('#C98A6A') },
      { top: { kind: 'shirt', cs: ['#D6DCD8'] }, bottom: { kind: 'dungarees', c: YOURS }, feet: sock('#7E9A84') } ],
      coat: { kind: 'puffer', cs: [YOURS], feet: boot('#7A5040') },
      first: { kind: 'smock', c: '#4F6E9C', bottom: jeans, feet: train('#B9BDB4'), bag: YOURS } },
  },
  jp: {
    small: { home: [
      { top: { kind: 'cardigan', cs: ['#7E8FA0', '#A8746A', '#7C8A6C'], c2: '#E6DCC8' }, bottom: { kind: 'skirt', c: '#4E5668', tights: '#5A5458' }, feet: sock('#C9BFAE') },
      { top: { kind: 'jumper', pat: 'stripes', cs: ['#D9CFBC', '#C3CDCE', '#D2B8A6'], c2: '#4F6480' }, bottom: { kind: 'trousers', c: '#6A665E' }, feet: sock('#7F93A0') } ],
      coat: { kind: 'puffer', cs: ['#7A7468', '#4C5E74', '#8A5E58'], feet: shoes('#5C4A40') } },
    tall: { home: [
      { top: { kind: 'jumper', cs: ['#55657A', '#76705E', '#7C5450'] }, bottom: { kind: 'trousers', c: '#8A7E6A' }, feet: sock('#5A6470') },
      { top: { kind: 'tee', cs: ['#D5CEBF', '#6C8490', '#7B8A70'] }, bottom: { kind: 'trousers', c: '#4A5262' }, feet: sock('#8D9AA0') } ],
      coat: { kind: 'puffer', cs: ['#39465A', '#5C5C50', '#5A4048'], feet: train('#8B8F92') } },
    round: { home: [
      { top: { kind: 'vest', cs: ['#7C6A7E', '#5F7A78', '#8A6650'], c2: '#DAD2C4' }, bottom: { kind: 'trousers', c: '#5E5A58' }, feet: sock('#B9AE9C') },
      { top: { kind: 'tunic', pat: 'dots', cs: ['#5A6A88', '#87605C', '#66785C'], c2: '#D9CDB8' }, bottom: { kind: 'trousers', c: '#6A625A' }, feet: sock('#8A7F78') } ],
      coat: { kind: 'rain', cs: ['#6E7488', '#7C6A58', '#5E7468'], feet: shoes('#54463E') } },
    kid: { home: [
      { top: { kind: 'tee', pat: 'band', cs: ['#CFC8B8', '#6E93A6', '#B8766A'], c2: '#506A88' }, bottom: { kind: 'shorts', c: '#4E586A' }, feet: sock('#E6DCC8') },
      { top: { kind: 'hoodie', cs: ['#6C86A0', '#9A6A78', '#738C74'] }, bottom: { kind: 'trousers', c: '#6A665E' }, feet: sock('#B9BDB4') } ],
      coat: { kind: 'puffer', cs: ['#4A6890', '#A4564C', '#5C7A66'], feet: train('#8B8F92') } },
    you: { home: [
      { top: { kind: 'jumper', pat: 'band', cs: [YOURS], c2: '#F1E2C6' }, bottom: { kind: 'shorts', c: '#5A6A80' }, feet: sock('#E6DCC8') },
      { top: { kind: 'tee', cs: ['#CBD4D4'] }, bottom: { kind: 'dungarees', c: YOURS }, feet: sock('#6C86A0') } ],
      coat: { kind: 'rain', cs: [YOURS], feet: boot('#B4584A') },
      first: { kind: 'smart', c: '#44506A', bottom: { kind: 'shorts', c: '#5A6072' }, feet: shoes('#4A3830'), bag: '#8A3F3A', cover: YOURS } },
  },
};
