'use strict';

/* =====================================================================
   3D walk-through of a services corridor. Plain WebGL, no libraries.
   Scrolling moves the camera between the VIEWS below. A safety engineer
   walks inside; tap him for a joke.
   Units are metres. The corridor runs away from you along -z.
   ===================================================================== */
(() => {
  const canvas = document.querySelector('#world');
  const gl = canvas.getContext('webgl', { antialias: true });
  if (!gl) return;   // the page still works without 3D
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== camera views: [eye position, point looked at] ===== */
  const VIEWS = [
    { eye: [0.2, 1.9, 6],    at: [0, 2.7, -14] },    // front view, at the entrance
    { eye: [-0.4, 1.3, -5],  at: [-1.7, 4.1, -11] }, // under the duct
    { eye: [-4.3, 3.2, -15], at: [2.0, 3.9, -20] },  // side view of the chilled water
    { eye: [1.4, 2.6, -23],  at: [0.1, 3.8, -28] },  // close to the sprinklers
    { eye: [-1.2, 2.5, -31], at: [4.3, 2.4, -37] },  // other side: drainage and tray
    { eye: [0, 2.6, -55],    at: [0, 3.2, -32] },    // back view
    { eye: [21, 15, 8],      at: [0, 1.5, -25] }     // whole model from outside
  ];

  /* ===== geometry helpers ===== */
  let data = [];             // vertices being built
  let place = (p) => p;      // local-to-world, used by the engineer
  let turnNormal = (n) => n;
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  // "finish": above 0 glows like a lamp, below 0 shines like metal, 0 is matte
  const point = (p, n, c, flow, finish) => data.push(...place(p), ...turnNormal(n), ...c, flow, finish);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  function box(x, y, z, w, h, d, hex, finish = 0) {
    const c = rgb(hex), X = w / 2, Y = h / 2, Z = d / 2;
    const p = (a, b, e) => [x + a * X, y + b * Y, z + e * Z];
    const face = (corners, n) => [0, 1, 2, 0, 2, 3].forEach((i) => point(corners[i], n, c, -1, finish));
    face([p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)], [0, 0, 1]);
    face([p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1)], [0, 0, -1]);
    face([p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1)], [1, 0, 0]);
    face([p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1)], [-1, 0, 0]);
    face([p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)], [0, 1, 0]);
    face([p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)], [0, -1, 0]);
  }

  /* round tube from a to b; "moving" makes light pulses run along it */
  function pipe(a, b, r, hex, moving = false, sides = 18, finish = -0.55, r2 = r) {
    const c = rgb(hex), axis = unit(sub(b, a)), length = Math.hypot(...sub(b, a));
    const u = unit(cross(axis, Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const v = cross(axis, u);
    const ring = (k) => {
      const t = (k / sides) * Math.PI * 2;
      return u.map((x, i) => x * Math.cos(t) + v[i] * Math.sin(t));
    };
    const at = (end, n, radius) => end.map((x, i) => x + n[i] * radius);
    for (let k = 0; k < sides; k++) {
      const n1 = ring(k), n2 = ring(k + 1);
      const f0 = moving ? 0 : -1, f1 = moving ? length : -1;
      point(at(a, n1, r), n1, c, f0, finish); point(at(a, n2, r), n2, c, f0, finish); point(at(b, n2, r2), n2, c, f1, finish);
      point(at(a, n1, r), n1, c, f0, finish); point(at(b, n2, r2), n2, c, f1, finish); point(at(b, n1, r2), n1, c, f1, finish);
      [[a, axis.map((x) => -x), r], [b, axis, r2]].forEach(([end, n, radius]) => {
        point(end, n, c, -1, finish); point(at(end, n1, radius), n, c, -1, finish); point(at(end, n2, radius), n, c, -1, finish);
      });
    }
  }

  /* ball, or the top half of one (for the helmet) */
  function ball(centre, r, hex, half = false, finish = -0.4, rows = 10, sides = 16) {
    const c = rgb(hex);
    const n = (i, k) => {
      const lat = (i / rows) * (half ? Math.PI / 2 : Math.PI), lon = (k / sides) * Math.PI * 2;
      return [Math.sin(lat) * Math.cos(lon), Math.cos(lat), Math.sin(lat) * Math.sin(lon)];
    };
    for (let i = 0; i < rows; i++) {
      for (let k = 0; k < sides; k++) {
        const q = [n(i, k), n(i + 1, k), n(i + 1, k + 1), n(i, k + 1)];
        [0, 1, 2, 0, 2, 3].forEach((j) => point(centre.map((x, a) => x + q[j][a] * r), q[j], c, -1, finish));
      }
    }
  }

  /* ===== the interior: light arches, a few clean services, a mirror floor ===== */
  const END = -52;
  // arch colour changes with depth: cyan, then violet, then pink
  const tint = (z) => {
    const t = Math.min(1, Math.max(0, -z / 52));
    const c = t < 0.5 ? mix([112, 212, 218], [140, 170, 236], t * 2) : mix([140, 170, 236], [184, 158, 232], t * 2 - 1);
    return '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  };
  const lines = [];   // every glowing line, so it can get a soft halo
  const neon = (a, b, r, hex) => { pipe(a, b, r, hex, false, 8, 1); lines.push([a, b, r, hex]); };

  function build() {
    for (let z = 2; z >= END; z -= 9) {
      const hex = tint(z);
      [-5, 5].forEach((x) => box(x, 2.6, z, 0.22, 5.2, 0.34, '#161b2b', -0.8));
      box(0, 5.2, z, 10.22, 0.22, 0.34, '#161b2b', -0.8);
      neon([-4.84, 0.05, z], [-4.84, 5.05, z], 0.028, hex);
      neon([4.84, 0.05, z], [4.84, 5.05, z], 0.028, hex);
      neon([-4.84, 5.05, z], [4.84, 5.05, z], 0.028, hex);
    }

    // supply duct: smooth graphite with slim bright joints
    box(-1.7, 4.15, -24, 1.45, 0.6, 55, '#5d97a8', -0.8);
    [-9, -21, -39].forEach((z) => {
      box(-3.25, 4.15, z, 1.7, 0.36, 0.7, '#5d97a8', -0.8);
      pipe([-3.9, 4.0, z], [-3.9, 3.8, z], 0.34, '#5d97a8', false, 28, -0.8);
      pipe([-3.9, 3.8, z], [-3.9, 3.77, z], 0.38, '#d4f1f2', false, 28, 1);
    });

    // chilled water, fire and drainage: polished, with a few collars
    const run = (x, y, r, hex) => {
      pipe([x, y, 4], [x, y, END], r, hex, false, 24, -0.9);
    };
    run(1.35, 4.2, 0.17, '#7a93cc');
    run(2.0, 4.2, 0.17, '#918fc4');
    run(0.2, 3.72, 0.11, '#bd8294');
    run(3.75, 3.3, 0.16, '#6a9f96');
    for (let z = -2; z >= END; z -= 9) {   // sprinklers
      pipe([-0.6, 3.68, z], [0.9, 3.68, z], 0.045, '#bd8294', false, 12, -0.9);
      [-0.6, 0.9].forEach((x) => {
        pipe([x, 3.68, z], [x, 3.46, z], 0.026, '#d9dff0', false, 10, -0.9);
        ball([x, 3.43, z], 0.055, '#ffd08a', false, 1, 8, 12);
      });
    }
    [-12, -36].forEach((z) => {
      pipe([3.75, 3.3, z], [4.5, 3.3, z], 0.12, '#6a9f96', false, 18, -0.9);
      ball([4.5, 3.3, z], 0.13, '#6a9f96', false, -0.9);
      pipe([4.5, 3.3, z], [4.5, 0, z], 0.12, '#6a9f96', false, 18, -0.9);
    });
  }
  build();
  const building = new Float32Array(data);

  // soft halo around every glowing line (drawn by adding light)
  data = [];
  lines.forEach(([a, b, r, hex]) => [[3, 0.17], [8, 0.055]].forEach(([size, strength]) =>
    pipe(a, b, r * size, hex, false, 10, strength)));
  // soft sunset glow at the far end, somewhere for the eye to rest
  const sunset = (r, hex, strength) => {
    const c = rgb(hex), y = 2.4, z = END - 1;
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2, b = ((k + 1) / 48) * Math.PI * 2;
      point([0, y, z], [0, 0, 1], c, -2, strength);
      [a, b].forEach((t) => point([Math.cos(t) * r, y + Math.sin(t) * r * 0.75, z], [0, 0, 1], c, -2, 0));
    }
  };
  sunset(11, '#e08a86', 0.42);
  sunset(4.5, '#ffc59a', 0.6);
  const halo = new Float32Array(data);

  // the mirror floor
  data = [];
  [[-5.5, 7], [5.5, 7], [5.5, -55], [-5.5, 7], [5.5, -55], [-5.5, -55]].forEach(([x, z]) =>
    point([x, -0.05, z], [0, 1, 0], rgb('#0a0e1c'), -1, -0.9));
  const floor = new Float32Array(data);
  /* smooth body part: oval slices [height, half width, half depth, forward offset] joined together */
  function loft(slices, hex, finish = 0, x = 0, sides = 20) {
    const c = rgb(hex);
    const at = (i, k) => {
      const [y, w, d, z = 0] = slices[i], t = (k / sides) * Math.PI * 2;
      const lo = slices[Math.max(0, i - 1)], hi = slices[Math.min(slices.length - 1, i + 1)];
      const slope = -((hi[1] + hi[2]) - (lo[1] + lo[2])) / 2 / ((hi[0] - lo[0]) || 1);
      return { p: [x + Math.cos(t) * w, y, z + Math.sin(t) * d], n: unit([Math.cos(t) / (w || 0.01), slope / ((w + d) / 2 || 0.01), Math.sin(t) / (d || 0.01)]) };
    };
    for (let i = 0; i < slices.length - 1; i++) {
      for (let k = 0; k < sides; k++) {
        const q = [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)];
        [0, 1, 2, 0, 2, 3].forEach((j) => point(q[j].p, q[j].n, c, -1, finish));
      }
    }
    [[0, -1], [slices.length - 1, 1]].forEach(([i, up]) => {
      const [y, , , z = 0] = slices[i];
      for (let k = 0; k < sides; k++) [[x, y, z], at(i, k).p, at(i, k + 1).p].forEach((p) => point(p, [0, up, 0], c, -1, finish));
    });
  }
  /* arm or leg segment whose thickness changes along its length */
  function limb(a, b, radii, hex, finish = 0) {
    for (let i = 0; i < radii.length - 1; i++) {
      pipe(mix(a, b, i / (radii.length - 1)), mix(a, b, (i + 1) / (radii.length - 1)), radii[i], hex, false, 14, finish, radii[i + 1]);
    }
  }

  /* ===== the safety engineer, rebuilt every frame so he can move ===== */
  function engineer(x, z, yaw, stride, walking, waving, bob) {
    data = [];
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    turnNormal = (n) => [n[0] * cos + n[2] * sin, n[1], -n[0] * sin + n[2] * cos];
    place = (p) => { const q = turnNormal(p); return [q[0] + x, q[1] + bob, q[2] + z]; };
    const down = (from, angle, length, sideways = 0) =>
      [from[0] + sideways, from[1] - Math.cos(angle) * length, from[2] + Math.sin(angle) * length];
    const SKIN = '#b9805c', SHIRT = '#38475e', TROUSERS = '#2b3140';

    [-1, 1].forEach((side) => {
      const phase = stride + (side > 0 ? Math.PI : 0);
      const swing = walking * Math.sin(phase) * 0.42;
      const bend = walking * Math.max(0, Math.cos(phase)) * 0.9;
      const hip = [side * 0.092, 0.95, 0];
      const knee = down(hip, swing, 0.44);
      const ankle = down(knee, swing - bend, 0.43);
      limb(hip, knee, [0.09, 0.083, 0.07, 0.058], TROUSERS);
      ball(knee, 0.058, TROUSERS, false, 0, 6, 12);
      limb(knee, ankle, [0.058, 0.062, 0.05, 0.043], TROUSERS);
      const foot = ankle[1] - 0.075;
      const f = ankle[2];
      loft([[foot, 0.062, 0.14, f + 0.055], [foot + 0.03, 0.064, 0.143, f + 0.055]], '#17181a', -0.2, ankle[0]);
      loft([[foot + 0.03, 0.06, 0.138, f + 0.055], [foot + 0.07, 0.058, 0.115, f + 0.036], [foot + 0.1, 0.052, 0.068, f], [foot + 0.15, 0.05, 0.056, f]], '#7a5430', -0.25, ankle[0]);

      const shoulder = [side * 0.205, 1.45, 0];
      let elbow, hand;
      if (waving !== null && side > 0) {
        elbow = [shoulder[0] + 0.2, 1.42, 0.05];
        hand = [elbow[0] + Math.sin(waving) * 0.09, 1.7, 0.09];
      } else {
        const arm = -walking * Math.sin(phase) * 0.38 * (side < 0 ? 0.3 : 1);
        elbow = down(shoulder, arm, 0.3, side * 0.045);
        hand = down(elbow, arm + (side < 0 ? 1.0 : 0.2), 0.27, side * 0.005);
      }
      ball(shoulder, 0.062, SHIRT, false, 0, 8, 14);
      limb(shoulder, elbow, [0.062, 0.056, 0.046, 0.04], SHIRT);
      ball(elbow, 0.041, SHIRT, false, 0, 6, 12);
      limb(elbow, mix(elbow, hand, 0.45), [0.043, 0.045, 0.041], SHIRT);
      limb(mix(elbow, hand, 0.45), hand, [0.038, 0.033, 0.026], SKIN, -0.15);
      const tip = mix(elbow, hand, 1.3);
      limb(hand, tip, [0.028, 0.037, 0.033, 0.014], SKIN, -0.15);
      pipe(mix(hand, tip, 0.2), [tip[0] - side * 0.04, tip[1] + 0.01, tip[2] + 0.025], 0.013, SKIN, false, 8, -0.15);
      if (side < 0) {
        box(tip[0] + 0.05, tip[1] + 0.07, tip[2] + 0.025, 0.2, 0.27, 0.016, '#6b4a2c', -0.3);
        box(tip[0] + 0.05, tip[1] + 0.062, tip[2] + 0.036, 0.17, 0.22, 0.004, '#e9e8e2');
        box(tip[0] + 0.05, tip[1] + 0.19, tip[2] + 0.04, 0.07, 0.03, 0.01, '#b9bec4', -0.9);
      }
    });

    // trousers, belt, shirt, collar
    loft([[0.88, 0.12, 0.095], [0.94, 0.158, 0.11], [1.02, 0.145, 0.1]], TROUSERS);
    loft([[1.01, 0.149, 0.104], [1.05, 0.149, 0.104]], '#141518', -0.4);
    box(0, 1.03, 0.108, 0.05, 0.032, 0.008, '#b9bec4', -0.9);
    loft([[1.05, 0.14, 0.098], [1.16, 0.148, 0.103], [1.31, 0.176, 0.118], [1.41, 0.19, 0.108], [1.48, 0.172, 0.088], [1.525, 0.09, 0.068], [1.55, 0.056, 0.056]], SHIRT);
    // hi-vis vest with reflective tape and pockets
    loft([[1.08, 0.15, 0.108], [1.16, 0.156, 0.113], [1.31, 0.184, 0.127], [1.41, 0.196, 0.117], [1.475, 0.17, 0.096], [1.505, 0.115, 0.08]], '#e8640f', -0.15);
    loft([[1.14, 0.158, 0.115], [1.185, 0.162, 0.118]], '#cfd4d6', -0.9);
    loft([[1.245, 0.174, 0.123], [1.29, 0.183, 0.128]], '#cfd4d6', -0.9);
    box(0, 1.28, 0.129, 0.012, 0.36, 0.004, '#8a3a08');
    box(-0.075, 1.37, 0.12, 0.07, 0.07, 0.012, '#e9e8e2');
    box(0.08, 1.37, 0.12, 0.05, 0.075, 0.016, '#1c1d20', -0.4);

    // neck, face, hair
    loft([[1.52, 0.054, 0.054], [1.62, 0.047, 0.049, 0.004]], SKIN, -0.1);
    loft([[1.595, 0.028, 0.032, 0.032], [1.62, 0.055, 0.064, 0.016], [1.66, 0.072, 0.084, 0.006], [1.705, 0.08, 0.092], [1.745, 0.08, 0.094], [1.785, 0.075, 0.09], [1.815, 0.055, 0.068]], SKIN, -0.12);
    loft([[1.598, 0.031, 0.035, 0.033], [1.622, 0.058, 0.067, 0.016], [1.652, 0.07, 0.083, 0.004]], '#3a2a20');   // short beard
    loft([[1.65, 0.062, 0.05, -0.044], [1.72, 0.084, 0.066, -0.036], [1.79, 0.079, 0.082, -0.014]], '#1e1612');
    [-1, 1].forEach((e) => {
      ball([e * 0.081, 1.71, -0.004], 0.019, SKIN, false, -0.1, 6, 10);
      ball([e * 0.029, 1.728, 0.083], 0.012, '#e6e2dc', false, -0.3, 6, 10);
      ball([e * 0.029, 1.728, 0.094], 0.0055, '#241a14', false, -0.6, 5, 8);
      box(e * 0.031, 1.747, 0.092, 0.034, 0.007, 0.01, '#241a14');
    });
    limb([0, 1.728, 0.09], [0, 1.682, 0.108], [0.008, 0.011, 0.016], SKIN, -0.1);
    box(0, 1.652, 0.092, 0.042, 0.008, 0.008, '#7a4038');

    // hard hat
    loft([[1.768, 0.122, 0.142, 0.016], [1.778, 0.114, 0.13, 0.008]], '#eab308', -0.6);
    loft([[1.775, 0.101, 0.116], [1.815, 0.1, 0.113], [1.852, 0.086, 0.097], [1.878, 0.058, 0.064], [1.892, 0.012, 0.012]], '#f6c40f', -0.6);
    box(0, 1.882, 0, 0.032, 0.022, 0.15, '#f6c40f', -0.6);

    place = (p) => p;
    turnNormal = (n) => n;
    return new Float32Array(data);
  }
  /* ===== shaders ===== */
  const vertex = `
    attribute vec3 aPos, aNormal, aColour; attribute float aFlow, aFinish;
    uniform mat4 uProj, uView; uniform float uMirror;
    varying vec3 vNormal, vColour, vWorld; varying float vFlow, vFinish;
    void main() {
      vec3 p = aPos, n = aNormal;
      if (uMirror > 0.5) { p.y = -0.1 - p.y; n.y = -n.y; }   // reflection in the floor
      vNormal = n; vColour = aColour; vWorld = vec3(aPos.x, aPos.y, aPos.z); vFlow = aFlow; vFinish = aFinish;
      gl_Position = uProj * uView * vec4(p, 1.0);
    }`;
  const fragment = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec3 vNormal, vColour, vWorld; varying float vFlow, vFinish;
    uniform vec3 uEye; uniform vec2 uPerson; uniform float uTime, uBuild, uFog, uAlpha, uFloor, uBoost, uHalo;

    vec3 tint(float z) {
      float t = clamp(-z / 52.0, 0.0, 1.0);
      vec3 cyan = vec3(0.44, 0.83, 0.855), violet = vec3(0.55, 0.667, 0.925), pink = vec3(0.72, 0.62, 0.91);
      return t < 0.5 ? mix(cyan, violet, t * 2.0) : mix(violet, pink, t * 2.0 - 1.0);
    }

    void main() {
      if (vWorld.z < uBuild) discard;
      float fog = clamp((length(uEye - vWorld) - uFog * 0.3) / uFog, 0.0, 0.94);
      if (uHalo > 0.5) {
        float seen = vFlow < -1.5 ? smoothstep(4.0, 18.0, uEye.z - vWorld.z) : 1.0 - fog;   // sunset shows only from the front
        gl_FragColor = vec4(vColour, vFinish * seen * uAlpha); return;
      }

      vec3 n = normalize(vNormal), toEye = normalize(uEye - vWorld);
      float shine = max(-vFinish, 0.0), glow = clamp(vFinish, 0.0, 1.0);
      float row = floor((vWorld.z - 2.0) / 9.0 + 0.5) * 9.0 + 2.0;   // nearest light arch
      float dz = vWorld.z - row;
      vec3 arch = tint(row);
      float near = 1.0 / (1.0 + dz * dz * 0.25);

      vec3 colour = vColour * (0.3 + 0.12 * n.y);
      colour += vColour * vec3(0.55, 0.66, 0.9) * 0.55 * max(dot(n, normalize(vec3(0.35, 0.45, 0.82))), 0.0);
      colour += vColour * (arch * 0.8 + 0.3) * near * 0.85;
      float left = pow(max(dot(n, normalize(vec3(-0.75, 0.5, 0.35) + toEye)), 0.0), 36.0);
      float right = pow(max(dot(n, normalize(vec3(0.75, 0.35, 0.35) + toEye)), 0.0), 36.0);
      float edge = pow(1.0 - max(dot(n, toEye), 0.0), 3.0);
      colour += (left * vec3(0.75, 0.88, 1.0) + right * vec3(1.0, 0.78, 0.55)) * shine * 0.4;
      colour += arch * edge * shine * (0.14 + 0.3 * near);

      if (uBoost > 1.05) colour = colour * uBoost + arch * edge * 0.55;   // lifts the engineer off the dark

      if (uFloor > 0.5) {
        colour = vColour + arch * (0.15 * near + 0.03);
        vec2 d = vWorld.xz - uPerson;
        colour *= 1.0 - 0.7 * exp(-dot(d, d) * 9.0);
      }

      colour = mix(colour, vColour * 1.15 + 0.06, glow);
      if (vFlow >= 0.0) colour += smoothstep(0.9, 1.0, fract(vFlow * 0.28 - uTime * 0.4)) * vec3(0.16, 0.18, 0.22);
      colour += smoothstep(1.6, 0.0, vWorld.z - uBuild) * vec3(0.3, 0.7, 1.0);
      gl_FragColor = vec4(mix(colour, vec3(0.031, 0.039, 0.074), fog), uAlpha);
    }`;
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  gl.useProgram(program);

  const STRIDE = 11;
  const buffer = (vertices, usage) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, usage);
    return b;
  };
  const buildingBuffer = buffer(building, gl.STATIC_DRAW);
  const haloBuffer = buffer(halo, gl.STATIC_DRAW);
  const floorBuffer = buffer(floor, gl.STATIC_DRAW);
  const personBuffer = gl.createBuffer();
  const attributes = [['aPos', 3, 0], ['aNormal', 3, 3], ['aColour', 3, 6], ['aFlow', 1, 9], ['aFinish', 1, 10]]
    .map(([name, size, offset]) => {
      const where = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(where);
      return [where, size, offset];
    });
  function draw(b, count) {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    attributes.forEach(([where, size, offset]) => gl.vertexAttribPointer(where, size, gl.FLOAT, false, STRIDE * 4, offset * 4));
    gl.drawArrays(gl.TRIANGLES, 0, count / STRIDE);
  }
  const uniform = Object.fromEntries(['uProj', 'uView', 'uEye', 'uTime', 'uBuild', 'uFog', 'uMirror', 'uAlpha', 'uFloor', 'uBoost', 'uPerson', 'uHalo']
    .map((n) => [n, gl.getUniformLocation(program, n)]));
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0.031, 0.039, 0.074, 1);

  /* ===== camera ===== */
  // which view the scroll position asks for, e.g. 2.4 is between view 2 and 3
  function wanted() {
    const stops = [...document.querySelectorAll('[data-view]')];
    const middle = innerHeight / 2;
    const centres = stops.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
    let i = 0;
    while (i < centres.length - 1 && centres[i + 1] < middle) i++;
    if (i === centres.length - 1) return i;
    const t = Math.min(1, Math.max(0, (middle - centres[i]) / (centres[i + 1] - centres[i])));
    const held = Math.min(1, Math.max(0, (t - 0.18) / 0.64));   // pause on each view
    return i + held * held * (3 - 2 * held);
  }

  // drag left or right (or move the mouse) to look around
  let turn = 0, turnNow = 0, hoverX = 0, hoverY = 0, dragFrom = null;
  addEventListener('pointerdown', (e) => {
    if (!e.target.closest('a, button, input, .game, .panel')) dragFrom = e.clientX - turn * 260;
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { hoverX = e.clientX / innerWidth - 0.5; hoverY = e.clientY / innerHeight - 0.5; }
    if (dragFrom !== null) turn = Math.max(-1.3, Math.min(1.3, (e.clientX - dragFrom) / 260));
  });
  ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => { dragFrom = null; }));

  // the engineer's walk
  const mascot = document.querySelector('.mascot');
  let along = 0.15, heading = 1, facing = 0, stride = 0, pace = 0, restUntil = 0, pointing = false;
  mascot.addEventListener('pointerenter', (e) => { pointing = e.pointerType === 'mouse'; });
  mascot.addEventListener('pointerleave', () => { pointing = false; });

  let eye = null, at = null, shiftX = 0, shiftY = 0, lastView = -1, started = null, previous = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    started ??= now;
    const passed = Math.min(now - previous, 100) / 1000;
    previous = now;

    const ratio = Math.min(devicePixelRatio || 1, 1.75);
    const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width; canvas.height = height;
      gl.viewport(0, 0, width, height);
    }

    const view = wanted();
    const i = Math.min(VIEWS.length - 2, Math.floor(view)), t = view - i;
    let goEye = mix(VIEWS[i].eye, VIEWS[i + 1].eye, t);
    const goAt = mix(VIEWS[i].at, VIEWS[i + 1].at, t);
    if (Math.round(view) !== lastView) { lastView = Math.round(view); turn = 0; }

    // after the tour, circle slowly around the whole model
    const rest = document.querySelector('.after').getBoundingClientRect().top;
    const depth = Math.min(1, Math.max(0, 1 - rest / innerHeight));
    if (depth > 0 && !still) {
      const a = now / 14000;
      goEye = mix(goEye, [Math.cos(a) * 26, 14, -24 + Math.sin(a) * 30], depth);
    }

    const ease = still ? 1 : 1 - Math.exp(-passed * 5);
    eye = eye ? mix(eye, goEye, ease) : goEye;
    at = at ? mix(at, goAt, ease) : goAt;
    turnNow += (turn - turnNow) * ease;

    // keep the 3D subject clear of the text: to one side on wide screens, higher on phones
    const wide = innerWidth > 860;
    const side = document.documentElement.dir === 'rtl' ? -1 : 1;
    const aside = view > 0.5 && view < 5.5;
    shiftX += ((wide ? (aside ? 0.38 : 0.3) * side : 0) - shiftX) * ease;
    shiftY += ((wide ? 0 : (view < 0.5 ? 0.42 : 0.4)) - shiftY) * ease;

    // direction, with the extra turn from dragging and the mouse
    const forward = sub(at, eye);
    const yaw = turnNow + (still ? 0 : hoverX * 0.12);
    const turned = [
      forward[0] * Math.cos(yaw) - forward[2] * Math.sin(yaw),
      forward[1] - (still ? 0 : hoverY * 1.1),
      forward[0] * Math.sin(yaw) + forward[2] * Math.cos(yaw)
    ];
    const f = unit(turned), r = unit(cross(f, [0, 1, 0])), u = cross(r, f);
    const V = [
      r[0], u[0], -f[0], 0,
      r[1], u[1], -f[1], 0,
      r[2], u[2], -f[2], 0,
      -dot(r, eye), -dot(u, eye), dot(f, eye), 1
    ];
    const aspect = width / height;
    const lens = 1 / Math.tan((wide ? 0.95 : 1.25) / 2);
    const near = 0.1, far = 200;
    const P = [
      lens / aspect, 0, 0, 0,
      0, lens, 0, 0,
      -shiftX, -shiftY, (far + near) / (near - far), -1,
      0, 0, (2 * far * near) / (near - far), 0
    ];

    // the engineer strolls near the entrance, and turns to you when he stops or talks
    const reach = wide ? [-0.2, 2.0] : [-1.3, 1.3];
    const talking = mascot.classList.contains('talking');
    const stopped = still || talking || pointing || now < restUntil;
    if (!stopped) {
      along += heading * passed * 0.72 / (reach[1] - reach[0]);
      if (along >= 1 || along <= 0) { along = Math.max(0, Math.min(1, along)); heading = -heading; restUntil = now + 2200; }
    }
    pace += ((stopped ? 0 : 1) - pace) * Math.min(1, passed * 8);
    stride += passed * 4.4 * pace;
    const wantFacing = stopped ? 0 : heading * side * 1.45;
    facing += (wantFacing - facing) * Math.min(1, passed * 7);
    const px = (reach[0] + (reach[1] - reach[0]) * along) * side;
    const pz = wide ? -0.9 : -3.6;
    const bob = Math.abs(Math.cos(stride)) * 0.028 * pace;
    const person = engineer(px, pz, facing, stride, pace, talking ? now / 130 : null, bob);

    const built = still ? 1 : Math.min(1, (now - started) / 2600);
    gl.uniformMatrix4fv(uniform.uProj, false, P);
    gl.uniformMatrix4fv(uniform.uView, false, V);
    gl.uniform3fv(uniform.uEye, eye);
    gl.uniform1f(uniform.uTime, still ? 0 : (now / 1000) % 1000);
    gl.uniform1f(uniform.uBuild, 8 - 75 * (1 - (1 - built) ** 2));
    gl.uniform1f(uniform.uFog, 36 + 60 * Math.max(depth, Math.min(1, Math.max(0, view - 5))));
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.bindBuffer(gl.ARRAY_BUFFER, personBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, person, gl.DYNAMIC_DRAW);
    const set = (mirror, alpha, isFloor, boost) => {
      gl.uniform1f(uniform.uMirror, mirror);
      gl.uniform1f(uniform.uAlpha, alpha);
      gl.uniform1f(uniform.uFloor, isFloor);
      gl.uniform1f(uniform.uBoost, boost);
    };
    // 1) reflections, 2) the floor over them, slightly see-through, 3) the real things
    // (only when inside: from outside, the reflection would look like a second storey)
    gl.uniform2f(uniform.uPerson, px, pz);
    gl.uniform1f(uniform.uHalo, 0);
    // soft light around the neon lines: added on top, without hiding anything
    const halos = (mirror, strength) => {
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false);
      set(mirror, strength, 0, 1); gl.uniform1f(uniform.uHalo, 1); draw(haloBuffer, halo.length);
      gl.uniform1f(uniform.uHalo, 0); gl.depthMask(true); gl.disable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    };
    // 1) reflections, 2) the floor over them, partly see-through, 3) the real things, 4) glow
    const inside = eye[1] < 6;   // from outside, the reflection would look like a second storey
    if (inside) { set(1, 1, 0, 1); draw(buildingBuffer, building.length); draw(personBuffer, person.length); halos(1, 0.8); }
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); set(0, 0.84, 1, 1); draw(floorBuffer, floor.length); gl.disable(gl.BLEND);
    set(0, 1, 0, 1); draw(buildingBuffer, building.length);
    set(0, 1, 0, 1.5); draw(personBuffer, person.length);
    halos(0, 1);
    document.body.style.setProperty('--veil', depth.toFixed(3));

    // lay the tap area and speech bubble over the engineer
    const screen = (x, y, z) => {
      const ex = V[0] * x + V[4] * y + V[8] * z + V[12];
      const ey = V[1] * x + V[5] * y + V[9] * z + V[13];
      const ez = V[2] * x + V[6] * y + V[10] * z + V[14];
      return [((P[0] * ex + P[8] * ez) / -ez + 1) / 2 * canvas.clientWidth, (1 - (P[5] * ey + P[9] * ez) / -ez) / 2 * canvas.clientHeight];
    };
    const feet = screen(px, 0, pz), head = screen(px, 1.93, pz);
    const tall = Math.max(40, feet[1] - head[1]);
    mascot.hidden = view > 0.3 || depth > 0.05;
    mascot.style.left = `${feet[0] - tall * 0.24}px`;
    mascot.style.top = `${head[1]}px`;
    mascot.style.width = `${tall * 0.48}px`;
    mascot.style.height = `${tall}px`;
  }
  requestAnimationFrame(frame);
})();
