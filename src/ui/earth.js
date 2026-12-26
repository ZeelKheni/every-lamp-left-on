// The lamp globe's cloth: land as rounded felt patches, true in place and drawn by hand here. No borders. Pure data and geometry.
const RAD = Math.PI / 180;
const LAND = [
  // North America, Greenland, two northern islands, Cuba
  '-168 66,-156 71,-130 70,-115 68,-96 69,-95 59,-85 56,-80 51,-78 60,-72 62,-64 58,-55 52,-66 49,-60 46,-70 43,-75 37,-81 31,-79.500 24,-83 29,-90 30,-97 27,-98 19,-91 18,-86 22,-87 16,-82 11,-77 9,-83 7,-93 14,-105 19,-110 24,-114 31,-121 35,-125 42,-125 49,-134 56,-146 61,-158 56,-166 54,-159 60,-167 62',
  '-73 78,-55 83,-28 84,-18 76,-23 70,-40 65,-44 59,-52 64,-55 70,-62 76', '-88 74,-76 74,-62 66,-68 62,-76 65,-88 70', '-120 74,-100 74,-101 68,-118 68', '-86 23,-74 21,-74 19,-84 21',
  // South America
  '-79 8,-72 13,-61 11,-50 5,-43 -2,-34 -6,-38 -14,-40 -22,-48 -27,-56 -37,-64 -41,-67 -50,-66 -56,-75 -53,-74 -40,-72 -28,-70 -18,-77 -13,-82 -5,-80 2',
  // Africa, Madagascar
  '-6 36,10 38,20 31,33 32,37 22,43 11,52 12.500,47 3,40 -4,41 -15,35 -22,32 -30,20 -36,16 -30,11 -17,13 -8,8 0,9 4,-4 5,-12 7,-18 15,-17 22,-10 31', '49 -11,51 -16,47 -27,43 -24,44 -15',
  // Europe and Asia
  '-10 44,-9 36,-1 36,3 42,9 45,11 42,16 37,19 40,13 44,14 46,19 42,21 37,24 36,26 41,27 36,36 36,34 30,43 12,53 15,60 22,56 26,50 26,49 30,57 26,67 25,72 20,77 6,80 15,88 22,93 21,97 16,98 7,104 0,102 9,101 13,105 8,110 13,107 20,114 22,121 27,123 32,119 36,121 41,126 39,126 34,130 35,128 40,136 44,142 53,137 55,150 60,155 50,163 58,171 60,179 61,191 66,180 70,160 71,140 74,112 76,100 79,80 74,68 69,55 70,44 68,40 64,28 72,16 70,9 63,4 60,8 57,13 55,17 61,22 67,25 65,20 60,30 60,21 57,14 53,10 54,10 58,7 53,1 51,-6 48.500,-1 46,-1 44',
  // Britain, Ireland, Iceland
  '-6 49.500,2 50.500,1 53.500,-1 58.500,-6 59.500,-7 56,-4 54,-6 52', '-11 51,-5.500 51.500,-5.500 56,-10 55', '-25 65,-18 67.500,-12 65,-19 62.500',
  // Japan, in two pieces
  '128.500 31,132 32,136 33,141 35,143 40,140 42,136 37.500,131 36', '139 41.500,147 43,142 47',
  // the islands on the way south, then Australia and New Zealand
  '119 19,123 18,128 6,121 7', '108 1,113 4,117 8,120 5,116 -5,109 -4', '94 6,99 4,107 -5,104 -7,97 0', '104 -6,115 -7,115 -9.500,105 -8.500', '119 2,126 2,123 -6,119 -5', '130 0,141 -2,152 -10,146 -11,137 -9,132 -5',
  '113 -21,122 -17,130 -11,136 -11,140 -18,142 -9,147 -19,154 -26,150 -38,144 -40,138 -34,131 -31,118 -36,114 -34', '172 -33,180 -38,176 -42,168 -48,165 -46,171 -41',
];
const ICE = [70, 69, 67, 66, 66, 67, 71, 78, 76, 73, 72, 75];

const soften = p => p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]]; });
export const point = ([lon, lat]) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];

// Each patch: its edge, and the whip stitches that hold it on (pairs of outer and inner ends), every 4.6 degrees.
function patch(edge, small) {
  const stitches = [], n = edge.length;
  let area = 0; edge.forEach((a, i) => { const b = edge[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; });
  const side = Math.sign(area), gap = small ? 4 : 4.6;
  let rest = gap / 2;
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % n], c = Math.max(.15, Math.cos(a[1] * RAD)), dx = (b[0] - a[0]) * c, dy = b[1] - a[1], long = Math.hypot(dx, dy);
    if (long > 60 || long < 1e-6) return;
    while (rest < long) {
      const k = rest / long, at = [a[0] + (b[0] - a[0]) * k, a[1] + dy * k], nx = -dy / long * side / c, ny = dx / long * side;
      stitches.push([[at[0] - nx * .5, at[1] - ny * .5], [at[0] + nx * 1.9, at[1] + ny * 1.9]]); rest += gap;
    }
    rest -= long;
  });
  return { flat: edge, edge: edge.map(point), stitchesFlat: stitches, stitches: stitches.map(s => s.map(point)) };
}
export const patches = LAND.map(t => { const p = t.split(',').map(x => x.split(' ').map(Number)); return patch(soften(soften(p)), p.length < 13); });
{ // the ice at the bottom goes all the way round
  const ring = Array.from({ length: 72 }, (_, i) => { const k = i / 6, a = ICE[Math.floor(k)], b = ICE[(Math.floor(k) + 1) % 12], e = k % 1; return [i * 5 - 180, -(a + (b - a) * e * e * (3 - 2 * e))]; });
  const s = ring.map(([lon, lat]) => [[lon, lat + .5], [lon, lat - 1.9]]);
  patches.push({ flat: [...ring, [180, ring[0][1]], [180, -90], [-180, -90]], edge: ring.map(point), stitchesFlat: s, stitches: s.map(x => x.map(point)) });
}
export const seams = Array.from({ length: 12 }, (_, i) => Array.from({ length: 25 }, (_, j) => point([i * 30, -84 + j * 7])));
// Where each country's window hangs: [longitude, latitude]. The two in Europe lean apart so a finger can tell them.
export const PLACES = { us: [-92, 40], uk: [-5, 57], it: [14, 40], jp: [138, 36.5] };
