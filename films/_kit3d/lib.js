// lib.js (films/_kit3d): DSA Karle's 3D film design system, shared by every cinematic lesson film.
// Clarity rules (references/cinematic-lesson-film.md): text pinned into 3D never renders below 40 px; HUD text is
// sized by the caller (labels >= 44 px, values >= 72 px). Kit v2, extracted from Trapping Rain Water.
// Original header: "paper studio", DSA Karle's 3D film design system. Browser ES module (three via importmap).
// The site's own tokens (app/globals.css → films/_kit/film-theme.css), in light and dark: the background is
// exactly --paper so a film blends into the site's player; objects are matte paper tiles with soft shadows;
// colour is used only for roles (coral window, teal left, indigo right, amber best, green found, red error).
// Every scene is a PURE FUNCTION OF TIME: frame(t) sets all state from t (no Math.random, Date or rAF).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export { THREE };

// ---------------------------------------------------------------- palettes (from film-theme.css)
export const THEMES = {
  light: {
    paper: "#FAFAF9", raised: "#FFFFFF", sunken: "#F5F5F4", ink: "#1C1917", ink2: "#44403C", ink3: "#6B6560",
    rule: "rgba(28,25,23,0.14)", grid: "rgba(28,25,23,0.055)", edge: "#D6D3D1",
    coral: "#CC5A37", coralInk: "#A83A1D", coralWash: "rgba(204,90,55,0.10)",
    teal: "#1E7B6C", indigo: "#4C55B8", amber: "#D99B26", amberInk: "#855A05",
    found: "#2F8F4E", foundInk: "#256F3A", error: "#C23B3B", changed: "#F6D36B",
    water: "#1D63B8", waterInk: "#1F558F", waterOp: 0.8,
    stone: "#A9876D", stoneTop: "#CDB49A", stoneEdge: "#6E5847",
    shadow: 0.42, hemi: 0.45, amb: 0.22, key: 2.6, fill: 0.5, tileEdge: 0.5,
  },
  dark: {
    paper: "#121110", raised: "#1B1A18", sunken: "#0D0C0B", ink: "#F5F5F4", ink2: "#D6D3D1", ink3: "#A8A29E",
    rule: "rgba(245,245,244,0.16)", grid: "rgba(245,245,244,0.06)", edge: "#3A3633",
    coral: "#F08A64", coralInk: "#F5A584", coralWash: "rgba(240,138,100,0.14)",
    teal: "#4FB7A5", indigo: "#9097F0", amber: "#F2C14E", amberInk: "#F2C14E",
    found: "#5CC77E", foundInk: "#5CC77E", error: "#F07171", changed: "#8A6D1F",
    water: "#2F86E8", waterInk: "#8CC0EC", waterOp: 0.82,
    stone: "#6B5747", stoneTop: "#8C7462", stoneEdge: "#2A211B",
    shadow: 0.7, hemi: 0.4, amb: 0.3, key: 1.7, fill: 0.45, tileEdge: 0.6,
  },
};

// ---------------------------------------------------------------- math + easing
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const E = {
  linear: (x) => x,
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  out: (x) => 1 - (1 - x) ** 3,
  in: (x) => x * x * x,
  outBack: (x) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; },
  inOutSine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
};
/** 0 before t0, eased 0→1 over d seconds, 1 after. */
export const ramp = (t, t0, d = 0.6, e = E.inOut) => e(clamp((t - t0) / d));
/** 0 → 1 → 0 bump inside [t0, t0+d]. */
export const bump = (t, t0, d = 0.6) => Math.sin(Math.PI * clamp((t - t0) / d));
/** Fade in at t0, out at t1. */
export const win = (t, t0, t1 = 1e9, d = 0.4) => clamp(ramp(t, t0, d, E.out) - ramp(t, t1, d, E.in));
export function rng(seed = 1) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Step through a list of [time, value] keys: the value of the last key at or before t, eased between keys over d. */
export function keyed(t, keys, d = 0.5, e = E.inOut) {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const k = ramp(t, keys[i][0], d, e); if (k <= 0) break; v = lerp(v, keys[i][1], k); }
  return v;
}
/** The value of the last key at or before t (no easing): for counters and labels. */
export const stepped = (t, keys) => { let v = keys[0][1]; for (const [k, val] of keys) if (t >= k) v = val; return v; };

// ---------------------------------------------------------------- camera rig: [{t, pos, look, d?, e?, cut?}]
// From t a key eases the camera (e, default inOutSine, over d s, default 2.2) from wherever it is to its pos/look;
// { cut: true } jumps there at t instead. NO WARPING LINES: films render at 30 fps without motion blur, so when the picture
// moves more than CAM.px (24 px at 1080p) per frame, thin repeating lines (locker edges, tiles, rails, grid) jump further
// than their own spacing and strobe or crawl the wrong way. camRig measures every move (median screen motion of the floor
// and subject it sees) and enforces the limit: a move that is too fast is slowed (d stretched; for small moves, or ones
// up to 2.5x over) or else becomes a cut. CAM.log lists what it changed; camera_check.mjs prints it at every build.
// A changed move works but is not designed: restage it (a cut on the cue, or a slower, shorter move).
export const CAM = { px: 24, fps: 30, fov: 32, floorY: 0, log: [], rigs: 0 };
const RAYS = [];
for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) RAYS.push([-1 + (2 * i + 1) / 16, -1 + (2 * j + 1) / 9]);
const camA = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 200), camB = camA.clone(), rd = new THREE.Vector3(), rp = new THREE.Vector3();
/** Median screen motion (1080p px) of what a camera at pose a sees (the floor within 40 units, else things at the
 *  subject's depth) when it moves to pose b. The same model camera_check.mjs uses. */
export function screenMotion(a, b) {
  for (const [c, s] of [[camA, a], [camB, b]]) {
    if (c.fov !== CAM.fov) { c.fov = CAM.fov; c.updateProjectionMatrix(); }
    c.position.copy(s.pos); c.lookAt(s.look); c.updateMatrixWorld(true);
  }
  const dl = Math.max(0.5, a.pos.distanceTo(a.look)), m = [];
  for (const [u, v] of RAYS) {
    rd.set(u, v, 0.5).unproject(camA).sub(a.pos).normalize();
    const f = rd.y < 0 ? (CAM.floorY - a.pos.y) / rd.y : -1;
    rp.copy(a.pos).addScaledVector(rd, f > 0 && f < 40 ? f : dl).project(camB);
    m.push(rp.z > 1 ? 4000 : Math.hypot((rp.x - u) * 960, (rp.y - v) * 540)); // behind the camera now: off the screen
  }
  return m.sort((x, y) => x - y)[m.length >> 1];
}
function rigPose(K, t) {
  let pos = v3(...K[0].pos), look = v3(...K[0].look);
  for (let i = 1; i < K.length; i++) {
    const k = K[i], p = k.cut ? (t >= k.t ? 1 : 0) : ramp(t, k.t, k.d ?? 2.2, k.e ?? E.inOutSine);
    if (p <= 0) break;
    pos = pos.clone().lerp(v3(...k.pos), p); look = look.clone().lerp(v3(...k.look), p);
  }
  return { pos, look };
}
function govern(K, rig) {
  const fps = CAM.fps, t0 = K[0].t ?? 0, was = K.map((k) => ({ d: k.d ?? 2.2, cut: !!k.cut })), peaks = {};
  for (let pass = 0; pass < 6; pass++) {
    const end = Math.max(t0, ...K.slice(1).map((k) => k.t + (k.cut ? 0 : k.d ?? 2.2))) + 2 / fps;
    const P = [];
    for (let f = 0; t0 + f / fps <= end; f++) P.push(rigPose(K, t0 + f / fps));
    const size = K.map((k, i) => (i && !k.cut ? screenMotion(rigPose(K, k.t), { pos: v3(...k.pos), look: v3(...k.look) }) : 0));
    const blame = new Map();
    for (let f = 0; f + 1 < P.length; f++) {
      const ta = t0 + f / fps, tb = ta + 1 / fps;
      if (K.some((k) => k.cut && k.t > ta && k.t <= tb)) continue; // a cut is allowed to jump
      const m = screenMotion(P[f], P[f + 1]);
      if (m <= CAM.px) continue;
      let best = -1, bs = 0; // the move most to blame: the biggest eased step this frame
      K.forEach((k, i) => {
        if (!i || k.cut) return;
        const d = k.d ?? 2.2, e = k.e ?? E.inOutSine, s = (e(clamp((tb - k.t) / d)) - e(clamp((ta - k.t) / d))) * size[i];
        if (s > bs) { bs = s; best = i; }
      });
      if (best > 0) blame.set(best, Math.max(blame.get(best) ?? 0, m));
    }
    if (!blame.size) break;
    for (const [i, m] of blame) {
      const k = K[i], r = (m / CAM.px) * 1.1;
      peaks[i] = Math.max(peaks[i] ?? 0, m);
      if (pass < 5 && (size[i] < 480 || r <= 2.5)) k.d = (k.d ?? 2.2) * r; else k.cut = true;
    }
  }
  K.forEach((k, i) => {
    if (!i || (!!k.cut === was[i].cut && (k.d ?? 2.2) === was[i].d)) return;
    CAM.log.push({ rig, i, t: k.t, peak: Math.round(peaks[i]), kind: k.cut ? "cut" : "slowed", d0: +was[i].d.toFixed(2), d: +(k.d ?? 2.2).toFixed(2) });
  });
}
/** camRig(keys) → (t) => { pos, look }. Moves faster than CAM.px are slowed or cut (see above); { govern: false } skips that. */
export function camRig(keys, o = {}) {
  const K = keys.map((k) => ({ ...k })), rig = CAM.rigs++; // rig: this camRig's order in the scene (for the log)
  if (o.govern !== false && K.length > 1) govern(K, rig);
  const at = (t) => rigPose(K, t);
  at.keys = K;
  return at;
}

// ---------------------------------------------------------------- graph-paper floor texture (the site's grid motif)
function gridTexture(P) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = P.paper; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = P.grid; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { const p = i * 64; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 256); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(256, p); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(40, 40);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------- shared renderer
let RENDERER = null;
export function renderer(canvas) {
  if (RENDERER) return RENDERER;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  r.setPixelRatio(1); r.setSize(1920, 1080, false);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.NoToneMapping; // brand colours stay exact
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  RENDERER = r;
  return r;
}

const GEO = {};
const geo = () => {
  if (!GEO.tile) {
    GEO.tile = new RoundedBoxGeometry(1, 1, 1, 5, 0.1);
    GEO.bar = new RoundedBoxGeometry(1, 1, 1, 3, 0.06);
    GEO.edge = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    GEO.cone = new THREE.ConeGeometry(0.16, 0.34, 32);
    GEO.tri = new THREE.ConeGeometry(0.3, 0.52, 3);
    GEO.stem = new THREE.CylinderGeometry(0.03, 0.03, 1, 16);
    GEO.disc = new THREE.CylinderGeometry(0.22, 0.22, 0.05, 40);
    GEO.plane = new THREE.PlaneGeometry(1, 1);
  }
  return GEO;
};

/**
 * A film scene: THREE.Scene on --paper, fog into paper, soft key light with shadows, graph-paper floor.
 * Returns W with helpers bound to this scene and palette. ctx = { canvas, overlay, theme }.
 */
export function studio(ctx, o = {}) {
  const P = THEMES[ctx.theme] || THEMES.light;
  const R = renderer(ctx.canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(P.paper);
  scene.fog = new THREE.Fog(P.paper, o.fogNear ?? 18, o.fogFar ?? 46);
  const camera = new THREE.PerspectiveCamera(o.fov ?? 32, 16 / 9, 0.1, 200);

  scene.add(new THREE.AmbientLight(0xffffff, P.amb));
  scene.add(new THREE.HemisphereLight(new THREE.Color("#DCE8F5"), new THREE.Color("#B59C80"), P.hemi));
  const fill = new THREE.DirectionalLight(new THREE.Color("#CFE0FF"), P.fill); fill.position.set(2, 5, 12); scene.add(fill);
  const key = new THREE.DirectionalLight(new THREE.Color("#FFE6C7"), P.key);
  key.position.set(-5, 12, 8); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: 1, far: 40 });
  scene.add(key); scene.add(key.target);

  const floorY = o.floorY ?? 0;
  CAM.floorY = floorY; CAM.fov = camera.fov; // camRig's speed limit measures against this floor and lens
  // The paper floor and its shadow catcher sit a few mm UNDER floorY, 5 mm apart, so a scene's own ground laid at floorY
  // (the Arrays corridor floor, a lawn, a plaza) always covers them. When the catcher was coplanar with such a ground the
  // two z-fought: from frame to frame whole patches of shadow flipped between single and double strength, and the
  // flip edges crawled across the floor (the "shadow glitching" in the Arrays draft). 5 mm is resolved by the depth
  // buffer far beyond the shadow camera's reach; at 1080p it is invisible under objects that stand on the floor.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshBasicMaterial({ map: gridTexture(P), fog: true }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = floorY - 0.01; scene.add(floor);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.ShadowMaterial({ opacity: P.shadow }));
  shade.rotation.x = -Math.PI / 2; shade.position.y = floorY - 0.005; shade.receiveShadow = true; scene.add(shade);

  const layer = ctx.overlay;
  const W = { THREE, P, R, scene, camera, key, floor, shade, floorY, layer, tags: [] };
  // The key light keeps its direction (from 5 left, 8 forward, at height 12, aimed at the look point), but its shadow
  // camera is snapped to whole shadow-map texels in light space. Without the snap the map's texel grid slid with every
  // camera move and shadow edges shimmered and crawled; snapped, shadows stay put on the floor while the camera moves.
  const sc = key.shadow.camera, texX = (sc.right - sc.left) / key.shadow.mapSize.x, texY = (sc.top - sc.bottom) / key.shadow.mapSize.y;
  const UP = new THREE.Vector3(0, 1, 0), off = new THREE.Vector3(), ax = new THREE.Vector3(), ay = new THREE.Vector3(), az = new THREE.Vector3(), tgt = new THREE.Vector3();
  W.look = (pos, look) => {
    camera.position.copy(pos); camera.lookAt(look); camera.updateMatrixWorld();
    off.set(-5, 12 - look.y, 8);                                                       // light position relative to the look point
    az.copy(off).normalize(); ax.crossVectors(UP, az).normalize(); ay.crossVectors(az, ax); // the shadow camera's axes (as Matrix4.lookAt builds them)
    const sx = look.dot(ax), sy = look.dot(ay);
    tgt.copy(look).addScaledVector(ax, Math.round(sx / texX) * texX - sx).addScaledVector(ay, Math.round(sy / texY) * texY - sy);
    key.target.position.copy(tgt); key.position.copy(tgt).add(off);
  };
  W.render = () => R.render(scene, camera);
  return W;
}

// ---------------------------------------------------------------- DOM text (crisp, site fonts), pinned to 3D or the screen
const FONTS = { sans: "Inter, system-ui, sans-serif", mono: "'JetBrains Mono', ui-monospace, monospace", hand: "Caveat, cursive", serif: "Fraunces, Georgia, serif" };
/** tag(W, html, {size, color, font, weight, style}) → el; then pin() or hud() it every frame. */
export function tag(W, html, o = {}) {
  const el = document.createElement("div");
  el.style.cssText = `position:absolute;left:0;top:0;white-space:nowrap;font-family:${FONTS[o.font ?? "sans"]};font-size:${o.size ?? 40}px;font-weight:${o.weight ?? 500};color:${o.color ?? W.P.ink};opacity:0;will-change:transform,opacity;font-variant-ligatures:none;font-variant-numeric:tabular-nums;letter-spacing:${o.font === "hand" ? "0" : "-0.01em"};line-height:1.15;${o.style || ""}`;
  el.innerHTML = html; W.layer.appendChild(el); el.__size = o.size ?? 40;
  return el;
}
const _p = new THREE.Vector3();
/** The smallest on-screen size (px at 1080p) a pinned label may render at. */
export const MIN_PX = 40;
/** A label on a pill (backing), the default look for anything floating in the scene. */
export function pill(W, html, o = {}) {
  const dark = W.P.ink === "#F5F5F4";
  return tag(W, html, { size: 44, weight: 650, ...o, style: `background:${dark ? "rgba(18,17,16,.82)" : "rgba(255,255,255,.92)"};padding:6px 18px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,${dark ? 0.35 : 0.14});${o.style || ""}` });
}
/** Pin el to world point p; scales with distance (refDist = distance at which scale is 1) so text sits in the scene. */
export function pin(W, el, p, op = 1, o = {}) {
  _p.set(p[0], p[1], p[2]);
  const dist = W.camera.position.distanceTo(_p);
  _p.project(W.camera);
  const x = (_p.x * 0.5 + 0.5) * 1920 + (o.dx ?? 0), y = (-_p.y * 0.5 + 0.5) * 1080 + (o.dy ?? 0);
  let s = (o.scale ?? 1) * (o.refDist ? clamp(o.refDist / dist, 0.35, 2.5) : 1);
  const minPx = o.minPx ?? MIN_PX; // never smaller than the clarity floor on screen
  if (minPx > 0 && el.__size) s = Math.max(s, minPx / el.__size);
  el.style.opacity = _p.z > 1 ? 0 : clamp(op).toFixed(3);
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${o.ax ?? -50}%,${o.ay ?? -50}%) scale(${s.toFixed(3)})`;
}
export function hud(el, x, y, op = 1, o = {}) {
  el.style.opacity = clamp(op).toFixed(3);
  el.style.transform = `translate(${x}px,${y}px) translate(${o.ax ?? 0}%,${o.ay ?? 0}%) scale(${o.scale ?? 1})`;
}
/** Set text only when it changes (cheap per frame). */
export const text = (el, s) => { if (el.__t !== s) { el.__t = s; el.innerHTML = s; } };

/** The scene's eyebrow, top left: "SLIDING WINDOW · 01  Busiest three hours" (site eyebrow style). */
export function eyebrow(W, index, title, topic = "Sliding window") {
  const el = tag(W, `<span style="letter-spacing:0.08em;text-transform:uppercase;font-size:30px;font-weight:600;color:${W.P.ink3}">${topic}</span><span style="display:inline-block;width:14px"></span><span style="font-family:${FONTS.mono};font-size:30px;color:${W.P.coral}">${String(index).padStart(2, "0")}</span><span style="display:inline-block;width:14px"></span><span style="font-size:36px;font-weight:600;color:${W.P.ink2}">${title}</span>`, { size: 36 });
  el.style.background = W.P.ink === "#F5F5F4" ? "rgba(18,17,16,0.62)" : "rgba(250,250,249,0.78)"; el.style.padding = "10px 20px"; el.style.borderRadius = "12px"; el.style.backdropFilter = "blur(6px)";
  return (t, dur) => hud(el, 76, 56, win(t, 0.25, dur - 0.6));
}

// ---------------------------------------------------------------- objects
/** Matte number tile (a paper block). t.set({x,y,z, lift, fade, tint, tintK, scale}); label pinned to its front face. */
export function tile(W, label = "", o = {}) {
  const G = geo(), P = W.P;
  const w = o.w ?? 1, h = o.h ?? 1, d = o.d ?? 0.62;
  // light theme: keep white tiles just under the bloom threshold (they flared in TRW and Stacks)
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.raised).multiplyScalar(P.ink === "#F5F5F4" ? 1 : 0.8), roughness: 0.78, metalness: 0, transparent: true });
  const mesh = new THREE.Mesh(G.tile, mat); mesh.scale.set(w, h, d); mesh.castShadow = true; mesh.receiveShadow = true;
  const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(P.edge), transparent: true, opacity: P.tileEdge });
  const edges = new THREE.LineSegments(G.edge, edgeMat); edges.scale.set(w * 0.985, h * 0.985, d * 0.985);
  const group = new THREE.Group(); group.add(mesh, edges); W.scene.add(group);
  const el = label === null ? null : tag(W, label, { font: o.font ?? "mono", size: o.size ?? 64, weight: o.weight ?? 600, color: o.color ?? P.ink });
  const base = new THREE.Color(P.raised), tmp = new THREE.Color();
  const T = {
    group, mesh, mat, el, w, h, d,
    set(s = {}) {
      const fade = s.fade ?? 1, lift = s.lift ?? 0;
      group.position.set(s.x ?? 0, (s.y ?? 0) + h / 2 + lift, s.z ?? 0);
      group.rotation.set(s.rx ?? 0, s.ry ?? 0, s.rz ?? 0);
      group.scale.setScalar(s.scale ?? 1);
      tmp.copy(base).lerp(new THREE.Color(s.tint ?? P.raised), clamp(s.tintK ?? 0));
      mat.color.copy(tmp).multiplyScalar(P.ink === "#F5F5F4" ? 1 : 0.8); mat.opacity = fade; edgeMat.opacity = P.tileEdge * fade;
      edgeMat.color.set(s.edge ?? P.edge);
      group.visible = fade > 0.002;
      mesh.castShadow = fade > 0.5;
      if (el) {
        const sc = s.scale ?? 1;
        if (s.text !== undefined) text(el, s.text);
        if (s.color) el.style.color = s.color;
        pin(W, el, [group.position.x, group.position.y, group.position.z + (d / 2) * sc + 0.01], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 12, scale: sc });
      }
    },
  };
  return T;
}

/** Bar column for charts (height animatable). b.set({x, z, h, fade, color}) */
export function bar(W, o = {}) {
  const G = geo(), P = W.P;
  const w = o.w ?? 0.7, d = o.d ?? 0.7;
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? P.raised), roughness: 0.8, transparent: true });
  const mesh = new THREE.Mesh(G.bar, mat); mesh.castShadow = true; mesh.receiveShadow = true; W.scene.add(mesh);
  const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(P.edge), transparent: true, opacity: P.tileEdge });
  const edges = new THREE.LineSegments(G.edge, edgeMat); W.scene.add(edges);
  return {
    mesh, mat,
    set(s) {
      const h = Math.max(0.001, s.h ?? 1), fade = s.fade ?? 1;
      mesh.scale.set(w, h, d); mesh.position.set(s.x ?? 0, (s.y ?? 0) + h / 2, s.z ?? 0);
      edges.scale.set(w * 0.99, h * 0.99, d * 0.99); edges.position.copy(mesh.position);
      mat.color.set(s.color ?? P.raised); mat.opacity = fade; edgeMat.opacity = P.tileEdge * fade; if (s.edge) edgeMat.color.set(s.edge);
      mesh.visible = edges.visible = fade > 0.002 && h > 0.01;
    },
  };
}

/**
 * The window: a coral frame (four rounded rails) around a span of tiles, with a translucent wash floor.
 * f.set({x0, x1, z, h, d, fade, color}) spans world x from x0 to x1 (outer edges).
 */
export function frame(W, o = {}) {
  const G = geo(), P = W.P;
  const col = new THREE.Color(o.color ?? P.coral);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, metalness: 0, emissive: col, emissiveIntensity: 0.18, transparent: true });
  const rails = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(G.bar, mat); m.castShadow = true; W.scene.add(m); return m; });
  const washMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.12, depthWrite: false });
  const wash = new THREE.Mesh(G.plane, washMat); wash.rotation.x = -Math.PI / 2; W.scene.add(wash);
  const glassMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });
  const glass = new THREE.Mesh(G.plane, glassMat); W.scene.add(glass);
  const r = o.r ?? 0.09;
  return {
    set(s) {
      const fade = s.fade ?? 1, x0 = s.x0, x1 = s.x1, z = s.z ?? 0, h = s.h ?? 1.5, y = s.y ?? 0, dz = s.d ?? 1.0;
      if (s.color) { mat.color.set(s.color); mat.emissive.set(s.color); washMat.color.set(s.color); glassMat.color.set(s.color); }
      const w = Math.max(0.01, x1 - x0), cx = (x0 + x1) / 2, zf = z + dz / 2;
      rails[0].scale.set(w + r, r, r); rails[0].position.set(cx, y + h, zf);          // top
      rails[1].scale.set(w + r, r, r); rails[1].position.set(cx, y + r / 2, zf);      // bottom
      rails[2].scale.set(r, h, r); rails[2].position.set(x0, y + h / 2, zf);           // left
      rails[3].scale.set(r, h, r); rails[3].position.set(x1, y + h / 2, zf);           // right
      mat.opacity = fade; rails.forEach((m) => (m.visible = fade > 0.002));
      wash.scale.set(w, dz + 0.4, 1); wash.position.set(cx, y + 0.004, z); washMat.opacity = 0.14 * fade; wash.visible = fade > 0.002;
      glass.scale.set(w, h, 1); glass.position.set(cx, y + h / 2, zf); glassMat.opacity = (s.glass ?? 0.06) * fade; glass.visible = fade > 0.002;
    },
  };
}

/** A pointer pin: a disc on the floor, a stem and a cone pointing at the tile, with its name. */
export function pointer(W, name, color, o = {}) {
  const G = geo();
  const col = new THREE.Color(color);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, emissive: col, emissiveIntensity: 0.15, transparent: true });
  const disc = new THREE.Mesh(G.disc, mat), stem = new THREE.Mesh(G.stem, mat), cone = new THREE.Mesh(G.cone, mat);
  [disc, stem, cone].forEach((m) => { m.castShadow = true; W.scene.add(m); });
  const el = tag(W, name, { font: "mono", size: o.size ?? 40, weight: 600, color });
  const up = o.up ?? true; // true: stands in front of the row, pointing down at it from above
  const tri = new THREE.Mesh(G.tri, mat); tri.castShadow = true; tri.visible = false; W.scene.add(tri);
  if (o.flat) {
    // the site's ▲ marker: an arrow lying on the floor in front of the cell, pointing at it, name in front
    return {
      set(s) {
        const fade = s.fade ?? 1, x = s.x ?? 0, z = s.z ?? 1.1;
        tri.position.set(x, 0.09, z); tri.rotation.set(-Math.PI / 2, 0, Math.PI); tri.scale.set(1, 1, 0.3);
        mat.opacity = fade; tri.visible = fade > 0.002; cone.visible = disc.visible = stem.visible = false;
        pin(W, el, [x, 0.02, z + 0.62], fade, { refDist: s.refDist ?? 12 });
      },
    };
  }
  return {
    set(s) {
      const fade = s.fade ?? 1, x = s.x ?? 0, z = s.z ?? 1.2, H = s.h ?? 2.1, bob = s.bob ?? 0;
      disc.position.set(x, 0.025, z); stem.scale.set(1, H, 1); stem.position.set(x, H / 2, z);
      cone.position.set(x, H + 0.17 + bob, z); cone.rotation.set(up ? Math.PI : 0, 0, 0);
      mat.opacity = fade; [disc, stem, cone].forEach((m) => (m.visible = fade > 0.002));
      pin(W, el, [x, H + 0.62 + bob, z], fade, { refDist: s.refDist ?? 12 });
    },
  };
}

/** A floating paper card with a caption and a big value: the "what it remembers" plate. */
export function plate(W, caption, o = {}) {
  const G = geo(), P = W.P;
  const w = o.w ?? 2.4, h = o.h ?? 1.5;
  // under the key light a white plate blooms; keep it just under the threshold in the light theme
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.raised).multiplyScalar(P.ink === "#F5F5F4" ? 1 : 0.74), roughness: 0.8, transparent: true });
  const mesh = new THREE.Mesh(G.tile, mat); mesh.scale.set(w, h, 0.16); mesh.castShadow = true; W.scene.add(mesh);
  const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(o.accent ?? P.edge), transparent: true });
  const edges = new THREE.LineSegments(G.edge, edgeMat); edges.scale.set(w, h, 0.16); W.scene.add(edges);
  const cap = tag(W, caption, { size: 32, weight: 650, color: P.ink3, style: "letter-spacing:0.08em;text-transform:uppercase" });
  const val = tag(W, "", { font: "mono", size: o.valueSize ?? 72, weight: 700, color: o.valueColor ?? P.ink });
  return {
    set(s) {
      const fade = s.fade ?? 1, x = s.x ?? 0, y = s.y ?? 1.5, z = s.z ?? 0, sc = s.scale ?? 1;
      mesh.position.set(x, y, z); mesh.rotation.set(s.rx ?? -0.08, s.ry ?? 0, 0); mesh.scale.set(w * sc, h * sc, 0.16);
      edges.position.copy(mesh.position); edges.rotation.copy(mesh.rotation); edges.scale.copy(mesh.scale);
      mat.opacity = fade; edgeMat.opacity = 0.9 * fade; mesh.visible = edges.visible = fade > 0.002;
      if (s.accent) edgeMat.color.set(s.accent);
      if (s.value !== undefined) text(val, String(s.value));
      if (s.valueColor) val.style.color = s.valueColor;
      const zf = z + 0.1;
      pin(W, cap, [x, y + h * sc * 0.27, zf], fade, { refDist: s.refDist ?? 12, scale: sc });
      pin(W, val, [x, y - h * sc * 0.12, zf], fade, { refDist: s.refDist ?? 12, scale: sc * (s.pop ?? 1) });
    },
  };
}

/** Hand-written margin note in Caveat (the site's sketch annotations), optionally with a short arrow. */
export function note(W, html, o = {}) {
  return tag(W, html, { font: "hand", size: o.size ?? 52, weight: 500, color: o.color ?? W.P.ink2 });
}

/** Flat card lying in 3D with rounded corners: for keyword cards, use-case panels. */
export function card(W, o = {}) {
  const G = geo(), P = W.P;
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? P.raised), roughness: 0.82, transparent: true });
  const mesh = new THREE.Mesh(G.tile, mat); mesh.castShadow = true; mesh.receiveShadow = true; W.scene.add(mesh);
  const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(o.edge ?? P.edge), transparent: true });
  const edges = new THREE.LineSegments(G.edge, edgeMat); W.scene.add(edges);
  // white 3D cards bloom under the sun; keep them just under the bloom threshold
  const dim = (c) => (P.ink === "#F5F5F4" ? new THREE.Color(c) : new THREE.Color(c).multiplyScalar(0.72));
  mat.color.copy(dim(mat.color));
  return {
    mesh, mat, edgeMat,
    set(s) {
      const fade = s.fade ?? 1;
      mesh.scale.set(s.w ?? 3, s.h ?? 1, s.d ?? 0.12); mesh.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0); mesh.rotation.set(s.rx ?? 0, s.ry ?? 0, s.rz ?? 0);
      edges.scale.copy(mesh.scale); edges.position.copy(mesh.position); edges.rotation.copy(mesh.rotation);
      if (s.color) mat.color.copy(dim(s.color)); if (s.edge) edgeMat.color.set(s.edge);
      mat.opacity = fade; edgeMat.opacity = 0.9 * fade; mesh.visible = edges.visible = fade > 0.002;
    },
  };
}

/** A smooth line (tube) through points that draws on from 0 to 1. */
export function line(W, pts, o = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => v3(...p)));
  const seg = o.seg ?? 160, rad = 8;
  const g = new THREE.TubeGeometry(curve, seg, o.r ?? 0.04, rad, false);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? W.P.ink2), roughness: 0.6, transparent: true });
  const mesh = new THREE.Mesh(g, mat); mesh.castShadow = !!o.shadow; W.scene.add(mesh);
  const per = rad * 6;
  return { mesh, curve, draw(p, fade = 1) { const n = Math.floor(clamp(p) * seg); g.setDrawRange(0, n * per); mat.opacity = fade; mesh.visible = n > 0 && fade > 0.002; }, at: (k) => curve.getPointAt(clamp(k)) };
}

/** Low-poly paper tree (cone canopy + trunk) for the train-window scene. */
export function tree(W, o = {}) {
  const P = W.P;
  const canopyMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? P.teal), roughness: 0.9, flatShading: true, transparent: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.ink3), roughness: 0.9, transparent: true });
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.55 * (o.s ?? 1), 1.5 * (o.s ?? 1), 7), canopyMat);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 8), trunkMat);
  canopy.castShadow = trunk.castShadow = true;
  const g = new THREE.Group(); g.add(canopy, trunk); canopy.position.y = 0.5 + 0.75 * (o.s ?? 1); trunk.position.y = 0.25; W.scene.add(g);
  return { group: g, set(s) { g.position.set(s.x, 0, s.z ?? 0); g.scale.setScalar(s.scale ?? 1); const f = s.fade ?? 1; canopyMat.opacity = trunkMat.opacity = f; g.visible = f > 0.002; if (s.color) canopyMat.color.set(s.color); } };
}


// ================================================================ Trapping Rain Water additions
/** Translucent water block (glass-like). w.set({x, y, h, w, d, fade, color}); y is the bottom. */
export function water(W, o = {}) {
  const G = geo(), P = W.P;
  const col = new THREE.Color(o.color ?? P.water);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.15, metalness: 0, emissive: col, emissiveIntensity: 0.28, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); W.scene.add(mesh);
  const topMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(o.color ?? P.water).lerp(new THREE.Color("#ffffff"), 0.45), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const top = new THREE.Mesh(G.plane, topMat); top.rotation.x = -Math.PI / 2; W.scene.add(top);
  return {
    mesh,
    set(s) {
      const h = s.h ?? 0, fade = s.fade ?? 1, w = s.w ?? 1, d = s.d ?? 1.1, y = s.y ?? 0;
      const vis = fade > 0.002 && h > 0.004;
      mesh.visible = top.visible = vis; if (!vis) return;
      if (s.color) { mat.color.set(s.color); mat.emissive.set(s.color); }
      mesh.scale.set(w, h, d); mesh.position.set(s.x ?? 0, y + h / 2, s.z ?? 0);
      mat.opacity = (s.op ?? P.waterOp) * fade;
      top.scale.set(w, d, 1); top.position.set(s.x ?? 0, y + h + 0.003, s.z ?? 0); topMat.opacity = 0.6 * fade;
    },
  };
}

/** Rain: n streaks over [x0,x1]×[z0,z1], falling from top; each streak hides below surf(x). Pure in t. */
export function rain(W, o = {}) {
  const P = W.P, n = o.n ?? 420;
  const g = new THREE.CylinderGeometry(0.007, 0.007, 1, 4);
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(o.color ?? (P.ink === "#F5F5F4" ? "#A9C8E8" : "#7F9DBB")), transparent: true, opacity: 0.75, depthWrite: false });
  const im = new THREE.InstancedMesh(g, mat, n); im.frustumCulled = false; W.scene.add(im);
  const r = rng(o.seed ?? 7), D = [...Array(n)].map(() => ({ x: r(), z: r(), ph: r(), v: 0.85 + 0.3 * r(), len: 0.35 + 0.3 * r() }));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12)), S = new THREE.Vector3(), Pp = new THREE.Vector3();
  return {
    set(t, s = {}) {
      const fade = s.fade ?? 1, x0 = s.x0 ?? -7, x1 = s.x1 ?? 7, z0 = s.z0 ?? -1, z1 = s.z1 ?? 1.2, top = s.top ?? 9, span = top + 1;
      const surf = s.surf ?? (() => 0), speed = s.speed ?? 9, dens = s.density ?? 1;
      im.visible = fade > 0.002; mat.opacity = 0.75 * fade;
      D.forEach((d, i) => {
        const x = lerp(x0, x1, d.x), y = top - (((t * speed * d.v) + d.ph * span) % span);
        const on = i / n < dens && y > surf(x);
        S.set(1, on ? d.len : 0.0001, 1); Pp.set(x - 0.06 * (top - y) * 0.12, y + d.len / 2, lerp(z0, z1, d.z));
        M.compose(Pp, Q, S); im.setMatrixAt(i, M);
      });
      im.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A small walker figure (capsule body, round head) holding a lantern with a value plate. */
export function walker(W, color, o = {}) {
  const P = W.P, col = new THREE.Color(color);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, emissive: col, emissiveIntensity: 0.12, transparent: true });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.34, 6, 16), mat);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), mat);
  const lmat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 0.9, roughness: 0.3, transparent: true });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), lmat);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), mat);
  const g = new THREE.Group(); body.position.y = 0.33; head.position.y = 0.72; lamp.position.set(0.3, 0.42, 0.1); arm.position.set(0.2, 0.5, 0.05); arm.rotation.z = 0.9;
  // a face, hair and a scarf, so the walkers read as characters
  const skinMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#E8B98F"), roughness: 0.6, transparent: true });
  head.material = skinMat;
  const hairMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#2B1D16"), roughness: 0.7, transparent: true });
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.158, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat); hair.position.y = 0.735; hair.rotation.x = -0.25;
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#1C1917"), transparent: true });
  const eyes = [-1, 1].map((sx) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), eyeMat); e.position.set(sx * 0.055, 0.73, 0.14); return e; });
  const scarfMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.scarf ?? P.amber), roughness: 0.6, transparent: true });
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 10, 24), scarfMat); scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.56;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 16, Math.PI), new THREE.MeshStandardMaterial({ color: new THREE.Color("#3A2E25") })); handle.position.set(0.3, 0.5, 0.1);
  // o.lantern === false: no lantern, arm or handle (for films where the character holds nothing)
  const parts = o.lantern === false ? [body, head, hair, ...eyes, scarf] : [body, head, lamp, arm, hair, ...eyes, scarf, handle];
  parts.forEach((m) => { m.castShadow = true; g.add(m); }); W.scene.add(g);
  const extraMats = [skinMat, hairMat, eyeMat, scarfMat];
  const el = tag(W, "", { font: "mono", size: o.size ?? 40, weight: 700, color: P.ink });
  const name = o.name ? pill(W, o.name, { size: 38, weight: 700, color }) : null;
  return {
    group: g,
    set(s) {
      const fade = s.fade ?? 1, x = s.x ?? 0, y = s.y ?? 0, z = s.z ?? 0.9, hop = s.hop ?? 0, face = s.face ?? 1;
      g.position.set(x, y + hop, z); g.scale.set(face * (s.scale ?? 1), s.scale ?? 1, s.scale ?? 1);
      mat.opacity = fade; lmat.opacity = fade; extraMats.forEach((m) => (m.opacity = fade)); g.visible = fade > 0.002;
      // a shadow can't fade, so it goes at half fade: kept to the end, it stayed full strength under a character that had all
      // but vanished, then blinked out in one frame (DP 4:42.67)
      parts.forEach((m) => (m.castShadow = fade > 0.5));
      lmat.emissiveIntensity = 0.6 + 0.6 * (s.glow ?? 0);
      const hasVal = s.value !== undefined && s.value !== null && !/^[\s\-–—−]*$/.test(String(s.value));
      if (hasVal) text(el, `<span style="background:${P.raised};border:2px solid ${P.amber};border-radius:10px;padding:2px 14px">${s.value}</span>`);
      pin(W, el, [x + 0.3 * face, y + hop + 1.35, z], !hasVal ? 0 : fade * (s.valueOp ?? 1), { refDist: s.refDist ?? 12 });
      if (name) pin(W, name, [x, y - 0.05, z + 0.7], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12 });
    },
  };
}

/** A row of thin glowing planks, one per column: the "tallest so far" shelf. sh.set(i, {x, y, w, fade}) */
export function shelf(W, n, o = {}) {
  const P = W.P, col = new THREE.Color(o.color ?? P.amber);
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.4, transparent: true });
  const g = new THREE.BoxGeometry(1, 1, 1);
  const segs = [...Array(n)].map(() => { const m = new THREE.Mesh(g, mat.clone()); m.castShadow = false; W.scene.add(m); return m; });
  return {
    segs,
    set(i, s) {
      const m = segs[i], fade = s.fade ?? 1;
      m.visible = fade > 0.002; if (!m.visible) return;
      m.material.opacity = fade * (s.op ?? 0.9);
      if (s.color) { m.material.color.set(s.color); m.material.emissive.set(s.color); }
      m.scale.set(s.w ?? 1, s.t ?? 0.07, s.d ?? (o.d ?? 1.3)); m.position.set(s.x, s.y, s.z ?? (o.z ?? 0));
    },
  };
}

/** A horizontal light beam from (x0,y,z) to (x1,y,z): a soft glowing rod. */
export function beam(W, color, o = {}) {
  const col = new THREE.Color(color);
  const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), mat); core.rotation.z = Math.PI / 2; W.scene.add(core);
  const hmat = new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false });
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), hmat); halo.rotation.z = Math.PI / 2; W.scene.add(halo);
  const r = o.r ?? 0.035;
  return {
    set(s) {
      const fade = s.fade ?? 1, a = s.x0, b = s.x1, len = Math.abs(b - a);
      core.visible = halo.visible = fade > 0.002 && len > 0.01;
      core.scale.set(r, len, r); core.position.set((a + b) / 2, s.y ?? 1, s.z ?? 0); mat.opacity = 0.9 * fade;
      halo.scale.set(r * 4, len, r * 4); halo.position.copy(core.position); hmat.opacity = 0.18 * fade;
    },
  };
}


// ================================================================ cast (the series' recurring characters)
/** Tara: teal, curious, quick. */
export const tara = (W, o = {}) => walker(W, W.P.teal, { name: "Tara", scarf: W.P.amber, ...o });
/** Arjun: indigo, her older brother. */
export const arjun = (W, o = {}) => walker(W, W.P.indigo, { name: "Arjun", scarf: W.P.coral, ...o });

/** HUD zones (1080p px): where explanatory text docks so it never collides. */
export const ZONE = { top: [960, 150], bottom: [960, 880], right: [1700, 300], left: [220, 300] };
/** A docked HUD card: big readable text on a raised card. card.set(t-independent html) then hud(). */
export function hudCard(W, o = {}) {
  const P = W.P;
  return tag(W, "", { size: o.size ?? 48, weight: o.weight ?? 600, color: P.ink, style: `background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:18px;padding:16px 34px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center;${o.style || ""}` });
}
