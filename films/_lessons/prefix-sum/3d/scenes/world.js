// world.js (Prefix Sum film only): the road from the hill village down to the market. A packed-earth road with
// stone edging along x, roadside milestones, grass verges, the village bus, market stalls with lanterns, Tara's satchel,
// a rolling-digit odometer (DOM, so it never blooms) and paper tiles that stay under the bloom threshold.
// Everything is set from t (pure); no Math.random.
import { THREE, clamp, lerp, tile, tag, pin, hud, text, E, ramp } from "./lib.js";

const dark = (W) => W.P.ink === "#F5F5F4";
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.85, metalness: 0, transparent: true, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: o.ei ?? 0 } : {}) });
const add = (g, m, x, y, z, sh = true) => { m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; g.add(m); return m; };

/** The road: an earth strip along x (z0..z1) with stone kerbs and grass verges. rd.set({fade}) */
export function road(W, o = {}) {
  const g = new THREE.Group(); W.scene.add(g);
  const x0 = o.x0 ?? -40, x1 = o.x1 ?? 40, z0 = o.z0 ?? -0.6, z1 = o.z1 ?? 2.6, L = x1 - x0, cx = (x0 + x1) / 2;
  const earth = std(dark(W) ? "#5A4C3E" : "#B89A74"), kerb = std(dark(W) ? "#6E665C" : "#9E968A"), grass = std(dark(W) ? "#2E4A3C" : "#7FA06E");
  add(g, new THREE.Mesh(new THREE.BoxGeometry(L, 0.03, z1 - z0), earth), cx, 0.015, (z0 + z1) / 2, false);
  for (const z of [z0, z1]) add(g, new THREE.Mesh(new THREE.BoxGeometry(L, 0.08, 0.16), kerb), cx, 0.04, z);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(L, 0.02, 3.2), grass), cx, 0.01, z0 - 1.7, false);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(L, 0.02, 4), grass), cx, 0.01, z1 + 2.1, false);
  const mats = [earth, kerb, grass];
  return { group: g, set(s = {}) { const f = s.fade ?? 1; g.visible = f > 0.01; mats.forEach((m) => (m.opacity = f)); } };
}

/** A white-and-ochre roadside milestone. ms.set({x, z, fade, s}) */
export function milestone(W) {
  const g = new THREE.Group(); W.scene.add(g);
  const body = std(dark(W) ? "#8E877C" : "#E6DED0"), cap = std(W.P.amber);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.2), body), 0, 0.25, 0);
  const c = add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 20, 1, false, 0, Math.PI), cap), 0, 0.5, 0); c.rotation.z = Math.PI / 2; c.rotation.y = Math.PI / 2;
  return { set(s) { const f = s.fade ?? 1; g.visible = f > 0.01; body.opacity = cap.opacity = f; g.position.set(s.x, 0, s.z ?? -0.9); g.scale.setScalar(s.s ?? 1); } };
}

/** The village bus: body, window band, roof, wheels that turn with distance. bus.set({x, z, fade}) */
export function bus(W) {
  const g = new THREE.Group(); W.scene.add(g);
  const P = W.P;
  const body = std(dark(W) ? "#B5502F" : P.coral, { r: 0.6 }), band = std(dark(W) ? "#E9E1D2" : "#F1EADF", { r: 0.6 }), glass = std("#2B3A44", { r: 0.2 }), tyre = std("#222222", { r: 0.9 }), roofM = std(dark(W) ? "#D8CFBF" : "#EDE6D8");
  add(g, new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 1.3), body), 0, 0.85, 0);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.5, 1.32), band), 0, 1.6, 0);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.1, 1.38), roofM), 0, 1.9, 0);
  for (let i = 0; i < 5; i++) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.02), glass), -1.25 + i * 0.6, 1.6, 0.67, false);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.42, 1.0), glass), 1.71, 1.55, 0, false);
  const wheels = [[-1.1, 0.68], [1.1, 0.68], [-1.1, -0.68], [1.1, -0.68]].map(([x, z]) => {
    const w = add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 20), tyre), x, 0.34, z); w.rotation.x = Math.PI / 2; return w;
  });
  const mats = [body, band, glass, tyre, roofM];
  return { group: g, set(s) { const f = s.fade ?? 1; g.visible = f > 0.01; mats.forEach((m) => (m.opacity = f)); g.position.set(s.x, s.bounce ?? 0, s.z ?? 1); wheels.forEach((w) => (w.rotation.y = -(s.x ?? 0) / 0.34)); } };
}

/** Market stalls (striped awnings on posts, crates) with paper lanterns. mk.set(t, {glow, fade}) */
export function market(W, o = {}) {
  const g = new THREE.Group(); W.scene.add(g);
  const P = W.P, post = std(dark(W) ? "#4A3A2E" : "#7D5E45"), crate = std(dark(W) ? "#6A5440" : "#B08A60");
  const cloth = [P.teal, P.amber, P.indigo, P.coral].map((c) => std(c, { r: 0.9 }));
  const lampMat = std(P.amber, { r: 0.4, e: P.amber, ei: 0.2 });
  const lamps = [];
  (o.stalls ?? [[-6, -3.6], [-2, -4.2], [2, -4.2], [6, -3.6]]).forEach(([x, z], i) => {
    const s = new THREE.Group(); s.position.set((o.x ?? 0) + x, 0, z); s.rotation.y = (i - 1.5) * -0.12; g.add(s);
    for (const [px, pz] of [[-1.2, -0.6], [1.2, -0.6], [-1.2, 0.6], [1.2, 0.6]]) add(s, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 8), post), px, 1.1, pz);
    const aw = add(s, new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 1.7), cloth[i % 4]), 0, 2.25, 0.1); aw.rotation.x = 0.2;
    add(s, new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.7, 0.9), crate), 0, 0.35, -0.1);
    const lg = new THREE.Group(); lg.position.set(0.9, 1.95, 0.75); s.add(lg);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 12), lampMat); ball.scale.y = 1.2; lg.add(ball);
    lamps.push(lg);
  });
  const light = new THREE.PointLight(new THREE.Color("#FFB45C"), 0, 14, 1.4); light.position.set(o.x ?? 0, 2.4, -2.5); g.add(light);
  const mats = [post, crate, ...cloth, lampMat];
  return {
    group: g,
    set(t, s = {}) {
      const f = s.fade ?? 1; g.visible = f > 0.01; mats.forEach((m) => (m.opacity = f));
      const glow = clamp(s.glow ?? 0); lampMat.emissiveIntensity = lerp(0.12, 1.5, glow); light.intensity = 6 * glow;
      lamps.forEach((lg, i) => { lg.rotation.z = Math.sin(t * 0.9 + i * 1.3) * 0.06; });
    },
  };
}

/** Tara's satchel: a small bag with a flap; sat.set({x, y, z, fade, open, scale}); sat.pos() world point of its mouth */
export function satchel(W) {
  const g = new THREE.Group(); W.scene.add(g);
  const m = std(dark(W) ? "#7A5636" : "#9A6A3E", { r: 0.7 }), f = std(dark(W) ? "#5C4028" : "#7A5030", { r: 0.7 });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.12), m); bag.castShadow = true; g.add(bag);
  const flapG = new THREE.Group(); flapG.position.set(0, 0.13, 0.06); g.add(flapG);
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.02), f); flap.position.set(0, -0.08, 0.01); flapG.add(flap);
  let at = [0, 0, 0], sc = 1;
  return {
    group: g,
    pos: () => [at[0], at[1] + 0.15 * sc, at[2]],
    set(s) { const fade = s.fade ?? 1; g.visible = fade > 0.01; m.opacity = f.opacity = fade; at = [s.x, s.y, s.z]; sc = s.scale ?? 1; g.position.set(s.x, s.y, s.z); g.scale.setScalar(sc); flapG.rotation.x = -1.6 * clamp(s.open ?? 0); },
  };
}

/** A tool card (DOM): "ARRAY" with a tiny picture line. card(W, title, sub, color) -> el; place it with pin or hud. */
export function toolCard(W, title, sub, color) {
  const P = W.P;
  return tag(W, `<div style="background:${P.raised};border:3px solid ${color};border-radius:18px;padding:12px 30px;text-align:center;box-shadow:0 16px 40px rgba(0,0,0,.2)"><div style="font-size:40px;font-weight:650;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">tool</div><div style="font-size:54px;font-weight:700;color:${P.ink}">${title}</div><div style="font-family:'JetBrains Mono',monospace;font-size:46px;font-weight:600;color:${color}">${sub}</div></div>`, { size: 54 });
}

/** A lib tile on warm paper instead of pure white (white lit faces cross the bloom threshold). Role tints are strong. */
export function paperTile(W, label, o = {}) {
  const T = tile(W, label, o), set0 = T.set.bind(T);
  const paper = dark(W) ? "#4A4540" : "#D8CFBF";
  T.set = (s = {}) => {
    const k = s.tintK ?? 0;
    set0({ ...s, tint: k > 0 ? s.tint : paper, tintK: k > 0 ? Math.min(1, 0.45 + k) : 1 });
    // o.top: read the label on the top face (for cameras looking down on a row), not the front face
    if (o.top && T.el) {
      const g = T.group.position, sc = s.scale ?? 1;
      pin(W, T.el, [g.x, g.y + (T.h / 2) * sc + 0.01, g.z + (T.d * 0.08) * sc], (s.fade ?? 1) * (s.labelOp ?? 1), { refDist: s.refDist ?? 12, scale: sc });
    }
  };
  return T;
}

/**
 * A rolling-digit odometer (DOM). od = odometer(W, {digits, size, label, unit}); od.set(value) each frame
 * (fractional values roll the low digit; higher digits roll only as the one below passes 9), then place od.el with pin/hud.
 * od.set(value, {neg: true}) shows a red minus (overflow wrap).
 */
export function odometer(W, o = {}) {
  const P = W.P, n = o.digits ?? 6, S = o.size ?? 72, cw = Math.round(S * 0.68), ch = Math.round(S * 1.18);
  const el = tag(W, "", { size: S });
  const col = (k) => `<div style="display:inline-block;position:relative;width:${cw}px;height:${ch}px;overflow:hidden;background:linear-gradient(#0E0D0C,#2A2622 50%,#0E0D0C);border-radius:6px;margin-left:${k > 0 && (n - k) % 3 === 0 ? 14 : 4}px"><div class="c" style="position:absolute;left:0;top:0;width:100%;font-family:'JetBrains Mono',monospace;font-size:${S}px;font-weight:700;line-height:${ch}px;text-align:center;color:#F5EBD8">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `<div>${d}</div>`).join("")}</div></div>`;
  el.innerHTML = `<div style="background:${dark(W) ? "#2A2622" : "#3A332C"};border-radius:18px;padding:${o.label ? 8 : 14}px 18px 14px;box-shadow:0 16px 44px rgba(0,0,0,.3);text-align:center">${o.label ? `<div class="lb" style="font-size:36px;font-weight:650;letter-spacing:0.1em;text-transform:uppercase;color:#E8DCC6;margin-bottom:6px">${o.label}</div>` : ""}<div style="white-space:nowrap"><span class="neg" style="display:inline-block;width:0;overflow:hidden;font-family:'JetBrains Mono',monospace;font-size:${S}px;font-weight:700;color:${P.error};vertical-align:top;line-height:${ch}px">−</span>${[...Array(n)].map((_, i) => col(i)).join("")}${o.unit ? `<span style="font-size:${Math.round(S * 0.45)}px;font-weight:650;color:#E8DCC6;margin-left:14px">${o.unit}</span>` : ""}</div></div>`;
  const cols = [...el.querySelectorAll(".c")].reverse(); // cols[0] = lowest digit
  const neg = el.querySelector(".neg"), lb = el.querySelector(".lb");
  let last = null;
  return {
    el,
    label(s) { if (lb) text(lb, s); },
    set(v, s = {}) {
      const key = v.toFixed(3) + (s.neg ? "n" : "");
      if (key === last) return; last = key;
      v = Math.max(0, v);
      cols.forEach((c, k) => {
        const p = 10 ** k, base = Math.floor(v / p) % 10;
        let pos;
        if (k === 0) pos = v % 10;
        else { const rem = v % p; pos = base + clamp(rem - (p - 1)); }
        c.style.transform = `translateY(${(-pos * ch).toFixed(1)}px)`;
      });
      neg.style.width = s.neg ? `${cw}px` : "0px";
    },
  };
}

/** Kit walkers carry a lantern; daylight scenes hide it unless asked (lamp, arm, handle). */
export function noLantern(w, on = false) { const ch = w.group.children; [ch[2], ch[3], ch[ch.length - 1]].forEach((m) => (m.visible = on)); return w; }

/** HTML for a docked card (HUD). */
export const cardHTML = (W, html, o = {}) => `<div style="background:${W.P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? W.P.rule};border-radius:18px;padding:${o.pad ?? "14px 36px"};text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.18);font-size:${o.size ?? 52}px;font-weight:${o.weight ?? 650};color:${W.P.ink}">${html}</div>`;
export const mono = (s, size, color) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${size}px;font-weight:700;${color ? `color:${color}` : ""}">${s}</span>`;
export const fmt = (n) => n.toLocaleString("en-US");
export { E, ramp, hud, pin };
