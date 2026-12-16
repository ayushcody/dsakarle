// lib.js: "paper studio", DSA Karle's 3D film design system. Browser ES module (three via importmap).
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
    shadow: 0.13, hemi: 1.0, amb: 0.9, key: 1.25, fill: 0.55, tileEdge: 0.85,
  },
  dark: {
    paper: "#121110", raised: "#1B1A18", sunken: "#0D0C0B", ink: "#F5F5F4", ink2: "#D6D3D1", ink3: "#A8A29E",
    rule: "rgba(245,245,244,0.16)", grid: "rgba(245,245,244,0.06)", edge: "#3A3633",
    coral: "#F08A64", coralInk: "#F5A584", coralWash: "rgba(240,138,100,0.14)",
    teal: "#4FB7A5", indigo: "#9097F0", amber: "#F2C14E", amberInk: "#F2C14E",
    found: "#5CC77E", foundInk: "#5CC77E", error: "#F07171", changed: "#8A6D1F",
    shadow: 0.5, hemi: 1.0, amb: 1.1, key: 1.1, fill: 0.5, tileEdge: 0.9,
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

// ---------------------------------------------------------------- camera rig: [{t, pos, look, d?, e?}]
export function camRig(keys) {
  return (t) => {
    let pos = v3(...keys[0].pos), look = v3(...keys[0].look);
    for (let i = 1; i < keys.length; i++) {
      const k = keys[i], p = ramp(t, k.t, k.d ?? 2.2, k.e ?? E.inOutSine);
      if (p <= 0) break;
      pos = pos.clone().lerp(v3(...k.pos), p); look = look.clone().lerp(v3(...k.look), p);
    }
    return { pos, look };
  };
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
  scene.add(new THREE.HemisphereLight(0xffffff, new THREE.Color(P.sunken), P.hemi));
  const fill = new THREE.DirectionalLight(0xffffff, P.fill); fill.position.set(2, 5, 12); scene.add(fill);
  const key = new THREE.DirectionalLight(0xffffff, P.key);
  key.position.set(-5, 12, 8); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: 1, far: 40 });
  scene.add(key); scene.add(key.target);

  const floorY = o.floorY ?? 0;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshBasicMaterial({ map: gridTexture(P), fog: true }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = floorY - 0.002; scene.add(floor);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.ShadowMaterial({ opacity: P.shadow }));
  shade.rotation.x = -Math.PI / 2; shade.position.y = floorY; shade.receiveShadow = true; scene.add(shade);

  const layer = ctx.overlay;
  const W = { THREE, P, R, scene, camera, key, floor, floorY, layer, tags: [] };
  W.look = (pos, look) => { camera.position.copy(pos); camera.lookAt(look); camera.updateMatrixWorld(); key.target.position.copy(look); key.position.set(look.x - 5, 12, look.z + 8); };
  W.render = () => R.render(scene, camera);
  return W;
}

// ---------------------------------------------------------------- DOM text (crisp, site fonts), pinned to 3D or the screen
const FONTS = { sans: "Inter, system-ui, sans-serif", mono: "'JetBrains Mono', ui-monospace, monospace", hand: "Caveat, cursive", serif: "Fraunces, Georgia, serif" };
/** tag(W, html, {size, color, font, weight, style}) → el; then pin() or hud() it every frame. */
export function tag(W, html, o = {}) {
  const el = document.createElement("div");
  el.style.cssText = `position:absolute;left:0;top:0;white-space:nowrap;font-family:${FONTS[o.font ?? "sans"]};font-size:${o.size ?? 40}px;font-weight:${o.weight ?? 500};color:${o.color ?? W.P.ink};opacity:0;will-change:transform,opacity;font-variant-ligatures:none;font-variant-numeric:tabular-nums;letter-spacing:${o.font === "hand" ? "0" : "-0.01em"};line-height:1.15;${o.style || ""}`;
  el.innerHTML = html; W.layer.appendChild(el);
  return el;
}
const _p = new THREE.Vector3();
/** Pin el to world point p; scales with distance (refDist = distance at which scale is 1) so text sits in the scene. */
export function pin(W, el, p, op = 1, o = {}) {
  _p.set(p[0], p[1], p[2]);
  const dist = W.camera.position.distanceTo(_p);
  _p.project(W.camera);
  const x = (_p.x * 0.5 + 0.5) * 1920 + (o.dx ?? 0), y = (-_p.y * 0.5 + 0.5) * 1080 + (o.dy ?? 0);
  const s = (o.scale ?? 1) * (o.refDist ? clamp(o.refDist / dist, 0.35, 2.5) : 1);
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
export function eyebrow(W, index, title) {
  const el = tag(W, `<span style="letter-spacing:0.08em;text-transform:uppercase;font-size:26px;font-weight:600;color:${W.P.ink3}">Sliding window</span><span style="display:inline-block;width:14px"></span><span style="font-family:${FONTS.mono};font-size:26px;color:${W.P.coral}">${String(index).padStart(2, "0")}</span><span style="display:inline-block;width:14px"></span><span style="font-size:30px;font-weight:600;color:${W.P.ink2}">${title}</span>`, { size: 26 });
  return (t, dur) => hud(el, 96, 72, win(t, 0.25, dur - 0.6));
}

// ---------------------------------------------------------------- objects
/** Matte number tile (a paper block). t.set({x,y,z, lift, fade, tint, tintK, scale}); label pinned to its front face. */
export function tile(W, label = "", o = {}) {
  const G = geo(), P = W.P;
  const w = o.w ?? 1, h = o.h ?? 1, d = o.d ?? 0.62;
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.raised), roughness: 0.78, metalness: 0, transparent: true });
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
      mat.color.copy(tmp); mat.opacity = fade; edgeMat.opacity = P.tileEdge * fade;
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
      mat.color.set(s.color ?? P.raised); mat.opacity = fade; edgeMat.opacity = P.tileEdge * fade;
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
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.raised), roughness: 0.8, transparent: true });
  const mesh = new THREE.Mesh(G.tile, mat); mesh.scale.set(w, h, 0.16); mesh.castShadow = true; W.scene.add(mesh);
  const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(o.accent ?? P.edge), transparent: true });
  const edges = new THREE.LineSegments(G.edge, edgeMat); edges.scale.set(w, h, 0.16); W.scene.add(edges);
  const cap = tag(W, caption, { size: 26, weight: 600, color: P.ink3, style: "letter-spacing:0.08em;text-transform:uppercase" });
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
  return {
    mesh, mat, edgeMat,
    set(s) {
      const fade = s.fade ?? 1;
      mesh.scale.set(s.w ?? 3, s.h ?? 1, s.d ?? 0.12); mesh.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0); mesh.rotation.set(s.rx ?? 0, s.ry ?? 0, s.rz ?? 0);
      edges.scale.copy(mesh.scale); edges.position.copy(mesh.position); edges.rotation.copy(mesh.rotation);
      if (s.color) mat.color.set(s.color); if (s.edge) edgeMat.color.set(s.edge);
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
