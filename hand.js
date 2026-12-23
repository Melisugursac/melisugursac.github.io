/* The hero: a hand drawn joint by joint, then cement, moss and flowers grow over the drawing, and it turns towards the pointer.
   The sculpture was rendered from 11 angles (img/hero/hand-v*). They are laid over a light 3D shape of the same hand,
   so it can stand at any angle in between and its fingers can really bend.
   One small WebGL canvas plays it all: no 3D library and no video. Lengths are pixels of the 1488 x 1500 render. */

export const TIMES = { idea: 0, product: 2.5, people: 6, still: { idea: 2.4, product: 5.9, people: 7.7 } };
const DRAW = [0.1, 2.35];     // the lines
const CEMENT = [2.4, 3.9];    // climbs from the wrist to the fingertips
const MOSS = [2.8, 4.5];
const BLOOM = [3.4, 5.9];     // first stem starts, last flower is open
const MOVE = 4.7;            // from here the fingers move, one after the other, and never stop

const DIR = new URL('img/hero/', document.baseURI);
const VER = '?v=4';
const WAVE = 5;               // seconds for one wave through the fingers
const TURNS = { from: 12, step: 12, count: 11, start: 1, edge: 156 }; // degrees of the first picture, between two, how many, which one is the angle of the drawing, and what these pictures have extra on the left
const BASE = [905, 1262];     // where the arm meets the ground
const REST = -13;             // degrees it stands at without a pointer. A pointer turns it 90 in all, drift included
const VIEW = { x: 800, y: 712, h: 1330 };
const SHADE = { box: [260, 860, 1640, 1420], cols: 2, rows: 6 }; // the shadows on the ground, one for each angle, in one sheet

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const out = (x) => 1 - (1 - clamp(x)) ** 3;

const PLACE = `
uniform vec4 uView; uniform float uLean;
const vec2 BASE = vec2(${BASE.join('.,')}.);
vec4 place(vec2 p) { return vec4((p - uView.xy) / uView.zw * vec2(2., -2.), 0., 1.); }
/* The arm leans from the wrist: the foot stands still, the hand above it swings as one piece */
vec2 lean(vec2 p, float by) { vec2 d = p - BASE; float a = by * smoothstep(90., 560., length(d)), c = cos(a), s = sin(a); return BASE + vec2(d.x * c - d.y * s, d.x * s + d.y * c); }
`;
const NOISE = `float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
`;

const LAYER_VS = `#version 300 es
uniform vec4 uView; uniform vec4 uBox; in vec2 aAt; out vec2 vP;
void main() { vP = mix(uBox.xy - 190., uBox.zw + 190., aAt); gl_Position = vec4((vP - uView.xy) / uView.zw * vec2(2., -2.), 0., 1.); }`;

const GROUND_FS = `#version 300 es
precision highp float; in vec2 vP; out vec4 o; uniform vec4 uBox; uniform sampler2D uA, uB, uShade; uniform float uFlowers, uSpread, uLean; uniform vec4 uTurned; // two angles, how far between them, and how much of it
vec4 shade(float k, vec2 p) {
  const vec4 b = vec4(${SHADE.box.join('.,')}.); vec2 u = (p - b.xy) / (b.zw - b.xy);
  if (min(u.x, u.y) < 0. || max(u.x, u.y) > 1.) return vec4(0.);
  return texture(uShade, (vec2(mod(k, ${SHADE.cols}.), floor(k / ${SHADE.cols}.)) + clamp(u, .003, .997)) / vec2(${SHADE.cols}., ${SHADE.rows}.));
}
void main() {
  vec2 p = vP; p.x -= uLean * 420. * smoothstep(${BASE[1] - 70}., ${BASE[1] - 260}., p.y); // the shadow of the hand and the flowers goes with them
  vec2 q = (p - uBox.xy) / (uBox.zw - uBox.xy);
  float d = length((vP - vec2(${BASE.join('.,')}.)) * vec2(1., 1.6));
  vec4 c = min(q.x, q.y) < 0. || max(q.x, q.y) > 1. ? vec4(0.) : mix(texture(uA, q), texture(uB, q), uFlowers);
  if (uTurned.w > 0.) c = mix(c, mix(shade(uTurned.x, p), shade(uTurned.y, p), uTurned.z), uTurned.w);
  o = c * smoothstep(0., 260., uSpread * 1100. - d);
}`;

const HAND_FS = `#version 300 es
precision highp float; in vec2 vP; out vec4 o;
uniform vec4 uBox; uniform sampler2D uCement, uMoss, uMap; uniform float uCementUp, uMossUp;
${PLACE}
${NOISE}vec2 box(vec2 p) { return (p - uBox.xy) / (uBox.zw - uBox.xy); }
void main() {
  vec2 p = lean(vP, -uLean);
  vec2 q = box(p); vec3 m = texture(uMap, q).rgb;
  float n = noise(p / 46.) * .7 + noise(p / 17.) * .3, tuft = noise(p / 38.);
  float c = smoothstep(0., .07, uCementUp * 1.30 - .02 - m.r - n * .13);
  vec4 a = texture(uCement, q), b = texture(uMoss, q);
  // moss spreads leaf by leaf (light leaves first), and stands out past the edge of the hand a moment later
  float leaf = 1. - clamp(dot(b.rgb, vec3(1.1)) / max(b.a, .05), 0., 1.);
  float g = smoothstep(0., .20, uMossUp * 1.86 - .02 - m.r - tuft * .18 - leaf * .16 - (1. - a.a) * .28);
  a *= c;
  o = mix(a, b, g);
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) o = vec4(0.);
}`;

/* The shape of the hand, in space. Its points know where they are in the pictures from the two nearest angles */
const SPACE = `
uniform mat4 uCam; uniform vec2 uAxis;
vec3 spin(vec3 p, vec2 a) { p.xy -= uAxis; return vec3(p.x * a.x - p.y * a.y + uAxis.x, p.x * a.y + p.y * a.x + uAxis.y, p.z); }
vec3 seen(vec3 p) { vec4 q = uCam * vec4(p, 1.); return vec3((q.x / q.w * .5 + .5) * 1488., (.5 - q.y / q.w * .5) * 1500., (q.w - 11.7) / 4.); }
`;
const BODY_VS = `#version 300 es
in vec3 aRest, aMid, aCos, aSin, aOut; in vec2 aHalf; uniform vec3 uWave; uniform vec2 uNow, uK0, uK1; uniform float uShell; uniform vec3 uEye;
out vec3 vA, vB; out vec2 vFace; out float vMoss;
${PLACE}${SPACE}
float facing(vec3 p, vec2 a) { return dot(normalize(uEye - spin(p, a)), spin(vec3(aOut.xy + uAxis, aOut.z), a) - vec3(uAxis, 0.)); }
void main() {
  vec3 rest = aRest + aOut * uShell * aHalf.y, now = rest + uWave.x * aMid + uWave.y * aCos + uWave.z * aSin;
  if (uShell > 0.) { // the loose edge belongs to the outline, not to a side: keep it level with the middle of the arm or finger
    vec3 to = normalize(uEye - spin(aRest, uNow)); to = vec3(to.x * uNow.x + to.y * uNow.y, to.y * uNow.x - to.x * uNow.y, to.z);
    rest -= to * dot(rest - (aRest - aOut * aHalf.x), to);
  }
  vA = seen(spin(rest, uK0)); vB = seen(spin(rest, uK1)); vFace = vec2(facing(aRest, uK0), facing(aRest, uK1));
  vMoss = smoothstep(.02, .08, aHalf.y);
  vec3 p = seen(spin(now, uNow)); gl_Position = place(lean(p.xy, uLean)); gl_Position.z = p.z;
}`;
const BODY_FS = `#version 300 es
precision highp float; precision highp sampler2DArrayShadow;
in vec3 vA, vB; in vec2 vFace; in float vMoss; out vec4 o;
uniform sampler2D uP0, uP1; uniform vec4 uC0, uC1; uniform sampler2DArrayShadow uNear; uniform vec2 uPair; uniform float uF, uFade, uShell;
vec4 from(sampler2D t, vec4 c, vec2 p) { vec2 u = (p + vec2(${TURNS.edge}., 0.) - c.xy) / c.zw; return min(u.x, u.y) < 0. || max(u.x, u.y) > 1. ? vec4(0.) : texture(t, u); }
${NOISE}
/* A picture only counts where that point could be seen from its angle */
float known(vec3 v, float face, float k) { return smoothstep(-.05, .35, face) * texture(uNear, vec4((v.x + ${TURNS.edge}.) / 1800., v.y / 1500., k, v.z * .5 + .5 - .006)) + .0004; }
/* The loose edge: only what stands out past the hand itself */
float outside(vec3 v, float k) { return (.1 + texture(uNear, vec4((v.x + ${TURNS.edge}.) / 1800., v.y / 1500., k, .999))); }
void main() {
  // from one angle to the next leaf by leaf where there is moss: two pictures laid over each other would blur it
  float n = noise(vA.xy / 9.) * .6 + noise(vA.xy / 4.) * .4, w = mix(.5, .12, vMoss), b = clamp(smoothstep(-w, w, uF * (1. + 2. * w) - w - mix(.5, clamp(n * 1.5 - .25, 0., 1.), vMoss)), uF * .03, 1. - (1. - uF) * .03), a = 1. - b;
  if (uShell == 0.) { a *= known(vA, vFace.x, uPair.x); b *= known(vB, vFace.y, uPair.y); }
  else { a *= outside(vA, uPair.x); b *= outside(vB, uPair.y); }
  vec4 one = from(uP0, uC0, vA.xy), two = from(uP1, uC1, vB.xy);
  a *= one.a + .01; b *= two.a + .01; // an empty place in one picture never makes a hole in the other
  vec4 c = (one * a + two * b) / (a + b);
  if (uShell > 0.) c *= smoothstep(.10, .22, (max(c.r, c.g) - c.b + .01) / (max(c.r, c.g) + .01)) * smoothstep(0., .3, vMoss); // moss is green or red, bare cement grey
  if (c.a < .02) discard;
  o = c * uFade;
}`;
/* Only how near each part is, from each angle */
const NEAR_VS = `#version 300 es
in vec3 aRest; uniform vec2 uNow;
${SPACE}
void main() { vec3 p = seen(spin(aRest, uNow)); gl_Position = vec4((p.x + ${TURNS.edge}.) / 900. - 1., p.y / 750. - 1., p.z, 1.); }`;
const NEAR_FS = `#version 300 es
precision lowp float; void main() {}`;

const INK_VS = `#version 300 es
in vec2 aP; in vec2 aN; in vec4 aS; // side, half width, time, dryness
uniform float uPx; uniform vec4 uBox; out vec4 vS; out vec2 vQ; out vec2 vP;
${PLACE}
void main() { vec2 p = aP + aN * aS.x * (aS.y + uPx); vS = vec4(aS.x * (aS.y + uPx), aS.yzw); vP = p; vQ = (p - uBox.xy) / (uBox.zw - uBox.xy); gl_Position = place(lean(p, uLean)); }`;
const INK_FS = `#version 300 es
precision highp float; in vec4 vS; in vec2 vQ; in vec2 vP; out vec4 o; uniform sampler2D uMap; uniform float uT, uPx, uGone;
void main() {
  if (vS.z > uT) discard;
  float a = clamp((max(vS.y, uPx * .5) - abs(vS.x)) / uPx + .5, 0., 1.);
  a *= 1. - vS.w * (.75 + .5 * sin(vP.x * .21 + vP.y * .17));
  a *= 1. - smoothstep(0., .10, uGone * 1.40 - texture(uMap, vQ).r - .13);
  o = vec4(vec3(.09, .085, .09) * a, a);
}`;

const FLOWER_VS = `#version 300 es
in vec3 aP; in vec4 aT; in vec3 aK; out vec4 vT; out vec3 vK; out vec2 vP;
${PLACE}
void main() { vT = aT; vK = aK; vP = aP.xy; gl_Position = place(lean(aP.xy, uLean)); gl_Position.z = aP.z; }`;
const FLOWER_FS = `#version 300 es
precision highp float; in vec4 vT; in vec3 vK; in vec2 vP; out vec4 o; uniform sampler2D uSheet, uHeads;
${PLACE}
void main() {
  if (vK.x < .5) {                                                             // stem: a thin round stalk lit from the left
    float r = sqrt(max(0., 1. - vT.x * vT.x)), l = .42 + .42 * r - .30 * vT.x;
    vec3 c = mix(vec3(.20, .27, .07), vec3(.47, .56, .24), clamp(l, 0., 1.)) * mix(.62, 1.05, vT.y);
    float a = clamp((1. - abs(vT.x)) * vT.z + .15, 0., 1.) * vT.w; o = vec4(c * a, a);
  } else if (vK.x < 1.5) o = mix(texture(uSheet, vT.xy), texture(uSheet, vT.zw), vK.y) * vK.z; // head: between two stages of opening
  else o = mix(texture(uHeads, vT.xy), texture(uHeads, vT.zw), vK.y) * vK.z;                   // open: between two angles
}`;

export function createHand(canvas, { led = true } = {}) { // led: a pointer turns it. Otherwise it turns slowly by itself, with only the angles that needs, until it is dragged
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('no WebGL2');
  const program = (vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(p));
    const u = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
    return { p, u, a: (n) => gl.getAttribLocation(p, n) };
  };
  const mesh = (prog, parts, stride) => { // parts: [name, size]
    const vao = gl.createVertexArray(), vbo = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    let at = 0;
    parts.forEach(([name, size]) => { const l = prog.a(name); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, at * 4); } at += size; });
    return { vao, vbo };
  };

  const ground = program(LAYER_VS, GROUND_FS), hand = program(LAYER_VS, HAND_FS), ink = program(INK_VS, INK_FS), body = program(BODY_VS, BODY_FS), near = program(NEAR_VS, NEAR_FS), flower = program(FLOWER_VS, FLOWER_FS);
  const quads = [ground, hand].map((p) => { const m = mesh(p, [['aAt', 2]], 2); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); return m; });
  const inkMesh = mesh(ink, [['aP', 2], ['aN', 2], ['aS', 4]], 8);
  const flowerMesh = mesh(flower, [['aP', 3], ['aT', 4], ['aK', 3]], 10);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let data = null;
  let inkCount = 0;
  const tex = {};
  const state = { drawn: false, ready: false, moves: false, all: false };
  const texture = async (name, file, mip) => {
    const res = await fetch(new URL(`${file}.webp${VER}`, DIR));
    if (!res.ok) throw new Error(file);
    const image = await createImageBitmap(await res.blob(), { premultiplyAlpha: 'premultiply' });
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    image.close();
    tex[name] = t;
  };

  /* The lines, as strips. Construction first, then the ovals, then the strong lines; several at a time, like quick pulls */
  const buildInk = (strokes) => {
    const v = [];
    const rank = [0, 0.16, 0.34, 0.30, 0.46];
    const seen = [0, 0, 0, 0, 0], total = [0, 0, 0, 0, 0];
    strokes.forEach((s) => total[s.k]++);
    strokes.forEach((s) => {
      const n = s.w.length, P = s.p;
      let len = 0;
      const L = [0];
      for (let i = 1; i < n; i++) { len += Math.hypot(P[2 * i] - P[2 * i - 2], P[2 * i + 1] - P[2 * i - 1]); L.push(len); }
      const span = 0.10 + Math.min(0.16, len / 2600);
      const start = rank[s.k] + (seen[s.k]++ / total[s.k]) * (1 - span - rank[s.k]) * (s.k < 3 ? 0.62 : 1);
      const row = [];
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
        let nx = -(P[2 * b + 1] - P[2 * a + 1]), ny = P[2 * b] - P[2 * a];
        const m = Math.hypot(nx, ny) || 1;
        nx /= m; ny /= m;
        const u = L[i] / len, t = start + span * (u + Math.sin(u * Math.PI * 2) * -0.08); // slow, fast, slow
        row.push([-1, 1].map((e) => [P[2 * i], P[2 * i + 1], nx, ny, e, s.w[i] / 2, t, s.d]));
      }
      for (let i = 1; i < n; i++) { const [a, b] = row[i - 1], [c, d] = row[i]; v.push(...a, ...b, ...c, ...b, ...d, ...c); }
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, inkMesh.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    inkCount = v.length / 8;
  };

  /* Points in space, turned on the base and seen by the camera */
  const spin = (deg) => { const a = deg * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
  const project = (f, deg) => {
    const { cam: M, axis } = data, [c, s] = spin(deg);
    for (let i = 0; i < N; i++) {
      const X = f.p[3 * i] - axis[0], Y = f.p[3 * i + 1] - axis[1], z = f.p[3 * i + 2], x = X * c - Y * s + axis[0], y = X * s + Y * c + axis[1];
      const w = M[3][0] * x + M[3][1] * y + M[3][2] * z + M[3][3];
      f.now[3 * i] = ((M[0][0] * x + M[0][1] * y + M[0][2] * z + M[0][3]) / w * 0.5 + 0.5) * 1488;
      f.now[3 * i + 1] = (0.5 - (M[1][0] * x + M[1][1] * y + M[1][2] * z + M[1][3]) / w * 0.5) * 1500;
      f.now[3 * i + 2] = (w - 11.7) / 4;
    }
  };

  let bodyMesh, nearMesh, bodyCount = 0, nearMap;
  const buildBody = ({ body: b, cam, axis, eye }) => {
    const n = b.v.length / 3, v = new Float32Array(n * 17);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { v[i * 17 + j] = b.v[3 * i + j] / b.k; v[i * 17 + 3 + j] = b.m[3 * i + j] / b.k; v[i * 17 + 6 + j] = b.a[3 * i + j] / b.k; v[i * 17 + 9 + j] = b.b[3 * i + j] / b.k; v[i * 17 + 12 + j] = b.n[3 * i + j] / 100; }
    for (let i = 0; i < n; i++) { v[i * 17 + 15] = b.h[2 * i] / 1000; v[i * 17 + 16] = b.h[2 * i + 1] / 1000; }
    const index = new Uint16Array(b.f), parts = [['aRest', 3], ['aMid', 3], ['aCos', 3], ['aSin', 3], ['aOut', 3], ['aHalf', 2]];
    const made = [body, near].map((p) => { const m = mesh(p, parts, 17); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); return m; });
    [bodyMesh, nearMesh] = made; bodyCount = index.length;
    const M = new Float32Array(16);
    cam.forEach((row, i) => row.forEach((x, j) => { M[j * 4 + i] = x; }));
    [body, near].forEach((p) => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uCam, false, M); gl.uniform2f(p.u.uAxis, axis[0], axis[1]); });
    gl.useProgram(body.p); gl.uniform3f(body.u.uEye, eye[0], eye[1], eye[2]);
    // what each angle can see
    const W = 720, H = 600, fb = gl.createFramebuffer();
    nearMap = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, nearMap);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.DEPTH_COMPONENT16, W, H, TURNS.count);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.viewport(0, 0, W, H); gl.useProgram(near.p); gl.bindVertexArray(nearMesh.vao); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    for (let k = 0; k < TURNS.count; k++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, nearMap, 0, k);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(near.u.uNow, ...spin(TURNS.from - k * TURNS.step));
      gl.drawElements(gl.TRIANGLES, bodyCount, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.disable(gl.DEPTH_TEST);
  };

  const N = 20;
  let verts = null;
  const buildFlowers = (list) => {
    verts = new Float32Array(list.length * ((N - 1) * 6 + 6) * 10);
    gl.bindBuffer(gl.ARRAY_BUFFER, flowerMesh.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
    const order = list.map((f, i) => i);
    list.forEach((f, i) => { f.now = new Float32Array(3 * N); project(f, 0); f.c = f.now.slice(); });
    order.sort((a, b) => list[a].c[0] - list[b].c[0]);
    list.forEach((f, i) => { const r = order.indexOf(i) / list.length; f.start = ((r * 0.62 + ((i * 0.618) % 1) * 0.38)); f.phase = (i * 2.4) % 6.28; f.big = Math.min(1, f.s[2] / 230); });
  };

  const loading = (async () => {
    const res = await fetch(new URL(`hand.json${VER}`, DIR));
    if (!res.ok) throw new Error('hand.json');
    const json = await res.json();
    await texture('map', 'hand-map');
    data = json; buildInk(json.ink); buildFlowers(json.flowers); buildBody(json);
    state.drawn = true; // from here the drawing can start, the rest arrives behind it
    await Promise.all([texture('cement', 'hand-cement', true), texture('moss', 'hand-moss', true), texture('ground0', 'hand-ground0'), texture('ground1', 'hand-ground1'), texture('sheet', 'hand-flowers', true)]);
    state.ready = true;
  })();
  // the angles come last, the nearest first: nothing waits for them. It can turn as far as they have arrived
  const have = [TURNS.start, TURNS.start];
  let drag;
  const dragged = new Promise((ok) => { drag = ok; });
  loading.then(async () => {
    const S = TURNS.start, two = (k) => String(k).padStart(2, '0');
    await Promise.all([texture('heads', 'hand-heads', true), texture('shade', 'hand-shade'), texture(`v${S}`, `hand-v${two(S)}`, true)]);
    state.moves = true; late = now;
    await texture(`v${S - 1}`, `hand-v${two(S - 1)}`, true); have[0] = S - 1;
    for (let k = S + 1; k < TURNS.count; k++) {
      if (k === S + 3 && !led) await dragged;
      await texture(`v${k}`, `hand-v${two(k)}`, true); have[1] = k;
    }
    state.all = true;
  }).catch(() => {});

  let now = 0, late = 0; // on a slow connection the fingers start when the pictures are here
  const look = { x: REST, y: 0 }; // x: turn on the base, in degrees; y: lean from the wrist, in radians
  /* Where to look for a pointer at this place on the screen. Left of the hand it points left, in front it opens towards you, right of it it points right */
  const towards = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect(), k = VIEW.h / r.height;
    const x = VIEW.x + (clientX - r.left - r.width / 2) * k - BASE[0], y = VIEW.y + (clientY - r.top - r.height / 2) * k - BASE[1];
    const side = clamp(x / Math.hypot(x, 420) * 1.12, -1, 1);
    return { x: REST - 42 - side * 42, y: clamp((Math.atan2(x, Math.max(260, -y)) - side * 0.45) * 0.2, -0.1, 0.1) };
  };
  const view = new Float32Array(4);
  let quality = 1, px = 1;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const k = Math.min(devicePixelRatio || 1, 2, 1500 / h) * quality;
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
    view.set([VIEW.x, VIEW.y, VIEW.h * (w / h), VIEW.h]);
    px = VIEW.h / canvas.height;
  };
  resize();

  const bind = (prog, names) => { gl.useProgram(prog.p); names.forEach(([u, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[t] || null); gl.uniform1i(prog.u[u], i); }); };

  /* Stems grow along their curve; the head rides on the end and opens. Everything bends more the further it is from the root */
  let was = 0;
  const layFlowers = (t, clock, live, deg, [k0y, k1y, between]) => {
    const list = data.flowers, [sw, sh] = data.sheet, [hw, hh] = data.heads;
    if (deg !== was) { list.forEach((f) => project(f, deg)); list.sort((a, b) => b.now[3 * N - 1] - a.now[3 * N - 1]); was = deg; } // the far ones first
    let o = 0;
    const put = (x, y, z, a, b, c, d, k, m, al) => { verts[o++] = x; verts[o++] = y; verts[o++] = z; verts[o++] = a; verts[o++] = b; verts[o++] = c; verts[o++] = d; verts[o++] = k; verts[o++] = m; verts[o++] = al; };
    const X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N);
    for (const f of list) {
      const from = BLOOM[0] + f.start * 1.15;
      const g = out((t - from) / 1.15);
      if (g < 0.002) continue;
      const open = ease(0.62, 1, g) * ease(from + 0.45, from + 1.45, t);
      const c = f.now, high = (c[1] - c[3 * N - 2]) / 700;
      const breeze = Math.sin(clock * 1.05 + f.phase * 0.35 - f.c[0] * 0.004) * 9 + Math.sin(clock * 1.9 + f.phase) * 3.5;
      const bend = (breeze * live + (1 - g) * 26 * Math.sin(f.phase)) * (0.35 + high);
      for (let i = 0; i < N; i++) {
        const u = (i / (N - 1)) * g, s = u * (N - 1), j = Math.min(N - 2, s | 0), e = s - j;
        const x = c[3 * j] + (c[3 * j + 3] - c[3 * j]) * e, y = c[3 * j + 1] + (c[3 * j + 4] - c[3 * j + 1]) * e;
        X[i] = x + bend * u * u; Y[i] = y + Math.abs(bend) * 0.06 * u * u; Z[i] = c[3 * j + 2] + (c[3 * j + 5] - c[3 * j + 2]) * e;
      }
      const thin = 0.55 + 0.45 * g;
      const row = (i) => {
        const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], m = Math.hypot(dx, dy) || 1;
        const r = (f.r[0] + (f.r[1] - f.r[0]) * (i / (N - 1))) * thin + px * 0.5, u = (i / (N - 1)) * g;
        return [X[i], Y[i], (-dy / m) * r, (dx / m) * r, u, clamp(u * 14), r / px, Z[i]];
      };
      let p = row(0);
      for (let i = 1; i < N; i++) {
        const q = row(i);
        const v = (z, e) => put(z[0] + z[2] * e, z[1] + z[3] * e, z[7], -e, z[4], z[6], z[5], 0, 0, 0);
        v(p, -1); v(p, 1); v(q, -1); v(p, 1); v(q, 1); v(q, -1);
        p = q;
      }
      // the head
      const ex = f.c[3 * N - 3], ey = f.c[3 * N - 2];
      const rest = Math.atan2(c[3 * N - 2] - c[3 * N - 8], c[3 * N - 3] - c[3 * N - 9]);
      const now = Math.atan2(Y[N - 1] - Y[N - 3], X[N - 1] - X[N - 3]);
      const turn = (now - rest) * 0.8, cs = Math.cos(turn), sn = Math.sin(turn);
      const size = 0.18 + 0.82 * ease(0.15, 1, g), [sx, sy, w] = f.s;
      const stage = open * (f.at.length - 1), k0 = Math.min(f.at.length - 1, stage | 0), k1 = Math.min(f.at.length - 1, k0 + 1), A = f.at[k0], B = f.at[k1];
      if (state.moves && open > 0.999) { // open: the head as seen from this angle
        const w = f.hw, P = f.ha[k0y], Q = f.ha[k1y], hx = f.h[k0y][0] + (f.h[k1y][0] - f.h[k0y][0]) * between, hy = f.h[k0y][1] + (f.h[k1y][1] - f.h[k0y][1]) * between;
        const corner = (a, b) => {
          const qx = hx + a * w * f.hz, qy = hy + b * w * f.hz;
          put(X[N - 1] + qx * cs - qy * sn, Y[N - 1] + qx * sn + qy * cs, Z[N - 1], (P[0] + a * w) / hw, (P[1] + b * w) / hh, (Q[0] + a * w) / hw, (Q[1] + b * w) / hh, 2, between, 1);
        };
        corner(0, 0); corner(1, 0); corner(0, 1); corner(1, 0); corner(1, 1); corner(0, 1);
        continue;
      }
      const corner = (a, b) => {
        const qx = (sx + a * w - ex) * size, qy = (sy + b * w - ey) * size;
        put(X[N - 1] + qx * cs - qy * sn, Y[N - 1] + qx * sn + qy * cs, Z[N - 1], (A[0] + a * w) / sw, (A[1] + b * w) / sh, (B[0] + a * w) / sw, (B[1] + b * w) / sh, 1, stage - k0, clamp(g * 8));
      };
      corner(0, 0); corner(1, 0); corner(0, 1); corner(1, 0); corner(1, 1); corner(0, 1);
    }
    return o;
  };

  const drift = (clock) => (led ? Math.sin(clock * 0.45) * 3 : Math.sin(clock * 0.4) * 17 + 7);
  /* A finger takes hold of it: from where it stands now, and from here on it only turns when dragged */
  const grab = (clock) => {
    if (!led) { const at = look.x + drift(clock); led = true; look.x = at - drift(clock); drag(); }
    return look.x;
  };
  /* Dragged sideways by this much of the width of the hand: the side facing you goes with the finger */
  const pull = (from, share) => clamp(from - share * 100, REST - 84, REST);

  const draw = (t, clock = t) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
    if (!data) return;
    const b = data.box;
    const live = ease(BLOOM[0], BLOOM[1], t);
    const free = state.moves ? ease(late ? late + 0.2 : MOVE + 0.5, late ? late + 1.6 : BLOOM[1] + 0.6, t) : 0;
    const far = [TURNS.from - have[0] * TURNS.step, TURNS.from - have[1] * TURNS.step];
    const deg = clamp((look.x + drift(clock)) * free, far[1], far[0]);
    const spot = (TURNS.from - deg) / TURNS.step, k0 = Math.min(Math.floor(spot + 1e-4), have[1]), k1 = Math.min(k0 + 1, have[1]), between = clamp(spot - k0);
    const leanBy = look.y + Math.sin(clock * 0.6) * 0.012 * live;
    const share = (p) => { gl.uniform4fv(p.u.uView, view); if (p.u.uBox) gl.uniform4f(p.u.uBox, b[0], b[1], b[2], b[3]); if (p.u.uLean) gl.uniform1f(p.u.uLean, leanBy); };

    if (state.ready && t > CEMENT[0]) {
      bind(ground, [['uA', 'ground0'], ['uB', 'ground1'], ['uShade', 'shade']]); share(ground);
      gl.uniform4f(ground.u.uTurned, k0, k1, between, state.moves ? ease(BLOOM[1] - 0.1, BLOOM[1] + 0.2, t) * free : 0);
      gl.uniform1f(ground.u.uFlowers, ease(BLOOM[0] + 0.6, BLOOM[1], t));
      gl.uniform1f(ground.u.uSpread, ease(CEMENT[0], MOSS[1], t));
      gl.bindVertexArray(quads[0].vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    const gone = ease(CEMENT[0], CEMENT[1] + 0.1, t);
    if (gone < 1) {
      bind(ink, [['uMap', 'map']]); share(ink);
      gl.uniform1f(ink.u.uPx, px); gl.uniform1f(ink.u.uGone, state.ready ? gone : 0);
      gl.uniform1f(ink.u.uT, clamp((t - DRAW[0]) / (DRAW[1] - DRAW[0])) * 1.02);
      gl.bindVertexArray(inkMesh.vao); gl.drawArrays(gl.TRIANGLES, 0, inkCount);
    }
    if (t < MOVE) late = 0;
    now = t;
    if (!state.ready || t < CEMENT[0]) return;
    const from = Math.max(MOVE, late), since = t - from, fade = state.moves ? clamp(since / 0.25) : 0;
    if (fade < 1) {
      bind(hand, [['uCement', 'cement'], ['uMoss', 'moss'], ['uMap', 'map']]); share(hand);
      gl.uniform1f(hand.u.uCementUp, ease(CEMENT[0], CEMENT[1], t));
      gl.uniform1f(hand.u.uMossUp, ease(MOSS[0], MOSS[1], t));
      gl.bindVertexArray(quads[1].vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    // the hand in space: first the loose moss around its edge, then the hand. Before it moves, only its depth, so stems pass behind it
    bind(body, [['uP0', `v${k0}`], ['uP1', `v${k1}`]]); share(body);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, nearMap); gl.uniform1i(body.u.uNear, 2);
    const crop = (u, k) => gl.uniform4fv(u, data.views[k]);
    crop(body.u.uC0, k0); crop(body.u.uC1, k1);
    gl.uniform2f(body.u.uK0, ...spin(TURNS.from - k0 * TURNS.step)); gl.uniform2f(body.u.uK1, ...spin(TURNS.from - k1 * TURNS.step)); gl.uniform2f(body.u.uNow, ...spin(deg));
    gl.uniform2f(body.u.uPair, k0, k1); gl.uniform1f(body.u.uF, between); gl.uniform1f(body.u.uFade, fade);
    const w = Math.max(0, since) / WAVE * 2 * Math.PI, much = ease(0, 1.6, since) * (state.moves ? 1 : 0);
    gl.uniform3f(body.u.uWave, much, much * Math.cos(w), much * Math.sin(w));
    gl.bindVertexArray(bodyMesh.vao);
    gl.enable(gl.DEPTH_TEST);
    if (fade > 0) {
      gl.uniform1f(body.u.uShell, 1);
      gl.drawElements(gl.TRIANGLES, bodyCount, gl.UNSIGNED_SHORT, 0);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    } else gl.colorMask(false, false, false, false);
    gl.enable(gl.CULL_FACE); gl.uniform1f(body.u.uShell, 0);
    gl.drawElements(gl.TRIANGLES, bodyCount, gl.UNSIGNED_SHORT, 0);
    gl.colorMask(true, true, true, true); gl.disable(gl.CULL_FACE); gl.depthMask(false);

    const n = layFlowers(t, clock, live, deg, [k0, k1, between]);
    if (!n) return;
    bind(flower, [['uSheet', 'sheet'], ['uHeads', 'heads']]); share(flower);
    gl.bindVertexArray(flowerMesh.vao); gl.bindBuffer(gl.ARRAY_BUFFER, flowerMesh.vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts, 0, n);
    gl.drawArrays(gl.TRIANGLES, 0, n / 10);
    gl.depthMask(true);
  };

  return { rest: REST, grab, pull, draw, resize, look, towards, loading, state, ease: () => { if (quality > 0.55) { quality *= 0.82; resize(); } } };
}
