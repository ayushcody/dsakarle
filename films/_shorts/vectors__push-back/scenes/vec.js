// vec.js: the Push back short's shared set-up, HUD pieces and its array rig.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every drop, copy and step on screen is a real step of the tracer.
//   Tara = size (teal, ptrA): she stands in front of slot `size`, the next free slot. Arjun = copy index i (indigo, ptrB)
//   while the vector moves. The value being pushed is a coral card that hovers over slot `size` and drops in on the write.
//   The old block (capacity 4) sits where the family flat stood, between the grey neighbours' flats; the new block
//   (capacity 8) rises on the free ground in front of it.
import { studio, eyebrow, walker, pill, pin, tile, tag, hud, text, clamp, lerp, E, ramp, win } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { arrayRow, neighbour, arc, RW } from "./flats.js";
import D from "./data.js";

export const G = 1.5;                         // slot gap (one room wide)
export const X0 = -5.25;                      // slot 0's x (8 slots centred on 0)
export const X = (i) => X0 + i * G;
export const ZO = 0, ZN = 3.4;                // the old block (where the flat stood) and the new block in front
export const F = D.frames;
export const HOV = 1.75, HZ = 1.05;           // the value card hovers this high, this far in front of its slot
export const BEHIND = 1.45;                   // Tara stands this far behind the row, at the next free slot

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Push back");
  const c = (k, d = 1e9) => cue[k] ?? d;
  const bd = backdrop(W, { seed: 35 }), sun = sunDisc(W);
  // the neighbours' flats either side of the family's four rooms (someone else's memory)
  const nl = neighbour(W, { label: false }), nr = neighbour(W, { label: false });
  const world = (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.3, aperture: s.aperture ?? 0.0005, bloom: s.bloom ?? 0.42 });
    sun.set({ k: s.sunK ?? 0.6, x: -22, y: 12, z: -70 }); bd.set(t, { cloudFade: 0.8, glow: s.glow ?? 0 });
    const nf = s.nFade ?? 1;
    nl.set({ x0: X0 - G / 2 - 3 * RW - 0.3, fade: nf });
    nr.set({ x0: X0 - G / 2 + 4 * RW + 0.3, fade: nf * (s.nrFade ?? 1) });
  };
  return { W, P, cue, DUR, brow, c, world };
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
  const name = pill(W, `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>`, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.55, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, hop: s.hop ?? 0, refDist: 12 });
      pin(W, name, [s.x ?? 0, 0.06, (s.z ?? 0) + (s.pillDz ?? 0.5)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}

// ---------------------------------------------------------------- HUD (the pilot's)
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center">${html}</div>`;
}
/** The rule card: the Stage's own words for a trace step (anchors). */
export const ruleCard = (P, at) => line1(P, D.anchors[at], { size: 50, edge: P.coral, bw: 3 });
/** The right-column counter card: size, capacity, copies. */
export function counterCard(P, f, o = {}) {
  const v = f.vars, rows = [["size", v.size, P.teal], ["capacity", v.capacity, P.ink], ["copies", v.copies, o.copiesColor ?? P.amberInk]];
  return `<div style="background:${P.raised};border:2px solid ${o.edge ?? P.rule};border-radius:18px;padding:10px 30px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:left;min-width:250px">${rows.map(([l, val, col], i) =>
    `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:26px;margin-top:${i ? 2 : 0}px"><span style="font-size:44px;font-weight:600;color:${P.ink3}">${l}</span><span style="font-family:'JetBrains Mono',monospace;font-size:76px;font-weight:700;color:${col};line-height:1.08">${val}</span></div>`).join("")}</div>`;
}
/** The predict card: the trace's own question, then its answer. */
export function predictCard(P, p, ans) {
  return `<div style="background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:52px;font-weight:650;color:${ans ? P.foundInk : P.ink};margin-top:6px">${ans ? p.answer : p.prompt.replace(/\s+—\s+what happens\?$/, ". What happens?")}</div></div>`;
}

/** The array rig. r.set(t, fpos, {fade, cast, oldFade, newFade, wave, tilt}) */
export function rig(W, o = {}) {
  const P = W.P;
  const oldRow = arrayRow(W, 4, { gap: G, w: 1.15, h: 1.15, size: 88, idxSize: 46 });
  const newRow = arrayRow(W, 8, { gap: G, w: 1.15, h: 1.15, size: 88, idxSize: 46 });
  const chip = tile(W, "", { w: 1.15, h: 1.15, d: 0.5, size: 88, weight: 700 });
  const fly = tile(W, "", { w: 1.15, h: 1.15, d: 0.5, size: 88, weight: 700 });
  const tara = member(W, "Tara", "size"), arjun = member(W, "Arjun", "i");
  const PAD8 = (cells) => [...cells, ...Array(8 - cells.length).fill(null)];
  // where the data row is at frame f: the old block until the switch, the new one after
  const isOld = (f) => f.i <= 9, isMove = (f) => f.i >= 10 && f.i <= 14;
  // the pending value card: [x, y, z, fade] at a frame
  const chipAt = (f) => {
    const v = f.vars.value;
    if (v === null || f.at === "write" || f.at === "init" || f.at === "done") return null;
    if (isOld(f)) return [X(f.vars.size), HOV, ZO + HZ];
    return [X(4), HOV, ZN + HZ];
  };
  // Tara stands BEHIND the row at the next free slot (so she never hides a value or an index digit); when the old block is
  // full she is turned away at the neighbour's door; while the vector moves she waits at the right, between the blocks
  const taraAt = (f) => (isMove(f) ? [X(6.3), ZN - BEHIND] : isOld(f) && f.vars.size >= 4 ? [X(4), ZO + 1.45] : [X(f.vars.size), (isOld(f) ? ZO : ZN) - BEHIND]);
  // Arjun (copy index i) works between the two blocks, just left of the copy's path
  const arjunAt = (f) => (f.vars.i !== null && f.vars.i !== undefined ? [X(f.vars.i) - 0.62, ZN - BEHIND, 1] : [X0 - 1.6, ZN - BEHIND, 0]);

  return {
    oldRow, newRow,
    set(t, fpos, s = {}) {
      const LAST = F.length - 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const fade = s.fade ?? 1, cast = s.cast ?? 1, hov = Math.sin(t * 2.6) * 0.06;
      // --- old block (capacity 4): the data row until the switch, then freed (it fades)
      const oldCells = isOld(A) ? A.cur.cells : A.old ? A.old.cells : F[9].cur.cells;
      const oldOn = (A.i <= 14 ? 1 : 0) * (A.i === 14 ? 1 - u : 1) * fade * (s.oldFade ?? 1);
      const focus = A.old ? A.vars.i : -1;
      oldRow.set({ x0: X0, z: ZO, cells: oldCells, show: [1, 1, 1, 1].map(() => oldOn), refDist: 12, idxOp: 1,
        tint: [0, 1, 2, 3].map((i) => (i === focus ? P.amber : isOld(A) && A.at === "write" && i === A.vars.size - 1 ? P.found : null)), tintK: 0.45,
        ghost: [0, 1, 2, 3].map((i) => (A.old && i < A.vars.copies ? 0.35 : 0)) });
      // --- new block (capacity 8): rises on the grow, fills on each copy, becomes data on the switch
      const newOn = (A.i >= 10 ? 1 : A.i === 9 ? u : 0) * fade * (s.newFade ?? 1);
      const nc = A.i >= 10 ? PAD8(A.cur.cells) : PAD8([]);
      const wave = s.wave ?? -1;
      newRow.set({ x0: X0, z: ZN, cells: nc, show: [...Array(8)].map(() => newOn), refDist: 12, idxOp: 1, y: 0,
        tint: [...Array(8)].map((_, i) => (wave >= 0 && i < D.result.items.length && wave >= i ? P.found : A.i >= 15 && A.at === "write" && i === A.vars.size - 1 ? P.found : isMove(A) && i === A.vars.i ? P.amber : null)), tintK: wave >= 0 ? 0.6 : 0.42 });
      // --- a copy in flight: old index i -> new index i (amber), on the step into each copy frame
      if (B.at === "copy" && u > 0 && u < 1) {
        const j = B.vars.i, p = arc([X(j), 0.07, ZO], [X(j), 0.07, ZN], E.inOut(u), 1.6);
        fly.set({ x: p[0], y: p[1], z: p[2], fade: fade, tint: P.amber, tintK: 0.6, text: String(B.cur.cells[j]), refDist: 12 });
      } else fly.set({ fade: 0 });
      // --- the value card: hovers over the next free slot, drops in on the write
      const ca = chipAt(A), cb = chipAt(B);
      let cp = null;
      if (ca && B.at === "write" && k < LAST) { const tx = X(B.vars.size - 1), tz = B.i >= 15 ? ZN : ZO; cp = [lerp(ca[0], tx, E.inOut(u)), lerp(ca[1], 0.07, E.in(u)), lerp(ca[2], tz, E.inOut(u)), 1]; }
      else if (ca && cb) cp = [lerp(ca[0], cb[0], E.inOut(u)), ca[1] + hov, lerp(ca[2], cb[2], E.inOut(u)), 1];
      else if (ca) cp = [...ca.slice(0, 3), 1 - u];
      else if (cb) cp = [cb[0], cb[1] + hov + 0.6 * (1 - u), cb[2], u];
      const shake = A.i === 9 ? 0.08 * Math.sin(t * 22) * win(t, s.shakeAt ?? 1e9, (s.shakeAt ?? 1e9) + 0.8, 0.1) : 0;
      chip.set(cp ? { x: cp[0] + shake, y: cp[1], z: cp[2], fade: fade * cp[3] * (s.chipOp ?? 1), tint: P.coral, tintK: 0.8, text: String((ca ? A : B).vars.value), refDist: 12 } : { fade: 0 });
      // --- the cast: Tara is size, Arjun is the copy index i
      const ta = taraAt(A), tb = taraAt(B), tk = E.inOut(u);
      const tHop = (ta[0] !== tb[0] || ta[1] !== tb[1]) ? Math.sin(Math.PI * u) * (ta[1] !== tb[1] ? 1.5 : 0.5) : 0;
      if (s.taraAt) tara.set({ ...s.taraAt, fade: (s.taraAt.fade ?? 1) * fade * cast });
      else tara.set({ x: lerp(ta[0], tb[0], tk), z: lerp(ta[1], tb[1], tk), y: tHop, fade: fade * cast, face: tb[0] >= ta[0] ? 1 : -1, nameOp: s.nameOp ?? 1 });
      const aa = arjunAt(A), ab = arjunAt(B);
      const aHop = aa[0] !== ab[0] ? Math.sin(Math.PI * u) * 0.5 : 0;
      if (s.arjunAt) arjun.set({ ...s.arjunAt, fade: (s.arjunAt.fade ?? 1) * fade * cast });
      else arjun.set({ x: lerp(aa[0], ab[0], tk), z: aa[1], y: aHop, fade: fade * cast * lerp(aa[2], ab[2], u) * (s.arjunOp ?? 1), face: ab[0] >= aa[0] ? 1 : -1, nameOp: s.nameOp ?? 1 });
    },
  };
}
export { E, ramp, win, clamp, lerp, tag, hud, text, pin, pill };
