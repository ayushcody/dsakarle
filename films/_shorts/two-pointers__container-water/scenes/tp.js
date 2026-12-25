// tp.js: the Container short's shared set-up, HUD pieces and its board rig (the Two Pointers film's market world: the
// toy stall behind, nine wooden boards standing on the ground in front of it, as in the film's "other tracks" scene).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every measure, record and step on screen is a real step of the tracer.
//   Tara = left (teal pointer, ptrA), Arjun = right (indigo pointer, ptrB), standing in front of their boards with
//   name pills on the ground. Rainwater fills between the two current boards up to the shorter one. A measure rings
//   both boards coral; a record ("found") flashes them green; a dropped board ("discarded") sinks pale.
import { E, THREE, ramp, win, lerp, clamp, bump, tag, hud, text, pin, pill, walker, bar, frame as spanFrame } from "./lib.js";
import { water2 } from "./cine.js";
import { setup as marketSetup, stall } from "./market.js";
import D from "./data.js";

export const F = D.frames;
export const H = D.heights;
export const N = H.length;
export const LAST = F.length - 1;
export const WG = 1.15, U = 0.27, WZ = 2.6, WW = 0.5;
export const X = (i) => (i - (N - 1) / 2) * WG;

export function setup(ctx, o = {}) {
  const S = marketSetup(ctx, o);
  const st = stall(S.W);
  const cue = ctx.info.cues;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const world = (t, s = {}) => {
    S.W.mood({ sun: s.sun ?? 0.12, aperture: s.aperture ?? 0.0005, bloom: s.bloom ?? 0.32 });
    S.back.set(t, { glow: s.glow ?? 0 });
    st.set(t, { lamps: s.lamps });
  };
  return { ...S, st, c, world };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

/** A cast member with a name pill (who · role) on the ground in front of where they stand. */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, `${who}${role ? ` <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>` : ""}`, { size: o.size ?? 46, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.45, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? WZ + 0.9, hop: s.hop ?? 0, fade, face: s.face ?? 1, scale: sc, refDist: 12 });
      pin(W, name, [(s.x ?? 0) + (s.pillDx ?? 0), 0.06, (s.z ?? WZ + 0.9) + (s.pillDz ?? 0.95)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}

// ---------------------------------------------------------------- HUD (the pilot's)
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center">${html}</div>`;
}
/** The rule card: the Stage's own words for a trace step (anchors). */
export const ruleCard = (P, at) => line1(P, D.anchors[at], { size: 46, edge: P.coral, bw: 3 });
/** The right-column counter: this container's area and the most water so far (the trace's vars). */
export function varsCard(P, f, o = {}) {
  const rows = [["area", f.vars.area ?? "–", P.coralInk], [D.bestLabel, f.vars.best, o.green ? P.foundInk : P.amberInk]];
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:18px;padding:10px 30px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1.08">
    ${rows.map(([l, v, col]) => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:28px;color:${col}"><span style="font-size:44px">${l}</span><span style="font-size:76px">${v}</span></div>`).join("")}</div>`;
}
/** The predict card: the trace's own question, then its answer. */
export function predictCard(P, p, ans) {
  return `<div style="max-width:1240px;white-space:normal;background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:48px;font-weight:650;color:${ans ? P.foundInk : P.ink};margin-top:6px">${ans ? p.answer : p.prompt}</div></div>`;
}
/** The area line for the last measure at or before frame k: shorter wall x width = area, from the trace's walls. */
export function lastMeasure(k) {
  for (let j = Math.min(k, LAST); j >= 0; j--) if (F[j].at === "measure") return F[j];
  return null;
}
export function areaHtml(P, f) {
  if (!f) return "";
  const s = Math.min(H[f.left], H[f.right]), w = f.right - f.left;
  return `shorter wall ${mono(s, P.ink)} <span style="color:${P.ink3}">×</span> width ${mono(w, P.ink)} <span style="color:${P.ink3}">=</span> ${mono(f.vars.area, P.coralInk)}`;
}

/** The board rig. r.set(t, fpos, {fade, rise(i), idxOp, labelOp, cast, taraAt, arjunAt, water, markers, best}) */
export function rig(W, o = {}) {
  const P = W.P;
  const walls = H.map(() => bar(W, { w: WW, d: 0.7 }));
  const hl = H.map((h) => tag(W, String(h), { font: "mono", size: 50, weight: 700, color: P.ink2 }));
  const idx = H.map((_, i) => pill(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink2, style: "padding:2px 14px;border-radius:10px" }));
  const wat = water2(W);
  const Lm = markerCone(W, "left", P.teal), Rm = markerCone(W, "right", P.indigo);
  const tara = member(W, "Tara", "left"), arjun = member(W, "Arjun", "right");
  const outline = spanFrame(W, { color: P.found });
  const has = (f, i, role) => (f.marks[String(i)] ?? []).includes(role);
  const lastP = F.slice().reverse().find((f) => f.left !== undefined && f.left !== null);
  const cS = new THREE.Color(P.stone), cC = new THREE.Color(P.coral), cG = new THREE.Color(P.found), cP = new THREE.Color("#D9CFC4"), tmp = new THREE.Color();
  return {
    X,
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const fade = s.fade ?? 1, ue = E.inOut(u);
      const mix = (role) => H.map((_, i) => (has(A, i, role) ? (has(B, i, role) ? 1 : 1 - ue) : has(B, i, role) ? ue : 0));
      const cmp = mix("compare"), found = mix("found");
      const lA = A.left ?? lastP.left, lB = B.left ?? lA, rA = A.right ?? lastP.right, rB = B.right ?? rA;
      const lx = lerp(X(lA), X(lB), ue), rx = lerp(X(rA), X(rB), ue);
      // a board is out of play once a pointer has passed it (the trace's window)
      const wA = A.window, wB = B.window;
      const out = H.map((_, i) => { const a = i < wA.start || i > wA.end ? 1 : 0, b = i < wB.start || i > wB.end ? 1 : 0; return lerp(a, b, ue); });
      const best = s.best ?? 0; // the signature: the best container lit
      H.forEach((h, i) => {
        const r = s.rise ? s.rise(i) : 1;
        const isBest = i === D.best.left || i === D.best.right;
        const g = Math.max(found[i], isBest ? best : 0);
        const dim = out[i] * (1 - (isBest ? best : 0)) * (s.dimOut ?? 1);
        tmp.copy(cS).lerp(cP, 0.75 * dim).lerp(cC, 0.85 * cmp[i]).lerp(cG, 0.9 * g);
        walls[i].set({ x: X(i), z: WZ - 0.35 * dim, h: h * U * r, fade: fade * (r > 0.001 ? 1 : 0) * lerp(1, 0.55, dim), color: "#" + tmp.getHexString(), edge: P.stoneEdge });
        pin(W, hl[i], [X(i), h * U * r + 0.38, WZ - 0.35 * dim], fade * clamp(r * 2) * (s.labelOp ?? 1) * lerp(1, 0.45, dim), { refDist: 13 });
        hl[i].style.color = g > 0.5 ? P.foundInk : cmp[i] > 0.5 ? P.coralInk : P.ink2;
        pin(W, idx[i], [X(i), 0.05, WZ + 0.55], fade * (s.idxOp ?? 1), { refDist: 13 });
      });
      // rainwater between the two current boards, up to the shorter one; or the best container in the signature
      const lvl = lerp(Math.min(H[lA], H[rA]), Math.min(H[lB], H[rB]), ue) * U;
      const bx0 = X(D.best.left), bx1 = X(D.best.right), blvl = D.best.wall * U;
      const wx0 = lerp(lx, bx0, best), wx1 = lerp(rx, bx1, best), wl = lerp(lvl, blvl, best);
      const wk = (s.water ?? 1) * fade;
      wat.set({ x: (wx0 + wx1) / 2, y: 0, h: wl * clamp(s.waterH ?? 1), w: Math.max(0.01, wx1 - wx0 - WW), d: 0.62, z: WZ, op: 0.55, fade: wk * (wx1 - wx0 > WW + 0.05 ? 1 : 0), t });
      outline.set({ x0: bx0 - WW / 2 - 0.08, x1: bx1 + WW / 2 + 0.08, z: WZ - 0.45, y: 0, h: blvl + 0.15, d: 0.9, fade: fade * (s.outline ?? 0), glass: 0.03 });
      // the pointers: cones over the boards their indexes are on
      const mk = (s.markers ?? 1) * fade;
      const top = (a, b) => lerp(H[a], H[b], ue) * U;
      Lm.set({ x: lx, y: top(lA, lB) + 0.95, z: WZ, fade: mk * (s.markL ?? 1), t });
      Rm.set({ x: rx, y: top(rA, rB) + 0.95, z: WZ, fade: mk * (s.markR ?? 1), t });
      const walkL = lA !== lB ? bump(u, 0, 1) : 0, walkR = rA !== rB ? bump(u, 0, 1) : 0;
      const cast = (s.cast ?? 1) * fade;
      tara.set(s.taraAt ? { ...s.taraAt, fade: (s.taraAt.fade ?? 1) * cast } : { x: lx - 0.6, face: 1, hop: 0.12 * walkL * Math.abs(Math.sin(t * 9)), fade: cast, nameOp: s.nameOp ?? 1, pillDx: -0.35 });
      arjun.set(s.arjunAt ? { ...s.arjunAt, fade: (s.arjunAt.fade ?? 1) * cast } : { x: rx + 0.6, face: -1, hop: 0.12 * walkR * Math.abs(Math.sin(t * 9 + 1)), fade: cast, nameOp: s.nameOp ?? 1, pillDx: 0.35 });
    },
  };
}

/** A pointer: a cone pointing down at a board, its name on a pill above (the market's marker, placed in front). */
function markerCone(W, name, color) {
  const col = new THREE.Color(color);
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.2, roughness: 0.45, transparent: true });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 28), mat); cone.rotation.x = Math.PI; cone.castShadow = true; W.scene.add(cone);
  const el = pill(W, name, { size: 46, weight: 700, color, font: "mono" });
  return {
    set(s) {
      const fade = s.fade ?? 1, bob = 0.05 * Math.sin((s.t ?? 0) * 3);
      cone.position.set(s.x, s.y - 0.4 + bob, s.z); mat.opacity = fade; cone.visible = fade > 0.002;
      pin(W, el, [s.x, s.y + 0.2 + bob, s.z], fade, { refDist: 13 });
    },
  };
}
export { E, ramp, win, clamp, lerp, bump, tag, hud, text, pin };
