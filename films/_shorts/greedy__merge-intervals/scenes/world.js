// world.js (Greedy film only): the hill fort's courtyard, the day lane (a carved stone timeline with hour posts),
// request stones whose length is their time, dust rings, coins, and HUD helpers.
// Everything is a pure function of the values passed in (seeded layouts; no Math.random, Date or rAF).
//   fort(W, o)          courtyard paving, crenellated wall, two bastions, the meeting hall, flags, torches + lights.
//   lane(W, o)          the day as a stone plinth from hour h0 to h1: hour labels, a sunlit "open" strip after last end.
//   stone(W)            one request: a sandstone slab spanning [s, e] on a lane, with its "s–e" plate; roles tint it.
//   dust(W)             a ring of dust where a stone lands.  coin(W, v)  a coin with its value.
import { THREE, clamp, lerp, rng, tag, pill, pin, hud, text, E, ramp, win } from "./lib.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const dark = (W) => W.P.ink === "#F5F5F4";
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.85, metalness: o.m ?? 0, transparent: !!o.tr, flatShading: !!o.flat, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: o.ei ?? 1 } : {}) });
const box = (g, mat, w, h, d, x, y, z, sh = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; g.add(m); return m; };
export const COL = (W) => dark(W)
  ? { pave: "#6E6557", wall: "#5C5852", wallDark: "#45413C", hall: "#8A7258", dome: "#C9BCA6", stone: "#EFE2C2", stoneEdge: "#5E4A36", plinth: "#4A3E34", gone: "#5A544E", wood: "#5E4430", open: "#F2C14E" }
  : { pave: "#B3A38A", wall: "#857F76", wallDark: "#67625B", hall: "#A88C6C", dome: "#ECE2D0", stone: "#F7EBD0", stoneEdge: "#6E5238", plinth: "#5E4E40", gone: "#8E8780", wood: "#6E5038", open: "#F5B83C" };

/** The scene's mood: light theme from morning (k = 0) through noon and golden afternoon to evening (k = 1); dark is night.
 *  Returns the lamp level (0..1). */
export function moodOf(W, k, o = {}) {
  const d = dark(W);
  W.mood({ sun: d ? 0.2 : lerp(0.15, 1, clamp(k / 0.85)), storm: d ? 0 : lerp(0, 0.25, clamp((k - 0.85) / 0.15)), aperture: o.aperture ?? 0.0007, bloom: o.bloom ?? 0.4 });
  return d ? 1 : clamp((k - 0.7) / 0.3);
}

// ---------------------------------------------------------------- the fort
/** fort(W, {cx, z (wall line), seed}) → api.set(t, {lamp 0..1}) */
export function fort(W, o = {}) {
  const C = COL(W), P = W.P, g = new THREE.Group(); W.scene.add(g);
  const cx = o.cx ?? 0, zw = o.z ?? -11, d = dark(W);
  // paving: sandstone flags with joints (a canvas texture), over the cinematic ground
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const c2 = cv.getContext("2d");
  const r = rng(o.seed ?? 5);
  c2.fillStyle = "#ffffff"; c2.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
    const sh = 0.9 + r() * 0.1; c2.fillStyle = `rgb(${Math.round(255 * sh)},${Math.round(250 * sh)},${Math.round(242 * sh)})`;
    c2.fillRect(x * 128 + (y % 2) * 64 + 3, y * 64 + 3, 122, 58);
  }
  c2.strokeStyle = "rgba(0,0,0,0.18)"; c2.lineWidth = 4;
  for (let y = 0; y <= 8; y++) { c2.beginPath(); c2.moveTo(0, y * 64); c2.lineTo(512, y * 64); c2.stroke(); }
  for (let y = 0; y < 8; y++) for (let x = 0; x <= 4; x++) { const X = x * 128 + (y % 2) * 64; c2.beginPath(); c2.moveTo(X, y * 64); c2.lineTo(X, y * 64 + 64); c2.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(14, 14); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshStandardMaterial({ color: new THREE.Color(C.pave), roughness: 0.95, map: tex }));
  pave.rotation.x = -Math.PI / 2; pave.position.set(cx, 0.004, zw + 24); pave.receiveShadow = true; g.add(pave);
  // the curtain wall with merlons
  const wallM = std(C.wall), wallD = std(C.wallDark);
  box(g, wallM, 56, 4.2, 1.4, cx, 2.1, zw);
  for (let i = 0; i < 34; i++) box(g, wallM, 0.9, 0.8, 1.4, cx - 27.5 + i * 1.66, 4.6, zw);
  box(g, wallD, 56, 0.25, 1.6, cx, 0.12, zw + 0.05, false);
  // bastions
  [-15, 15].forEach((bx) => {
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 6.2, 20), wallM); tw.position.set(cx + bx, 3.1, zw + 0.4); tw.castShadow = tw.receiveShadow = true; g.add(tw);
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; box(g, wallM, 0.7, 0.7, 0.7, cx + bx + Math.cos(a) * 2.1, 6.55, zw + 0.4 + Math.sin(a) * 2.1); }
  });
  // the meeting hall: a raised block with three arches and a dome
  const hallM = std(C.hall), domeM = std(C.dome, { r: 0.6 }), archM = std(d ? "#2A201A" : "#5A4130");
  box(g, hallM, 11, 4.8, 3.2, cx, 2.4, zw + 2.6);
  box(g, wallD, 11.6, 0.35, 3.6, cx, 4.95, zw + 2.6);
  const archG = new THREE.CircleGeometry(0.9, 24, 0, Math.PI);
  const glowM = std("#3a2a10", { e: "#FFB347", ei: 0 });
  const arches = [-3.3, 0, 3.3].map((ax) => {
    box(g, archM, 1.8, 2.3, 0.1, cx + ax, 1.15, zw + 4.22, false);
    const top = new THREE.Mesh(archG, archM); top.position.set(cx + ax, 2.3, zw + 4.28); g.add(top);
    const gl = box(g, glowM, 1.5, 2.0, 0.05, cx + ax, 1.05, zw + 4.25, false); return gl;
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), domeM); dome.position.set(cx, 5.1, zw + 2.6); dome.castShadow = true; g.add(dome);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 12), std(P.amber, { r: 0.4, m: 0.3 })); fin.position.set(cx, 7.5, zw + 2.6); g.add(fin);
  // flags (sway: secondary motion)
  const flags = [[cx - 15, 7.0, zw + 0.4, P.coral], [cx + 15, 7.0, zw + 0.4, P.amber], [cx, 8.0, zw + 2.6, P.coral]].map(([x, y, z, col]) => {
    box(g, std(C.wood), 0.08, 2.6, 0.08, x, y + 1.3, z);
    const f = new THREE.Group(); f.position.set(x, y + 2.2, z); g.add(f);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 0.03), std(col, { r: 0.7 })); cloth.position.x = 0.72; cloth.castShadow = true; f.add(cloth);
    return f;
  });
  // torches along the wall and by the hall (warm pools at night and in the evening)
  const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.5, 0.6), toneMapped: false, transparent: true });
  const torchXs = o.torches ?? [-21, -10, -6.2, 6.2, 10, 21];
  const torches = torchXs.map((tx, i) => {
    const z = Math.abs(tx) < 7 ? zw + 4.4 : zw + 0.9;
    box(g, std(C.wood), 0.12, 0.6, 0.12, cx + tx, 2.9, z);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), flameM); fl.position.set(cx + tx, 3.35, z); g.add(fl);
    const l = new THREE.PointLight(new THREE.Color("#FFB366"), 0, 18, 1.4); l.position.set(cx + tx, 3.6, z + 1.2); W.scene.add(l);
    return { fl, l, ph: i * 1.7 };
  });
  // light the set: moonlight and a blue sky fill in the dark theme (the ground stays mid-dark, never black)
  const moon = new THREE.DirectionalLight(new THREE.Color(d ? "#A9BEE6" : "#FFF1DC"), d ? 1.25 : 0.2); moon.position.set(cx + 10, 16, zw + 26); W.scene.add(moon);
  const hemi = new THREE.HemisphereLight(new THREE.Color(d ? "#8FA3C8" : "#E4EEF7"), new THREE.Color(d ? "#6A5844" : "#9C8A6A"), d ? 1.0 : 0.12); W.scene.add(hemi);
  return {
    g,
    set(t, s = {}) {
      const lamp = clamp(s.lamp ?? (d ? 1 : 0));
      flags.forEach((f, i) => { f.rotation.y = 0.25 * Math.sin(t * 1.3 + i * 2.1) + 0.1 * Math.sin(t * 3.1 + i); f.children[0].rotation.x = 0.12 * Math.sin(t * 2.4 + i); });
      torches.forEach((k) => {
        const fl = 1 + 0.12 * Math.sin(t * 9 + k.ph) + 0.08 * Math.sin(t * 15.3 + k.ph * 2);
        k.fl.visible = lamp > 0.02; k.fl.scale.setScalar(lerp(0.4, 1, lamp) * fl); flameM.opacity = clamp(lamp * 1.5);
        k.l.intensity = (d ? 12 : 6) * lamp * fl * (s.pool ?? 1);
      });
      arches.forEach((a) => (a.material.emissiveIntensity = 0.9 * lamp));
    },
  };
}

// ---------------------------------------------------------------- the day lane
/** lane(W, {h0, h1, HW, cx, z, y, every}) → api.x(h); api.top; api.set(t, {fade, open (hour) | null, openK, labelOp, refDist, hours}) */
export function lane(W, o = {}) {
  const C = COL(W), P = W.P, h0 = o.h0 ?? 8, h1 = o.h1 ?? 12, HW = o.HW ?? 2.2, cx = o.cx ?? 0, z = o.z ?? 0, y0 = o.y ?? 0;
  const X = (h) => cx + (h - (h0 + h1) / 2) * HW, H = 0.34, D = o.d ?? 1.3, top = y0 + H;
  const g = new THREE.Group(); W.scene.add(g);
  const plM = std(C.plinth, { tr: true }), capM = std(C.stone, { tr: true, r: 0.8 });
  const pl = box(g, plM, (h1 - h0) * HW + 0.7, H - 0.06, D + 0.2, cx, y0 + (H - 0.06) / 2, z);
  const cap = box(g, capM, (h1 - h0) * HW + 0.5, 0.06, D, cx, y0 + H - 0.03, z, false);
  // hour notches
  const notchM = std(dark(W) ? "#4A3D30" : "#6E5847", { tr: true });
  const notches = [];
  for (let h = h0; h <= h1; h++) notches.push(box(g, notchM, 0.05, 0.02, D * 0.9, X(h), top + 0.005, z, false));
  // the open, sunlit strip: from last end to the end of the day
  const openM = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.open), emissive: new THREE.Color(C.open), emissiveIntensity: 0.7, roughness: 0.4, transparent: true, depthWrite: false });
  const open = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, D * 0.96), openM); W.scene.add(open);
  const every = o.every ?? 1;
  const labels = [];
  for (let h = h0; h <= h1; h += every) labels.push({ h, el: pill(W, String(o.fmt ? o.fmt(h) : h), { font: "mono", size: o.labelSize ?? 44, weight: 700, color: P.ink2 }) });
  const mats = [plM, capM, notchM];
  return {
    X, top, HW, h0, h1, z, D,
    set(t, s = {}) {
      const fade = s.fade ?? 1;
      mats.forEach((m) => (m.opacity = fade)); g.visible = fade > 0.01;
      const oh = s.open, ok = clamp(s.openK ?? 1) * fade;
      if (oh === null || oh === undefined || oh >= h1 || ok < 0.01) open.visible = false;
      else {
        const a = X(Math.max(h0, oh)), b = X(h1) + 0.2;
        open.visible = true; open.scale.set(b - a, 1, 1); open.position.set((a + b) / 2, top + 0.02, z);
        openM.opacity = 0.92 * ok; openM.emissiveIntensity = (dark(W) ? 1.0 : 0.8) * (0.85 + 0.15 * Math.sin(t * 2.2));
      }
      labels.forEach(({ h, el }) => pin(W, el, [X(h), y0 + 0.02, z + D / 2 + 0.55], fade * (s.labelOp ?? 1) * (s.hours ? (s.hours.includes(h) ? 1 : 0) : 1), { refDist: s.refDist ?? 12 }));
    },
  };
}

// ---------------------------------------------------------------- a request stone
const ROLE = (W) => {
  const P = W.P, C = COL(W);
  return { wait: [C.stone, "#1C1917"], cmp: [P.coral, "#FFFFFF"], keep: [P.found, "#FFFFFF"], drop: [P.error, "#FFFFFF"], gone: [C.gone, dark(W) ? "#C9C2BA" : "#3A3633"], arjun: [P.indigo, "#FFFFFF"], tara: [P.teal, "#FFFFFF"], amber: [P.amber, "#1C1917"] };
};
let SG = null;
/** stone(W, {size}) → api.set({ L (lane), s, e, y (bottom), z, fade, role, label, labelOp, refDist, pop, h, d }) */
export function stone(W, o = {}) {
  if (!SG) SG = new RoundedBoxGeometry(1, 1, 1, 3, 0.09);
  const R = ROLE(W), C = COL(W);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.stone), roughness: 0.8, transparent: true });
  const mesh = new THREE.Mesh(SG, mat); mesh.castShadow = true; mesh.receiveShadow = true; W.scene.add(mesh);
  const edgeM = new THREE.LineBasicMaterial({ color: new THREE.Color(C.stoneEdge), transparent: true });
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), edgeM); W.scene.add(edges);
  const el = tag(W, "", { font: "mono", size: o.size ?? 48, weight: 700 });
  const tmp = new THREE.Color();
  return {
    mesh,
    set(s) {
      const L = s.L, fade = s.fade ?? 1, h = s.h ?? 0.5, d = s.d ?? (L.D * 0.7), gap = s.gap ?? 0.08;
      const xa = L.X(s.s) + gap / 2, xb = L.X(s.e) - gap / 2, w = Math.max(0.05, xb - xa), cx = (xa + xb) / 2, y = s.y ?? L.top, z = s.z ?? L.z;
      const pop = s.pop ?? 1;
      mesh.scale.set(w * pop, h * pop, d * pop); mesh.position.set(cx, y + (h * pop) / 2, z); mesh.rotation.set(s.rx ?? 0, 0, s.rz ?? 0);
      edges.scale.copy(mesh.scale).multiplyScalar(0.995); edges.position.copy(mesh.position); edges.rotation.copy(mesh.rotation);
      const [col, ink] = R[s.role ?? "wait"] ?? R.wait;
      tmp.set(col); if (s.mix) tmp.lerp(new THREE.Color(R[s.mix[0]][0]), clamp(s.mix[1]));
      mat.color.copy(tmp).multiplyScalar(dark(W) ? 1 : 0.86);
      mat.emissive = mat.emissive || new THREE.Color(); mat.emissive.copy(tmp); mat.emissiveIntensity = (s.role === "cmp" || s.role === "keep" || s.role === "drop") ? (dark(W) ? 0.22 : 0.12) : 0;
      mat.opacity = fade * (s.role === "gone" ? 0.55 : 1); edgeM.opacity = 0.8 * fade; mesh.visible = edges.visible = fade > 0.01;
      const lab = s.label ?? `${s.s}–${s.e}`;
      text(el, `<span style="display:inline-block;background:${s.role === "wait" || !s.role ? (dark(W) ? "rgba(250,244,232,.96)" : "rgba(255,255,255,.94)") : col};color:${s.role === "wait" || !s.role ? "#1C1917" : ink};border-radius:12px;padding:0 14px">${lab}</span>`);
      pin(W, el, [cx, y + h * pop * 0.5, z + d * pop / 2 + 0.02], fade * (s.labelOp ?? 1), { refDist: s.refDist ?? 12 });
    },
  };
}
/** Gravity drop with a small bounce: y goes from a to b starting at t0 (seconds), lands at t0 + d. */
export function dropY(t, t0, a, b, d = 0.45) {
  const k = clamp((t - t0) / d);
  if (k < 1) return lerp(a, b, k * k);
  const u = t - t0 - d; return b + 0.12 * Math.abs(Math.sin(u * 11)) * Math.exp(-u * 7);
}

// ---------------------------------------------------------------- dust ring where a stone lands
export function dust(W) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(dark(W) ? "#E8D6B8" : "#FFF6E6"), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 40), m); ring.rotation.x = -Math.PI / 2; W.scene.add(ring);
  return { set(s) { const k = clamp(s.k ?? 0); ring.visible = k > 0.001 && k < 0.999; const r = lerp(0.3, s.r ?? 1.6, E.out(k)); ring.scale.set(r * (s.sx ?? 1), r, 1); ring.position.set(s.x, (s.y ?? 0) + 0.04, s.z ?? 0); m.opacity = 0.75 * (1 - k); } };
}

// ---------------------------------------------------------------- a coin (trap 2)
export function coin(W, v) {
  const P = W.P, mat = std(dark(W) ? "#D9B44A" : "#C99A2E", { r: 0.35, m: 0.55 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 40), mat); m.castShadow = true; W.scene.add(m);
  const el = tag(W, String(v), { font: "mono", size: 56, weight: 800, color: "#1C1917" });
  return { set(s) { const f = s.fade ?? 1; m.visible = f > 0.01; m.position.set(s.x, s.y ?? 0.08, s.z ?? 0); m.rotation.set(s.rx ?? 1.25, 0, 0); m.scale.setScalar(s.scale ?? 1); pin(W, el, [s.x, (s.y ?? 0.08) + 0.05, (s.z ?? 0) + 0.12], f, { refDist: s.refDist ?? 12 }); } };
}

// ---------------------------------------------------------------- HUD helpers (docked cards)
export function card2(W, o = {}) {
  const P = W.P;
  const el = tag(W, "", { size: o.size ?? 48, weight: o.weight ?? 600, color: P.ink });
  return {
    el,
    set(html, x, y, op, opt = {}) {
      text(el, `<div style="background:${P.raised};border:3px solid ${opt.edge ?? P.rule};border-radius:18px;padding:${opt.pad ?? "16px 34px"};box-shadow:0 18px 50px rgba(0,0,0,.22);text-align:center;${opt.style ?? ""}">${html}</div>`);
      hud(el, x, y, op, { ax: opt.ax ?? -50, ay: opt.ay ?? -50, scale: opt.scale ?? 1 });
    },
  };
}
export const mono = (s, c, px = 72, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:${w};color:${c}">${s}</span>`;
export const cap = (s, c, px = 30) => `<div style="font-size:${px}px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${c}">${s}</div>`;
export const ring = (P, k) => `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - clamp(k))).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;
/** Tara's satchel with the one tool card (s02, s12). */
export function satchelHtml(P, k = 1) {
  return `${cap("Tara's satchel", P.ink3, 30)}<div style="font-size:48px;font-weight:650;text-align:left;margin-top:6px;opacity:${k.toFixed(2)}">${mono("1", P.coral, 48)}&nbsp; Sort by a key</div>`;
}
export const fmt = (iv) => `${iv[0]}–${iv[1]}`;
export { tag, pill, pin, hud, text };
