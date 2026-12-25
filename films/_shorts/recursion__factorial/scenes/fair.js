// fair.js (Recursion film only): the village fair at the forest's edge, and the pieces every scene shares.
//   setup(ctx, o)        cinematic studio + eyebrow + village backdrop, with the dark theme lit as a night fair
//                        (lifted ground, blue-night sky, warm fill) so no frame reads black. Returns { W, P, c, brow, back, DUR, dark, mood }
//   stall(W, o)          the toy stall: counter, striped awning, posts, a string of lamps, bunting. set(t, {fade, lamps})
//   doll(W, paint, o)    a painted nesting doll (lathe body) whose top half lifts off. set({x, y, z, s, open, fade, ry, glow})
//   note(W, label, o)    a sticky note (a paper slab with a coloured strip): one call on the call stack
//   callNode(W, label)   a call box of the site's call-tree picture; status pending / active / returned
//   hedge maze helpers   mazeTree(W, o): the take-or-skip tree of [1, 2, 3] drawn as paths between hedges, with a string
//   cast(W)              Tara and Arjun without lanterns in daylight (lantern on at dusk)
//   html helpers         box(), mono(), cap() for docked HUD cards (words >= 44 px, values >= 72 px)
// Everything is a pure function of t; no Math.random.
import { THREE, clamp, lerp, ramp, E, win, studio, eyebrow, tag, pill, pin, hud, text, tile, tara, arjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";

export const isDark = (W) => W.P.ink === "#F5F5F4";
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.8, metalness: 0, transparent: true, side: o.side ?? THREE.FrontSide, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: o.ei ?? 0 } : {}) });

// ---------------------------------------------------------------- HUD html
export const mono = (s, c, px = 72, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:${w};color:${c}">${s}</span>`;
export const cap = (s, c, px = 30) => `<div style="font-size:${px}px;font-weight:650;letter-spacing:0.1em;text-transform:uppercase;color:${c}">${s}</div>`;
export const box = (P, inner, o = {}) => `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:${o.r ?? 18}px;padding:${o.pad ?? "14px 36px"};text-align:${o.align ?? "center"};box-shadow:0 18px 50px rgba(0,0,0,.18)">${inner}</div>`;

// ---------------------------------------------------------------- setup
export function setup(ctx, o = {}) {
  const W0 = studio(ctx, { fov: o.fov ?? 32 });
  const dark = ctx.theme === "dark";
  if (dark) {
    // a lit night fair: more ambient and sky light before cinematic() reads the base intensities
    W0.scene.children.forEach((c) => { if (c.isAmbientLight) c.intensity = 0.62; if (c.isHemisphereLight) { c.intensity = 0.95; c.color.set("#9DB4D8"); c.groundColor.set("#8A6A4A"); } });
    W0.key.intensity = 2.1; W0.key.color.set("#FFD9A8");
  }
  const W = cinematic(W0, { fogNear: o.fogNear ?? 32, fogFar: o.fogFar ?? 130 });
  const P = W.P, cue = ctx.info.cues;
  const c = (k, d) => cue[k] ?? d;
  if (dark) W.floor.material.color.set("#6B5A49");
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Recursion");
  const back = backdrop(W, { cx: o.cx ?? 0, z: o.backZ ?? -9, seed: o.seed ?? 31, clouds: 5 });
  // night sky for the dark theme: deep blue, never black; a warm lamp-lit horizon
  const dome = W.scene.children.find((m) => m.material && m.material.uniforms && m.material.uniforms.sunK);
  const fill = new THREE.PointLight(new THREE.Color("#FFC27A"), 0, 26, 1.2); fill.position.set(0, 5, 6); W.scene.add(fill);
  const base = W.mood;
  const nTop = new THREE.Color("#22385A"), nHor = new THREE.Color("#6A6274"), dTop = new THREE.Color("#5E7FA0"), dHor = new THREE.Color("#E8B07A");
  /** mood({sun, dusk (0..1), aperture, bloom}) : dusk warms the light theme and deepens the dark one */
  const mood = (m = {}) => {
    const dusk = clamp(m.dusk ?? 0);
    base({ sun: m.sun ?? 0, aperture: m.aperture, bloom: m.bloom, storm: m.storm ?? 0 });
    if (dome) {
      const u = dome.material.uniforms;
      if (dark) { u.top.value.lerp(nTop, 0.85); u.hor.value.lerp(nHor, 0.8); W.scene.fog.color.copy(u.hor.value); }
      else if (dusk > 0) { u.top.value.lerp(dTop, 0.6 * dusk); u.hor.value.lerp(dHor, 0.45 * dusk); W.scene.fog.color.copy(u.hor.value); }
    }
    fill.intensity = dark ? 26 + 10 * dusk : 3 * dusk;
    if (m.fillAt) fill.position.set(...m.fillAt);
  };
  W._dark = dark;
  return { W, P, c, brow, back, DUR: ctx.info.dur, dark, mood };
}

// ---------------------------------------------------------------- the toy stall
export const CH = 1.0, CD = 1.3, CZ = 0;
export function stall(W, o = {}) {
  const P = W.P, dark = isDark(W), g = new THREE.Group(); W.scene.add(g);
  const L = o.len ?? 7.5;
  const wood = std(dark ? "#7A5A40" : "#9C7656"), woodTop = std(dark ? "#94735A" : "#C29A72"), plank = std(dark ? "#5E4532" : "#86624A");
  const cream = std(dark ? "#C9B9A0" : "#F1E6D2", { side: THREE.DoubleSide }), stripe = std(dark ? "#5C6FA8" : "#5A6BB0", { side: THREE.DoubleSide });
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.Mesh(new THREE.BoxGeometry(L, CH - 0.08, CD), wood), 0, (CH - 0.08) / 2, CZ);
  add(new THREE.Mesh(new THREE.BoxGeometry(L + 0.3, 0.08, CD + 0.2), woodTop), 0, CH - 0.04, CZ);
  for (let k = 1; k < 8; k++) add(new THREE.Mesh(new THREE.BoxGeometry(0.03, CH - 0.14, 0.02), plank), -L / 2 + k * (L / 8), (CH - 0.12) / 2, CZ + CD / 2 + 0.005);
  for (const s of [-1, 1]) for (const dz of [-0.6, 0.7]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.4, 10), wood), s * (L / 2 + 0.05), 1.7, CZ + dz);
  const N = 10;
  for (let k = 0; k < N; k++) {
    const m = add(new THREE.Mesh(new THREE.BoxGeometry((L + 0.6) / N, 0.04, 2.2), k % 2 ? cream : stripe), -(L + 0.6) / 2 + (k + 0.5) * ((L + 0.6) / N), 3.4, CZ + 0.1); m.rotation.x = 0.26;
    add(new THREE.Mesh(new THREE.BoxGeometry((L + 0.6) / N, 0.26, 0.03), k % 2 ? cream : stripe), m.position.x, 3.12, CZ + 1.2);
  }
  // bunting: little triangles on a cord in front of the awning
  const flagMats = ["#D9A441", "#7FA37A", "#B07AA1", "#6F93B8"].map((cl) => std(dark ? new THREE.Color(cl).multiplyScalar(0.9).getStyle() : cl, { side: THREE.DoubleSide }));
  for (let k = 0; k < 16; k++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 3), flagMats[k % 4]); f.rotation.x = Math.PI; f.scale.z = 0.2;
    const x = -L / 2 + 0.2 + k * ((L - 0.4) / 15); add(f, x, 2.86 - 0.08 * Math.sin((k / 15) * Math.PI), CZ + 1.32); f.castShadow = false;
  }
  const lampMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 0.6, roughness: 0.4, transparent: true });
  const lamps = [...Array(6)].map((_, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), lampMat); m.position.set(-L / 2 + 0.5 + k * ((L - 1) / 5), 3.0, CZ + 1.25); g.add(m); return m; });
  const glow = new THREE.PointLight(new THREE.Color("#FFB45C"), 0, 10, 1.5); glow.position.set(0, 2.6, CZ + 1.6); g.add(glow);
  const mats = [wood, woodTop, plank, cream, stripe, ...flagMats];
  return {
    group: g,
    set(t, s = {}) {
      const fade = s.fade ?? 1; g.visible = fade > 0.002;
      mats.forEach((m) => (m.opacity = fade)); lampMat.opacity = fade;
      const L = s.lamps ?? (dark ? 1 : 0.2);
      lampMat.emissiveIntensity = lerp(0.3, 1.8, L) * (0.92 + 0.08 * Math.sin(t * 3.1));
      glow.intensity = 6 * L * fade;
      g.position.set(s.x ?? 0, 0, s.z ?? 0);
    },
  };
}

// ---------------------------------------------------------------- a painted nesting doll
// profile (radius, y) for a doll 1 unit wide-ish, 1.47 tall; the seam (waist) at y = 0.7
const PROF = [[0, 0], [0.4, 0], [0.47, 0.06], [0.52, 0.3], [0.5, 0.55], [0.44, 0.7], [0.36, 0.86], [0.33, 0.98], [0.37, 1.12], [0.36, 1.26], [0.28, 1.39], [0.14, 1.46], [0.001, 1.48]];
const WAIST = 0.7, H = 1.48;
const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 40);
const LOW = lathe(PROF.filter(([, y]) => y <= WAIST));
const UP = lathe(PROF.filter(([, y]) => y >= WAIST));
const FULL = lathe(PROF);
export const DOLL_H = H;
export const PAINTS = { light: ["#8E4F86", "#C08A2B", "#3F6EA6", "#B9577A"], dark: ["#A0609A", "#C9962F", "#4F82C4", "#C9668A"] };
export function doll(W, paint, o = {}) {
  const dark = isDark(W), g = new THREE.Group(); W.scene.add(g);
  const solid = !!o.solid;
  const set_ = () => ({ body: std(paint, { r: 0.45, e: paint, ei: dark ? 0.02 : 0.05 }), skin: std("#F1CFAE", { r: 0.6 }), apron: std(dark ? "#EFE6D6" : "#F6EEDF", { r: 0.6 }),
    ink: std("#2B1D16", { r: 0.5 }), cheek: std("#D9776A", { r: 0.6 }), hair: std("#5A3A22", { r: 0.7 }), flower: std(paint, { r: 0.5 }) });
  const ML = set_(), MU = solid ? ML : set_();
  const lowG = new THREE.Group(), upG = new THREE.Group(); g.add(lowG, upG);
  const addTo = (grp, m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; grp.add(m); return m; };
  if (solid) addTo(lowG, new THREE.Mesh(FULL, ML.body), 0, 0, 0); else { addTo(lowG, new THREE.Mesh(LOW, ML.body), 0, 0, 0); addTo(upG, new THREE.Mesh(UP, MU.body), 0, 0, 0); }
  const top = solid ? lowG : upG;
  // apron on the belly, a flower on it; the face on the head
  const ap = addTo(lowG, new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), ML.apron), 0, 0.34, 0.36); ap.scale.set(0.3, 0.3, 0.18);
  const fl = addTo(lowG, new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), ML.flower), 0, 0.36, 0.53); fl.scale.set(0.09, 0.09, 0.04);
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; const p = addTo(lowG, new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), ML.cheek), Math.cos(a) * 0.1, 0.36 + Math.sin(a) * 0.1, 0.52); p.scale.set(0.05, 0.05, 0.025); }
  const face = addTo(top, new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), MU.skin), 0, 1.13, 0.22); face.scale.set(0.22, 0.21, 0.16);
  const fringe = addTo(top, new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), MU.hair), 0, 1.16, 0.24); fringe.scale.set(0.2, 0.15, 0.13); fringe.rotation.x = 0.5;
  for (const sx of [-1, 1]) {
    addTo(top, new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), MU.ink), sx * 0.07, 1.13, 0.375);
    const ch = addTo(top, new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), MU.cheek), sx * 0.11, 1.07, 0.35); ch.scale.set(0.04, 0.035, 0.02);
  }
  const mouth = addTo(top, new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12, Math.PI), MU.cheek), 0, 1.05, 0.375); mouth.rotation.z = Math.PI;
  // the seam: a thin dark ring at the waist (none on the tiniest, solid doll)
  if (!solid) { const sm = addTo(lowG, new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.012, 6, 40), ML.ink), 0, WAIST, 0); sm.rotation.x = Math.PI / 2; }
  const lowMats = Object.values(ML), upMats = solid ? [] : Object.values(MU);
  // a soft ground ring that marks the doll in focus (coral) or the answer (found)
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(W.P.coral), transparent: true, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.72, 48), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.012; g.add(ring);
  return {
    group: g, h: H,
    set(s) {
      const fade = s.fade ?? 1, sc = s.s ?? 1, op = clamp(s.open ?? 0), lf = s.lowFade ?? 1, tf = s.topFade ?? 1;
      g.visible = fade > 0.002; g.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0); g.scale.setScalar(sc); g.rotation.y = s.ry ?? 0;
      lowMats.forEach((m) => (m.opacity = fade * lf)); upMats.forEach((m) => (m.opacity = fade * tf));
      lowG.visible = fade * lf > 0.01; upG.visible = fade * tf > 0.01;
      upG.position.set(op * 0.2, op * 1.0, -op * 0.15); upG.rotation.z = -op * 0.55;
      ML.body.emissiveIntensity = MU.body.emissiveIntensity = (dark ? 0.02 : 0.05) + (dark ? 0.12 : 0.3) * clamp(s.glow ?? 0);
      ringMat.color.set(s.ringColor ?? W.P.coral); ringMat.opacity = clamp(s.ring ?? 0) * fade * 0.85; ring.visible = ringMat.opacity > 0.01;
    },
  };
}
export const paintOf = (W, k) => PAINTS[isDark(W) ? "dark" : "light"][k % 4];

// ---------------------------------------------------------------- sticky notes (the call stack)
export function note(W, label, o = {}) {
  const P = W.P, dark = isDark(W);
  const T = tile(W, label, { w: o.w ?? 2.4, h: o.h ?? 0.5, d: o.d ?? 0.9, font: o.font ?? "mono", size: o.size ?? 56, weight: 700 });
  T.mat.color.set(dark ? "#9C8A4C" : "#F2DE8C");
  const stripMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.strip ?? P.coral), roughness: 0.6, transparent: true });
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1, 1), stripMat); strip.scale.set(1, (o.h ?? 0.5) * 0.98, (o.d ?? 0.9) * 0.98); strip.position.x = -(o.w ?? 2.4) / 2 + 0.07; T.group.add(strip);
  const base = new THREE.Color(dark ? "#9C8A4C" : "#F2DE8C");
  return {
    ...T, h: o.h ?? 0.5,
    set(s) {
      T.set({ ...s, color: s.color ?? (dark ? "#1E160C" : "#2B2116") });
      T.mat.color.copy(base).lerp(new THREE.Color(s.tint ?? base), clamp(s.tintK ?? 0)).multiplyScalar(dark ? 1 : 0.92);
      stripMat.opacity = s.fade ?? 1; if (s.strip) stripMat.color.set(s.strip);
    },
  };
}

// ---------------------------------------------------------------- the site's call-tree box
export function callNode(W, label, o = {}) {
  const P = W.P;
  const T = tile(W, label, { w: o.w ?? 2.7, h: o.h ?? 0.95, d: 0.5, size: o.size ?? 64, font: "mono" });
  const res = pill(W, "", { font: "mono", size: o.resSize ?? 56, weight: 700, color: P.foundInk, style: `border:2px solid ${P.found}` });
  return {
    ...T,
    /** status: pending | active | returned; value shown on a found pill to the right when returned */
    set(s) {
      const st = s.status ?? "pending";
      const tint = st === "active" ? P.coral : st === "returned" ? P.found : st === "error" ? P.error : P.raised;
      T.set({ ...s, tint, tintK: st === "pending" ? 0 : (s.tintK ?? 0.28), edge: st === "active" ? P.coral : st === "returned" ? P.found : st === "error" ? P.error : P.edge, color: st === "pending" ? P.ink2 : W._dark ? "#FFF6DA" : st === "active" ? P.coralInk : st === "error" ? P.error : P.foundInk });
      text(res, s.value ?? "");
      const sc = s.scale ?? 1;
      pin(W, res, [(s.x ?? 0) + (T.w / 2 + 0.25) * sc, (s.y ?? 0) + (T.h / 2) * sc + (s.lift ?? 0), (s.z ?? 0) + 0.3], s.value ? (s.fade ?? 1) * (s.valueOp ?? 1) : 0, { refDist: s.refDist ?? 12, ax: 0 });
    },
  };
}
/** A connector rod between two points (a thin box), drawn from a to b by k. */
export function rod(W, color, r = 0.05) {
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.6, transparent: true });
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); m.castShadow = true; m.visible = false; W.scene.add(m);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3();
  return {
    mat,
    set(a, b, k = 1, fade = 1, col) {
      A.set(...a); B.set(...b); D.subVectors(B, A); const len = D.length() * clamp(k);
      m.visible = fade > 0.002 && len > 0.01; if (!m.visible) return;
      if (col) mat.color.set(col);
      m.scale.set(r, r, len); m.position.copy(A).addScaledVector(D.normalize(), len / 2); m.lookAt(B); mat.opacity = fade;
    },
  };
}

// ---------------------------------------------------------------- cast
/** The kit walker carries a lantern; in daylight hide it (lamp, arm, handle). */
export function lantern(w, on) { const ch = w.group.children; [ch[2], ch[3], ch[ch.length - 1]].forEach((m) => (m.visible = on)); return w; }
export function cast(W) { return { ta: tara(W), ar: arjun(W) }; }

// ---------------------------------------------------------------- satchel + the Stacks tool card
export function satchel(W) {
  const g = new THREE.Group(); W.scene.add(g); const dark = isDark(W);
  const m = std(dark ? "#9A7046" : "#9A6A3E", { r: 0.7 }), f = std(dark ? "#7A5634" : "#7A5030", { r: 0.7 });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.12), m); bag.castShadow = true; g.add(bag);
  const flapG = new THREE.Group(); flapG.position.set(0, 0.13, 0.06); g.add(flapG);
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.02), f); flap.position.set(0, -0.08, 0.01); flapG.add(flap);
  return { group: g, set(s) { const fade = s.fade ?? 1; g.visible = fade > 0.01; m.opacity = f.opacity = fade; g.position.set(s.x, s.y, s.z); g.scale.setScalar(s.scale ?? 1); flapG.rotation.x = -1.6 * clamp(s.open ?? 0); } };
}
export function toolCard(W) {
  const P = W.P;
  return tag(W, box(P, `${cap("tool · from the Stacks film", P.ink3, 30)}<div style="font-size:60px;font-weight:700;color:${P.ink};margin-top:4px">Stacks: <span style="color:${P.coralInk}">only the top</span></div>`, { edge: P.coral, bw: 3 }), { size: 44 });
}

// ---------------------------------------------------------------- the hedge maze of choices (subsets of [1, 2, 3], take = left, skip = right)
/** Nodes keyed by their choice string ("" root, "1" took nums[0], "10" took then skipped, ...). */
export function mazeTree(W, o = {}) {
  const P = W.P, dark = isDark(W), n = o.n ?? 3;
  const X0 = o.x ?? 0, Z0 = o.z0 ?? -4.6, DZ = o.dz ?? 2.5, SPAN = o.span ?? 14;
  const pos = (key) => { const d = key.length; let lo = -SPAN / 2, hi = SPAN / 2; for (const ch of key) { const mid = (lo + hi) / 2; if (ch === "1") hi = mid; else lo = mid; } return [X0 + (lo + hi) / 2, 0, Z0 + d * DZ]; };
  const keys = [""]; for (let d = 1; d <= n; d++) for (let m = 0; m < 2 ** d; m++) keys.push(m.toString(2).padStart(d, "0").split("").map((b) => (b === "0" ? "1" : "0")).join(""));
  const sand = std(dark ? "#9C8668" : "#D9C49C", { r: 0.95 }), hedgeM = std(dark ? "#4F6B45" : "#6E8A58", { r: 0.95 });
  const g = new THREE.Group(); W.scene.add(g);
  const edges = [];
  for (const k of keys) if (k.length) {
    const a = pos(k.slice(0, -1)), b = pos(k), dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz), ang = Math.atan2(dx, dz);
    const path = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, len + 0.75), sand); path.position.set((a[0] + b[0]) / 2, 0.025, (a[2] + b[2]) / 2); path.rotation.y = ang; path.receiveShadow = true; g.add(path);
    for (const side of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, Math.max(0.2, len - 0.9)), hedgeM);
      h.position.set((a[0] + b[0]) / 2 + Math.cos(ang) * side * 0.62, 0.21, (a[2] + b[2]) / 2 - Math.sin(ang) * side * 0.62); h.rotation.y = ang; h.castShadow = true; h.receiveShadow = true; g.add(h);
    }
    edges.push({ k, a, b });
  }
  // the string: one tube per edge, filled from parent to child by a fraction
  const strMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.coral), emissive: new THREE.Color(P.coral), emissiveIntensity: dark ? 0.6 : 0.25, roughness: 0.5 });
  const strG = new THREE.CylinderGeometry(dark ? 0.08 : 0.06, dark ? 0.08 : 0.06, 1, 10);
  edges.forEach((e) => { e.m = new THREE.Mesh(strG, strMat); e.m.castShadow = true; g.add(e.m); });
  // the cut (a pruned branch), and a flag at each leaf
  const cutMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true });
  const cut = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.14), cutMat); g.add(cut);
  const labels = {};
  keys.filter((k) => k.length === n).forEach((k) => { labels[k] = pill(W, "", { font: "mono", size: o.leafSize ?? 50, weight: 700, color: P.foundInk, style: `border:2px solid ${P.found};padding:4px 14px` }); });
  return {
    group: g, pos, keys, edges, labels,
    /** fill(key) -> 0..1 how much string lies on the edge into key; leaf(key) -> {op, text, color}; cut: {key, op} */
    set(t, s = {}) {
      const fade = s.fade ?? 1; g.visible = fade > 0.002;
      sand.opacity = hedgeM.opacity = fade;
      edges.forEach((e) => {
        const f = clamp(s.fill ? s.fill(e.k) : 0);
        e.m.visible = f > 0.01 && fade > 0.01; if (!e.m.visible) return;
        const ax = e.a[0], az = e.a[2], bx = lerp(e.a[0], e.b[0], f), bz = lerp(e.a[2], e.b[2], f), len = Math.hypot(bx - ax, bz - az);
        e.m.position.set((ax + bx) / 2, 0.12, (az + bz) / 2); e.m.scale.set(1, len, 1); e.m.rotation.set(Math.PI / 2, 0, 0); e.m.rotation.y = 0;
        e.m.lookAt(bx, 0.12, bz); e.m.rotateX(Math.PI / 2);
      });
      if (s.cut) { const p0 = pos(s.cut.key.slice(0, -1)), p1 = pos(s.cut.key); cut.visible = s.cut.op > 0.01; cut.position.set(lerp(p0[0], p1[0], 0.5), 0.3, lerp(p0[2], p1[2], 0.5)); cut.rotation.y = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]) + Math.PI / 2; cutMat.opacity = s.cut.op; cut.scale.x = lerp(0.2, 1, s.cut.op); } else cut.visible = false;
      for (const [k, el] of Object.entries(labels)) {
        const L = s.leaf ? s.leaf(k) || {} : {};
        if (L.text !== undefined) text(el, L.text);
        if (L.color) { el.style.color = L.color; el.style.borderColor = L.color; }
        const p = pos(k); pin(W, el, [p[0], 0.2, p[2] + 0.75], (L.op ?? 0) * fade, { refDist: s.refDist ?? 14 });
      }
    },
  };
}
/** The depth-first walk of the take/skip tree: a list of moves {from, to} with times laid out by the caller. */
export function walkOrder(n, limit = null) {
  const moves = []; // {k: key of the edge, dir: +1 down / -1 up, kind}
  const go = (key, size) => {
    if (key.length === n) { moves.push({ save: key }); return; }
    if (limit === null || size < limit) { moves.push({ k: key + "1", dir: 1 }); go(key + "1", size + 1); moves.push({ k: key + "1", dir: -1 }); }
    else moves.push({ prune: key + "1" });
    moves.push({ k: key + "0", dir: 1 }); go(key + "0", size); moves.push({ k: key + "0", dir: -1 });
  };
  go("", 0);
  return moves;
}
export const subsetOf = (key, nums) => nums.filter((_, i) => key[i] === "1");
export const fmt = (arr) => `[${arr.join(", ")}]`;
