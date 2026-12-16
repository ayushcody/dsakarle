// rail.js: the Sliding Window film's world ("The Train Window"): a paper train with a cut-away hero carriage, rails,
// numbered trees that glide past the window, scenery that scrolls, a satchel, tool cards and a small city for dusk.
// Every set() is pure in its arguments (no Math.random, Date or rAF); layouts are seeded.
import { THREE, clamp, lerp, rng, tag, pin, text, tree, pill } from "./lib.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const dark = (W) => W.P.ink === "#F5F5F4";
const C = (W) => ({
  body: dark(W) ? "#6B6156" : "#E9DFC9",
  stripe: W.P.teal,
  roof: dark(W) ? "#3A3633" : "#9A938A",
  under: dark(W) ? "#1E1B19" : "#3B3631",
  seat: dark(W) ? "#5C4C6E" : "#8E7FA8",
  floor: dark(W) ? "#4A4038" : "#B9A586",
  inner: dark(W) ? "#7A6E60" : "#F3ECDD",
  table: dark(W) ? "#7A5A3E" : "#A87C55",
});

function mat(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: o.r ?? 0.75, metalness: o.m ?? 0, transparent: true, emissive: new THREE.Color(o.em ?? "#000000"), emissiveIntensity: o.ei ?? 0 });
}
const BOX = new THREE.BoxGeometry(1, 1, 1);
function box(parent, m, sx, sy, sz, x, y, z, o = {}) {
  const g = o.round ? new RoundedBoxGeometry(1, 1, 1, 3, o.round) : BOX;
  const mesh = new THREE.Mesh(g, m); mesh.scale.set(sx, sy, sz); mesh.position.set(x, y, z);
  mesh.castShadow = o.shadow ?? true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}

/** Carriage geometry constants (local units). */
export const CAR = { FY: 0.9, SILL: 1.75, TOP: 3.0, ROOF: 3.3, ZW: 2.8 };

/**
 * One carriage, centred on local x = 0, length len. windows: [[x0, x1], ...] (local x) cut in BOTH side walls.
 * c.set({x, z, fade, near (0..1 opacity of the near wall, roof and near seats: 0 = cut-away), glow (lit windows)})
 * o.engine adds a rounded nose and a headlight at +x. o.interior adds benches, a table and a floor.
 */
export function carriage(W, o = {}) {
  const K = C(W), L = o.len ?? 12, { FY, SILL, TOP, ROOF, ZW } = CAR, zF = -ZW / 2, zN = ZW / 2, T = 0.12;
  const g = new THREE.Group(); W.scene.add(g);
  const near = new THREE.Group(); g.add(near);
  const mBody = mat(K.body), mStripe = mat(K.stripe), mRoof = mat(K.roof), mUnder = mat(K.under, { r: 0.6 }), mIn = mat(K.inner);
  const mats = [mBody, mStripe, mRoof, mUnder, mIn];
  const wins = o.windows ?? [];
  // side walls with openings
  const nBody = mBody.clone(), nStripe = mStripe.clone(), nRoof = mRoof.clone(), nearMats = [nBody, nStripe, nRoof];
  const wall = (parent, z, inner, mb, ms) => {
    box(parent, mb, L, SILL - FY, T, 0, (FY + SILL) / 2, z);
    box(parent, mb, L, ROOF - TOP, T, 0, (TOP + ROOF) / 2, z);
    box(parent, ms, L + 0.02, 0.16, T + 0.03, 0, SILL - 0.3, z);
    const xs = [-L / 2, ...wins.flat(), L / 2];
    for (let i = 0; i < xs.length; i += 2) { const a = xs[i], b = xs[i + 1]; if (b - a > 0.01) box(parent, mb, b - a, TOP - SILL, T, (a + b) / 2, (SILL + TOP) / 2, z); }
    if (inner) box(parent, mIn, L - 0.1, 0.06, 0.05, 0, SILL + 0.02, z + 0.1, { shadow: false }); // window ledge
  };
  wall(g, zF, true, mBody, mStripe); wall(near, zN, false, nBody, nStripe);
  // ends, roof, underframe
  for (const s of [-1, 1]) box(g, mBody, T, ROOF - FY, ZW, s * L / 2, (FY + ROOF) / 2, 0);
  const roof = new THREE.Group(); g.add(roof);
  box(roof, mRoof, L + 0.1, 0.22, ZW + 0.24, 0, ROOF + 0.11, 0, { round: 0.1 });
  box(roof, mRoof, L - 0.4, 0.16, ZW - 0.6, 0, ROOF + 0.3, 0, { round: 0.07 });
  box(g, mUnder, L - 0.3, 0.32, ZW - 0.3, 0, FY - 0.2, 0);
  box(g, mIn, L - 0.2, 0.04, ZW - 0.1, 0, ROOF - 0.03, 0, { shadow: false }); // the ceiling, seen from inside
  const wheelG = new THREE.CylinderGeometry(0.32, 0.32, 0.14, 24); wheelG.rotateX(Math.PI / 2);
  for (const bx of [-L / 2 + 1.7, L / 2 - 1.7]) for (const dx of [-0.55, 0.55]) for (const z of [-0.78, 0.78]) {
    const w = new THREE.Mesh(wheelG, mUnder); w.position.set(bx + dx, 0.36, z); w.castShadow = true; g.add(w);
  }
  // windows: faint glass on the far side; lit glow panels for dusk
  const glassM = new THREE.MeshBasicMaterial({ color: new THREE.Color(dark(W) ? "#9FB8C8" : "#CFE3EE"), transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFC870"), transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  for (const [a, b] of wins) for (const z of [zF, zN]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(b - a, TOP - SILL), glassM); p.position.set((a + b) / 2, (SILL + TOP) / 2, z); (z === zN ? near : g).add(p);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(b - a, TOP - SILL), glowM); q.position.set((a + b) / 2, (SILL + TOP) / 2, z + (z === zN ? 0.07 : -0.07)); q.renderOrder = 2; (z === zN ? near : g).add(q);
  }
  // interior
  if (o.interior) {
    const mSeat = mat(K.seat), mFloor = mat(K.floor), mTable = mat(K.table, { r: 0.55 }); mats.push(mSeat, mFloor, mTable);
    box(g, mFloor, L - 0.2, 0.06, ZW - 0.2, 0, FY + 0.03, 0, { shadow: false });
    for (const sx of o.benches ?? [-2.7, 2.7]) {
      box(g, mSeat, 0.95, 0.42, 1.25, sx, FY + 0.27, zF + 0.75, { round: 0.08 });
      box(g, mSeat, 0.22, 1.2, 1.25, sx + Math.sign(sx) * 0.5, FY + 0.95, zF + 0.75, { round: 0.08 });
    }
    box(g, mTable, 1.3, 0.08, 0.9, 0, SILL - 0.08, zF + 0.55, { round: 0.03 });
    box(g, mTable, 0.1, SILL - FY - 0.1, 0.1, 0, (FY + SILL) / 2 - 0.05, zF + 0.75);
  }
  // engine nose
  let lamp = null;
  if (o.engine) {
    const nose = box(g, mBody, 2.2, ROOF - FY - 0.3, ZW - 0.1, L / 2 + 0.9, (FY + ROOF - 0.3) / 2, 0, { round: 0.5 });
    box(g, mStripe, 2.25, 0.16, ZW, L / 2 + 0.9, SILL - 0.3, 0, { round: 0.06 });
    const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFE7B0"), transparent: true, toneMapped: false });
    lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), lm); lamp.position.set(L / 2 + 2.0, FY + 0.9, 0); g.add(lamp);
    nose.castShadow = true;
  }
  return {
    group: g, L, wins,
    set(s = {}) {
      const fade = s.fade ?? 1, nearOp = clamp(s.near ?? 1) * fade;
      g.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0); g.visible = fade > 0.01;
      mats.forEach((m) => (m.opacity = fade));
      near.visible = nearOp > 0.01;
      nearMats.forEach((m) => (m.opacity = nearOp));
      near.traverse((m) => { if (m.isMesh) m.castShadow = nearOp > 0.5; });
      glassM.opacity = 0.08 * fade; glowM.opacity = 0.55 * clamp(s.glow ?? 0) * fade;
      if (lamp) { lamp.material.opacity = fade; lamp.material.color.setRGB(1.6 * (0.6 + 0.4 * (s.glow ?? 0)), 1.4, 1.0); }
    },
  };
}

/** Two rails and sleepers along x from x0 to x1 at z. */
export function track(W, o = {}) {
  const x0 = o.x0 ?? -80, x1 = o.x1 ?? 80, z = o.z ?? 0, n = Math.floor((x1 - x0) / 0.9);
  const rm = mat(dark(W) ? "#8C8F94" : "#6E6A66", { r: 0.35, m: 0.6 }), sm = mat(dark(W) ? "#3E342C" : "#7A604A");
  const ballast = mat(dark(W) ? "#3A3531" : "#A69A88", { r: 1 });
  box(W.scene, ballast, x1 - x0, 0.1, 2.6, (x0 + x1) / 2, 0.05, z, { shadow: false });
  for (const dz of [-0.72, 0.72]) box(W.scene, rm, x1 - x0, 0.1, 0.09, (x0 + x1) / 2, 0.16, z + dz);
  const im = new THREE.InstancedMesh(BOX, sm, n); im.receiveShadow = true; W.scene.add(im);
  const M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { M.compose(new THREE.Vector3(x0 + i * 0.9, 0.1, z), new THREE.Quaternion(), new THREE.Vector3(0.22, 0.08, 2.0)); im.setMatrixAt(i, M); }
  return {
    set(s = {}) {
      const f = s.fade ?? 1; [rm, sm, ballast].forEach((m) => (m.opacity = f));
      const off = (((s.shift ?? 0) % 0.9) + 0.9) % 0.9;
      for (let i = 0; i < n; i++) { M.compose(new THREE.Vector3(x0 + i * 0.9 - off, 0.1, z), new THREE.Quaternion(), new THREE.Vector3(0.22, 0.08, 2.0)); im.setMatrixAt(i, M); }
      im.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Scenery that scrolls past the train: trees, bushes and telegraph poles over [x0, x1], wrapping. sc.set(shift, {fade}) */
export function scenery(W, o = {}) {
  const r = rng(o.seed ?? 5), n = o.n ?? 36, x0 = o.x0 ?? -40, x1 = o.x1 ?? 40, span = x1 - x0;
  const greens = dark(W) ? ["#2F6B5F", "#355E4A", "#2B5A50"] : ["#5E9C82", "#6FA37A", "#4F8E77"];
  const items = [...Array(n)].map((_, i) => ({ t: tree(W, { s: 0.8 + r() * 0.9, color: greens[i % 3] }), u: r(), z: lerp(o.z0 ?? -7, o.z1 ?? -22, r()), s: 0.9 + r() * 0.6 }));
  const poleM = mat(dark(W) ? "#5B4A3C" : "#6E5847");
  const poles = [...Array(o.poles ?? 8)].map((_, i) => ({ m: box(W.scene, poleM, 0.12, 4.2, 0.12, 0, 2.1, o.poleZ ?? -3.6), u: i / (o.poles ?? 8) }));
  return {
    set(shift, s = {}) {
      const f = s.fade ?? 1;
      items.forEach((it) => { const x = x0 + ((((it.u * span - shift) % span) + span) % span); it.t.set({ x, z: it.z, scale: it.s, fade: f * clamp(Math.min(x - x0, x1 - x) / 3) }); });
      poleM.opacity = f;
      poles.forEach((p) => { p.m.position.x = x0 + ((((p.u * span - shift) % span) + span) % span); p.m.visible = f > 0.01 && (s.poles ?? 1) > 0; });
    },
  };
}

/** Numbered trees in a row along x at z (the hour landscape). nt.set(shift, {fade, op(i, x) → label opacity, hi}) */
export function numTrees(W, vals, o = {}) {
  const P = W.P, S = o.S ?? 1.9, z = o.z ?? -5.5, x0 = o.x0 ?? 0;
  const col = dark(W) ? "#3F8C78" : "#4E9A7E";
  const trees = vals.map(() => tree(W, { s: o.s ?? 1.35, color: col }));
  const labs = vals.map((v) => pill(W, String(v), { font: "mono", size: o.size ?? 72, weight: 700, color: P.ink }));
  const X = (i, shift) => x0 + i * S - shift;
  return {
    X, S, z, trees, labs,
    set(shift, s = {}) {
      const f = s.fade ?? 1;
      vals.forEach((_, i) => {
        const x = X(i, shift);
        trees[i].set({ x, z, scale: 1 + 0.08 * (s.pop?.(i) ?? 0), fade: f });
        const op = s.op ? s.op(i, x) : 1;
        if (s.color) labs[i].style.color = s.color(i) ?? P.ink;
        pin(W, labs[i], [x, o.labelY ?? 2.05, z + 0.6], f * op, { scale: 1 + 0.12 * (s.pop?.(i) ?? 0), minPx: 60 });
      });
    },
  };
}

/** Screen x (1080p px) of a world point. */
const _v = new THREE.Vector3();
export function screenX(W, p) { _v.set(p[0], p[1], p[2]).project(W.camera); return (_v.x * 0.5 + 0.5) * 1920; }
export function screenY(W, p) { _v.set(p[0], p[1], p[2]).project(W.camera); return (-_v.y * 0.5 + 0.5) * 1080; }

/** Tara's satchel: a leather bag with a flap that opens. sa.set({x, y, z, s, open, fade, ry}); sa.mouth() */
export function satchel(W) {
  const g = new THREE.Group(); W.scene.add(g);
  const leather = mat(dark(W) ? "#8A5A3A" : "#8C5634", { r: 0.7 });
  const bag = box(g, leather, 1.1, 0.8, 0.42, 0, 0.4, 0, { round: 0.12 });
  const flapG = new THREE.Group(); flapG.position.set(0, 0.82, -0.22); g.add(flapG);
  const flap = box(flapG, leather, 1.12, 0.06, 0.5, 0, 0, 0.25, { round: 0.03 });
  const buckle = box(g, mat(W.P.amber, { m: 0.5, r: 0.3 }), 0.16, 0.12, 0.04, 0, 0.5, 0.23);
  const v = new THREE.Vector3();
  return {
    mouth: () => g.localToWorld(v.set(0, 0.9, 0)).toArray(),
    set(s = {}) {
      const f = s.fade ?? 1; g.visible = f > 0.01; leather.opacity = buckle.material.opacity = f;
      g.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0); g.scale.setScalar(s.s ?? 1); g.rotation.y = s.ry ?? 0; g.updateMatrixWorld(true);
      flapG.rotation.x = -1.9 * clamp(s.open ?? 0); buckle.visible = (s.open ?? 0) < 0.3; void flap; void bag;
    },
  };
}

/** A small city skyline with lit windows (dusk), and a station canopy. ci.set({fade, glow}) */
export function city(W, o = {}) {
  const r = rng(o.seed ?? 31), g = new THREE.Group(); W.scene.add(g);
  const bm = [dark(W) ? "#4A4540" : "#C9BBA5", dark(W) ? "#3E3A44" : "#B4A79A", dark(W) ? "#514538" : "#D2B99A"].map((c) => mat(c));
  const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFC870"), transparent: true, opacity: 0, toneMapped: false });
  const wg = new THREE.PlaneGeometry(0.28, 0.36);
  const wins = [];
  for (let k = 0; k < (o.n ?? 16); k++) {
    const w = 2 + r() * 2.5, h = 4 + r() * 9, d = 2 + r() * 2, x = (o.x0 ?? -30) + k * 4.2 + r(), z = (o.z ?? -16) - r() * 8;
    box(g, bm[k % 3], w, h, d, x, h / 2, z);
    for (let yy = 1; yy < h - 0.6; yy += 1.0) for (let xx = -w / 2 + 0.5; xx < w / 2 - 0.3; xx += 0.7) {
      if (r() < 0.35) continue;
      const m = new THREE.Mesh(wg, winM); m.position.set(x + xx, yy, z + d / 2 + 0.01); g.add(m); wins.push(m);
    }
  }
  return { set(s = {}) { const f = s.fade ?? 1; g.visible = f > 0.01; bm.forEach((m) => (m.opacity = f)); winM.opacity = clamp(s.glow ?? 0) * f; winM.color.setRGB(1.5, 1.1, 0.6); } };
}

/** A station platform with a canopy along x. pl.set({fade}) */
export function platform(W, o = {}) {
  const g = new THREE.Group(); W.scene.add(g);
  const pm = mat(dark(W) ? "#5A534C" : "#BDB2A2"), cm = mat(W.P.coral, { r: 0.6 }), postM = mat(dark(W) ? "#2E2A27" : "#4E4843");
  const x0 = o.x0 ?? -20, x1 = o.x1 ?? 20, z = o.z ?? 3.2;
  box(g, pm, x1 - x0, 0.9, 3, (x0 + x1) / 2, 0.45, z);
  if (o.canopy) {
    box(g, cm, x1 - x0, 0.12, 3.4, (x0 + x1) / 2, 4.6, z + 0.2, { round: 0.05 });
    for (let x = x0 + 1; x < x1; x += 5) box(g, postM, 0.14, 3.7, 0.14, x, 2.75, z + 1.2);
  }
  box(g, cm, x1 - x0, 0.06, 0.25, (x0 + x1) / 2, 0.93, z - 1.35, { shadow: false }); // the platform's painted edge
  return { set(s = {}) { const f = s.fade ?? 1; g.visible = f > 0.01; [pm, cm, postM].forEach((m) => (m.opacity = f)); } };
}

/** HUD helpers in the site's look. */
export function statCard(P, caption, value, o = {}) {
  return `<div style="text-align:center;background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 18px 50px rgba(0,0,0,.18)">
    <div style="font-size:${o.capSize ?? 30}px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">${caption}</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 80}px;font-weight:700;color:${o.color ?? P.ink}">${value}</div></div>`;
}
export const mono = (s, c, size) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}${size ? `font-size:${size}px;` : ""}">${s}</span>`;
export const panel = (P, html, o = {}) => `<div style="background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:18px;padding:${o.pad ?? "16px 34px"};box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:${o.align ?? "center"}">${html}</div>`;

/**
 * Auntie's hours as a HUD strip: n cells with index under each. o: {cell, font, win: [a, b], winColor, tint: {i: color},
 * dim: (i) → 0..1, caption}. Returns HTML.
 */
export function strip(P, vals, o = {}) {
  const cw = o.cell ?? 66, fs = o.font ?? 44;
  const cells = vals.map((v, i) => {
    const inW = o.win && i >= o.win[0] && i <= o.win[1];
    const tint = o.tint?.[i];
    const bg = tint ? tint : inW ? P.coralWash : P.raised;
    const bd = inW ? (o.winColor ?? P.coral) : P.rule;
    const op = o.dim ? 1 - 0.65 * o.dim(i) : 1;
    return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;opacity:${op.toFixed(2)}"><div style="width:${cw}px;height:${Math.round(cw * 1.05)}px;display:flex;align-items:center;justify-content:center;background:${bg};border:${inW ? 4 : 2}px solid ${bd};border-radius:10px;font-family:'JetBrains Mono',monospace;font-size:${fs}px;font-weight:700;color:${tint ? "#FFFFFF" : P.ink}">${v}</div>${o.idx === false ? "" : `<div style="font-family:'JetBrains Mono',monospace;font-size:${o.idxFont ?? 26}px;color:${P.ink3}">${i + (o.i0 ?? 0)}</div>`}</div>`;
  });
  const per = o.perRow ?? cells.length, rows = [];
  for (let i = 0; i < cells.length; i += per) rows.push(`<div style="display:flex;gap:${o.gap ?? 6}px;margin-top:${i ? 10 : 0}px">${cells.slice(i, i + per).join("")}</div>`);
  return `<div style="background:${dark0(P) ? "rgba(18,17,16,.84)" : "rgba(250,250,249,.9)"};border-radius:20px;padding:16px 20px 10px;box-shadow:0 18px 50px rgba(0,0,0,.2)">${o.caption ? `<div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin:0 0 10px 6px">${o.caption}</div>` : ""}${rows.join("")}</div>`;
}
const dark0 = (P) => P.ink === "#F5F5F4";

/** Seat a walker (from lib.js) facing direction ry (radians; 0 faces +z, +PI/2 faces +x). */
export function seat(wk, s) {
  wk.set(s);
  wk.group.rotation.y = s.ry ?? 0;
}
export { text, tag, pin };

/** Tile colour for a role, readable in both themes: k mixes the paper tile towards the role colour.
 *  In the dark theme the base is a lifted stone grey (the kit's raised black vanishes on the night ground). */
const _a = new THREE.Color(), _b = new THREE.Color();
export function tint(W, role, k = 1) {
  const base = dark(W) ? "#5E5852" : W.P.raised;
  if (!role || k <= 0) return { tint: base, tintK: 1 };
  _a.set(base); _b.set(role);
  const kk = dark(W) ? k : Math.min(0.62, k * 2);   // light tiles need a stronger wash to read in gray
  return { tint: "#" + _a.lerp(_b, kk).getHexString(), tintK: 1 };
}
/** Label colour on a role-tinted tile: the role's ink in light; plain ink in dark (the tile itself carries the colour). */
export const onTint = (W, roleInk) => (dark(W) ? W.P.ink : roleInk);

/** Frame glass strength: light paper needs about three times the wash to read. */
export const glassK = (W, g) => (dark(W) ? g : g * 3);
