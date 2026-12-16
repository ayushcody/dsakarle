// vec.js: the Pop back short's shared set-up, HUD pieces and its array rig.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every pop, check, copy and step on screen is a real step of the tracer.
//   Tara = size (teal, ptrA): she stands behind the row at slot `size`, the first slot past the end. A popped value stays
//   in its slot, greyed (the trace's "discarded" mark). Arjun = copy index i (indigo, ptrB) while the vector shrinks.
//   The old block (capacity 16) sits where the family flat stood; the new block (capacity 8) rises in front of it.
import { studio, eyebrow, walker, pill, pin, tile, tag, hud, text, clamp, lerp, E, ramp, win } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { arrayRow, arc } from "./flats.js";
import D from "./data.js";

export const G = 1.12;                        // slot gap
export const X0 = -7.5 * G;                   // slot 0's x (16 slots centred on 0)
export const X = (i) => X0 + i * G;
export const ZO = 0, ZN = 3.0;                // the old block and the new block in front
export const F = D.frames;
export const BEHIND = 1.35;                   // Arjun works this far behind the new row, between the blocks
export const FRONT = 2.8;                     // Tara stands this far in front of the row, at the end of the values
export const TW = 0.92, TS = 96;              // tile width, value text size

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Pop back");
  const c = (k, d = 1e9) => cue[k] ?? d;
  const bd = backdrop(W, { seed: 38 }), sun = sunDisc(W);
  // the end of the holidays: warm afternoon light
  const world = (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.45, aperture: s.aperture ?? 0.0005, bloom: s.bloom ?? 0.42 });
    sun.set({ k: s.sunK ?? 0.7, x: -24, y: 10, z: -70 }); bd.set(t, { cloudFade: 0.75, glow: s.glow ?? 0 });
  };
  return { W, P, cue, DUR, brow, c, world };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

/** A cast member with a name pill (who · role) on the ground at their feet. */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>`, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.1, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, refDist: 12 });
      pin(W, name, [(s.x ?? 0) + (s.pillDx ?? 0), 0.06, (s.z ?? 0) + (s.pillDz ?? 0.5)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}

// ---------------------------------------------------------------- HUD (the pilot's)
export const mono = (s, c) => `<span style="font-family:'JetBrains Mono',monospace;${c ? `color:${c};` : ""}">${s}</span>`;
export function line1(P, html, o = {}) {
  return `<div style="background:${P.raised};border:${o.bw ?? 2}px solid ${o.edge ?? P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:${o.size ?? 48}px;font-weight:${o.weight ?? 600};color:${o.color ?? P.ink};text-align:center">${html}</div>`;
}
/** The rule card: the Stage's own words for a trace step (anchors); a check also shows its numbers from the frame. */
export function ruleCard(P, f) {
  const v = f.vars, q = v.capacity / 4, keep = v.size > q;
  const sub = f.at === "check" ? `<div style="font-family:'JetBrains Mono',monospace;font-size:46px;color:${keep ? P.ink2 : P.coralInk};margin-top:4px">${v.size} ${keep ? "&gt;" : "≤"} ${v.capacity} ÷ 4 = ${q} <span style="font-family:Inter,sans-serif;font-weight:650">· ${keep ? "keep" : "shrink"}</span></div>` : "";
  return line1(P, `<div style="white-space:normal;text-wrap:balance;max-width:1200px">${D.anchors[f.at]}</div>` + sub, { size: 48, edge: P.coral, bw: 3 });
}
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
    <div style="font-size:52px;font-weight:650;color:${ans ? P.foundInk : P.ink};margin-top:6px;white-space:normal;text-wrap:balance;max-width:1080px">${ans ? p.answer : p.prompt.replace(/\. /, ".<br>")}</div></div>`;
}

/** The array rig. r.set(t, fpos, {fade, cast, oldFade, newFade, wave, taraAt, arjunAt}) */
export function rig(W, o = {}) {
  const P = W.P;
  const oldRow = arrayRow(W, 16, { gap: G, w: TW, h: TW, size: TS, idxSize: 44 });
  const newRow = arrayRow(W, 8, { gap: G, w: TW, h: TW, size: TS, idxSize: 44 });
  const fly = tile(W, "", { w: TW, h: TW, d: 0.45, size: TS, weight: 700 });
  const tara = member(W, "Tara", "size"), arjun = member(W, "Arjun", "i");
  const isOld = (f) => f.i <= 10, isMove = (f) => f.i >= 11 && f.i <= 15;
  const discarded = (a, i) => (a.marks[String(i)] ?? []).includes("discarded");
  // Tara is size: in front of the row on the line between the last value that counts and slot `size` (popped values
  // stay in their slots, so she can't stand behind one); while the vector moves she waits at the right, between the blocks
  const taraAt = (f) => (isMove(f) ? [X(7) + 1.3, ZN - BEHIND] : [X(f.vars.size) - G / 2, (isOld(f) ? ZO : ZN) + FRONT]);
  // Arjun (copy index i) works between the two blocks, just left of the copy's path
  const arjunAt = (f) => (f.vars.i !== null && f.vars.i !== undefined ? [X(f.vars.i) - 0.5, ZN - BEHIND, 1] : [X0 - 1.2, ZN - BEHIND, 0]);

  return {
    oldRow, newRow,
    set(t, fpos, s = {}) {
      const LAST = F.length - 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const fade = s.fade ?? 1, cast = s.cast ?? 1;
      // --- old block (capacity 16): popped values grey out on the step into each pop; freed (fades) on the switch
      const oa = isOld(A) ? A.cur : A.old ?? F[10].cur, ob = isOld(B) ? B.cur : B.old ?? oa;
      const oldOn = (A.i <= 15 ? 1 : 0) * (A.i === 15 ? 1 - u : 1) * fade * (s.oldFade ?? 1);
      const focus = A.old && A.vars.i !== null ? A.vars.i : -1;
      oldRow.set({ x0: X0, z: ZO, cells: oa.cells, show: oa.cells.map(() => oldOn), refDist: 12, idxOp: 1,
        ghost: oa.cells.map((_, i) => 0.62 * (discarded(oa, i) ? 1 : discarded(ob, i) ? E.inOut(u) : 0)),
        tint: oa.cells.map((_, i) => (i === focus ? P.amber : null)), tintK: 0.5 });
      // --- new block (capacity 8): rises on the shrink, fills on each copy, becomes data on the switch
      const newOn = (A.i >= 11 ? 1 : A.i === 10 ? u : 0) * fade * (s.newFade ?? 1);
      const na = A.i >= 11 ? A.cur : { cells: Array(8).fill(null), marks: {} }, nb = B.i >= 11 ? B.cur : na;
      const wave = s.wave ?? -1;
      newRow.set({ x0: X0, z: ZN, cells: na.cells, show: na.cells.map(() => newOn), refDist: 12, idxOp: 1,
        ghost: na.cells.map((_, i) => 0.62 * (A.i >= 16 ? (discarded(na, i) ? 1 : discarded(nb, i) ? E.inOut(u) : 0) : 0)),
        tint: na.cells.map((_, i) => (wave >= 0 && i < D.result.items.length && wave >= i ? P.found : isMove(A) && i === A.vars.i ? P.amber : null)), tintK: wave >= 0 ? 0.6 : 0.45 });
      // --- a copy in flight: old index i -> new index i (amber), on the step into each copy frame
      if (B.at === "copy" && u > 0 && u < 1) {
        const j = B.vars.i, p = arc([X(j), 0.07, ZO], [X(j), 0.07, ZN], E.inOut(u), 1.5);
        fly.set({ x: p[0], y: p[1], z: p[2], fade, tint: P.amber, tintK: 0.6, text: String(B.cur.cells[j]), refDist: 12 });
      } else fly.set({ fade: 0 });
      // --- the cast
      const ta = taraAt(A), tb = taraAt(B), tk = E.inOut(u);
      const tHop = ta[0] !== tb[0] || ta[1] !== tb[1] ? Math.sin(Math.PI * u) * (ta[1] !== tb[1] ? 1.4 : 0.45) : 0;
      if (s.taraAt) tara.set({ ...s.taraAt, fade: (s.taraAt.fade ?? 1) * fade * cast });
      else tara.set({ x: lerp(ta[0], tb[0], tk), z: lerp(ta[1], tb[1], tk), y: tHop, fade: fade * cast, face: tb[0] >= ta[0] ? 1 : -1, nameOp: s.nameOp ?? 1 });
      const aa = arjunAt(A), ab = arjunAt(B);
      const aHop = aa[0] !== ab[0] ? Math.sin(Math.PI * u) * 0.45 : 0;
      // (his pill sits over the next, still empty slot, so it never covers the number just copied)
      if (s.arjunAt) arjun.set({ ...s.arjunAt, fade: (s.arjunAt.fade ?? 1) * fade * cast });
      else arjun.set({ pillDx: 1.7, x: lerp(aa[0], ab[0], tk), z: aa[1], y: aHop, fade: fade * cast * lerp(aa[2], ab[2], u), face: ab[0] >= aa[0] ? 1 : -1, nameOp: s.nameOp ?? 1 });
    },
  };
}
export { E, ramp, win, clamp, lerp, tag, hud, text, pin, pill };
