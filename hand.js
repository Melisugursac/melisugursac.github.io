/* The hero: a mossy golden hand with flowers growing out of its palm, in one loop.
   idea     guides, then the sculpture, drawn in pencil
   product  colour rises through it: gold, moss, and the first flowers
   people   the hand and the flowers move, then the hand sinks through the page and the drawing starts again
   Everything on screen is worked out from the time alone, so any moment can be shown by calling draw(time).
   js/vendor/three.min.js holds only the parts of three.js 0.187.0 that this file uses. */
import * as THREE from './js/vendor/three.min.js';

const { sin, cos, exp, PI, min, max, abs, hypot, floor } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* ---------- Times, in seconds ---------- */
export const TIMES = {
  idea: 0, product: 6.4, people: 12.2, end: 21.6,
  // the moment each word shows when the loop is paused
  still: { idea: 6.2, product: 12, people: 15.2 },
};
const GUIDES = [0.15, 1.9];
const DRAW = [1.2, 5.4];
const COLOUR = [6.4, 9.4];
const FLOWERS = [8.4, 12.4];
const MOVE = [10.5, 13]; // the movement comes in
const DOWN = [18.2, 21];

const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const part = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const outCubic = (x) => 1 - (1 - x) ** 3;
const spring = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - exp(-6.5 * x) * cos(9 * x) * (1 - x));

/* The same "random" numbers on every visit, so it is always the same sculpture */
let state = 11;
const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
const about = (x) => (rnd() * 2 - 1) * x;
const lattice = (x, y, z) => { const h = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - floor(h); };
const noise = (x, y, z) => {
  const [i, j, k] = [floor(x), floor(y), floor(z)];
  const [u, v, w] = [smooth(x - i), smooth(y - j), smooth(z - k)];
  const row = (b, c) => mix(lattice(i, j + b, k + c), lattice(i + 1, j + b, k + c), u);
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w);
};

const KIND = { hand: 0, moss: 1, stem: 2, daisy: 3, cream: 4, pink: 5, eye: 6, bud: 7, wing: 8, guide: 9 };

/* ---------- Shapes ----------
   Every vertex carries: along (0 to 1 from the root end of its part), kind (which material), birth (when a tube
   reaches that point) and centre (the axis of the tube, where unborn points wait). */
class Shape {
  constructor() { this.p = []; this.a = []; this.c = []; this.i = []; }
  vertex(p, along, kind, birth = -1, centre = p) {
    this.p.push(p.x, p.y, p.z); this.a.push(along, kind, birth); this.c.push(centre.x, centre.y, centre.z);
    return this.p.length / 3 - 1;
  }
  /* A closed skin over rings of points; both ends are capped */
  skin(rings, n) {
    for (let r = 0; r < rings.length - 1; r++) for (let k = 0; k < n; k++) {
      const a = rings[r] + k; const b = rings[r] + (k + 1) % n;
      const c = rings[r + 1] + k; const d = rings[r + 1] + (k + 1) % n;
      this.i.push(a, b, c, b, d, c);
    }
    // the caps get their own points, so the side stays round right up to the end
    [rings[0], rings[rings.length - 1]].forEach((from, end) => {
      const c = this.p.length / 3;
      for (let k = 0; k < n; k++) [[this.p, 3], [this.a, 3], [this.c, 3]].forEach(([list, w]) => { for (let j = 0; j < w; j++) list.push(list[(from + k) * w + j]); });
      for (let k = 1; k < n - 1; k++) this.i.push(c, c + k + (end ? 0 : 1), c + k + (end ? 1 : 0));
    });
  }
  tube(at, radius, steps, n, kind, { birth = () => -1, along = (s) => s, origin = V() } = {}) {
    const rings = [];
    const up = V(0.13, 0.2, 1).normalize();
    for (let r = 0; r <= steps; r++) {
      const s = r / steps;
      const c = at(s);
      const t = at(min(1, s + 0.01)).sub(at(max(0, s - 0.01))).normalize();
      const x = V().crossVectors(up, t).normalize();
      const y = V().crossVectors(t, x);
      const rad = radius(s);
      c.sub(origin);
      rings.push(this.p.length / 3);
      for (let k = 0; k < n; k++) {
        const g = (k / n) * PI * 2;
        this.vertex(c.clone().addScaledVector(x, cos(g) * rad).addScaledVector(y, sin(g) * rad), along(s), kind, birth(s), c);
      }
    }
    this.skin(rings, n);
    return this;
  }
  /* A petal: a flattened tube, wide in the middle, with a hollow along its length */
  blade(length, width, thick, hollow, kind, steps = 22, n = 14) {
    const rings = [];
    for (let r = 0; r <= steps; r++) {
      const s = 1 - (1 - r / steps) ** 1.7; // more rings near the tip, where it turns fastest
      const w = width(s);
      rings.push(this.p.length / 3);
      for (let k = 0; k < n; k++) {
        const g = (k / n) * PI * 2;
        const y = cos(g);
        const z = sin(g) * thick * (0.35 + 0.65 * sin(PI * clamp(s * 0.9 + 0.08))) + hollow * y * y * w;
        this.vertex(V(s * length, y * w, z), s, kind);
      }
    }
    this.skin(rings, n);
    return this;
  }
  ball(centre, rx, ry, rz, kind, along = 0.5, n = 14, m = 10) {
    const rings = [];
    for (let r = 0; r <= m; r++) {
      const v = -PI / 2 + PI * clamp(r / m, 0.015, 0.985);
      rings.push(this.p.length / 3);
      for (let k = 0; k < n; k++) {
        const g = -(k / n) * PI * 2;
        this.vertex(V(centre.x + sin(v) * rx, centre.y + cos(v) * cos(g) * ry, centre.z + cos(v) * sin(g) * rz), along, kind);
      }
    }
    this.skin(rings, n);
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(this.a), 3));
    g.setAttribute('aCentre', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    g.setIndex(this.i);
    g.computeVertexNormals();
    return g;
  }
}


/* ---------- The hand ----------
   Bones first: 0 the arm, 1 the palm, then three for each finger. Each bone runs along its own x; z is the side
   of the palm. The skin is a surface at a set distance round them, and follows them when they move. */
const FINGERS = [ // where the knuckle is (along, across), turn, thickness, lengths, bend at rest
  { at: [1.3, -0.46], turn: 0.3, r: 0.158, len: [0.66, 0.42, 0.31], bend: [0.10, 0.30, 0.20] },
  { at: [1.36, -0.14], turn: 0.07, r: 0.166, len: [0.72, 0.48, 0.33], bend: [0.20, 0.34, 0.24] },
  { at: [1.29, 0.15], turn: -0.17, r: 0.156, len: [0.67, 0.45, 0.32], bend: [0.32, 0.42, 0.28] },
  { at: [1.1, 0.45], turn: -0.45, r: 0.134, len: [0.5, 0.33, 0.27], bend: [0.46, 0.48, 0.30] },
];
const THUMB = { at: [0.3, -0.36, 0.08], turn: 1.12, lift: 0.36, r: 0.185, len: [0.56, 0.44, 0.34], bend: [0, 0.16, 0.24] };
const ARM = { foot: V(0.78, -0.25, 0), wrist: V(0.62, 1.08, 0) };
const BONES = 17;

const PALM = (() => { // the palm looks up, to the right, and a little at you
  const d = V(-0.56, 0.83, 0.0).normalize();
  const n0 = V(0.83, 0.56, 0).normalize();
  const n = n0.multiplyScalar(cos(0.86)).add(V(0, 0, sin(0.86)));
  n.addScaledVector(d, -n.dot(d)).normalize();
  return new THREE.Matrix4().makeBasis(d, V().crossVectors(n, d), n);
})();

function bones(out, { curl = [0, 0, 0, 0], thumb = 0, nod = 0, tilt = 0, roll = 0, sway = 0 } = {}) {
  const m = new THREE.Matrix4(); const e = new THREE.Euler();
  const turn = (x, y, z) => m.makeRotationFromEuler(e.set(x, y, z));
  // the arm swings on its foot
  const root = new THREE.Matrix4().makeTranslation(ARM.foot.x, 0, 0).multiply(turn(0, 0, sway)).multiply(new THREE.Matrix4().makeTranslation(-ARM.foot.x, 0, 0));
  out[0].copy(root);
  out[1].copy(root).multiply(new THREE.Matrix4().makeTranslation(ARM.wrist.x, ARM.wrist.y, ARM.wrist.z)).multiply(PALM).multiply(turn(roll, -nod, tilt));
  FINGERS.forEach((f, i) => {
    let b = 2 + i * 3;
    out[b].copy(out[1]).multiply(m.makeTranslation(f.at[0], f.at[1], 0.02)).multiply(turn(0, 0, -f.turn)).multiply(turn(0, -(f.bend[0] + curl[i] * 0.8), 0));
    for (let k = 1; k < 3; k++, b++) out[b + 1].copy(out[b]).multiply(m.makeTranslation(f.len[k - 1], 0, 0)).multiply(turn(0, -(f.bend[k] + curl[i] * (k === 1 ? 1 : 0.6)), 0));
  });
  const T = THUMB;
  out[14].copy(out[1]).multiply(m.makeTranslation(...T.at)).multiply(turn(0, 0, -T.turn)).multiply(turn(0, -(T.lift + thumb * 0.5), 0));
  out[15].copy(out[14]).multiply(m.makeTranslation(T.len[0], 0, 0)).multiply(turn(0, 0, T.bend[1] * 2.2 + thumb)).multiply(turn(0, -0.1, 0));
  out[16].copy(out[15]).multiply(m.makeTranslation(T.len[1], 0, 0)).multiply(turn(0, 0, T.bend[2] + thumb * 0.7));
  return out;
}
const skeleton = () => Array.from({ length: BONES }, () => new THREE.Matrix4());
const REST = bones(skeleton());
const UNDO = REST.map((m) => m.clone().invert());
const spot = (bone, x, y = 0, z = 0) => V(x, y, z).applyMatrix4(REST[bone]);

/* Capsules, thinner at one end: [bone, from, to, radius, radius] */
const FLESH = (() => {
  const list = [];
  const add = (bone, a, b, r0, r1) => list.push({ bone, a, ab: b.clone().sub(a), l2: b.distanceToSquared(a), r0, r1, group: bone < 2 ? 0 : floor((bone - 2) / 3) + 1 });
  // arm: wide and flat, spreading where it meets the page
  [-0.15, 0.15].forEach((o) => {
    const side = V().setFromMatrixColumn(PALM, 1).multiplyScalar(o);
    add(0, ARM.foot.clone().add(side), ARM.wrist.clone().add(side), 0.4, 0.25);
  });
  add(0, V(0.42, -0.3, 0.12), V(1.16, -0.34, 0.05), 0.42, 0.5);
  add(0, V(0.9, -0.34, 0.3), V(1.5, -0.42, 0.1), 0.42, 0.46);
  add(0, V(0.2, -0.36, -0.1), V(0.5, -0.3, 0.3), 0.4, 0.4);
  // palm: one long pad to each finger, and the two thick pads by the wrist
  FINGERS.forEach((f, i) => add(1, spot(1, 0.05, f.at[1] * 0.62, -0.02), spot(1, f.at[0] - 0.04, f.at[1], -0.01), 0.27, f.r * 1.22 + (i === 3 ? 0.02 : 0)));
  add(1, spot(1, 0.22, 0.3, 0.07), spot(1, 0.8, 0.42, 0.05), 0.23, 0.18);
  add(1, spot(1, 0.2, -0.24, 0.09), spot(1, 0.62, -0.42, 0.13), 0.25, 0.2);
  FINGERS.forEach((f, i) => f.len.forEach((l, k) => {
    const b = 2 + i * 3 + k; const r = f.r * [1.04, 0.95, 0.87][k];
    add(b, spot(b, 0), spot(b, l * 0.5), r, r * 0.92);
    add(b, spot(b, l * 0.5), spot(b, k === 2 ? l * 0.82 : l), r * 0.92, k === 2 ? r * 0.86 : f.r * [0.98, 0.9][k]);
    if (k < 2) add(b, spot(b, l * 0.3, 0, r * 0.18), spot(b, l * 0.66, 0, r * 0.18), r * 0.9, r * 0.88); // the soft side
  }));
  THUMB.len.forEach((l, k) => {
    const b = 14 + k; const r = THUMB.r * [1.2, 0.98, 0.92][k];
    add(b, spot(b, 0), spot(b, k === 2 ? l * 0.8 : l), r, THUMB.r * [0.98, 0.9, 0.76][k]);
  });
  return list;
})();
const toFlesh = (c, x, y, z) => {
  const [px, py, pz] = [x - c.a.x, y - c.a.y, z - c.a.z];
  const h = clamp((px * c.ab.x + py * c.ab.y + pz * c.ab.z) / c.l2);
  return hypot(px - c.ab.x * h, py - c.ab.y * h, pz - c.ab.z * h) - mix(c.r0, c.r1, h);
};
const blend = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const near = new Float32Array(6);
const distance = (x, y, z) => {
  near.fill(9);
  for (let i = 0; i < FLESH.length; i++) {
    const c = FLESH[i];
    near[c.group] = blend(near[c.group], toFlesh(c, x, y, z), c.group ? 0.045 : 0.2);
  }
  let d = 9;
  for (let g = 1; g < 6; g++) d = blend(d, near[g], 0.02); // fingers don't melt into each other
  return blend(d, near[0], 0.17);
};

/* The surface where the distance is zero, as a net of small squares */
function skin() {
  const C = 0.043;
  const from = [-1.75, -0.2, -1.2]; const N = [80, 104, 66];
  const [nx, ny, nz] = N;
  const id = (i, j, k) => i + nx * (j + ny * k);
  const field = new Float32Array(nx * ny * nz).fill(1);
  const B = 6; // whole blocks far from the hand are skipped
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const mid = distance(from[0] + (i + B / 2) * C, from[1] + (j + B / 2) * C, from[2] + (k + B / 2) * C);
    const far = abs(mid) > C * B * 1.05;
    for (let c = k; c < min(nz, k + B); c++) for (let b = j; b < min(ny, j + B); b++) for (let a = i; a < min(nx, i + B); a++) {
      field[id(a, b, c)] = far ? mid : distance(from[0] + a * C, from[1] + b * C, from[2] + c * C);
    }
  }
  const points = []; const index = []; const at = new Int32Array(nx * ny * nz).fill(-1);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let x = 0; let y = 0; let z = 0; let n = 0;
    const f = (a, b, c) => field[id(i + a, j + b, k + c)];
    const cross = (a, b, c, d, e, g) => {
      const p = f(a, b, c); const q = f(d, e, g);
      if ((p < 0) === (q < 0)) return;
      const h = p / (p - q);
      x += a + (d - a) * h; y += b + (e - b) * h; z += c + (g - c) * h; n++;
    };
    for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) { cross(0, u, v, 1, u, v); cross(u, 0, v, u, 1, v); cross(u, v, 0, u, v, 1); }
    if (!n) continue;
    at[id(i, j, k)] = points.length;
    points.push(V(from[0] + (i + x / n) * C, from[1] + (j + y / n) * C, from[2] + (k + z / n) * C));
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = field[id(i, j, k)] < 0;
    const quad = (o, a, b, c, d) => { if (s === o) return; if (s) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c); };
    quad(field[id(i + 1, j, k)] < 0, at[id(i, j - 1, k - 1)], at[id(i, j, k - 1)], at[id(i, j, k)], at[id(i, j - 1, k)]);
    quad(field[id(i, j + 1, k)] < 0, at[id(i - 1, j, k - 1)], at[id(i - 1, j, k)], at[id(i, j, k)], at[id(i, j, k - 1)]);
    quad(field[id(i, j, k + 1)] < 0, at[id(i - 1, j - 1, k)], at[id(i, j - 1, k)], at[id(i, j, k)], at[id(i - 1, j, k)]);
  }
  const E = 0.012;
  const normals = points.map((p) => V(
    distance(p.x + E, p.y, p.z) - distance(p.x - E, p.y, p.z),
    distance(p.x, p.y + E, p.z) - distance(p.x, p.y - E, p.z),
    distance(p.x, p.y, p.z + E) - distance(p.x, p.y, p.z - E)).normalize());
  // which bones each point follows, and how mossy it is: thick on the arm, thin towards the fingertips
  const parent = (b) => (b === 0 ? 0 : b === 1 ? 0 : (b - 2) % 3 === 0 ? 1 : b - 1);
  const tone = [];
  const follow = points.map((p) => {
    const d = new Float32Array(BONES).fill(9);
    FLESH.forEach((c) => { d[c.bone] = min(d[c.bone], toFlesh(c, p.x, p.y, p.z)); });
    let a = 0; for (let b = 1; b < BONES; b++) if (d[b] < d[a]) a = b;
    let o = parent(a);
    for (let b = 1; b < BONES; b++) if (parent(b) === a && d[b] < d[o]) o = b;
    const w = 1 / (1 + exp(-(d[o] - d[a]) / 0.045));
    const joint = a < 2 ? 0 : (a - 2) % 3;
    const cover = a === 0 ? 0.9 : a === 1 ? 0.64 : [0.36, 0.14, 0][joint] + (a > 13 ? -0.1 : 0);
    const patch = noise(p.x * 2.3 + 9, p.y * 2.3, p.z * 2.3) * 0.7 + noise(p.x * 6, p.y * 6, p.z * 6 + 4) * 0.3;
    // each finger is an object of its own further out, so its outline is drawn where it crosses another
    const q = a < 2 ? 0 : clamp(V().copy(p).applyMatrix4(UNDO[a]).x / 0.5 + joint * 1.2 - 0.15);
    tone.push(0.3 + (a < 2 ? 0 : floor((a - 2) / 3) * 0.11 + 0.09) * q);
    return [a, o, w, smooth(clamp((cover + (patch - 0.5) * 1.5 - 0.36) / 0.22))];
  });
  return { points, normals, follow, index, tone };
}

/* ---------- Shaders ---------- */
const U = {
  uBones: { value: skeleton() }, // from the resting hand to the hand now
  uDraw: { value: 0 },   // how far up the pencil has got
  uGuide: { value: 0 },
  uColour: { value: 0 }, // how far up the colour has climbed
  uWind: { value: 0 },
};

const MOVE_POINT = `
  attribute vec3 aPart;
  varying vec3 vShape;
  varying vec3 vPart;
  varying float vHigh, vMoss, vFar, vId;
  uniform mat4 uBones[${BONES}];
  uniform float uDraw, uColour, uWind, uGuide;
  mat4 follow(vec4 f) { return uBones[int(f.x + .5)] * f.z + uBones[int(f.y + .5)] * (1.0 - f.z); }
  float wave(vec3 p) { return sin(p.x * 9.0 + p.y * 4.0) * sin(p.y * 11.0 - p.z * 5.0) * sin(p.z * 10.0 + p.x * 3.0); }
  vec3 gNormal;
  #if defined(HAND)
    attribute vec4 aFollow;
    vec3 movePoint() {
      vMoss = aFollow.w; vFar = position.y / 3.9; vId = aPart.x; vShape = position;
      vec3 p = position + normal * vMoss * (.045 + .05 * wave(position * .62));
      mat4 m = follow(aFollow);
      gNormal = normalize(mat3(m) * normal);
      return (m * vec4(p, 1.0)).xyz;
    }
  #elif defined(MOSS)
    attribute vec3 aRoot, aOut; attribute vec4 aFollow, aRand; // turn, size, lean, seed
    vec3 movePoint() {
      vMoss = 1.0; vFar = aRoot.y / 3.9; vId = .335; vShape = aRoot + position * .3;
      float grown = smoothstep(.0, .16, uColour - vFar - aRand.w * .07);
      if (aRand.w < .014) grown = max(grown, .85 * step(vFar, uDraw)); // a few tufts are in the drawing
      vec3 t = normalize(cross(aOut, vec3(.31, .22, .92))), b = cross(aOut, t);
      float c = cos(aRand.x), s = sin(aRand.x);
      vec3 x = t * c + b * s, y = b * c - t * s;
      vec3 z = normalize(aOut + (x * .8 + y * .3) * aRand.z);
      float up = position.z;
      vec3 p = (x * position.x + y * position.y) + z * up;
      p.y -= up * up * .38; // the tips hang
      p.x += up * up * .16 * sin(uWind * 2.1 + aRoot.x * 2.6 + aRoot.y * 1.7);
      p = aRoot + aOut * (.03 + .05 * wave(aRoot * .62)) + p * aRand.y * grown;
      mat4 m = follow(aFollow);
      gNormal = normalize(mat3(m) * normalize(aOut * 1.1 + x * normal.x * .55 + z * normal.z * .3 + vec3(0., .15, 0.)));
      return (m * vec4(p, 1.0)).xyz;
    }
  #elif defined(STEM)
    attribute vec4 aFrom, aBy, aTo; // three points of a curve, with thickness, growth, seed
    vec3 movePoint() {
      vMoss = 0.0; vFar = -9.0; vId = .2 + .7 * aTo.w; vShape = position;
      float s = aPart.x * aBy.w;
      vec3 c = mix(mix(aFrom.xyz, aBy.xyz, s), mix(aBy.xyz, aTo.xyz, s), s);
      vec3 d = normalize(mix(aBy.xyz - aFrom.xyz, aTo.xyz - aBy.xyz, s) + 1e-5);
      vec3 x = normalize(cross(d, vec3(.2, .1, 1.0))), y = cross(d, x);
      gNormal = x * normal.x + y * normal.y;
      return c + (x * position.x + y * position.y) * aFrom.w * mix(1.25, .8, aPart.x) * smoothstep(0., .02, aBy.w);
    }
  #elif defined(GUIDE)
    attribute vec3 aCentre;
    vec3 movePoint() {
      vMoss = 0.0; vFar = -9.0; vId = .95; vShape = position; gNormal = normal;
      return mix(aCentre, position, smoothstep(0.0, .02, uGuide - aPart.z));
    }
  #else
    attribute vec4 aBend, aInfo; // angle at the base, curl, -, roll · id
    vec3 movePoint() {
      vMoss = 0.0; vFar = -9.0; vId = aInfo.x; vShape = position;
      vec3 p = position; vec3 nn = normal;
      float k = abs(aBend.y) < 1e-3 ? 1e-3 : aBend.y, a = aBend.x, b = a + k * p.x;
      p.z += (sin(p.x * 9.0 + aInfo.x * 50.0) * .35 + .3 * sin(aInfo.x * 90.0)) * p.y * .5;
      float cb = cos(b), sb = sin(b);
      gNormal = vec3(cb * nn.x - sb * nn.z, nn.y, sb * nn.x + cb * nn.z);
      return vec3((sb - sin(a)) / k - p.z * sb, p.y, (cos(a) - cb) / k + p.z * cb);
    }
  #endif`;

const POINT = `
  vec3 transformed = movePoint();
  vPart = aPart;
  #ifdef USE_INSTANCING
    vHigh = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;
  #else
    vHigh = (modelMatrix * vec4(transformed, 1.0)).y;
  #endif`;

const SURFACE = `
  layout(location = 1) out highp vec4 gInfo; // normal, id, how much of a sketch it still is
  uniform float uColour, uDraw;
  varying vec3 vShape;
  varying vec3 vPart;
  varying float vHigh, vMoss, vFar, vId;
  float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  vec3 srgb(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }
  float gWet, gMetal, gRelief, gGlow;
  void paint(out vec3 plant, out vec3 metal, out float shine) {
    float k = vPart.y, s = vPart.x;
    float drift = (noise(vShape * 5.0) - .5) * .16;
    gRelief = 0.0; gGlow = .05; shine = .75;
    metal = vec3(.86, .60, .20); plant = metal; gMetal = 0.0;
    gWet = smoothstep(.0, .05, uColour - vFar - drift);
    if (k < .5) { // the hand: gold leaf, and earth where the moss sits
      float worn = noise(vShape * 7.0), fine = noise(vShape * 42.0);
      plant = mix(srgb(52., 62., 26.), srgb(92., 104., 38.), fine);
      float bare = 1.0 - smoothstep(.12, .5, vMoss + (fine - .5) * .3);
      metal = mix(vec3(.90, .64, .22), vec3(.70, .46, .13), worn);
      gRelief = (worn * .012 + fine * .0022) * bare; shine = .85;
      gMetal = gWet * bare;
    } else if (k < 1.5) { // moss
      float tone = noise(vShape * 2.4 + 3.0), tone2 = noise(vShape * 9.0);
      plant = mix(srgb(58., 88., 30.), srgb(146., 170., 56.), smoothstep(.2, .85, tone * .7 + tone2 * .3));
      plant = mix(plant, srgb(204., 198., 96.), smoothstep(.62, .95, tone2 * .6 + noise(vShape * 23.) * .4) * .7);
      plant *= mix(.34, 1.3, s); gGlow = .16 * s; shine = .9;
    } else if (k < 2.5) { plant = mix(srgb(70., 104., 40.), srgb(128., 156., 70.), s); gGlow = .08;
    } else if (k < 3.5) { // daisy
      float ribs = sin(vShape.y * 95.0) * .5 + .5;
      plant = mix(srgb(222., 224., 190.), srgb(246., 245., 240.), smoothstep(.0, .4, s)) * (.90 + .10 * ribs);
      gRelief = ribs * .0016; gGlow = .15;
    } else if (k < 4.5) { plant = mix(srgb(196., 204., 96.), srgb(246., 238., 176.), smoothstep(.0, .6, s)); gGlow = .15;
    } else if (k < 5.5) { plant = mix(srgb(188., 78., 84.), srgb(240., 170., 160.), smoothstep(.1, .9, s)); gGlow = .12;
    } else if (k < 6.5) { // the yellow middle
      float dots = noise(vShape * 90.0);
      plant = mix(srgb(168., 112., 14.), srgb(246., 200., 52.), dots); gRelief = dots * .009;
    } else if (k < 7.5) { plant = mix(srgb(86., 80., 34.), srgb(150., 128., 58.), noise(vShape * 70.0)); gRelief = noise(vShape * 70.0) * .008;
    } else if (k < 8.5) { // butterfly
      float edge = smoothstep(.62, .95, s);
      plant = mix(srgb(90., 196., 70.), srgb(24., 84., 34.), edge); gGlow = .3; shine = .5;
    }
    float rim = gWet * (1.0 - smoothstep(.02, .13, uColour - vFar - drift));
    plant *= 1.0 - .25 * rim;
  }`;

const RELIEF = `
  {
    vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
    float hx = dFdx(gRelief), hy = dFdy(gRelief);
    vec3 r1 = cross(py, normal), r2 = cross(normal, px);
    float det = dot(px, r1);
    float strength = gWet * (1.0 - .86 * gMetal);
    normal = normalize(abs(det) * normal - sign(det) * (hx * r1 + hy * r2) * strength);
  }`;

const patch = (m, whole) => {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${MOVE_POINT}`).replace('#include <begin_vertex>', POINT);
    if (!whole) {
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHigh, vFar; uniform float uDraw;')
        .replace('#include <map_fragment>', 'if (vHigh < 0.0 || vFar > uDraw) discard;');
      return;
    }
    // the point is moved first, because its normal comes out of the same sum
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'movePoint(); vec3 objectNormal = gNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${SURFACE}`)
      .replace('#include <color_fragment>', `
        float ahead = uDraw - vFar - (noise(vShape * 3.0) - .5) * .12;
        if (vHigh < 0.0 || ahead < 0.0) discard;
        if (vPart.y > 8.5 && uDraw > vHigh / 3.9 - .02) discard; // a guide goes when the drawing reaches it
        vec3 plant, metal; float shine;
        paint(plant, metal, shine);
        diffuseColor.rgb = mix(mix(vec3(.80), plant, gWet), metal, gMetal);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(1.0, shine, gWet), .30, gMetal);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${RELIEF}`)
      // light passes through petals and moss
      .replace('#include <emissivemap_fragment>', `
        totalEmissiveRadiance += plant * gWet * (1.0 - gMetal) * gGlow * (.4 + 1.6 * pow(max(dot(-normal, vec3(-.42, .58, .70)), 0.0), 1.2));`)
      .replace('#include <dithering_fragment>', `
        gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(1.5)); // or a bright glint eats the soft edge next to it
        if (vPart.y > 8.5) { gl_FragColor.rgb = vec3(.13); gWet = 1.0; } // pencil guides
        gInfo = vec4(normal.xy * .5 + .5, vId, (1.0 - gWet) * smoothstep(.0, .14, ahead));`);
  };
  return m;
};
const surface = (kind) => patch(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, defines: { STANDARD: '', [kind]: '' } }), true);
const shade = (kind) => patch(Object.assign(new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), { defines: { [kind]: '' } }), false);

/* The last pass puts the picture on the page. Where the hand is still a sketch it draws pencil lines
   along the edges of the model and hatches its shaded side; where colour has arrived it shows the render. */
const PAGE = `
  uniform sampler2D tColour, tInfo;
  uniform vec2 uSize; // in pixels
  uniform float uPx, uBeat, uShadow, uAll; // uAll: the whole picture is still a drawing
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  vec2 wobble(vec2 css, float n) {
    return (vec2(noise(css * .035 + n * 13.7), noise(css * .035 + 40. + n * 7.1)) - .5) * 4.2
         + (vec2(noise(css * .2 + n * 3.), noise(css * .2 + 9. + n * 5.)) - .5) * .9;
  }
  float line(vec2 css, float n, float w) {
    vec2 at = (css + wobble(css, n)) * uPx / uSize;
    vec2 e = w * uPx / uSize;
    vec4 c = texture2D(tInfo, at), l = texture2D(tInfo, at - vec2(e.x, 0)), r = texture2D(tInfo, at + vec2(e.x, 0)),
         d = texture2D(tInfo, at - vec2(0, e.y)), u = texture2D(tInfo, at + vec2(0, e.y));
    float sk = max(c.a, max(max(l.a, r.a), max(d.a, u.a)));
    float id = max(abs(l.b - r.b), abs(u.b - d.b)) + max(abs(c.b - l.b), abs(c.b - u.b));
    float nr = length(l.rg - r.rg) + length(u.rg - d.rg);
    return sk * max(smoothstep(.02, .09, id), .75 * smoothstep(.34, .8, nr));
  }
  vec3 neutral(vec3 c) { // Khronos PBR Neutral: keeps the colours as they were picked
    float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o;
    float p = max(c.r, max(c.g, c.b)); if (p < .76) return c;
    float n = 1. - .0576 / (p + .24 - .76); c *= n / p;
    return mix(vec3(n), c, 1. / (.15 * (p - n) + 1.));
  }
  void main() {
    vec2 css = vUv * uSize / uPx;
    vec4 c = texture2D(tColour, vUv), info = texture2D(tInfo, vUv);
    float solid = step(.05, info.b) * c.a;
    vec3 col = c.a > .001 ? c.rgb / c.a : vec3(0);
    float sk = clamp(info.a / max(c.a, .001), 0., 1.) * step(.05, info.b);
    float drawn = sk; sk = max(sk, uAll * solid * step(info.b, .93)); // .95 is a guide line
    float lum = dot(col, vec3(.3, .6, .1));

    vec3 seen = pow(neutral(max(col, 0.)), vec3(1. / 2.2));

    // pencil
    float grain = .62 + .55 * noise(css * 1.35);
    float ink = max(line(css, uBeat, .62), .55 * line(css, uBeat + 31., .5)) * (.75 + .4 * noise(css * .06 + uBeat));
    vec2 h = css + wobble(css, uBeat + 5.) * .6;
    float stripes = smoothstep(.55, .95, sin((h.x + h.y * .72) * 1.12) * .5 + .5);
    float cross_ = smoothstep(.6, .95, sin((h.x * .5 - h.y) * 1.2) * .5 + .5);
    float hatch = stripes * smoothstep(.50, .20, lum) * .62 + cross_ * smoothstep(.22, .08, lum) * .5;
    vec3 lead = vec3(.227, .22, .21);

    vec3 rgb = mix(seen, mix(vec3(1), lead, hatch * grain * mix(1., drawn, uAll)), sk) * solid;
    float a = solid;
    // the shadow on the page: hatched first, then soft
    if (info.b < .05) {
      float soft = c.a * .8;
      a = mix(soft, stripes * smoothstep(.05, .3, c.a) * .38 * grain, uShadow);
      rgb = vec3(.16, .13, .15) * a;
    }
    float i = clamp(ink * grain * 1.05, 0., .92);
    rgb = mix(rgb, lead, i); a = mix(a, 1., i);
    // nothing is ever cut by the edge of the canvas
    vec2 q = min(vUv, 1. - vUv);
    float fade = smoothstep(0., .07, q.x) * smoothstep(0., .05, q.y);
    gl_FragColor = vec4(rgb, a) * fade;
  }`;

/* A small photo studio for the metal to reflect: soft lamps and black flags */
function studio(renderer) {
  const room = new THREE.Scene();
  const box = (x, y, z, w, h, d, light) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(light, light, light * 1.02), side: THREE.DoubleSide }));
    b.position.set(x, y, z); b.lookAt(0, 0, 0); room.add(b);
  };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float h; void main(){ gl_FragColor = vec4(mix(vec3(.20,.19,.19), vec3(.62,.64,.68), smoothstep(-.5, .75, h)) * (.75 + .25 * sin(h * 9.)), 1.); }',
  })));
  box(-10, 9, 1.5, 5, 5, 0.1, 8); box(9, 3, 4, 2.4, 9, 0.1, 6); box(0, 11, -2, 9, 3, 0.1, 7); box(-10, -1, -3, 2, 8, 0.1, 3);
  box(3, 0.5, 11, 2.2, 7, 0.1, 0.01); box(-7, -3.5, 7, 4, 3, 0.1, 2.2); box(-1.5, -6, 9, 5, 1.6, 0.1, 0.01); box(10, -6, -4, 6, 4, 0.1, 0.02);
  const p = new THREE.PMREMGenerator(renderer);
  const map = p.fromScene(room, 0.012, 0.1, 60).texture;
  p.dispose();
  return map;
}

/* ---------- The sculpture ---------- */
export function createHand(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.75;
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 60);
  const sun = new THREE.DirectionalLight(0xfff1e2, 2.5);
  sun.position.set(-4.5, 8.5, 6);
  sun.target.position.set(0.2, 2.2, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 22 });
  sun.shadow.bias = -0.0022; sun.shadow.normalBias = 0.035; sun.shadow.radius = 5;
  const rear = new THREE.DirectionalLight(0xdfe8ff, 1.2);
  rear.position.set(5, 5, -6);
  scene.add(sun, sun.target, rear);

  const all = new THREE.Group();
  scene.add(all);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 9).rotateX(-PI / 2), new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.42 }));
  ground.receiveShadow = true;
  ground.material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vAt;\nvoid main() { vAt = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'layout(location = 1) out highp vec4 gInfo; varying vec2 vAt;\nvoid main() { gInfo = vec4(0.);')
      .replace('#include <fog_fragment>', 'gl_FragColor.a *= smoothstep(3.0, .1, length((vAt - vec2(.7, 0.)) * vec2(.85, 1.)));');
  };
  scene.add(ground);

  const add = (geometry, kind, count) => {
    const mesh = count ? new THREE.InstancedMesh(geometry, surface(kind), count) : new THREE.Mesh(geometry, surface(kind));
    mesh.customDepthMaterial = shade(kind);
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    all.add(mesh);
    return mesh;
  };
  const floats = (list, size) => new THREE.BufferAttribute(new Float32Array(list), size);
  const each = (list, size) => new THREE.InstancedBufferAttribute(new Float32Array(list), size);

  // the hand
  const { points, normals, follow, index, tone } = skin();
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', floats(points.flatMap((p) => [p.x, p.y, p.z]), 3));
  body.setAttribute('normal', floats(normals.flatMap((p) => [p.x, p.y, p.z]), 3));
  body.setAttribute('aFollow', floats(follow.flat(), 4));
  body.setAttribute('aPart', floats(points.flatMap((_, i) => [tone[i], KIND.hand, -1]), 3));
  body.setIndex(index);
  add(body, 'HAND');

  // moss: small sprigs, scattered evenly over the mossy part of the skin
  const moss = new THREE.InstancedBufferGeometry();
  {
    const leaf = []; const n = []; const p = []; const i = [];
    for (let k = 0; k < 4; k++) {
      const a = k * 1.7; const lean = 0.25 + 0.16 * k; const w = 0.13; const h = 1 - 0.16 * k;
      const [c, d] = [cos(a), sin(a)];
      const at = leaf.length / 3;
      [[-w * 0.5, 0], [w * 0.5, 0], [-w, 0.5], [w, 0.5], [0, 1]].forEach(([x, z]) => {
        const out = lean * z * z + 0.05;
        leaf.push(c * out - d * x, d * out + c * x, z * h);
        n.push(-c * 0.6, -d * 0.6, 0.6); p.push(z, KIND.moss, -1);
      });
      i.push(at, at + 1, at + 2, at + 1, at + 3, at + 2, at + 2, at + 3, at + 4);
    }
    moss.setAttribute('position', floats(leaf, 3)); moss.setAttribute('normal', floats(n, 3)); moss.setAttribute('aPart', floats(p, 3));
    moss.setIndex(i);
    const count = matchMedia('(max-width: 800px)').matches ? 13000 : 26000;
    const sum = []; let total = 0;
    const [ab, ac] = [V(), V()];
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, c] = [index[t], index[t + 1], index[t + 2]];
      const m = (follow[a][3] + follow[b][3] + follow[c][3]) / 3;
      if (m > 0.12 && points[a].y > -0.12) total += ab.subVectors(points[b], points[a]).cross(ac.subVectors(points[c], points[a])).length() * m;
      sum.push(total);
    }
    const root = []; const out = []; const bone = []; const rand = [];
    let t = 0;
    for (let k = 0; k < count; k++) {
      const goal = ((k + rnd()) / count) * total;
      while (sum[t] < goal && t < sum.length - 1) t++;
      const v = [index[t * 3], index[t * 3 + 1], index[t * 3 + 2]];
      let [x, y] = [rnd(), rnd()]; if (x + y > 1) { x = 1 - x; y = 1 - y; }
      const f = [1 - x - y, x, y];
      const mixed = (list) => v.reduce((o, i2, j) => o.addScaledVector(list[i2], f[j]), V());
      const at = mixed(points); const up = mixed(normals).normalize();
      root.push(at.x, at.y, at.z); out.push(up.x, up.y, up.z);
      const best = follow[v[0]]; bone.push(best[0], best[1], best[2], 1);
      const clump = noise(at.x * 4 + 2, at.y * 4, at.z * 4);
      rand.push(rnd() * 6.3, (0.06 + 0.1 * clump + 0.07 * rnd() ** 4) * (0.55 + 0.45 * best[3]), 0.25 + rnd() * 0.7, rnd());
    }
    moss.setAttribute('aRoot', each(root, 3)); moss.setAttribute('aOut', each(out, 3)); moss.setAttribute('aFollow', each(bone, 4)); moss.setAttribute('aRand', each(rand, 4));
    moss.instanceCount = count;
  }
  add(moss, 'MOSS');

  // the guides a drawing starts with: a line for every bone, a ring at every joint
  const guide = (() => {
    const s = new Shape();
    let when = 0;
    const stroke = (at, n, long) => { const w = when; s.tube(at, () => 0.0075, n, 5, KIND.guide, { birth: (u) => w + u * long }); when += long * 0.42; };
    const line = (a, b) => { const bow = V(about(0.03), about(0.03), 0); const over = b.clone().sub(a).multiplyScalar(0.07); stroke((u) => a.clone().sub(over).lerp(b.clone().add(over), u).add(V(bow.x * sin(u * PI), bow.y * sin(u * PI), bow.z)), 8, 0.12); };
    const ring = (c, r, squash = 1, lean = 0) => { const from = rnd() * 6; stroke((u) => { const g = from + u * 7.0; const x = cos(g) * r * (1 + 0.05 * u); const y = sin(g) * r * squash; return V(c.x + x * cos(lean) - y * sin(lean), c.y + x * sin(lean) + y * cos(lean), c.z); }, 36, 0.14); };
    line(ARM.foot.clone().setY(0), ARM.wrist); ring(ARM.wrist, 0.42, 0.7, 0.2);
    ring(spot(1, 0.68), 0.82, 0.66, 2.4);
    [0, 1, 2, 3].forEach((i) => {
      const f = FINGERS[i]; const b = 2 + i * 3;
      line(spot(1, 0), spot(b, 0));
      [0, 1, 2].forEach((k) => { ring(spot(b + k, 0), f.r * 1.05); line(spot(b + k, 0), spot(b + k, f.len[k])); });
    });
    [0, 1, 2].forEach((k) => { ring(spot(14 + k, 0), 0.18); line(spot(14 + k, 0), spot(14 + k, THUMB.len[k])); });
    return { geometry: s.build(), when };
  })();
  const guides = add(guide.geometry, 'GUIDE');
  guides.castShadow = guides.receiveShadow = false;

  /* Flowers. Each one is rooted in a point of the skin and moves with it */
  const FLOWERBED = [ // along the palm, across, kind, height, lean, size
    [0.66, 0.02, 'daisy', 1.42, 0.26, 1.08], [0.42, 0.12, 'daisy', 1.42, 0.5, 1.0], [0.3, -0.16, 'daisy', 2.1, 0.62, 0.86],
    [0.86, 0.14, 'daisy', 0.98, -0.12, 0.72], [0.14, -0.02, 'daisy', 1.9, 0.86, 0.94], [0.74, -0.2, 'cream', 2.35, 0.2, 0.7],
    [0.9, 0.24, 'cream', 0.85, -0.2, 0.52], [0.5, -0.12, 'cream', 1.0, 0.24, 0.56], [0.3, 0.1, 'cream', 0.95, 0.6, 0.5],
    [0.55, 0.36, 'pink', 0.42, 0.0, 0.62], [0.36, 0.4, 'pink', 0.4, 0.22, 0.66], [0.2, 0.36, 'pink', 0.46, 0.4, 0.58],
    [0.86, 0.42, 'pink', 0.4, -0.3, 0.6], [0.04, 0.26, 'pink', 0.38, 0.6, 0.52], [0.7, 0.24, 'pink', 0.55, -0.1, 0.5],
    [0.84, 0.0, 'bud', 2.0, -0.02, 1], [0.2, 0.12, 'bud', 1.2, 0.8, 0.8], [0.08, 0.06, 'bud', 1.3, 1.0, 0.8], [0.0, 0.2, 'bud', 0.95, 1.05, 0.75],
    [0.34, -0.2, 'bud', 1.75, 0.46, 0.85], [0.46, 0.0, 'bud', 1.3, 0.34, 0.7], [1.05, 0.2, 'bud', 0.95, -0.4, 0.7]];
  const PETALS = { daisy: 19, cream: 11, pink: 30, bud: 0 };
  const flowers = FLOWERBED.map(([along, across, kind, high, lean, size], i) => {
    // straight down onto the palm until it touches the skin
    let z = 0.8; let p = spot(1, along, across, z);
    while (z > -0.2 && distance(p.x, p.y, p.z) > -0.02) { z -= 0.01; p = spot(1, along, across, z); }
    return { p, kind, high, size, lean, bow: about(0.22), deep: about(0.3) + 0.12, id: rnd(), wait: (i * 0.618) % 1, beat: 0.8 + rnd() * 0.6, first: 0 };
  });
  const stalk = new Shape().tube((s) => V(0, 0, s), () => 1, 22, 7, KIND.stem).build();
  // the tube is drawn round z; the shader lays it along its curve
  const stems = new THREE.InstancedBufferGeometry();
  ['position', 'normal', 'aPart'].forEach((k) => stems.setAttribute(k, stalk.getAttribute(k)));
  stems.setIndex(stalk.getIndex());
  const curve = ['aFrom', 'aBy', 'aTo'].map((k) => { const a = each(new Array(flowers.length * 4).fill(0), 4); a.setUsage(THREE.DynamicDrawUsage); stems.setAttribute(k, a); return a; });
  stems.instanceCount = flowers.length;
  add(stems, 'STEM');

  const kits = [];
  const kit = (geometry, count) => {
    const mesh = add(geometry, 'PETAL', count);
    const bend = each(new Array(count * 4).fill(0), 4); bend.setUsage(THREE.DynamicDrawUsage); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aBend', bend);
    geometry.setAttribute('aInfo', each(Array.from({ length: count }, () => [0.1 + rnd() * 0.85, 0, 0, 0]).flat(), 4));
    const k = { mesh, bend, used: 0 };
    kits.push(k);
    return k;
  };
  const petal = (w, tip) => (s) => w * (0.42 + 0.58 * sin(PI * min(1, s * 0.72 + 0.08))) * (1 - s ** tip) ** 0.5 + 0.002;
  const many = (kind) => flowers.filter((f) => f.kind === kind).length * PETALS[kind];
  const heads = {
    daisy: kit(new Shape().blade(0.36, petal(0.058, 7), 0.007, 0.12, KIND.daisy, 12, 8).build(), many('daisy')),
    cream: kit(new Shape().blade(0.36, petal(0.085, 6), 0.007, 0.12, KIND.cream, 12, 8).build(), many('cream')),
    pink: kit(new Shape().blade(0.24, petal(0.022, 8), 0.006, 0.1, KIND.pink, 8, 6).build(), many('pink')),
  };
  const eyes = kit(new Shape().ball(V(0.03, 0, 0), 0.055, 0.105, 0.105, KIND.eye, 0.5, 18, 10).build(), flowers.filter((f) => f.kind !== 'bud').length);
  const buds = kit(new Shape().ball(V(0.02, 0, 0), 0.07, 0.05, 0.05, KIND.bud, 0.5, 12, 8).build(), flowers.length);

  // the butterfly: two wings, each a pair of rounded plates
  const wing = (() => {
    const s = new Shape();
    const lobe = (len, w, turn) => {
      const from = s.p.length;
      s.blade(len, (u) => w * sin(PI * min(1, u * 0.8 + 0.08)) ** 0.7 * (1 - u ** 6) ** 0.5 + 0.003, 0.004, 0, KIND.wing, 12, 8);
      for (let i = from; i < s.p.length; i += 3) { const [x, y] = [s.p[i], s.p[i + 1]]; s.p[i] = x * cos(turn) - y * sin(turn); s.p[i + 1] = x * sin(turn) + y * cos(turn); }
    };
    lobe(0.24, 0.085, 0.5); lobe(0.17, 0.075, -0.5);
    return kit(s.build(), 2);
  })();

  /* ---------- One moment ---------- */
  const now = skeleton();
  const m = new THREE.Matrix4(); const n = new THREE.Matrix4(); const head = new THREE.Matrix4();
  const q = new THREE.Quaternion(); const e = new THREE.Euler();
  const [A, B, C, dir] = [V(), V(), V(), V()]; const scl = V(); const Z = V(0, 0, 1);
  const put = (k, matrix, bend) => { k.mesh.setMatrixAt(k.used, matrix); k.bend.set(bend, k.used * 4); k.used++; };

  function pose(t) {
    const live = smooth(part(t, ...MOVE));
    const down = part(t, ...DOWN);
    const fold = smooth(part(t, DOWN[0] - 0.4, DOWN[0] + 1.3)); // it closes softly as it goes
    const w = t - MOVE[0];
    const wave = (i) => sin(w * 1.55 - i * 0.62);
    // the fingers open one after another, the wrist rolls, the arm leans with it
    bones(now, {
      curl: [0, 1, 2, 3].map((i) => live * (0.3 * wave(i) - 0.15) * (1 - fold) + fold * 0.75),
      thumb: live * 0.16 * sin(w * 1.55 - 2.6) * (1 - fold) + fold * 0.35,
      nod: live * 0.15 * sin(w * 0.78 + 0.4), tilt: live * 0.13 * sin(w * 0.78 - 0.8), roll: live * 0.2 * sin(w * 0.52), sway: live * 0.075 * sin(w * 0.78),
    });
    now.forEach((b, i) => U.uBones.value[i].multiplyMatrices(b, UNDO[i]));

    U.uGuide.value = t < GUIDES[0] ? -1 : part(t, ...GUIDES) * (guide.when + 0.2);
    guides.visible = t > GUIDES[0] && t < DRAW[1] + 0.3;
    U.uDraw.value = t < DRAW[0] ? -1 : t > DRAW[1] ? 9 : -0.1 + smooth(part(t, ...DRAW)) * 1.4;
    U.uColour.value = t < COLOUR[0] ? -1 : -0.12 + smooth(part(t, ...COLOUR)) * 1.5;
    U.uWind.value = t;

    // down to nothing: slow to let go, then steadily through the page
    all.position.x = -0.28;
    all.position.y = -5.4 * down * down * (1.9 - 0.9 * down);
    all.visible = t > GUIDES[0] && down < 1;

    kits.forEach((k) => { k.used = 0; });
    flowers.forEach((f, i) => {
      const from = FLOWERS[0] + f.wait * 1.9;
      const grown = outCubic(part(t, from, from + 1.7));
      const open = spring(part(t, from + 0.95, from + 2.1)) * (1 - 0.75 * fold);
      A.copy(f.p).applyMatrix4(U.uBones.value[1]);
      // heavier heads swing slower; they lag behind the hand
      const breeze = 0.045 * sin(t * 1.3 * f.beat + i) + live * (0.12 * sin(w * 1.55 - 0.9 - f.high * 0.5) + 0.05 * sin(w * 2.7 * f.beat + i * 2));
      const lean = f.lean + breeze * f.high * 0.7;
      C.set(sin(lean) * f.high, cos(lean * 0.8) * f.high, f.deep * f.high * 0.6 + breeze * 0.4).add(A);
      B.copy(A).lerp(C, 0.5); B.x += f.bow + lean * 0.16 * f.high; B.y -= 0.1 * f.high * abs(lean); // they lean out, then look for the light
      const thick = { daisy: 0.017, cream: 0.013, pink: 0.012, bud: 0.0105 }[f.kind];
      curve[0].set([A.x, A.y, A.z, thick], i * 4); curve[1].set([B.x, B.y, B.z, grown], i * 4); curve[2].set([C.x, C.y, C.z, f.id], i * 4);

      // the head sits where the stem ends now, looking along it and towards you
      const s = grown;
      const tip = V().copy(A).multiplyScalar((1 - s) ** 2).addScaledVector(B, 2 * s * (1 - s)).addScaledVector(C, s * s);
      dir.copy(B).sub(A).lerp(C.clone().sub(B), s).normalize();
      if (f.kind !== 'bud') dir.multiplyScalar(f.kind === 'pink' ? 0.75 : 0.5).add(V(sin(i * 2.4) * 0.35, 0.18, 0.85)).normalize();
      q.setFromUnitVectors(Z, dir);
      const size = max(0.0001, f.size * smooth(part(grown, 0.05, 0.75)));
      head.compose(tip, q, scl.setScalar(size));
      if (f.kind === 'bud') { put(buds, m.copy(head).multiply(n.makeRotationY(-PI / 2)), [0, 0, 0, 0]); return; }
      put(eyes, m.copy(head).multiply(n.makeRotationY(-PI / 2)).multiply(n.makeScale(f.kind === 'daisy' ? 1 : 0.55, f.kind === 'daisy' ? 1 : 0.55, f.kind === 'daisy' ? 1 : 0.55)), [0, 0, 0, 0]);
      const count = PETALS[f.kind];
      for (let k = 0; k < count; k++) {
        const row = f.kind === 'pink' ? k % 3 : k % 2;
        const jit = sin(k * 12.9 + i * 7.1);
        m.copy(head).multiply(n.makeRotationZ((k / count) * PI * 2 + jit * 0.07)).multiply(n.makeTranslation(f.kind === 'daisy' ? 0.07 : 0.035, 0, 0.004 * row));
        const g = 1 + jit * 0.08 - row * 0.07; m.multiply(n.makeScale(g, g, g));
        const flat = f.kind === 'pink' ? 0.12 + row * 0.42 : f.kind === 'cream' ? 0.36 : 0.06 + 0.07 * row + 0.12 * jit;
        put(heads[f.kind], m, [mix(1.45, flat, open), mix(1.2, f.kind === 'daisy' ? -0.55 : -0.9, open), 0, 0]);
      }
    });

    // the butterfly comes to look at the flowers, and leaves before the hand does
    const b = part(t, MOVE[0] + 0.6, DOWN[0] + 0.2);
    const g = b * PI * 2;
    const far = 1 - smooth(min(1, min(b, 1 - b) * 5));
    const wings = max(0.0001, 1 - far ** 3);
    A.set(1.35 + 0.55 * sin(g * 1.5) + far * 1.5, 3.95 + 0.35 * sin(g * 2 + 1) + 0.05 * sin(t * 9) + far * 0.9, 0.5 + 0.4 * cos(g));
    q.setFromEuler(e.set(-0.5, 0.35 + 0.4 * sin(g), 0.5 + 0.3 * sin(g * 1.5)));
    head.compose(A, q, scl.setScalar(b > 0 && b < 1 ? wings : 0.0001));
    const flap = 0.35 + 0.85 * abs(sin(t * 8.5));
    put(wing, m.copy(head), [flap, 0, 0, 0]);
    put(wing, m.copy(head).multiply(n.makeRotationZ(PI)).multiply(n.makeScale(1, -1, 1)), [flap, 0, 0, 0]);

    curve.forEach((a) => { a.needsUpdate = true; });
    kits.forEach((k) => { k.mesh.count = k.used; k.mesh.visible = t > FLOWERS[0]; k.mesh.instanceMatrix.needsUpdate = true; k.bend.needsUpdate = true; });
    page.material.uniforms.uAll.value = t < COLOUR[0] ? 1 : 0;
    page.material.uniforms.uShadow.value = 1 - smooth(part(t, COLOUR[0] + 0.1, COLOUR[0] + 1.4));
  }

  /* ---------- Picture ---------- */
  const target = new THREE.WebGLRenderTarget(4, 4, { count: 2, samples: 4, type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  const page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { tColour: { value: target.textures[0] }, tInfo: { value: target.textures[1] }, uSize: { value: new THREE.Vector2() }, uPx: { value: 1 }, uBeat: { value: 0 }, uShadow: { value: 1 }, uAll: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: PAGE, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  }));
  page.frustumCulled = false;
  const flat = new THREE.Scene(); flat.add(page);

  let quality = 1;
  let wide = 0; let high = 0;
  const resize = () => {
    wide = canvas.clientWidth; high = canvas.clientHeight;
    if (!wide || !high) return;
    // sharp on good screens, never more than about 2 million points
    const px = min(devicePixelRatio || 1, 2, Math.sqrt(2.1e6 / (wide * high))) * quality;
    renderer.setPixelRatio(1);
    renderer.setSize(Math.round(wide * px), Math.round(high * px), false);
    target.setSize(Math.round(wide * px), Math.round(high * px));
    page.material.uniforms.uSize.value.set(Math.round(wide * px), Math.round(high * px));
    page.material.uniforms.uPx.value = px;
    camera.aspect = wide / high; camera.updateProjectionMatrix();
  };
  resize();

  const look = { x: 0, y: 0 };
  const draw = (t, clock = t) => {
    if (!wide) resize();
    if (!wide) return;
    pose(t);
    all.rotation.set(look.y * 0.08, look.x * 0.32 + sin(clock * 0.5) * 0.06, 0);
    camera.position.set(0, 3.35, 14.4); camera.lookAt(0, 2.25, 0);
    page.material.uniforms.uBeat.value = floor(clock * 7) % 23; // the lines are redrawn 7 times a second
    renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(flat, camera);
  };
  return {
    draw, resize, look,
    /* Slow machines get fewer points, not fewer frames */
    ease: () => { if (quality > 0.55) { quality *= 0.82; resize(); } },
  };
}
