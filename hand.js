/* The hero: a hand drawn joint by joint, then cement, moss and flowers grow over the drawing.
   The sculpture was rendered once, in layers (img/hero/hand-*). The fingers bend in 20 rendered poses.
   One small WebGL canvas plays it all, so it stays light: no 3D library and no video. Lengths are pixels of the 1488 x 1500 render. */

export const TIMES = { idea: 0, product: 2.5, people: 6, still: { idea: 2.4, product: 5.9, people: 7.7 } };
const DRAW = [0.1, 2.35];     // the lines
const CEMENT = [2.4, 3.9];    // climbs from the wrist to the fingertips
const MOSS = [2.8, 4.5];
const BLOOM = [3.4, 5.9];     // first stem starts, last flower is open
const MOVE = 4.7;            // from here the fingers move, one after the other, and never stop

const DIR = new URL('img/hero/', document.baseURI);
const VER = '?v=3';
const FILM = { start: 5, loop: 20, pace: 0.25, cols: 5, rows: 5, reg: [190, 120, 850, 800] }; // poses of the fingers: a few to get going, then a loop; seconds per pose; the sheet; the part of the picture
const BASE = [905, 1262];     // where the arm meets the ground
const VIEW = { x: 770, y: 712, h: 1330 };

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
/* Turning on its base: the map holds how far each point moves for 0.1 radian, from the real depth of the hand */
const TURN = `
uniform sampler2D uTurn; uniform float uTurnBy;
vec2 turn(vec2 p, vec4 b) { return (texture(uTurn, (p - b.xy) / (b.zw - b.xy)).rg * 255. - 128.) / 3. * uTurnBy; }
`;

const LAYER_VS = `#version 300 es
uniform vec4 uView; uniform vec4 uBox; in vec2 aAt; out vec2 vP;
void main() { vP = mix(uBox.xy - 190., uBox.zw + 190., aAt); gl_Position = vec4((vP - uView.xy) / uView.zw * vec2(2., -2.), 0., 1.); }`;

const GROUND_FS = `#version 300 es
precision highp float; in vec2 vP; out vec4 o; uniform vec4 uBox; uniform sampler2D uA, uB; uniform float uFlowers, uSpread, uLean;
void main() {
  vec2 p = vP; p.x -= uLean * 420. * smoothstep(${BASE[1] - 70}., ${BASE[1] - 260}., p.y); // the shadow of the hand and the flowers goes with them
  vec2 q = (p - uBox.xy) / (uBox.zw - uBox.xy);
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) discard;
  float d = length((vP - vec2(${BASE.join('.,')}.)) * vec2(1., 1.6));
  o = mix(texture(uA, q), texture(uB, q), uFlowers) * smoothstep(0., 260., uSpread * 1100. - d);
}`;

const HAND_FS = `#version 300 es
precision highp float; in vec2 vP; out vec4 o;
uniform vec4 uBox; uniform sampler2D uCement, uMoss, uMap; uniform float uCementUp, uMossUp;
uniform sampler2D uFilm, uFlow; uniform float uKey, uFade; uniform vec2 uPair; // the fingers, bending: between which two poses, and how far (-1 for not yet)
${PLACE}${TURN}
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
vec2 box(vec2 p) { return (p - uBox.xy) / (uBox.zw - uBox.xy); }
/* The poses are renders of the real hand. In between two of them, each point travels along its own path from one to the next */
const vec4 REG = vec4(${FILM.reg.join('.,')}.);
vec2 tile(float k, vec2 u) { return (vec2(mod(k, ${FILM.cols}.), floor(k / ${FILM.cols}.)) + clamp(u, .002, .998)) / vec2(${FILM.cols}., ${FILM.rows}.); }
vec2 path(float k, float back, vec2 p) { vec2 u = tile(k, clamp((p - REG.xy) / (REG.zw - REG.xy), .005, .995)); u.x = (u.x + back) * .5; return (texture(uFlow, u).rg * 255. - 128.) / 4.; }
vec4 pose(float k, vec2 p) { return texture(uFilm, tile(k, (p - REG.xy) / (REG.zw - REG.xy))); }
/* A curve through the poses before and after, so the speed never jumps at a pose */
vec2 curve(float k, float t, vec2 p) { vec2 n = path(k, 0., p), l = path(k, 1., p); return t * (n - l) * .5 + t * t * (n + l) * .5; }
vec4 fingers(vec2 p) {
  float a = uPair.x, b = uPair.y, f = uKey;
  vec2 x = p, y = p;
  for (int i = 0; i < 3; i++) {
    vec2 step = path(a, 0., x), way = mix(curve(a, f, x), step + curve(b, f - 1., y), f);
    x = p - way; y = p - way + step;
  }
  return mix(pose(a, x), pose(b, y), f);
}
void main() {
  vec2 v = lean(vP, -uLean), p = v - turn(v, uBox); p = v - turn(p, uBox); p = v - turn(p, uBox);
  vec2 q = box(p); vec3 m = texture(uMap, q).rgb;
  float n = noise(p / 46.) * .7 + noise(p / 17.) * .3, tuft = noise(p / 38.);
  float c = smoothstep(0., .07, uCementUp * 1.30 - .02 - m.r - n * .13);
  vec4 a = texture(uCement, q), b = texture(uMoss, q);
  if (uKey >= 0.) {
    vec2 e = min(p - REG.xy, REG.zw - p);
    float on = min(e.x, e.y) < 0. ? 0. : texture(uFlow, tile(0., (p - REG.xy) / (REG.zw - REG.xy)) * vec2(.5, 1.)).b * uFade; // only where something moves
    if (on > 0.) b = mix(b, fingers(p), on);
  }
  // moss spreads leaf by leaf (light leaves first), and stands out past the edge of the hand a moment later
  float leaf = 1. - clamp(dot(b.rgb, vec3(1.1)) / max(b.a, .05), 0., 1.);
  float g = smoothstep(0., .20, uMossUp * 1.86 - .02 - m.r - tuft * .18 - leaf * .16 - (1. - a.a) * .28);
  a *= c;
  o = mix(a, b, g);
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) o = vec4(0.);
}`;

const INK_VS = `#version 300 es
in vec2 aP; in vec2 aN; in vec4 aS; // side, half width, time, dryness
uniform float uPx; uniform vec4 uBox; out vec4 vS; out vec2 vQ; out vec2 vP;
${PLACE}${TURN}
void main() { vec2 p = aP + aN * aS.x * (aS.y + uPx); vS = vec4(aS.x * (aS.y + uPx), aS.yzw); vP = p; vQ = (p - uBox.xy) / (uBox.zw - uBox.xy); gl_Position = place(lean(p + turn(aP, uBox), uLean)); }`;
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
in vec2 aP; in vec4 aT; in vec3 aK; out vec4 vT; out vec3 vK; out vec2 vP;
${PLACE}
void main() { vT = aT; vK = aK; vP = aP; gl_Position = place(lean(aP, uLean)); }`;
const FLOWER_FS = `#version 300 es
precision highp float; in vec4 vT; in vec3 vK; in vec2 vP; out vec4 o; uniform sampler2D uSheet;
${PLACE}
void main() {
  if (vK.x < .5) {                                                             // stem: a thin round stalk lit from the left
    float r = sqrt(max(0., 1. - vT.x * vT.x)), l = .42 + .42 * r - .30 * vT.x;
    vec3 c = mix(vec3(.20, .27, .07), vec3(.47, .56, .24), clamp(l, 0., 1.)) * mix(.62, 1.05, vT.y);
    float a = clamp((1. - abs(vT.x)) * vT.z + .15, 0., 1.) * vT.w; o = vec4(c * a, a);
  } else o = mix(texture(uSheet, vT.xy), texture(uSheet, vT.zw), vK.y) * vK.z; // head: between two stages of opening
}`;

export function createHand(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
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

  const ground = program(LAYER_VS, GROUND_FS), hand = program(LAYER_VS, HAND_FS), ink = program(INK_VS, INK_FS), flower = program(FLOWER_VS, FLOWER_FS);
  const quads = [ground, hand].map((p) => { const m = mesh(p, [['aAt', 2]], 2); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); return m; });
  const inkMesh = mesh(ink, [['aP', 2], ['aN', 2], ['aS', 4]], 8);
  const flowerMesh = mesh(flower, [['aP', 2], ['aT', 4], ['aK', 3]], 9);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let data = null;
  let inkCount = 0;
  const tex = {};
  const state = { drawn: false, ready: false, moves: false };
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

  const N = 20;
  let verts = null;
  const buildFlowers = (list) => {
    verts = new Float32Array(list.length * ((N - 1) * 6 + 6) * 9);
    gl.bindBuffer(gl.ARRAY_BUFFER, flowerMesh.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
    const order = list.map((f, i) => i).sort((a, b) => list[a].c[0] - list[b].c[0]);
    list.forEach((f, i) => { const r = order.indexOf(i) / list.length; f.start = ((r * 0.62 + ((i * 0.618) % 1) * 0.38)); f.phase = (i * 2.4) % 6.28; f.big = Math.min(1, f.s[2] / 230); });
  };

  const loading = (async () => {
    const res = await fetch(new URL(`hand.json${VER}`, DIR));
    if (!res.ok) throw new Error('hand.json');
    const json = await res.json();
    await Promise.all([texture('map', 'hand-map'), texture('turn', 'hand-turn')]);
    buildInk(json.ink); buildFlowers(json.flowers);
    data = json; state.drawn = true; // from here the drawing can start, the rest arrives behind it
    await Promise.all([texture('cement', 'hand-cement', true), texture('moss', 'hand-moss', true), texture('ground0', 'hand-ground0'), texture('ground1', 'hand-ground1'), texture('sheet', 'hand-flowers', true)]);
    state.ready = true;
  })();
  // the moving fingers come last: nothing waits for them
  loading.then(() => Promise.all([texture('film', 'hand-fingers'), texture('flow', 'hand-flow')])).then(() => { state.moves = true; late = now; }).catch(() => {});

  let now = 0, late = 0; // on a slow connection the fingers start when their pictures are here
  const look = { x: 0, y: 0 }; // x: turn on the base, y: lean from the wrist, in radians
  /* Where to look for a pointer at this place on the screen: the hand reaches towards it */
  const towards = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect(), k = VIEW.h / r.height;
    const x = VIEW.x + (clientX - r.left - r.width / 2) * k - BASE[0], y = VIEW.y + (clientY - r.top - r.height / 2) * k - BASE[1];
    const way = Math.atan2(x, Math.max(260, -y)); // from straight up; the hand itself points at -0.45
    return { x: clamp((x + 340) / 900, -1, 1) * 1.2, y: clamp((way + 0.45) * 0.24, -0.17, 0.17) };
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

  const bind = (prog, names) => { gl.useProgram(prog.p); names.forEach(([u, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[t]); gl.uniform1i(prog.u[u], i); }); };

  /* Stems grow along their curve; the head rides on the end and opens. Everything bends more the further it is from the root */
  const layFlowers = (t, clock, live, turnBy) => {
    const list = data.flowers, [sw, sh] = data.sheet;
    let o = 0;
    const put = (x, y, a, b, c, d, k, m, al) => { verts[o++] = x; verts[o++] = y; verts[o++] = a; verts[o++] = b; verts[o++] = c; verts[o++] = d; verts[o++] = k; verts[o++] = m; verts[o++] = al; };
    const X = new Float32Array(N), Y = new Float32Array(N);
    for (const f of list) {
      const from = BLOOM[0] + f.start * 1.15;
      const g = out((t - from) / 1.15);
      if (g < 0.002) continue;
      const open = ease(0.62, 1, g) * ease(from + 0.45, from + 1.45, t);
      const c = f.c, high = (c[1] - c[2 * N - 1]) / 700;
      const breeze = Math.sin(clock * 1.05 + f.phase * 0.35 - c[0] * 0.004) * 9 + Math.sin(clock * 1.9 + f.phase) * 3.5;
      const bend = (breeze * live + (1 - g) * 26 * Math.sin(f.phase)) * (0.35 + high);
      for (let i = 0; i < N; i++) {
        const u = (i / (N - 1)) * g, s = u * (N - 1), j = Math.min(N - 2, s | 0), e = s - j;
        const x = c[2 * j] + (c[2 * j + 2] - c[2 * j]) * e, y = c[2 * j + 1] + (c[2 * j + 3] - c[2 * j + 1]) * e;
        const dx = f.d[2 * j] + (f.d[2 * j + 2] - f.d[2 * j]) * e, dy = f.d[2 * j + 1] + (f.d[2 * j + 3] - f.d[2 * j + 1]) * e;
        X[i] = x + dx * turnBy + bend * u * u; Y[i] = y + dy * turnBy + Math.abs(bend) * 0.06 * u * u;
      }
      const thin = 0.55 + 0.45 * g;
      const row = (i) => {
        const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], m = Math.hypot(dx, dy) || 1;
        const r = (f.r[0] + (f.r[1] - f.r[0]) * (i / (N - 1))) * thin + px * 0.5, u = (i / (N - 1)) * g;
        return [X[i], Y[i], (-dy / m) * r, (dx / m) * r, u, f.v[Math.round(u * (N - 1))] * clamp(u * 14), r / px];
      };
      let p = row(0);
      for (let i = 1; i < N; i++) {
        const q = row(i);
        const v = (z, e) => put(z[0] + z[2] * e, z[1] + z[3] * e, -e, z[4], z[6], z[5], 0, 0, 0);
        v(p, -1); v(p, 1); v(q, -1); v(p, 1); v(q, 1); v(q, -1);
        p = q;
      }
      // the head
      const ex = c[2 * N - 2], ey = c[2 * N - 1];
      const rest = Math.atan2(c[2 * N - 1] - c[2 * N - 5], c[2 * N - 2] - c[2 * N - 6]);
      const now = Math.atan2(Y[N - 1] - Y[N - 3], X[N - 1] - X[N - 3]);
      const turn = (now - rest) * 0.8, cs = Math.cos(turn), sn = Math.sin(turn);
      const size = 0.18 + 0.82 * ease(0.15, 1, g), [sx, sy, w] = f.s;
      const stage = open * (f.at.length - 1), k0 = Math.min(f.at.length - 1, stage | 0), k1 = Math.min(f.at.length - 1, k0 + 1), A = f.at[k0], B = f.at[k1];
      const corner = (a, b) => {
        const qx = (sx + a * w - ex) * size, qy = (sy + b * w - ey) * size;
        put(X[N - 1] + qx * cs - qy * sn, Y[N - 1] + qx * sn + qy * cs, (A[0] + a * w) / sw, (A[1] + b * w) / sh, (B[0] + a * w) / sw, (B[1] + b * w) / sh, 1, stage - k0, clamp(g * 8));
      };
      corner(0, 0); corner(1, 0); corner(0, 1); corner(1, 0); corner(1, 1); corner(0, 1);
    }
    return o;
  };

  const draw = (t, clock = t) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (!data) return;
    const b = data.box;
    const live = ease(BLOOM[0], BLOOM[1], t);
    const turnBy = look.x + Math.sin(clock * 0.45) * 0.2 * live;
    const leanBy = look.y + Math.sin(clock * 0.6) * 0.012 * live;
    const share = (p) => { gl.uniform4fv(p.u.uView, view); if (p.u.uBox) gl.uniform4f(p.u.uBox, b[0], b[1], b[2], b[3]); if (p.u.uTurnBy) gl.uniform1f(p.u.uTurnBy, turnBy); if (p.u.uLean) gl.uniform1f(p.u.uLean, leanBy); };

    if (state.ready && t > CEMENT[0]) {
      bind(ground, [['uA', 'ground0'], ['uB', 'ground1']]); share(ground);
      gl.uniform1f(ground.u.uFlowers, ease(BLOOM[0] + 0.6, BLOOM[1], t));
      gl.uniform1f(ground.u.uSpread, ease(CEMENT[0], MOSS[1], t));
      gl.bindVertexArray(quads[0].vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    const gone = ease(CEMENT[0], CEMENT[1] + 0.1, t);
    if (gone < 1) {
      bind(ink, [['uMap', 'map'], ['uTurn', 'turn']]); share(ink);
      gl.uniform1f(ink.u.uPx, px); gl.uniform1f(ink.u.uGone, state.ready ? gone : 0);
      gl.uniform1f(ink.u.uT, clamp((t - DRAW[0]) / (DRAW[1] - DRAW[0])) * 1.02);
      gl.bindVertexArray(inkMesh.vao); gl.drawArrays(gl.TRIANGLES, 0, inkCount);
    }
    if (t < MOVE) late = 0;
    now = t;
    if (!state.ready || t < CEMENT[0]) return;
    bind(hand, [['uCement', 'cement'], ['uMoss', 'moss'], ['uMap', 'map'], ['uFilm', state.moves ? 'film' : 'moss'], ['uFlow', state.moves ? 'flow' : 'map'], ['uTurn', 'turn']]); share(hand);
    gl.uniform1f(hand.u.uCementUp, ease(CEMENT[0], CEMENT[1], t));
    gl.uniform1f(hand.u.uMossUp, ease(MOSS[0], MOSS[1], t));
    const from = Math.max(MOVE, late), k = (t - from) / FILM.pace, at = Math.floor(k);
    const which = (i) => (i < FILM.start ? i : FILM.start + ((i - FILM.start) % FILM.loop));
    gl.uniform1f(hand.u.uFade, clamp((t - from) / 0.25));
    gl.uniform1f(hand.u.uKey, state.moves && k > 0 ? k - at : -1);
    gl.uniform2f(hand.u.uPair, which(Math.max(0, at)), which(Math.max(0, at) + 1));
    gl.bindVertexArray(quads[1].vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    const n = layFlowers(t, clock, live, turnBy);
    if (!n) return;
    bind(flower, [['uSheet', 'sheet']]); share(flower);
    gl.bindVertexArray(flowerMesh.vao); gl.bindBuffer(gl.ARRAY_BUFFER, flowerMesh.vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts, 0, n);
    gl.drawArrays(gl.TRIANGLES, 0, n / 9);
  };

  return { draw, resize, look, towards, loading, state, ease: () => { if (quality > 0.55) { quality *= 0.82; resize(); } } };
}
