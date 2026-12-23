/* The hero plant: a passionflower in one loop.
   idea     a pencil seedling sprouts, climbs and opens its flower, all on paper
   product  colour rises through the stem and the drawing becomes a real flower
   people   from the root up, a working replica takes its place, part by part: gears, rods, plates. It runs,
            folds itself back down into its seed, and the seed starts the next drawing
   Everything on screen is worked out from the time alone, so any moment can be shown by calling draw(time).
   js/vendor/three.min.js holds only the parts of three.js 0.187.0 that this file uses. */
import * as THREE from './js/vendor/three.min.js';

const { sin, cos, exp, PI, min, max, abs, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* ---------- Times, in seconds ---------- */
export const TIMES = {
  idea: 0, product: 6.9, people: 11, end: 20.4,
  // the moment each word shows when the loop is paused
  still: { idea: 6.6, product: 10.6, people: 15.6 },
};
const COLOUR = [6.7, 9.3]; // the colour climbs
const BUILD = [11, 14.4]; // the machine takes over
const FOLD = [17, 19.1]; // and folds away

const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const part = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const outCubic = (x) => 1 - (1 - x) ** 3;
const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const settle = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; // slides in, goes a little too far, seats
const spring = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - exp(-6.5 * x) * cos(9 * x) * (1 - x));

/* The same "random" numbers on every visit, so the plant is always the same plant */
let state = 7;
const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
const about = (x) => (rnd() * 2 - 1) * x;

/* ---------- Shapes ----------
   Every vertex carries: along (0 to 1 from the root end of its part), kind (which material), birth (when a tube
   reaches that point, -1 for solid parts) and centre (the axis of the tube, where unborn points wait). */
const KIND = { stem: 0, leaf: 1, petal: 2, sepal: 3, thread: 4, stalk: 5, anther: 6, stigma: 7, seed: 8, steel: 10, brass: 11, dark: 12, red: 13, blue: 14 };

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
  /* Machine parts have hard edges, so every face gets its own points */
  face(...pts) {
    const k = this.kind; const c = this.p.length / 3;
    pts.forEach((p) => this.vertex(p, 0.5, k));
    for (let j = 1; j < pts.length - 1; j++) this.i.push(c, c + j, c + j + 1);
  }
  /* A flat ring between two outlines [angle, radius], with its corners taken off */
  plate(outer, inner, z0, z1, kind, x = 0, y = 0, c = 0.008) {
    this.kind = kind;
    const n = outer.length;
    const P = ([a, rad], d, z) => V(x + cos(a) * (rad + d), y + sin(a) * (rad + d), z);
    for (let k = 0; k < n; k++) {
      const l = (k + 1) % n;
      const [a, b, e, f] = [outer[k], outer[l], inner[k], inner[l]];
      this.face(P(a, 0, z0 + c), P(b, 0, z0 + c), P(b, 0, z1 - c), P(a, 0, z1 - c));
      this.face(P(a, 0, z1 - c), P(b, 0, z1 - c), P(b, -c, z1), P(a, -c, z1));
      this.face(P(b, 0, z0 + c), P(a, 0, z0 + c), P(a, -c, z0), P(b, -c, z0));
      this.face(P(a, -c, z1), P(b, -c, z1), P(f, 0, z1), P(e, 0, z1));
      this.face(P(b, -c, z0), P(a, -c, z0), P(e, 0, z0), P(f, 0, z0));
      this.face(P(f, 0, z0), P(e, 0, z0), P(e, 0, z1), P(f, 0, z1));
    }
    return this;
  }
  disc(rad, bore, z0, z1, kind, n = 28, x = 0, y = 0) {
    const ring = (q) => Array.from({ length: n }, (_, k) => [(k / n) * PI * 2, q]);
    return this.plate(ring(rad), ring(bore), z0, z1, kind, x, y);
  }
  /* A flat bar with any four corners, for spokes and slats */
  bar(a, b, c, d, z0, z1, kind) {
    this.kind = kind;
    const lo = [a, b, c, d].map((p) => V(p[0], p[1], z0 + (p[2] || 0)));
    const hi = [a, b, c, d].map((p) => V(p[0], p[1], z1 + (p[2] || 0)));
    this.face(...hi); this.face(lo[3], lo[2], lo[1], lo[0]);
    for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; this.face(lo[k], lo[l], hi[l], hi[k]); }
    return this;
  }
  /* A gear with its teeth on the outside, or on the inside for the ring of the flower. Tooth 0 points along x */
  gear(teeth, unit, z, kind, { spokes = 5, hub = KIND.brass, inside = false } = {}) {
    const R = (teeth * unit) / 2;
    const step = (PI * 2) / teeth;
    const [tip, root] = inside ? [R - unit * 0.85, R + unit * 1.05] : [R + unit * 0.85, R - unit * 1.05];
    const edge = [];
    for (let k = 0; k < teeth; k++) {
      [[-0.5, root], [-0.31, root], [-0.23, R], [-0.12, tip], [0.12, tip], [0.23, R], [0.31, root]].forEach(([o, rad]) => edge.push([(k + o) * step, rad]));
    }
    const even = (q) => edge.map(([a]) => [a, q]);
    if (inside) return this.plate(even(R + unit * 3), edge, -z, z, kind);
    const rim = root - unit * (teeth > 13 ? 1.5 : 1.1);
    const middle = max(0.05, R * 0.3);
    this.plate(edge, even(teeth > 11 ? rim : middle), -z, z, kind);
    if (teeth > 11) for (let k = 0; k < spokes; k++) {
      const a = (k / spokes) * PI * 2; const w = unit * 0.8;
      const at = (q, o) => [cos(a) * q - sin(a) * o, sin(a) * q + cos(a) * o];
      this.bar(at(middle * 0.9, -w * 1.3), at(rim * 1.02, -w * 0.8), at(rim * 1.02, w * 0.8), at(middle * 0.9, w * 1.3), -z * 0.55, z * 0.55, kind);
    }
    return this.disc(middle, middle * 0.42, -z * 1.7, z * 1.7, hub).disc(middle * 0.5, 0.001, -z * 1.2, z * 2.5, KIND.dark, 6);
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

/* The outline of a leaf with three broad lobes: how far the edge is in each direction */
const LOBES = [[0, 1.2, 0.35], [0.98, 0.92, 0.29], [-0.98, 0.92, 0.29]];
const J = 0.42; // where the stalk meets the blade
const edge = (g) => {
  let sum = 0.2 ** 5;
  LOBES.forEach(([a, len, half]) => {
    const d = g - a;
    if (cos(d) <= 0) return;
    const A = len / 2;
    const rad = (2 * A * cos(d) * half * half) / (half * half * cos(d) ** 2 + A * A * sin(d) ** 2);
    sum += (rad * (1 + 0.13 * exp(-((d / 0.09) ** 2)))) ** 5;
  });
  return sum ** 0.2;
};
function leafShape() {
  const s = new Shape();
  s.tube((u) => V(u * (J + 0.05), 0, -0.05 * sin(u * PI)), (u) => mix(0.026, 0.017, u), 6, 7, KIND.stem, { along: (u) => u * 0.3 });
  const N = 132; const M = 9;
  [1, -1].forEach((side) => {
    const base = s.p.length / 3;
    for (let r = 0; r <= M; r++) for (let k = 0; k < N; k++) {
      const g = (k / N) * PI * 2 - PI;
      const e = edge(g);
      const f = (r / M) ** 0.85;
      const x = J + cos(g) * e * f; const y = sin(g) * e * f;
      const rise = 0.05 * f * f * sin(g * 9 + 1) * e + 0.1 * abs(y) - 0.05 * f ** 4;
      const thick = 0.017 * (1 - f ** 6);
      s.vertex(V(x, y, rise + side * thick), 0.3 + 0.7 * f, KIND.leaf);
    }
    for (let r = 0; r < M; r++) for (let k = 0; k < N; k++) {
      const a = base + r * N + k; const b = base + r * N + (k + 1) % N;
      if (side > 0) s.i.push(a, a + N, b, b, a + N, b + N); else s.i.push(a, b, a + N, b, b + N, a + N);
    }
  });
  return s.build();
}

/* The same leaf as sheet metal: a brass rim, a rod for each vein, slats between them */
function leafMachine() {
  const s = new Shape();
  const rise = (x, y) => 0.1 * abs(y);
  s.tube((u) => V(u * J, 0, 0), () => 0.026, 4, 8, KIND.steel);
  const rim = (u) => { const g = mix(-2.75, 2.75, u); const e = edge(g); return V(J + cos(g) * e, sin(g) * e, rise(0, sin(g) * e)); };
  s.tube(rim, () => 0.017, 150, 6, KIND.brass);
  const inner = 0.965;
  LOBES.forEach(([a, len], n) => {
    const c = cos(a); const d = sin(a);
    const to = (x, y) => { const px = x * c - y * d; const py = x * d + y * c; return [J + px, py, rise(0, py)]; };
    const L = edge(a);
    s.tube((u) => V(...to(u * L, 0)).add(V(0, 0, 0.012)), (u) => mix(0.022, 0.012, u), 8, 7, KIND.steel);
    // slats lean forward from the vein; each one ends at the rim, or halfway to the next lobe
    const reach = (x, side) => {
      let y = 0;
      while (y < 0.6) {
        const g = a + Math.atan2(side * y, x + y * 0.7);
        const q = hypot(x + y * 0.7, y);
        if (q > edge(g) * inner) break;
        if (n === 0 ? abs(g) > 0.47 : (g - a) * side > 0.47 && side * a < 0) break;
        y += 0.006;
      }
      return y;
    };
    const w = 0.082; const gap = 0.018;
    for (let x = 0.1; x < L * 0.93; x += w + gap) [1, -1].forEach((side) => {
      const y0 = reach(x, side); const y1 = reach(x + w, side);
      if (y0 < 0.03) return;
      const q = [to(x, side * 0.02), to(x + w, side * 0.02), to(x + w + max(0.021, y1) * 0.7, side * max(0.021, y1)), to(x + y0 * 0.7, side * y0)];
      if (side < 0) q.reverse();
      s.bar(...q, -0.007, 0.007, KIND.steel);
      s.ball(V(...to(x + w * 0.5 + 0.03, side * 0.045)).add(V(0, 0, 0.01)), 0.011, 0.011, 0.011, KIND.brass, 0.5, 6, 4);
    });
  });
  s.disc(0.075, 0.02, -0.03, 0.045, KIND.brass, 18, J, 0).disc(0.036, 0.001, -0.03, 0.065, KIND.dark, 6, J, 0);
  return s.build();
}

/* A petal in two pressed plates on a spine, with a hinge at its foot */
function petalMachine(length, width, kind) {
  const s = new Shape();
  [1, -1].forEach((side) => {
    const N = 16;
    for (let k = 0; k < N; k++) {
      const x = (f) => 0.09 + (0.985 - 0.09) * (1 - (1 - f) ** 1.5);
      const [a, b] = [x(k / N), x((k + 1) / N)];
      const M = 4;
      for (let j = 0; j < M; j++) {
        const p = (u, v) => { const w = width(u); const y = mix(0.016, max(0.017, w - 0.01), v); return [u * length, side * y, 0.14 * y * y / max(w, 0.05)]; };
        const q = [p(a, j / M), p(b, j / M), p(b, (j + 1) / M), p(a, (j + 1) / M)];
        if (side < 0) q.reverse();
        s.kind = kind;
        const hi = q.map((c) => V(c[0], c[1], c[2] + 0.008)); const lo = q.map((c) => V(c[0], c[1], c[2] - 0.008));
        s.face(...hi); s.face(...lo.reverse());
      }
    }
    s.tube((u) => { const x = 0.06 + 0.94 * u; const w = width(x); return V(x * length, side * w, 0.14 * w); }, () => 0.012, 34, 6, KIND.steel);
    for (let k = 0; k < 6; k++) s.ball(V((0.2 + k * 0.125) * length, side * 0.05, 0.014), 0.012, 0.012, 0.01, KIND.brass, 0.5, 6, 4);
  });
  s.tube((u) => V(u * length * 0.97, 0, 0.004), (u) => mix(0.024, 0.01, u), 14, 7, KIND.steel);
  s.tube((u) => V(0.03, mix(-0.12, 0.12, u), 0), () => 0.034, 3, 12, KIND.brass);
  return s.build();
}

const petalWidth = (w, tip) => (s) => w * (0.3 + 0.7 * sin(PI * min(1, s * 0.78 + 0.06)) ** 0.8) * (1 - s ** tip) ** 0.62 + 0.004;

/* ---------- Shaders ---------- */
const U = {
  uGrow: { value: 0 },   // how far the tubes have grown
  uColour: { value: 0 }, // how far up the colour has climbed
  uMetal: { value: 0 },  // how far up the machine has replaced the plant
  uRod: { value: 0 },    // how far the rods of the machine reach
  uFold: { value: 9 },   // how much of the tendrils is left while it folds
  uCut: { value: 0 },    // nothing shows below the page while the plant stands on it
};

const BEND = `
  attribute vec3 aPart;
  attribute vec3 aCentre;
  #ifdef USE_INSTANCING
    attribute vec4 aBend; // angle at the base, curl, wave, roll
    attribute vec4 aInfo; // distance from the root, its length in distance, id, metal order
  #else
    uniform vec4 uInfo;
  #endif
  uniform float uGrow, uRod, uFold;
  varying vec3 vShape;
  varying vec3 vPart;
  varying vec4 vInfo;
  varying float vHigh;
  float bendAt(float s) {
    #ifdef USE_INSTANCING
      return aBend.x + aBend.y * s;
    #else
      return 0.0;
    #endif
  }
  vec3 bendPoint(vec3 p) {
    #ifdef USE_INSTANCING
      float k = abs(aBend.y) < 1e-3 ? 1e-3 : aBend.y;
      float a = aBend.x, b = a + k * p.x;
      p.y += sin(p.x * 11.0 + aInfo.z * 40.0) * aBend.z * p.x;
      if (aPart.y > 1.5 && aPart.y < 3.5) // no two petals are pressed from the same mould
        p.z += (sin(p.x * 7.0 + aInfo.z * 50.0) * .5 + sin(p.x * 17.0 + aInfo.z * 90.0) * .22) * abs(p.y) * .16 * p.x + sin(p.x * 3.0 + aInfo.z * 20.0) * p.y * .13;
      float roll = aBend.w * p.y; // a rolled petal wraps round its own length
      float z = p.z + (abs(aBend.w) > 1e-3 ? (1.0 - cos(roll)) / aBend.w : 0.0);
      float y = abs(aBend.w) > 1e-3 ? sin(roll) / aBend.w : p.y;
      return vec3((sin(b) - sin(a)) / k - z * sin(b), y, (cos(a) - cos(b)) / k + z * cos(b));
    #else
      float grown = aPart.y > 9.5 ? uRod : uInfo.w > 4.0 ? min(uGrow, uFold) : uGrow;
      if (aPart.z >= 0.0) p = mix(aCentre, p, smoothstep(0.0, aPart.y > 9.5 ? 0.02 : 0.16, grown - aPart.z) * step(aPart.z, grown));
      return p;
    #endif
  }`;

const BEND_NORMAL = `
  #ifdef USE_INSTANCING
    float roll_ = aBend.w * position.y;
    objectNormal.yz = mat2(cos(roll_), sin(roll_), -sin(roll_), cos(roll_)) * objectNormal.yz;
    float b_ = bendAt(position.x);
    objectNormal.xz = vec2(cos(b_) * objectNormal.x - sin(b_) * objectNormal.z, sin(b_) * objectNormal.x + cos(b_) * objectNormal.z);
  #endif`;

const POINT = `
  vec3 transformed = bendPoint(position);
  vShape = position;
  vPart = aPart;
  #ifdef USE_INSTANCING
    vInfo = aInfo;
    vHigh = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;
  #else
    vInfo = uInfo;
    vHigh = (modelMatrix * vec4(transformed, 1.0)).y;
  #endif`;

const SURFACE = `
  layout(location = 1) out highp vec4 gInfo; // normal, id, how much of a sketch it still is
  uniform float uColour, uMetal, uCut;
  varying float vHigh;
  varying vec3 vShape;
  varying vec3 vPart;
  varying vec4 vInfo;
  float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  vec3 srgb(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }
  float lobe(vec2 p, float a) { // distance to a vein that starts at the leaf stalk
    vec2 d = vec2(cos(a), sin(a)); return dot(p, d) > 0.0 ? abs(p.y * d.x - p.x * d.y) : 1.0;
  }
  // x: the drawn veins, y: how the blade swells between them
  vec2 veins(vec2 p) {
    float side = abs(p.y);
    float a = atan(side, p.x);
    float main = min(lobe(p, 0.0), lobe(vec2(p.x, side), 0.98));
    vec2 d = a < .49 ? vec2(1., 0.) : vec2(cos(.98), sin(.98)); // the lobe this point belongs to
    vec2 q = vec2(p.x, side);
    float out_ = dot(q, d), off = abs(q.y * d.x - q.x * d.y);
    float x = (out_ - off * .8 + off * off * .9) * 6.5;
    float rib = abs(fract(x) - .5) / max(fwidth(x), .06);
    float soft = .5 + .5 * cos((fract(x) - .5) * 6.2832);
    float w = max(fwidth(main), .006);
    return vec2(max(smoothstep(w * 2.2, w * .6, main), .4 * smoothstep(1.1, .2, rib)), (1. - soft) * smoothstep(0., .12, off));
  }
  float gWet, gMetal, gRelief, gVein; // the vein is also a pencil line in the sketch
  // fine fibres that run along a petal or a leaf
  float fibres(vec2 p, float n) { return noise(vec3(p.y * 70.0, p.x * 3.2, n * 40.0)) * .6 + noise(vec3(p.y * 150.0, p.x * 7.0, n * 90.0)) * .4; }
  void paint(out vec3 plant, out vec3 metal, out float shine) {
    float k = vPart.y, s = vPart.x, id = vInfo.z;
    gRelief = 0.0; gVein = 0.0; shine = .7; gWet = 1.0; gMetal = 1.0;
    metal = vec3(.80, .81, .83); plant = metal;
    if (k > 9.5) { // the machine
      shine = .24;
      if (k > 10.5 && k < 11.5) { metal = vec3(.90, .66, .30); shine = .22; }
      else if (k > 11.5 && k < 12.5) { metal = vec3(.17, .17, .19); shine = .34; }
      else if (k > 12.5 && k < 13.5) { metal = vec3(.72, .035, .07); shine = .27; }
      else if (k > 13.5) { metal = mix(vec3(.86, .60, .28), vec3(.12, .20, .62), smoothstep(.1, .8, s)); }
      return;
    }
    float grain = noise(vShape * 9.0 + id * 31.0);
    float fine = noise(vShape * 60.0 + id * 11.0);
    if (k < .5) { // stem
      plant = mix(srgb(70., 104., 44.), srgb(136., 158., 76.), smoothstep(.55, 1.2, vInfo.x + s * vInfo.y)) * (.72 + .35 * grain + .2 * fine);
      plant = mix(plant, srgb(126., 66., 52.), .35 * smoothstep(.55, .8, noise(vShape * vec3(14., 3., 14.))));
      gRelief = fine * .004;
      metal = vec3(.78, .60, .42);
    } else if (k < 1.5) { // leaf
      vec2 v = veins(vShape.xy - vec2(.42, 0.));
      float blot = noise(vec3(vShape.xy * 3.0, id * 9.0));
      plant = mix(srgb(18., 62., 38.), srgb(66., 112., 48.), .15 + .4 * v.y * grain + .45 * blot) * (.86 + .28 * fine);
      plant = mix(plant, srgb(142., 170., 98.), v.x * .5);
      plant = mix(plant, srgb(140., 128., 60.), .35 * smoothstep(.93, 1.0, s) * grain);
      gRelief = v.y * .013 + fine * .0025; gVein = smoothstep(.5, 1., v.x); shine = .58;
    } else if (k < 3.5) { // petals, and the paler sepals behind them
      float f = fibres(vShape.xy, id);
      float blot = noise(vec3(vShape.xy * 2.4, id * 23.0));
      plant = mix(srgb(74., 4., 28.), srgb(164., 14., 36.), smoothstep(.02, .55, s + (f - .5) * .3));
      plant = mix(plant, srgb(196., 40., 56.), smoothstep(.5, 1.05, s + (blot - .5) * .5) * .6);
      plant *= .74 + .5 * f;
      if (k > 2.5) plant = mix(plant, srgb(150., 74., 58.), .42);
      gRelief = f * .0045; shine = .74;
    } else if (k < 4.5) { // the banded threads
      float bands = smoothstep(-.35, .35, sin(s * 31.0 - 1.0 + id * 1.6));
      plant = mix(srgb(76., 22., 92.), srgb(224., 208., 222.), bands * smoothstep(.92, .5, s) * .85);
      plant = mix(plant, srgb(98., 62., 160.), smoothstep(.6, .95, s)) * (.85 + .25 * fine);
    } else if (k < 5.5) { plant = srgb(178., 192., 122.) * (.85 + .25 * fine);
    } else if (k < 6.5) { // pollen
      float dust = noise(vShape * 95.0 + id);
      plant = mix(srgb(172., 118., 26.), srgb(238., 198., 88.), dust); gRelief = dust * .008; shine = .95;
    } else if (k < 7.5) { plant = mix(srgb(186., 196., 126.), srgb(96., 26., 66.), smoothstep(.1, .8, s)) * (.85 + .3 * fine);
    } else { plant = mix(srgb(122., 156., 66.), srgb(178., 194., 108.), grain) * (.88 + .2 * fine); metal = vec3(.90, .66, .30); }
    // colour climbs from the root; the edge of it is darker, like a wash drying
    float far = vInfo.x + s * vInfo.y + (noise(vShape * 6.0 + id * 17.0) - .5) * .09;
    gWet = smoothstep(.0, .035, uColour - far);
    float rim = gWet * (1.0 - smoothstep(.02, .13, uColour - far));
    plant *= 1.0 - .3 * rim;
    // the machine follows the same way up: a thin edge of the plant turns to metal, then makes room for the part
    gMetal = smoothstep(.0, .05, uMetal - far);
    if (vInfo.w < 4.0 && uMetal - far > .07) discard;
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

function surface(shared) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BEND}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${BEND_NORMAL}`)
      .replace('#include <begin_vertex>', POINT);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${SURFACE}`)
      .replace('#include <color_fragment>', `
        if (uCut > .5 && vHigh < 0.0) discard;
        vec3 plant, metal; float shine;
        paint(plant, metal, shine);
        float shineMetal = vPart.y > 9.5 ? shine : .24;
        diffuseColor.rgb = mix(mix(vec3(.80), plant, gWet), metal, gMetal);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(1.0, shine, gWet), shineMetal, gMetal);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${RELIEF}`)
      // light passes through petals and leaves
      .replace('#include <emissivemap_fragment>', `
        totalEmissiveRadiance += plant * gWet * (1.0 - gMetal) * (vPart.y > .5 && vPart.y < 3.5 ? .03 + .26 * pow(max(dot(-normal, vec3(-.42, .58, .70)), 0.0), 1.2) : .04);`)
      .replace('#include <dithering_fragment>', `
        gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(1.5)); // or a bright glint eats the soft edge next to it
        float id = .1 + .8 * fract(vInfo.z * 7.31 + (vPart.y > 5.5 ? .37 : 0.0));
        if (vPart.y > 3.5 && vPart.y < 4.5) id = .5 + .075 * fract(vInfo.z * 7.31); // so many threads: a light hand
        gInfo = vec4(normal.xy * .5 + .5, id + gVein * .1, 1.0 - max(gWet, gMetal));`);
  };
  return m;
}

function shade(shared) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BEND}`).replace('#include <begin_vertex>', POINT);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMetal; varying vec3 vPart; varying vec4 vInfo;')
      .replace('#include <map_fragment>', 'if (vPart.y < 9.5 && vInfo.w < 4.0 && uMetal - vInfo.x - vPart.x * vInfo.y > .07) discard;');
  };
  return m;
}

/* The last pass puts the picture on the page. Where the plant is still a sketch it draws pencil lines
   along the edges of the model and hatches its shaded side; where colour has arrived it shows the render. */
const PAGE = `
  uniform sampler2D tColour, tInfo;
  uniform vec2 uSize; // in pixels
  uniform float uPx, uBeat, uShadow;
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

    vec3 rgb = mix(seen, mix(vec3(1), lead, hatch * grain), sk) * solid;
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

/* ---------- The plant ---------- */
export function createPlant(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.62;
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 60);
  const sun = new THREE.DirectionalLight(0xfff1e2, 2.35);
  sun.position.set(-4.5, 8.5, 6);
  sun.target.position.set(0.2, 2.2, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 22 });
  sun.shadow.bias = -0.0022; sun.shadow.normalBias = 0.035; sun.shadow.radius = 5;
  const back = new THREE.DirectionalLight(0xcfe0ff, 1.1);
  back.position.set(5, 4, -6);
  scene.add(sun, sun.target, back);

  const plant = new THREE.Group();
  scene.add(plant);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 9).rotateX(-PI / 2), new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.42 }));
  ground.receiveShadow = true;
  ground.material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vAt;\nvoid main() { vAt = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'layout(location = 1) out highp vec4 gInfo; varying vec2 vAt;\nvoid main() { gInfo = vec4(0.);')
      .replace('#include <fog_fragment>', 'gl_FragColor.a *= smoothstep(2.6, .1, length(vAt * vec2(.85, 1.)));');
  };
  scene.add(ground);

  const material = surface({ uInfo: { value: null } });
  const depth = shade({ uInfo: { value: null } });

  const kits = [];
  const kit = (geometry, count) => {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    const bend = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
    const info = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
    bend.setUsage(THREE.DynamicDrawUsage); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aBend', bend); geometry.setAttribute('aInfo', info);
    mesh.customDepthMaterial = depth; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    plant.add(mesh);
    const k = { mesh, bend, info, items: Array.from({ length: count }, () => ({ id: rnd() })) };
    kits.push(k);
    return k;
  };

  // stem
  const path = new THREE.CatmullRomCurve3([V(-0.03, -0.12, 0), V(0.1, 0.62, 0.05), V(-0.2, 1.35, 0.1), V(0.14, 2.1, -0.06), V(0.26, 2.75, -0.14), V(0.02, 3.3, -0.06)]);
  const at = (u) => path.getPointAt(clamp(u));
  const NODES = [0.13, 0.13, 0.27, 0.4, 0.52, 0.63, 0.73, 0.83];
  const thick = (u) => {
    let r = mix(0.066, 0.036, u) + 0.05 * exp(-u * 34);
    NODES.forEach((n) => { r += 0.016 * exp(-(((u - n) / 0.012) ** 2)); });
    return r;
  };
  const solo = (geometry, info) => {
    const own = { uInfo: { value: { x: info[0], y: info[1], z: info[2], w: info[3] } } };
    const mesh = new THREE.Mesh(geometry, surface(own));
    mesh.customDepthMaterial = shade(own); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    plant.add(mesh);
    return mesh;
  };
  const stem = solo(new Shape().tube(at, thick, 150, 14, KIND.stem, { birth: (u) => u }).build(), [0, 1, 0.42, 0]);

  // tendrils: they reach out, then wind into springs
  [[0.2, 0.12, 1.1, 5], [0.56, -0.2, 1.3, 6], [0.7, 3.0, 1.25, 5.5]].forEach(([u, turn, size, coils], n) => {
    const root = at(u);
    const dir = V(cos(turn), 0.42, 0.42).normalize();
    const side = V().crossVectors(dir, V(0, 1, 0)).normalize();
    const up = V().crossVectors(side, dir);
    const line = (s) => {
      const c = max(0, s - 0.34) / 0.66;
      const r = 0.1 * min(size, 1.1) * smooth(min(1, c * 3)) * (1 - 0.55 * c);
      const g = c * coils * PI * 2;
      return root.clone().addScaledVector(dir, size * (min(s, 0.34) * 1.7 + c * 0.42)).addScaledVector(side, sin(g) * r)
        .addScaledVector(up, (1 - cos(g)) * r + 0.22 * size * sin(min(1, s / 0.34) * PI) * 0.4);
    };
    const g = new Shape().tube(line, (s) => mix(0.017, 0.009, s), 190, 7, KIND.stem, { birth: (s) => u + 0.06 + 0.2 * s, along: (s) => u + 0.06 + 0.2 * s }).build();
    solo(g, [0, 1, 0.2 + n * 0.17, 5]); // 5: a tendril is a spring already, it only turns to metal
  });

  // leaves
  const leaves = kit(leafShape(), NODES.length);
  const LEAF = [ // turn round the stem, size, droop
    [0.35, 0.36, 0.5], [PI - 0.35, 0.36, 0.5], [2.95, 0.8, 0.5], [0.3, 0.86, 0.45], [3.45, 0.8, 0.62], [-0.3, 0.72, 0.7], [2.75, 0.56, 0.7], [0.35, 0.46, 0.8]];

  // flower
  const sepals = kit(new Shape().blade(1.2, petalWidth(0.25, 3.4), 0.026, 0.16, KIND.sepal).build(), 5);
  const petals = kit(new Shape().blade(1.24, petalWidth(0.33, 3.8), 0.022, 0.13, KIND.petal).build(), 5);
  const thread = (r0, r1, n = 12) => new Shape().tube((s) => V(s, 0, 0), (s) => mix(r0, r1, s ** 1.6) + (s > 0.97 ? -r1 * 0.5 : 0), n, 6, KIND.thread).build();
  const outer = kit(thread(0.021, 0.009, 20), 68);
  const inner = kit(thread(0.024, 0.014, 16), 52);
  const heart = kit(thread(0.05, 0.07, 6), 30);
  const cup = kit(new Shape().ball(V(0, 0, 0), 0.17, 0.19, 0.19, KIND.stem).build(), 1);
  const column = kit(new Shape().tube((s) => V(s, 0, 0), (s) => 0.05 + 0.014 * cos(s * PI * 2), 8, 10, KIND.stalk).build(), 1);
  const anthers = kit(new Shape().tube((s) => V(s * 0.36, 0, 0), (s) => mix(0.032, 0.02, s), 6, 8, KIND.stalk)
    .ball(V(0.37, 0, 0.035), 0.075, 0.17, 0.05, KIND.anther).build(), 5);
  const stigmas = kit(new Shape().tube((s) => V(s * 0.42, 0, 0), (s) => mix(0.024, 0.03, s), 10, 8, KIND.stigma)
    .ball(V(0.44, 0, 0), 0.062, 0.072, 0.062, KIND.stigma, 1).build(), 3);
  const seed = kit(new Shape().ball(V(0, 0, 0), 0.15, 0.118, 0.118, KIND.seed, 0.5, 20, 14).build(), 1);

  const REACH = 1.0; // distance from the root to the flower
  const info = (k, fill) => { k.items.forEach((it, i) => k.info.set(fill(i, it), i * 4)); k.info.needsUpdate = true; };
  info(leaves, (i, it) => [NODES[i], 0.22, it.id, 0]);
  info(sepals, (i, it) => [REACH + 0.02, 0.36, it.id, 0]);
  info(petals, (i, it) => [REACH + 0.04, 0.36, it.id, 0]);
  info(outer, (i, it) => [REACH + 0.08, 0.3, it.id, 0]);
  info(inner, (i, it) => [REACH + 0.06, 0.26, it.id, 0]);
  info(heart, (i, it) => [REACH + 0.04, 0.2, it.id, 0]);
  info(cup, () => [REACH - 0.02, 0.04, 0.42, 0]);
  info(column, () => [REACH + 0.04, 0.1, 0.61, 0]);
  info(anthers, (i, it) => [REACH + 0.12, 0.12, it.id, 0]);
  info(stigmas, (i, it) => [REACH + 0.14, 0.12, it.id, 0]);
  info(seed, () => [REACH + 0.1, 0.06, 0.77, 5]);

  // small differences from one thread to the next
  const jitter = (k, a) => k.items.forEach((it) => { it.j = [about(a), about(a), 0.9 + rnd() * 0.16]; });
  [sepals, petals, outer, inner, heart, anthers, stigmas].forEach((k) => jitter(k, 0.09));

  /* ---------- The machine ----------
     A train of gears climbs the stem, every one driven by the one below. In the flower the five anthers become the
     five planets of a planetary gear: 16 teeth in the sun, 14 in each planet, 44 in the ring. */
  const UNIT = 0.034;
  const rods = [];
  rods.push(solo(new Shape().tube(at, () => 0.03, 120, 10, KIND.steel, { birth: (u) => u }).build(), [0, 1, 0.1, 0]));
  const twist = (o) => (u) => {
    const c = at(u); const g = u * 30 + o;
    return c.add(V(cos(g) * 0.052, 0, sin(g) * 0.052));
  };
  rods.push(solo(new Shape().tube(twist(0), () => 0.011, 260, 5, KIND.brass, { birth: (u) => u }).build(), [0, 1, 0.3, 0]));
  rods.push(solo(new Shape().tube(twist(PI), () => 0.011, 260, 5, KIND.dark, { birth: (u) => u }).build(), [0, 1, 0.5, 0]));

  // each gear sits on the stem where it just touches the one before it
  const TRAIN = [];
  {
    let u = 0.135;
    [18, 12, 20, 11, 16, 12, 18, 11, 14, 12].forEach((teeth, i) => {
      const r = (teeth * UNIT) / 2;
      const before = TRAIN[i - 1];
      const flat = (v) => { const c = at(v); c.z = 0; return c; };
      if (before) while (u < 0.99 && flat(u).distanceTo(before.c) < r + before.r) u += 0.0004;
      if (u > 0.93) return;
      const c = flat(u);
      TRAIN.push({ teeth, r, u, c, dir: before ? Math.atan2(c.y - before.c.y, c.x - before.c.x) : 0 });
    });
  }
  const gears = TRAIN.map((g, i) => ({
    ...g, k: kit(new Shape().gear(g.teeth, UNIT, 0.036, i % 3 === 1 ? KIND.brass : KIND.steel, { hub: i % 3 === 1 ? KIND.steel : KIND.brass, spokes: g.teeth > 15 ? 5 : 4 }).build(), 1),
  }));
  const collars = kit(new Shape().disc(0.075, 0.03, -0.035, 0.035, KIND.brass, 6).disc(0.056, 0.03, -0.065, 0.065, KIND.dark, 16).build(), 6);

  const plates = kit(leafMachine(), NODES.length);
  const steelSepals = kit(petalMachine(1.2, petalWidth(0.25, 3.4), KIND.steel), 5);
  const redPetals = kit(petalMachine(1.24, petalWidth(0.33, 3.8), KIND.red), 5);
  const F = 0.03; // one tooth unit in the flower
  const sunGear = kit(new Shape().gear(16, F, 0.04, KIND.brass, { hub: KIND.steel, spokes: 4 }).build(), 1);
  const planets = kit(new Shape().gear(14, F, 0.04, KIND.steel, { hub: KIND.brass, spokes: 4 }).build(), 5);
  const ringGear = kit(new Shape().gear(44, F, 0.045, KIND.dark, { inside: true }).build(), 1);
  const pins = kit(new Shape().tube((s) => V(s * 0.36, 0, 0), () => 0.014, 5, 7, KIND.blue).ball(V(0.37, 0, 0), 0.03, 0.03, 0.03, KIND.brass, 1, 9, 7).build(), 44);
  const carrier = kit((() => {
    const s = new Shape().disc(0.13, 0.03, -0.02, 0.02, KIND.dark, 24);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * PI * 2 + PI / 2; const c = cos(a); const d = sin(a);
      const p = (q, o) => [c * q - d * o, d * q + c * o];
      s.bar(p(0.1, -0.035), p(0.47, -0.022), p(0.47, 0.022), p(0.1, 0.035), -0.014, 0.014, KIND.dark);
    }
    return s.build();
  })(), 1);
  const boss = kit(new Shape().disc(0.24, 0.05, -0.05, 0.05, KIND.steel, 32).disc(0.17, 0.05, -0.13, 0.13, KIND.brass, 6).build(), 1);
  const arms = kit(new Shape().tube((s) => V(s * 0.4, 0, 0), (s) => mix(0.022, 0.016, s), 6, 8, KIND.steel).ball(V(0.42, 0, 0), 0.05, 0.05, 0.05, KIND.brass, 1, 12, 9).build(), 3);

  const LIVING = [leaves, sepals, petals, outer, inner, heart, cup, column, anthers, stigmas];
  const MACHINE = kits.filter((k) => k !== seed && !LIVING.includes(k));
  MACHINE.forEach((k) => info(k, (i, it) => [0, 0, it.id, 0]));

  /* ---------- One moment ---------- */
  const m = new THREE.Matrix4(); const n = new THREE.Matrix4(); const flower = new THREE.Matrix4();
  const q = new THREE.Quaternion(); const e = new THREE.Euler();
  const pos = V(); const scl = V(); const X = V(1, 0, 0); const Z = V(0, 0, 1);
  const place = (k, i, matrix, bend) => { k.mesh.setMatrixAt(i, matrix); k.bend.set(bend, i * 4); };
  const turned = (a) => n.makeRotationZ(a);
  const FLAT = [0, 0, 0, 0];
  const standOut = (open) => 0.35 + 0.65 * smooth(part(open, 0.3, 0.9)); // how far the middle of the flower stands out
  const leafAt = (i, turn, size, away = 0) => { // blades face the reader, tips out and a little down
    const c = at(NODES[i]);
    q.setFromEuler(e.set(i < 2 ? -1.05 : -0.5 + 0.22 * sin(i * 2.3), 0, turn, 'ZXY'));
    e.order = 'XYZ';
    m.compose(pos.set(c.x + cos(turn) * away, c.y + sin(turn) * away, c.z + 0.03 + away), q, scl.setScalar(size));
  };

  function pose(t) {
    const folding = inOut(part(t, FOLD[0] + 0.35, FOLD[1]));
    const reach = 1 - folding; // how much of the stem is left while the machine folds away
    const working = t > BUILD[0] && t < FOLD[1];
    const built = part(t, BUILD[0], BUILD[1]) * 1.62 - 0.05;
    // a part arrives when the change has climbed to where it sits
    const seat = (order, span = 0.16) => clamp((built - order) / span);

    // growing in small pushes, like a time-lapse
    const g = part(t, 0.15, 5.0);
    const grow = clamp(smooth(g) * 0.6 + g * 0.4 + sin(g * PI * 7) * 0.006);
    const open = part(t, 4.5, 6.6);
    U.uGrow.value = t < 0.15 ? -1 : grow * 1.02 + smooth(part(t, 4.8, 5.8)) * 0.42;
    U.uColour.value = t < COLOUR[0] ? -1 : -0.12 + smooth(part(t, ...COLOUR)) * 1.75;
    U.uMetal.value = t < BUILD[0] ? -1 : built;
    const down = reach < 0.03 ? -1 : reach * 1.02;
    U.uRod.value = folding > 0 ? down : clamp(built + 0.04) * 1.05;
    U.uFold.value = folding > 0 ? down : 9;
    U.uCut.value = 1;
    const breathe = sin(t * 1.7) * 0.03;
    stem.visible = t < BUILD[1];
    LIVING.forEach((k) => { k.mesh.visible = t < BUILD[1]; });
    MACHINE.forEach((k) => { k.mesh.visible = working; });
    rods.forEach((r) => { r.visible = working; });

    /* the flower rides the tip as a bud, then turns to face you */
    const top = min(grow, reach);
    const tip = at(top);
    const ahead = at(max(0.02, top)).sub(at(max(0, top - 0.03))).normalize();
    const faced = V(-0.36, 0.26 + 0.02 * sin(t * 1.1), 1).normalize();
    const face = ahead.lerp(faced, smooth(part(top, 0.6, 0.95))).normalize();
    q.setFromUnitVectors(Z, face);
    const bud = grow < 0.03 ? 0.0001 : mix(0.13, 0.42, smooth(part(grow, 0.05, 0.8))) + 0.6 * smooth(part(t, 3.9, 6.0));
    flower.compose(tip.addScaledVector(face, 0.1 * bud), q, scl.setScalar(max(0.0001, bud * smooth(part(reach, 0, 0.75)))));

    if (t < BUILD[1]) {
      LEAF.forEach(([turn, size, droop], i) => {
        const k = outCubic(part(grow, NODES[i] + 0.015, NODES[i] + 0.34));
        leafAt(i, turn, max(0.0001, k * size * (1 + 0.02 * sin(t * 1.3 + i))));
        const fold = 1 - k;
        place(leaves, i, m, [0.95 * fold + 0.2 + breathe, mix(1.5, -droop, k), 0, mix(3.2, 0.001, k)]);
      });
      const ring = (k, from, r, z, scale, bendOf, offset = 0) => k.items.forEach((it, i) => {
        const count = k.items.length;
        const o = spring(clamp((open - from - it.j[0] * 0.5 - (i / count) * 0.05) / 0.62));
        const a = (i / count) * PI * 2 + offset + it.j[0] * (count > 5 ? 0.6 : 0.6);
        m.copy(flower).multiply(turned(a));
        m.multiply(n.makeTranslation(r, 0, z));
        const s = scale * it.j[2];
        m.multiply(n.makeScale(s, s, s));
        place(k, i, m, bendOf(o, it));
      });
      ring(sepals, 0, 0.1, -0.02, 1, (o, it) => [mix(1.42, -0.12 + it.j[1] * 1.6, o), mix(1.05, -0.38 + it.j[0] * 2, o), 0, mix(3.4, 0.001, o)], PI / 2);
      ring(petals, 0.08, 0.1, 0.02, 1, (o, it) => [mix(1.46, 0.02 + it.j[1] * 1.6, o), mix(1.0, -0.42 + it.j[0] * 2, o), 0, mix(3.4, 0.001, o)], PI / 2 + PI / 5);
      ring(outer, 0.14, 0.17, 0.05, mix(0.3, 0.98, smooth(part(open, 0.08, 0.6))), (o, it) => [mix(1.5, 0.5 + it.j[1], o) + breathe, mix(0.6, -0.55 + it.j[0] * 3, o), 0.05, 0]);
      ring(inner, 0.18, 0.14, 0.07, mix(0.28, 0.66, smooth(part(open, 0.1, 0.62))), (o, it) => [mix(1.5, 0.86 + it.j[1], o), mix(0.5, -1.0, o), 0.04, 0], 0.03);
      ring(heart, 0.14, 0.1, 0.06, 0.2, (o) => [mix(1.5, 1.15, o), 0.2, 0, 0]);
      m.copy(flower).multiply(n.makeTranslation(0, 0, -0.06)).multiply(n.makeRotationY(-PI / 2));
      place(cup, 0, m, FLAT);
      m.copy(flower).multiply(n.makeRotationY(-PI / 2)).multiply(n.makeScale(0.66 * standOut(open), 1, 1));
      place(column, 0, m, FLAT);
      const rise = standOut(open);
      ring(anthers, 0.3, 0.02, 0.5 * rise, mix(0.4, 1, smooth(part(open, 0.35, 0.9))), (o, it) => [mix(1.4, 0.12 + it.j[1], o), mix(0, -0.9, o), 0, 0], PI / 2);
      ring(stigmas, 0.36, 0.03, 0.72 * rise, mix(0.3, 1, smooth(part(open, 0.45, 1))), (o, it) => [mix(1.5, 0.85 + it.j[1], o), mix(0, -2.3, o), 0, 0], 0.5);
    }

    if (working) {
      // the motor starts as soon as the first gear sits, runs, and slows down to fold
      const from = BUILD[0] + 0.5;
      const s = max(0, t - from);
      const stop = max(0, t - FOLD[0]);
      const drive = 1.15 * (s * s) / (s + 1.2) - 0.5 * min(stop, 1) ** 2;

      let spin = drive; // the angle of each gear follows from the teeth of the one below
      gears.forEach((c, i) => {
        if (i) { const b = gears[i - 1]; spin = c.dir + PI - (PI - (c.dir - b.spin) * b.teeth) / c.teeth; }
        c.spin = spin;
        const k = seat(c.u, 0.14);
        const gone = part(reach, c.u - 0.02, c.u + 0.1);
        const away = 1 - settle(k);
        pos.copy(c.c); pos.z = 0.015 + away * 1.1; pos.x += away * (i % 2 ? 0.7 : -0.7);
        const size = max(0.0001, smooth(min(1, k * 2.5)) * smooth(gone));
        m.compose(pos, q.setFromEuler(e.set(away * 1.4, 0, spin + away * 2)), scl.setScalar(size));
        place(c.k, 0, m, FLAT);
      });
      collars.items.forEach((_, i) => {
        const u = 0.2 + i * 0.145;
        const k = seat(u); const away = 1 - settle(k);
        const d = at(u + 0.01).sub(at(u - 0.01)).normalize();
        q.setFromUnitVectors(Z, d);
        m.compose(at(u).addScaledVector(d, away * 0.4), q, scl.setScalar(max(0.0001, min(1, k * 3) * smooth(part(reach, u - 0.02, u + 0.06)))));
        m.multiply(turned(away * 6));
        place(collars, i, m, FLAT);
      });
      LEAF.forEach(([turn, size, droop], i) => {
        const u = NODES[i];
        const k = seat(u + 0.05, 0.2); const away = 1 - settle(k);
        const gone = smooth(part(reach, u - 0.02, u + 0.2));
        leafAt(i, turn, max(0.0001, size * smooth(min(1, k * 2)) * gone), away * 0.55);
        // the leaves work like slow flaps
        const flap = 0.1 * sin(drive * 1.4 + i * 1.1) * part(t, BUILD[1] - 0.6, BUILD[1] + 0.3);
        place(plates, i, m, [0.2 + flap + (1 - gone) * 1.1 + away * 0.8, -droop, 0, 0]);
      });

      // the flower: the ring turns slowly, the sun fast, and the petals open and close a little with it
      const shut = smooth(part(t, FOLD[0], FOLD[0] + 0.9));
      const turn = spin * -1.0;
      const put = (k, i, order, a, r, z, own, bend, far = 0.8, twistBy = 0) => {
        const w = seat(order, 0.17); const away = 1 - settle(w);
        const size = max(0.0001, smooth(min(1, w * 2.5)));
        m.copy(flower).multiply(turned(a)).multiply(n.makeTranslation(r + (r > 0.01 ? away * far : 0), 0, z + away * far));
        m.multiply(turned(own + away * twistBy)).multiply(n.makeScale(size, size, size));
        place(k, i, m, bend);
      };
      const pulse = 0.09 * sin(drive * 1.4) * part(t, BUILD[1] - 0.3, BUILD[1] + 0.6);
      put(boss, 0, 0.98, 0, 0, -0.06, turn * 0.2, FLAT, 0.4, 3);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * PI * 2 + PI / 2;
        put(steelSepals, i, 1.03 + i * 0.02, a, 0.1, -0.02, 0, [-0.1 + pulse * 0.6 + shut * 1.35, -0.3 + shut * 1.1, 0, 0]);
        put(redPetals, i, 1.09 + i * 0.02, a + PI / 5, 0.1, 0.03, 0, [0.04 + pulse + shut * 1.35, -0.34 + shut * 1.1, 0, 0]);
      }
      const sunPhase = (a) => (a - turn) * 16;
      const planet = (a) => a + PI - (PI - sunPhase(a)) / 14;
      const a0 = PI / 2;
      const ringTurn = a0 - ((a0 - planet(a0)) * 14 + PI) / 44;
      const lift = 0.2;
      const inward = 1 - 0.35 * shut;
      put(ringGear, 0, 1.2, 0, 0, lift, ringTurn, FLAT, 0.9);
      pins.items.forEach((it, i) => put(pins, i, 1.24 + (i / 44) * 0.09, ringTurn + ((i + 0.5) / 44) * PI * 2, 0.735, lift, 0, [(i % 2 ? 0.12 : 0.34) + shut * 0.9, 0, 0, 0], 0.5));
      put(carrier, 0, 1.24, 0, 0, lift + 0.08, 0, FLAT, 0.8);
      put(sunGear, 0, 1.27, 0, 0, lift, turn, FLAT, 0.9, 3);
      for (let i = 0; i < 5; i++) { const a = a0 + (i / 5) * PI * 2; put(planets, i, 1.3 + i * 0.02, a, 0.45, lift, planet(a) - a, FLAT, 0.8, 3); }
      for (let i = 0; i < 3; i++) put(arms, i, 1.38 + i * 0.015, 0.5 + (i / 3) * PI * 2 + turn * 0.25, 0.05, 0.5, 0, [0.75 + shut * 0.6, -1.6 * inward, 0, 0], 0.6);
    }

    /* The seed is the middle of the flower. When the machine has folded it stands on the page, and is a drawing again */
    const rise = standOut(open);
    m.copy(flower).multiply(n.makeTranslation(0, 0, 0.7 * rise)).multiply(n.makeRotationY(-PI / 2));
    const landed = part(t, FOLD[1] + 0.35, FOLD[1] + 0.8);
    const rest = part(t, FOLD[1] - 0.75, FOLD[1]);
    if (t > FOLD[0]) {
      m.decompose(pos, q, scl);
      pos.lerp(V(0, 0.1, 0), smooth(rest));
      q.slerp(new THREE.Quaternion().setFromAxisAngle(X, 0.4), smooth(rest));
      m.compose(pos, q, scl.setScalar(mix(scl.x, 1.02, smooth(rest))));
    }
    const sink = smooth(part(t, 0.4, 1.3));
    if (t < 1.3) m.compose(pos.set(0, 0.1 - 0.12 * sink, 0), q.setFromAxisAngle(X, 0.4), scl.setScalar(1.02 * (1 - 0.8 * sink)));
    seed.info.setX(0, t < 1.3 || landed > 0 ? 9 : REACH + 0.1); // 9: further than any colour or metal reaches
    seed.info.needsUpdate = true;
    place(seed, 0, m, FLAT);

    kits.forEach((k) => { if (k.mesh.visible) { k.mesh.instanceMatrix.needsUpdate = true; k.bend.needsUpdate = true; } });
    page.material.uniforms.uShadow.value = max(1 - smooth(part(t, COLOUR[0] + 0.1, COLOUR[0] + 1.4)), landed);
  }

  /* ---------- Picture ---------- */
  const target = new THREE.WebGLRenderTarget(4, 4, { count: 2, samples: 4, type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  const page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { tColour: { value: target.textures[0] }, tInfo: { value: target.textures[1] }, uSize: { value: new THREE.Vector2() }, uPx: { value: 1 }, uBeat: { value: 0 }, uShadow: { value: 1 } },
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
    plant.rotation.set(look.y * 0.1, look.x * 0.32 + sin(clock * 0.5) * 0.07, 0);
    camera.position.set(0, 3.35, 14.2); camera.lookAt(0, 2.2, 0);
    page.material.uniforms.uBeat.value = Math.floor(clock * 7) % 23; // the lines are redrawn 7 times a second
    renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(flat, camera);
  };
  return {
    draw, resize, look,
    /* Slow machines get fewer points, not fewer frames */
    ease: () => { if (quality > 0.55) { quality *= 0.82; resize(); } },
  };
}
