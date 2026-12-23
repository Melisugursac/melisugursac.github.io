/* The hero plant: a passionflower in one loop.
   idea     a pencil seedling sprouts and climbs
   product  colour rises through the stem behind it, and the flower opens
   people   the plant turns to metal, comes apart at its joints and flies off; the seed drops and it starts again
   Everything on screen is worked out from the time alone, so any moment can be shown by calling draw(time).
   js/vendor/three.min.js holds only the parts of three.js 0.187.0 that this file uses. */
import * as THREE from './js/vendor/three.min.js';

const { sin, cos, exp, PI, min, max, abs, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* ---------- Times, in seconds ---------- */
export const TIMES = {
  idea: 0, product: 3.1, people: 7.7, end: 12.2,
  // the moment each word shows when the loop is paused
  still: { idea: 2.9, product: 7.2, people: 9.35 },
};
const METAL = 7.6;
const BURST = 8.55;
const SEED_LANDS = 11.1;

const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const part = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const outCubic = (x) => 1 - (1 - x) ** 3;
const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const spring = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - exp(-6.5 * x) * cos(9 * x) * (1 - x));

/* The same "random" numbers on every visit, so the plant is always the same plant */
let state = 7;
const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
const about = (x) => (rnd() * 2 - 1) * x;

/* ---------- Shapes ----------
   Every vertex carries: along (0 to 1 from the root end of its part), kind (which material), birth (when a tube
   reaches that point, -1 for solid parts) and centre (the axis of the tube, where unborn points wait). */
const KIND = { stem: 0, leaf: 1, petal: 2, sepal: 3, thread: 4, stalk: 5, anther: 6, stigma: 7, seed: 8 };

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

/* A leaf with three broad lobes, on its own stalk */
function leafShape() {
  const s = new Shape();
  const J = 0.42; // where the stalk meets the blade
  s.tube((u) => V(u * (J + 0.05), 0, -0.05 * sin(u * PI)), (u) => mix(0.026, 0.017, u), 6, 7, KIND.stem, { along: (u) => u * 0.3 });
  const lobes = [[0, 1.2, 0.35], [0.98, 0.92, 0.29], [-0.98, 0.92, 0.29]];
  const edge = (g) => {
    let sum = 0.2 ** 5;
    lobes.forEach(([a, len, half]) => {
      const d = g - a;
      if (cos(d) <= 0) return;
      const A = len / 2;
      const r = (2 * A * cos(d) * half * half) / (half * half * cos(d) ** 2 + A * A * sin(d) ** 2);
      sum += (r * (1 + 0.13 * exp(-((d / 0.09) ** 2)))) ** 5;
    });
    return sum ** 0.2;
  };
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

const petalWidth = (w, tip) => (s) => w * (0.3 + 0.7 * sin(PI * min(1, s * 0.78 + 0.06)) ** 0.8) * (1 - s ** tip) ** 0.62 + 0.004;

/* ---------- Shaders ---------- */
const U = {
  uGrow: { value: 0 },   // how far the tubes have grown
  uColour: { value: 0 }, // how far up the colour has climbed
  uMetal: { value: 0 },  // how far the metal has spread, from the flower down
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
  uniform float uGrow;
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
      float roll = aBend.w * p.y; // a rolled petal wraps round its own length
      float z = p.z + (abs(aBend.w) > 1e-3 ? (1.0 - cos(roll)) / aBend.w : 0.0);
      float y = abs(aBend.w) > 1e-3 ? sin(roll) / aBend.w : p.y;
      return vec3((sin(b) - sin(a)) / k - z * sin(b), y, (cos(a) - cos(b)) / k + z * cos(b));
    #else
      if (aPart.z >= 0.0) p = mix(aCentre, p, smoothstep(0.0, 0.16, uGrow - aPart.z) * step(aPart.z, uGrow));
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
  // straw, purple, blue: the colours steel takes when it is heated
  vec3 tempered(float x) {
    vec3 c = mix(vec3(.86, .62, .28), vec3(.50, .12, .38), smoothstep(.05, .4, x));
    return mix(c, vec3(.10, .20, .70), smoothstep(.45, .85, x));
  }
  float gWet, gMetal, gRelief, gVein; // the vein is also a pencil line in the sketch
  void paint(out vec3 plant, out vec3 metal, out float shine) {
    float k = vPart.y, s = vPart.x;
    float grain = noise(vShape * 9.0 + vInfo.z * 31.0);
    gRelief = 0.0; gVein = 0.0; shine = .5;
    metal = vec3(.80, .81, .83);
    if (k < .5) { // stem
      plant = mix(srgb(74., 118., 44.), srgb(148., 176., 70.), smoothstep(.55, 1.2, vInfo.x + s * vInfo.y)) * (.85 + .3 * grain);
      metal = vec3(.78, .60, .42);
    } else if (k < 1.5) { // leaf
      vec2 v = veins(vShape.xy - vec2(.42, 0.));
      plant = mix(srgb(14., 78., 46.), srgb(52., 126., 50.), grain * .5 + .5 * v.y);
      plant = mix(plant, srgb(150., 188., 96.), v.x * .7);
      gRelief = v.y * .012; gVein = smoothstep(.5, 1., v.x); shine = .38;
      metal = vec3(.74, .77, .76);
    } else if (k < 3.5) { // petals, and the greener sepals behind them
      float across = vShape.y * 30.0;
      float ribs = sin(across + sin(vShape.x * 5.0) * .5);
      plant = mix(srgb(84., 0., 26.), srgb(196., 12., 38.), smoothstep(.0, .6, s));
      plant = mix(plant, srgb(232., 58., 70.), smoothstep(.75, 1.0, s) * .5);
      plant *= .92 + .08 * ribs;
      if (k > 2.5) plant = mix(plant, srgb(170., 40., 52.), .5);
      gRelief = ribs * .0022; shine = .55;
      metal = mix(vec3(.86, .52, .46), vec3(.86, .86, .88), smoothstep(.0, .55, s));
    } else if (k < 4.5) { // the banded threads
      float bands = smoothstep(-.15, .15, sin(s * 34.0 - 1.0));
      plant = mix(srgb(84., 16., 104.), srgb(250., 240., 252.), bands * smoothstep(.95, .6, s) * .95);
      plant = mix(plant, srgb(104., 52., 190.), smoothstep(.62, .95, s));
      metal = tempered(s); shine = .4;
    } else if (k < 5.5) { plant = srgb(196., 214., 130.); metal = vec3(.80, .81, .83);
    } else if (k < 6.5) { plant = mix(srgb(226., 170., 28.), srgb(250., 214., 84.), grain); metal = vec3(.93, .71, .33); shine = .8;
    } else if (k < 7.5) { plant = mix(srgb(206., 216., 140.), srgb(112., 22., 74.), smoothstep(.1, .8, s)); metal = vec3(.90, .56, .42);
    } else { plant = mix(srgb(138., 176., 62.), srgb(196., 214., 110.), grain); metal = vec3(.93, .71, .33); }
    // colour climbs from the root; the edge of it is darker, like a wash drying
    float far = vInfo.x + s * vInfo.y + (noise(vShape * 6.0 + vInfo.z * 17.0) - .5) * .09;
    gWet = smoothstep(.0, .035, uColour - far);
    float rim = gWet * (1.0 - smoothstep(.02, .13, uColour - far));
    plant *= 1.0 - .3 * rim;
    gMetal = smoothstep(.0, .06, uMetal - (vInfo.w + s * vInfo.y * .5 + (noise(vShape * 5.0) - .5) * .06));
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
        diffuseColor.rgb = mix(mix(vec3(.80), plant, gWet), metal, gMetal);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(1.0, shine, gWet), vPart.y > .5 && vPart.y < 1.5 ? .30 : .17, gMetal);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${RELIEF}`)
      // light passes through petals and leaves
      .replace('#include <emissivemap_fragment>', `
        totalEmissiveRadiance += plant * gWet * (1.0 - gMetal) * (vPart.y > .5 && vPart.y < 3.5 ? .10 : .05);`)
      .replace('#include <dithering_fragment>', `
        gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(1.5)); // or a bright glint eats the soft edge next to it
        float id = .1 + .8 * fract(vInfo.z * 7.31 + (vPart.y > 5.5 ? .37 : 0.0));
        gInfo = vec4(normal.xy * .5 + .5, id + gVein * .1, 1.0 - max(gWet, gMetal));`);
  };
  return m;
}

function shade(shared) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BEND}`).replace('#include <begin_vertex>', POINT);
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
    fragmentShader: 'varying float h; void main(){ gl_FragColor = vec4(mix(vec3(.20,.19,.19), vec3(.62,.64,.68), smoothstep(-.5, .75, h)), 1.); }',
  })));
  box(-7, 7, 6, 6, 5, 0.1, 9); box(9, 3, 4, 2.4, 9, 0.1, 6); box(0, 11, -2, 9, 3, 0.1, 7); box(-10, -1, -3, 2, 8, 0.1, 3);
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
  const sun = new THREE.DirectionalLight(0xfff4e6, 2.7);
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

  /* Every part that can fly: where it is now, and how it leaves */
  const pieces = [];
  const flight = (throwIt, far) => ({
    far: far * (0.75 + rnd() * 0.5), throwIt,
    side: V(about(1), about(1), about(1)),
    axis: V(about(1), about(1), about(1)).normalize(),
    turn: (1.6 + rnd() * 3.2) * (rnd() < 0.5 ? -1 : 1),
    late: rnd() * 0.12,
  });

  const kits = [];
  const kit = (geometry, count, far) => {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    const bend = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
    const info = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
    bend.setUsage(THREE.DynamicDrawUsage); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aBend', bend); geometry.setAttribute('aInfo', info);
    mesh.customDepthMaterial = depth; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    plant.add(mesh);
    const k = { mesh, bend, info, items: Array.from({ length: count }, () => ({ fly: flight(1, far), id: rnd() })) };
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
  const solo = (geometry, info, home, far) => {
    const own = { uInfo: { value: { x: info[0], y: info[1], z: info[2], w: info[3] } } };
    const mesh = new THREE.Mesh(geometry, surface(own));
    mesh.customDepthMaterial = shade(own); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    plant.add(mesh);
    pieces.push({ mesh, home, fly: flight(1, far) });
  };
  const SEGMENTS = 13;
  for (let k = 0; k < SEGMENTS; k++) {
    const a = k / SEGMENTS; const b = (k + 1) / SEGMENTS;
    const mid = at((a + b) / 2);
    const g = new Shape().tube((s) => at(mix(a, b, s)), (s) => thick(mix(a, b, s)), 14, 12, KIND.stem,
      { birth: (s) => mix(a, b, s), along: (s) => mix(a, b, s), origin: mid }).build();
    solo(g, [0, 1, 0.42, (1 - b) * 0.55 + 0.2], mid, 1.5);
  }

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
    const mid = line(0.5);
    const g = new Shape().tube(line, (s) => mix(0.017, 0.009, s), 190, 7, KIND.stem, { birth: (s) => u + 0.06 + 0.2 * s, along: (s) => u + 0.06 + 0.2 * s, origin: mid }).build();
    solo(g, [0, 1, 0.2 + n * 0.17, 0.3 + n * 0.1], mid, 2.1);
  });

  // leaves
  const leaves = kit(leafShape(), NODES.length, 2.1);
  const LEAF = [ // turn round the stem, size, droop
    [0.35, 0.36, 0.5], [PI - 0.35, 0.36, 0.5], [2.95, 0.8, 0.5], [0.3, 0.86, 0.45], [3.45, 0.8, 0.62], [-0.3, 0.72, 0.7], [2.75, 0.56, 0.7], [0.35, 0.46, 0.8]];

  // flower
  const sepals = kit(new Shape().blade(1.2, petalWidth(0.25, 3.4), 0.026, 0.16, KIND.sepal).build(), 5, 2.4);
  const petals = kit(new Shape().blade(1.24, petalWidth(0.33, 3.8), 0.022, 0.13, KIND.petal).build(), 5, 2.6);
  const thread = (r0, r1, n = 12) => new Shape().tube((s) => V(s, 0, 0), (s) => mix(r0, r1, s ** 1.6) + (s > 0.97 ? -r1 * 0.5 : 0), n, 6, KIND.thread).build();
  const outer = kit(thread(0.021, 0.009, 20), 68, 2.7);
  const inner = kit(thread(0.024, 0.014, 16), 52, 2.4);
  const heart = kit(thread(0.05, 0.07, 6), 30, 2.0);
  const cup = kit(new Shape().ball(V(0, 0, 0), 0.17, 0.19, 0.19, KIND.stem).build(), 1, 1.0);
  const column = kit(new Shape().tube((s) => V(s, 0, 0), (s) => 0.05 + 0.014 * cos(s * PI * 2), 8, 10, KIND.stalk).build(), 1, 1.6);
  const anthers = kit(new Shape().tube((s) => V(s * 0.36, 0, 0), (s) => mix(0.032, 0.02, s), 6, 8, KIND.stalk)
    .ball(V(0.37, 0, 0.035), 0.075, 0.17, 0.05, KIND.anther).build(), 5, 2.3);
  const stigmas = kit(new Shape().tube((s) => V(s * 0.42, 0, 0), (s) => mix(0.024, 0.03, s), 10, 8, KIND.stigma)
    .ball(V(0.44, 0, 0), 0.062, 0.072, 0.062, KIND.stigma, 1).build(), 3, 2.2);
  const seed = kit(new Shape().ball(V(0, 0, 0), 0.15, 0.118, 0.118, KIND.seed, 0.5, 20, 14).build(), 1, 0);

  const REACH = 1.0; // distance from the root to the flower
  const info = (k, fill) => { k.items.forEach((it, i) => k.info.set(fill(i, it), i * 4)); k.info.needsUpdate = true; };
  info(leaves, (i, it) => [NODES[i], 0.22, it.id, 0.75 - NODES[i] * 0.55]);
  info(sepals, (i, it) => [REACH + 0.02, 0.36, it.id, 0.12]);
  info(petals, (i, it) => [REACH + 0.04, 0.36, it.id, 0.1]);
  info(outer, (i, it) => [REACH + 0.08, 0.3, it.id, 0.04]);
  info(inner, (i, it) => [REACH + 0.06, 0.26, it.id, 0.02]);
  info(heart, (i, it) => [REACH + 0.04, 0.2, it.id, 0]);
  info(cup, () => [REACH - 0.02, 0.04, 0.42, 0.2]);
  info(column, () => [REACH + 0.04, 0.1, 0.61, 0]);
  info(anthers, (i, it) => [REACH + 0.12, 0.12, it.id, 0]);
  info(stigmas, (i, it) => [REACH + 0.14, 0.12, it.id, 0]);
  info(seed, () => [REACH + 0.1, 0.06, 0.77, 0]);

  // small differences from one thread to the next
  const jitter = (k, a) => k.items.forEach((it) => { it.j = [about(a), about(a), 0.9 + rnd() * 0.16]; });
  [sepals, petals, outer, inner, heart, anthers, stigmas].forEach((k) => jitter(k, 0.09));

  /* ---------- One moment ---------- */
  const m = new THREE.Matrix4(); const n = new THREE.Matrix4(); const flower = new THREE.Matrix4();
  const q = new THREE.Quaternion(); const q2 = new THREE.Quaternion();
  const pos = V(); const scl = V(); const one = V(1, 1, 1); const X = V(1, 0, 0); const Z = V(0, 0, 1);
  const centre = V(0.02, 2.7, -0.1);

  /* Where a part is once the plant has come apart: fast out, hanging almost still, then down */
  const fly = (matrix, f, t) => {
    const s = t - BURST - f.late;
    if (s <= 0) return;
    matrix.decompose(pos, q, scl);
    const out = pos.clone().sub(centre);
    const up = clamp((pos.y - 1.6) / 1.4); // the flower sits high, so its parts spread down as well as up
    out.normalize().addScaledVector(f.side, 0.55);
    out.x *= 1.3; out.y = out.y * 0.72 + mix(0.16, -0.58, up); out.z = out.z * 0.6 + 0.1;
    const go = f.far * (1 - exp(-4.4 * s)) + 0.16 * s;
    const fall = max(0, s - 1.0 - f.late * 2.5);
    pos.addScaledVector(out, go * mix(0.8, 1, up));
    pos.y -= 3.6 * fall * fall;
    q2.setFromAxisAngle(f.axis, f.turn * (1 - exp(-3.2 * s)) + f.turn * 0.22 * s);
    q.premultiply(q2);
    matrix.compose(pos, q, scl);
  };
  const place = (k, i, matrix, bend, t) => {
    fly(matrix, k.items[i].fly, t);
    k.mesh.setMatrixAt(i, matrix);
    k.bend.set(bend, i * 4);
  };
  const turned = (a) => n.makeRotationZ(a);

  function pose(t) {
    // growing in small pushes, like a time-lapse
    const g = part(t, 0.1, 5.1);
    const grow = clamp(smooth(g) * 0.7 + g * 0.3 + sin(g * PI * 7) * 0.006);
    const open = part(t, 4.75, 6.75);
    const tense = smooth(part(t, BURST - 0.3, BURST)) * (t < BURST ? 1 : 0); // a breath in before it lets go
    U.uGrow.value = t < 0.1 ? -1 : grow * 1.02 + smooth(part(t, 4.9, 5.8)) * 0.42;
    U.uColour.value = -0.15 + inOut(part(t, 2.5, 6.5)) * 1.95;
    if (t < 2.5) U.uColour.value = -1;
    U.uMetal.value = -0.1 + part(t, METAL, BURST - 0.12) * 1.45;
    if (t < METAL) U.uMetal.value = -1;
    const gone = t > SEED_LANDS + 0.35;

    U.uCut.value = t < BURST || t > SEED_LANDS ? 1 : 0;
    const breathe = sin(t * 1.7) * 0.03;

    pieces.forEach((p) => {
      m.makeTranslation(p.home.x, p.home.y, p.home.z);
      fly(m, p.fly, t);
      p.mesh.matrixAutoUpdate = false; p.mesh.matrix.copy(m); p.mesh.visible = !gone;
    });

    LEAF.forEach(([turn, size, droop], i) => {
      const k = outCubic(part(grow, NODES[i] + 0.015, NODES[i] + 0.34));
      const u = NODES[i];
      const c = at(u);
      const s = max(0.0001, k * size * (1 + 0.02 * sin(t * 1.3 + i)));
      // blades face the reader, tips out and a little down
      q.setFromEuler(new THREE.Euler(-0.5 + 0.22 * sin(i * 2.3), 0, turn > 1.6 ? turn - 0.05 : turn, 'ZXY'));
      if (i < 2) q.setFromEuler(new THREE.Euler(-1.05, 0, turn, 'ZXY'));
      m.compose(pos.set(c.x, c.y, c.z + 0.03), q, scl.set(s, s, s));
      const fold = 1 - k;
      place(leaves, i, m, [0.95 * fold + 0.2 + breathe - tense * 0.12, mix(1.5, -droop, k), 0, mix(3.2, 0.001, k)], t);
    });

    // the flower rides the tip as a bud, then turns to face you
    const tip = at(grow);
    const ahead = at(max(0.02, grow)).sub(at(max(0, grow - 0.03))).normalize();
    const faced = V(-0.36, 0.26 + 0.02 * sin(t * 1.1), 1).normalize();
    const face = ahead.lerp(faced, smooth(part(grow, 0.78, 1))).normalize();
    q.setFromUnitVectors(Z, face);
    const bud = grow < 0.03 ? 0.0001 : mix(0.13, 0.42, smooth(part(grow, 0.05, 0.8))) + 0.6 * smooth(part(t, 4.0, 6.2));
    flower.compose(tip.addScaledVector(face, 0.1 * bud), q, scl.setScalar(bud * (1 - 0.035 * tense)));

    const ring = (k, from, r, z, scale, bendOf, offset = 0) => k.items.forEach((it, i) => {
      const count = k.items.length;
      const o = spring(clamp((open - from - it.j[0] * 0.5 - (i / count) * 0.05) / 0.62));
      const a = (i / count) * PI * 2 + offset + it.j[0] * (count > 5 ? 0.6 : 0.4);
      m.copy(flower).multiply(turned(a));
      n.makeTranslation(r, 0, z); m.multiply(n);
      const s = scale * it.j[2];
      n.makeScale(s, s, s); m.multiply(n);
      place(k, i, m, bendOf(o, it), t);
    });
    const T = tense * 0.22;
    ring(sepals, 0, 0.1, -0.02, 1, (o, it) => [mix(1.42, -0.12 + it.j[1], o) + T, mix(1.05, -0.38, o), 0, mix(3.4, 0.001, o)], PI / 2);
    ring(petals, 0.08, 0.1, 0.02, 1, (o, it) => [mix(1.46, 0.02 + it.j[1], o) + T, mix(1.0, -0.42, o), 0, mix(3.4, 0.001, o)], PI / 2 + PI / 5);
    ring(outer, 0.14, 0.17, 0.05, mix(0.3, 0.98, smooth(part(open, 0.08, 0.6))), (o, it) => [mix(1.5, 0.5 + it.j[1], o) + T + breathe, mix(0.6, -0.55 + it.j[0] * 3, o) + 0.9 * T, 0.05, 0]);
    ring(inner, 0.18, 0.14, 0.07, mix(0.28, 0.66, smooth(part(open, 0.1, 0.62))), (o, it) => [mix(1.5, 0.86 + it.j[1], o) + T, mix(0.5, -1.0, o), 0.04, 0], 0.03);
    ring(heart, 0.14, 0.1, 0.06, 0.2, (o) => [mix(1.5, 1.15, o), 0.2, 0, 0]);

    n.makeTranslation(0, 0, -0.06);
    m.copy(flower).multiply(n).multiply(n.makeRotationY(-PI / 2));
    place(cup, 0, m, [0, 0, 0, 0], t);
    const rise = 0.35 + 0.65 * smooth(part(open, 0.3, 0.9));
    m.copy(flower).multiply(n.makeRotationY(-PI / 2)).multiply(n.makeScale(0.66 * rise, 1, 1));
    place(column, 0, m, [0, 0, 0, 0], t);
    ring(anthers, 0.3, 0.02, 0.5 * rise, mix(0.4, 1, smooth(part(open, 0.35, 0.9))), (o, it) => [mix(1.4, 0.12 + it.j[1], o), mix(0, -0.9, o), 0, 0], PI / 2);
    ring(stigmas, 0.36, 0.03, 0.72 * rise, mix(0.3, 1, smooth(part(open, 0.45, 1))), (o, it) => [mix(1.5, 0.85 + it.j[1], o), mix(0, -2.3, o), 0, 0], 0.5);

    // the seed stays behind: it hangs where the flower was, drops to the page, and is the start of the next one
    m.copy(flower).multiply(n.makeTranslation(0, 0, 0.7 * rise)).multiply(n.makeRotationY(-PI / 2));
    if (t > BURST) {
      m.decompose(pos, q, scl);
      const s = t - BURST;
      const from = pos.y;
      const f = part(t, SEED_LANDS - 0.72, SEED_LANDS);
      pos.x = mix(pos.x, 0, smooth(part(t, BURST + 0.2, SEED_LANDS)));
      pos.z = mix(pos.z, 0, smooth(part(t, BURST + 0.2, SEED_LANDS)));
      const hop = part(t, SEED_LANDS, SEED_LANDS + 0.42);
      pos.y = mix(from + 0.12 * sin(min(s, 1.6) * 1.9), 0.1, f * f) + 0.34 * 4 * hop * (1 - hop);
      q2.setFromAxisAngle(X, 5.4 * (1 - exp(-1.4 * s)) + f * 2);
      q.premultiply(q2);
      m.compose(pos, q, scl.setScalar(1.02));
    }
    // on the page it turns back into pencil; at the start of the loop it sinks away under the sprout
    const landed = part(t, SEED_LANDS + 0.42, SEED_LANDS + 0.95);
    if (t < 1.1) m.compose(pos.set(0, 0.1 - 0.12 * smooth(part(t, 0.3, 1.1)), 0), q.setFromAxisAngle(X, 0.4), scl.setScalar(1.02 * (1 - 0.8 * smooth(part(t, 0.3, 1.1)))));
    seed.info.setW(0, landed > 0 ? 9 : 0);
    seed.info.setX(0, t < 1.1 || landed > 0 ? 9 : REACH + 0.1);
    seed.info.needsUpdate = true;
    seed.mesh.setMatrixAt(0, m); seed.bend.set([0, 0, 0, 0], 0);
    seed.mesh.visible = true;

    kits.forEach((k) => {
      k.mesh.instanceMatrix.needsUpdate = true; k.bend.needsUpdate = true;
      if (k !== seed) k.mesh.visible = !gone;
    });
    page.material.uniforms.uShadow.value = max(1 - smooth(part(t, 3.3, 4.6)), landed);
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
    camera.position.set(0, 3.35, 14.5); camera.lookAt(0, 2.2, 0);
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
