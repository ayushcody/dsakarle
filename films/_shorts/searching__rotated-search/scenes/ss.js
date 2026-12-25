// ss.js: the Searching shorts' shared set-up and row rig (the lesson film's hill village, Grandma's courtyard).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every pointer move, every dropped half and every look on screen is a real tracer step.
//   The row is the lesson's arrRow (tiles, index plates, lo teal / hi indigo / mid coral floor markers, the amber
//   "this half is in order" frame). Ruled-out cells sink grey, the answer turns found-green. Tara stands by lo's end,
//   Arjun by hi's end, name pills on the ground in front.
import { E, ramp, win, lerp, clamp, bump, studio, eyebrow, tag, hud, pin, pill, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { arrRow } from "./home.js";
import D from "./data.js";

export const F = D.frames, N = D.nums.length, LAST = F.length - 1;

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }), { fogNear: 28, fogFar: 130 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Searching");
  const bd = backdrop(W, { clouds: 5, z: -9 });
  const c = (k, d = 1e9) => cue[k] ?? d;
  /** the village at sun level s (0.08 clear morning … 1 golden dusk) */
  const world = (t, s = {}) => { W.mood({ sun: s.sun ?? 0.1, aperture: s.aperture ?? 0.0005, bloom: s.bloom ?? 0.42 }); bd.set(t, { cloudFade: 0.8, glow: s.glow ?? 0 }); };
  return { W, P, DUR, brow, c, world, bd };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

// the last lo / hi / mid at or before each frame (the done frame drops its pointers; they stay where they met)
const KNOWN = [];
F.forEach((f, i) => { const p = KNOWN[i - 1] ?? {}; KNOWN.push({ lo: f.lo ?? p.lo, hi: f.hi ?? p.hi, mid: f.mid ?? p.mid }); });
const RK = 1e-4;
const has = (f, i, role) => (f.marks[String(i)] ?? []).includes(role);
const cmpCells = (f) => Object.keys(f.marks).filter((k) => f.marks[k].includes("compare")).map(Number);

/** The row rig. r.set(t, fpos, {fade, rise, place(i, [x, y, z]) → [x, y, z], idxOp, ptrOp, sortedOp, cmpFocus, taraAt, arjunAt, cast}) */
export function rig(W, o = {}) {
  const P = W.P, row = arrRow(W, D.nums, { gap: o.gap ?? 1.35 });
  const X = (i) => row.cellX(i);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  // a compare mark over 2+ cells (search) is the sorted half: an amber frame; over the two compared cells (min) it is focus
  const sortedOf = (f) => { const cc = cmpCells(f); return !o.cmpFocus && cc.length > 1 ? [Math.min(...cc), Math.max(...cc)] : null; };
  return {
    row, X,
    set(t, fpos, s = {}) {
      const fp = clamp(fpos, 0, LAST), k = Math.min(LAST, Math.floor(fp + 1e-6)), u = clamp(fp - k), ue = E.inOut(u);
      const A = F[k], B = F[Math.min(k + 1, LAST)], KA = KNOWN[k], KB = KNOWN[Math.min(k + 1, LAST)], Kd = u >= 0.5 ? B : A;
      const mix = (test) => (i) => (test(A, i) ? (test(B, i) ? 1 : 1 - ue) : test(B, i) ? ue : 0);
      const focusT = (f, i) => !has(f, i, "discarded") && !has(f, i, "found") && (f.mid === i || (o.cmpFocus && has(f, i, "compare")));
      const gone = mix((f, i) => has(f, i, "discarded")), found = mix((f, i) => has(f, i, "found")), focus = mix(focusT);
      const roles = D.nums.map((_, i) => { const ro = has(Kd, i, "found") ? "found" : has(Kd, i, "discarded") ? "discarded" : focusT(Kd, i) ? "focus" : null; return s.role ? s.role(i, ro) : ro; });
      const SA = sortedOf(A), SB = sortedOf(B);
      const sk = (SA ? 1 : 0) * (SB ? 1 : 1 - ue) + (SA ? 0 : SB ? ue : 0);
      // positions: the row's own sink (discarded) and lift (focus) are replaced by eased ones, so nothing pops
      const place = (i) => {
        const y = -0.18 * gone(i) + 0.15 * focus(i) - (roles[i] === "focus" ? 0.15 : 0) + 0.28 * found(i);
        const p = [X(i), y, 0];
        return s.place ? s.place(i, p) : p;
      };
      const pK = (f) => (f.lo != null ? 1 : 0), ptr = pK(A) * (pK(B) ? 1 : 1 - ue) + (pK(A) ? 0 : pK(B) * ue);
      const midK = A.mid != null && B.mid != null ? 1 : A.mid != null ? 1 - ue : B.mid != null ? ue : 0;
      const at = (a, b) => (a === b ? a : lerp(a, b, ue));
      row.set(t, {
        fade: s.fade ?? 1, rise: s.rise ?? 1, // ring ~0 hands every tile's position to place(); arrRow scales the index plates by it, so idxOp is divided back
        refDist: s.refDist ?? 11, ring: RK, place, roles, sinkK: 0, idxOp: (s.idxOp ?? 1) / RK,
        lo: at(KA.lo, KB.lo), hi: at(KA.hi, KB.hi), mid: A.mid != null && B.mid != null ? at(A.mid, B.mid) : (A.mid ?? B.mid ?? null),
        loOp: ptr * (s.loOp ?? 1), hiOp: ptr * (s.hiOp ?? 1), midOp: midK * (s.midOp ?? 1), ptrOp: s.ptrOp ?? 1,
        sorted: u >= 0.5 ? SB ?? SA : SA ?? SB, sortedK: sk * (s.sortedOp ?? 1),
      });
      const cast = s.cast ?? s.fade ?? 1;
      const tA = { x: X(0) - 1.3, z: 0.9, face: 1, scale: 1.4, refDist: 9, nameOp: s.nameOp ?? 1, ...(s.taraAt ?? {}) };
      const aA = { x: X(N - 1) + 1.3, z: 0.9, face: -1, scale: 1.4, refDist: 9, nameOp: s.nameOp ?? 1, ...(s.arjunAt ?? {}) };
      tara.set({ ...tA, fade: cast * (tA.fade ?? 1) });
      arjun.set({ ...aA, fade: cast * (aA.fade ?? 1) });
    },
  };
}

/** A small hop while a character speaks (t0 = the cue of their line). */
export const talk = (t, t0, d = 0.6) => (t > t0 && t < t0 + d ? Math.sin(Math.PI * (t - t0) / d) * 0.3 : 0);
export { E, ramp, win, lerp, clamp, bump, tag, hud, pin, pill, text };
