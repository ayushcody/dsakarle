// world.js (Stacks film only): the village school canteen. An open-sided shelter (posts, beams, a canvas awning,
// hanging paper lanterns), a long washing counter with a basin of rippling water, white plates with coloured rims,
// a table with the canteen laptop, Tara's satchel. Everything is set from t (pure); no Math.random.
import { THREE, clamp, lerp } from "./lib.js";
import { water2 } from "./cine.js";

const dark = (W) => W.P.ink === "#F5F5F4";
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.8, metalness: 0, transparent: true, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: o.ei ?? 0 } : {}) });
const add = (W, g, m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };

/** The canteen shelter and counter. cant.set(t, {fade, glow (lanterns 0..1), laptop (0..1 fade), screen (0..1)}) */
export function canteen(W, o = {}) {
  const P = W.P, g = new THREE.Group(); W.scene.add(g);
  const wood = std(dark(W) ? "#5A4636" : "#9C7656"), woodTop = std(dark(W) ? "#7A6250" : "#C9A57F"), post = std(dark(W) ? "#4A3A2E" : "#7D5E45");
  const tile = std(dark(W) ? "#2F4A52" : "#5F8E97", { r: 0.5 });
  const awning = std(dark(W) ? "#4A4038" : "#CDBB98", { r: 0.9 });
  const mats = [wood, woodTop, post, tile, awning];
  // counter along the back
  add(W, g, new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.9, 1.1), wood), 0, 0.45, -1.4);
  add(W, g, new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 1.24), woodTop), 0, 0.94, -1.4);
  add(W, g, new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.5, 0.06), tile), 0, 1.25, -1.98); // splashback tiles
  // basin (a sunk box) with water
  add(W, g, new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.9), std("#9AA4A8", { r: 0.3 })), -2.6, 0.985, -1.4);
  const basin = water2(W, { color: P.water });
  // posts, beams and the awning over the back half
  for (const [x, z] of [[-4.6, -2.3], [4.6, -2.3], [-4.6, 2.0], [4.6, 2.0]]) add(W, g, new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.7, 12), post), x, 1.85, z);
  add(W, g, new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.14, 0.14), post), 0, 3.66, 2.0);
  add(W, g, new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.14, 0.14), post), 0, 3.66, -2.3);
  for (const x of [-4.6, 4.6]) add(W, g, new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 4.5), post), x, 3.66, -0.15);
  const aw = add(W, g, new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.06, 3.0), awning), 0, 3.95, -1.2); aw.rotation.x = 0.16;
  // hanging paper lanterns along the front beam
  const lampMat = std(P.amber, { r: 0.4, e: P.amber, ei: 0.2 });
  const lamps = [-3.4, -1.7, 0, 1.7, 3.4].map((x) => {
    const lg = new THREE.Group(); lg.position.set(x, 3.6, 2.0); g.add(lg);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.45, 4), post); cord.position.y = -0.22; lg.add(cord);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), lampMat); ball.scale.y = 1.2; ball.position.y = -0.6; lg.add(ball);
    return lg;
  });
  const lampLight = new THREE.PointLight(new THREE.Color("#FFB45C"), 0, 9, 1.6); lampLight.position.set(0, 2.9, 1.6); g.add(lampLight);
  // table + laptop, front right
  const tbl = new THREE.Group(); tbl.position.set(o.tableX ?? 3.0, 0, o.tableZ ?? 0.6); g.add(tbl);
  add(W, tbl, new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.07, 1.0), woodTop), 0, 0.78, 0);
  for (const [x, z] of [[-0.85, -0.42], [0.85, -0.42], [-0.85, 0.42], [0.85, 0.42]]) add(W, tbl, new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.76, 0.07), post), x, 0.38, z);
  const lapMat = std(dark(W) ? "#5B5E66" : "#8A8F99", { r: 0.35 });
  const lap = new THREE.Group(); lap.position.set(0, 0.815, 0.05); tbl.add(lap);
  add(W, lap, new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.035, 0.62), lapMat), 0, 0.017, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.03, -0.3); lid.rotation.x = -0.28; lap.add(lid);
  add(W, lid, new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.03), lapMat), 0, 0.31, 0);
  const scrMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#1E2A33"), emissive: new THREE.Color("#CFE3F0"), emissiveIntensity: 0, roughness: 0.3 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.53), scrMat); scr.position.set(0, 0.31, 0.017); lid.add(scr);
  return {
    group: g, table: tbl,
    /** world point of the laptop screen centre */
    screen: () => { const v = new THREE.Vector3(); scr.getWorldPosition(v); return v; },
    set(t, s = {}) {
      const fade = s.fade ?? 1; g.visible = fade > 0.01;
      mats.forEach((m) => (m.opacity = fade));
      const glow = clamp(s.glow ?? 0);
      lampMat.emissiveIntensity = lerp(0.15, 1.6, glow); lampLight.intensity = 5 * glow;
      lamps.forEach((lg, i) => { lg.rotation.z = Math.sin(t * 0.9 + i * 1.3) * 0.05; lg.rotation.x = Math.sin(t * 0.7 + i) * 0.03; });
      basin.set({ x: -2.6, y: 0.94, h: 0.06, w: 1.55, d: 0.78, z: -1.4, t, fade: fade * (s.basin ?? 1), op: 0.75, wave: 1.2 });
      tbl.visible = (s.laptop ?? 1) > 0.01;
      scrMat.emissiveIntensity = 0.35 * clamp(s.screen ?? 1);
    },
  };
}

/** A plate: white ceramic disc with a coloured rim. pl.set({x, y (bottom), z, rx, rz, fade, scale, tint, tintK, glow}) */
export function plate(W, rim, o = {}) {
  const r = o.r ?? 0.42, h = o.h ?? 0.07;
  const mat = std(dark(W) ? "#D9D4CC" : "#F2EEE7", { r: 0.35, e: "#000000" });
  const rimMat = std(rim, { r: 0.4, e: rim, ei: 0.1 });
  const g = new THREE.Group(); W.scene.add(g);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.82, h, 40), mat); body.castShadow = body.receiveShadow = true; g.add(body);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, h * 0.42, 8, 48), rimMat); ring.rotation.x = Math.PI / 2; ring.position.y = h / 2; ring.castShadow = true; g.add(ring);
  const tmp = new THREE.Color(), base = mat.color.clone();
  return {
    group: g, h, r,
    set(s) {
      const fade = s.fade ?? 1; g.visible = fade > 0.002;
      g.position.set(s.x ?? 0, (s.y ?? 0) + h / 2, s.z ?? 0); g.rotation.set(s.rx ?? 0, 0, s.rz ?? 0); g.scale.setScalar(s.scale ?? 1);
      mat.opacity = rimMat.opacity = fade;
      tmp.copy(base).lerp(new THREE.Color(s.tint ?? "#ffffff"), clamp(s.tintK ?? 0)); mat.color.copy(tmp);
      mat.emissive.set(s.tint ?? "#000000"); mat.emissiveIntensity = 0.25 * clamp(s.tintK ?? 0);
    },
  };
}

/** The kit walker carries a lantern; in daylight scenes hide it (lamp, arm, handle). */
export function noLantern(w, on = false) { const ch = w.group.children; [ch[2], ch[3], ch[ch.length - 1]].forEach((m) => (m.visible = on)); return w; }

/** Tara's satchel: a small bag with a flap; sat.set({x, y, z, fade, open}) */
export function satchel(W) {
  const g = new THREE.Group(); W.scene.add(g);
  const m = std(dark(W) ? "#7A5636" : "#9A6A3E", { r: 0.7 }), f = std(dark(W) ? "#5C4028" : "#7A5030", { r: 0.7 });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.12), m); bag.castShadow = true; g.add(bag);
  const flapG = new THREE.Group(); flapG.position.set(0, 0.13, 0.06); g.add(flapG);
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.02), f); flap.position.set(0, -0.08, 0.01); flapG.add(flap);
  return { group: g, set(s) { const fade = s.fade ?? 1; g.visible = fade > 0.01; m.opacity = f.opacity = fade; g.position.set(s.x, s.y, s.z); g.scale.setScalar(s.scale ?? 1); flapG.rotation.x = -1.6 * clamp(s.open ?? 0); } };
}
