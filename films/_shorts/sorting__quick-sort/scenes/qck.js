// qck.js: the Quick sort short's set-up and its rig (the sorting film's veranda world: desk, chalkboard, paper cards).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one, so every swap and every pivot landing on screen is a real tracer step. Each paper is followed by
// its value (the preset's eight values are all different), so a swap is two papers trading places.
//   pivot coral (the trace's focus mark), small side teal (lo..i-1: Tara's side), big side indigo (i..j: Arjun's side),
//   a number in its final place found-green with a green slot under it (marks 'found'), out of play pale ('discarded').
import { studio, eyebrow, pill, pin, tag, text, clamp, lerp, E, ramp, win, frame as winFrame } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, desk, pcard, arc, board } from "./desk.js";
import { member } from "./cards.js";
import D from "./data.js";

export const N = D.n, G = 1.12, DY = 0.62, ZN = 0, CW = 0.94;
export const X = (s) => (s - (N - 1) / 2) * G;
export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }));
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Sorting");
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c };
}
/** the veranda set: back wall, chalkboard, village beyond */
export function world(W, o = {}) {
  const bd = backdrop(W, { seed: o.seed ?? 20 }), ver = veranda(W), chalk = board(W, { w: 14, h: 4.4 });
  return (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.2, aperture: 0.0005, bloom: 0.42 }); bd.set(t, { cloudFade: 0.7, glow: s.glow ?? 0 });
    ver.set({ z: -7.5, glow: s.glow ?? 0 });
    chalk.set({ x: 0, y: 0, z: -1.6 });
  };
}
/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps one frame on. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

/** The rig. r.set(t, fpos, {fade, cast, green, lockK, ...}) */
export function rig(W, o = {}) {
  const P = W.P;
  const tbl = desk(W, { w: 11.4, d: 1.5 });
  const vals = [...D.nums].sort((a, b) => a - b);
  const card = Object.fromEntries(vals.map((v) => [v, pcard(W, { w: CW, h: CW, d: 0.4, size: 84 })]));
  const slots = D.nums.map(() => pcard(W, { w: CW * 1.08, h: 0.05, d: 1.0 }));
  const idx = D.nums.map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink3 }));
  const pI = pill(W, "i", { size: 46, weight: 700, font: "mono", color: P.teal, style: `border:3px solid ${P.teal}` });
  const pJ = pill(W, "j", { size: 46, weight: 700, font: "mono", color: P.indigo, style: `border:3px solid ${P.indigo}` });
  const pv = pill(W, "pivot", { size: 44, weight: 700, font: "mono", color: "#fff", style: `background:${P.coral};border:3px solid ${P.coral}` });
  const win3 = winFrame(W, { color: P.coral }), lock = winFrame(W, { color: P.found });
  const lblN = pill(W, "nums", { size: 44, font: "mono", color: P.ink2 });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  const F = D.frames, LAST = F.length - 1;
  return {
    X,
    set(t, fpos, s = {}) {
      const fade = s.fade ?? 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const uu = E.inOut(u), S = u < 0.5 ? A : B;
      tbl.set({ x: 0, z: ZN, fade });
      const green = s.green ?? -1;
      for (let i = 0; i < N; i++) {
        const isFound = S.found.includes(i) || (green >= 0 && green >= i);
        slots[i].set({ x: X(i), y: DY, z: ZN, fade: fade, tint: isFound ? P.found : P.ink3, tintK: isFound ? 0.85 : 0.25, text: "" });
        pin(W, idx[i], [X(i), DY + 0.02, ZN + 0.66], fade * (s.idxOp ?? 1), { refDist: 12 });
      }
      for (const v of vals) {
        const a = A.cells.indexOf(v), b = B.cells.indexOf(v);
        let x = X(a), y = DY + 0.05, z = ZN;
        if (a !== b) {
          const pivotFlight = B.at === "place" && v === A.vars.pivot;
          const left = b < a;
          const st = pivotFlight ? clamp(u / 0.95) : uu;
          const p = arc([X(a), DY + 0.05, ZN], [X(b), DY + 0.05, ZN], E.inOut(st), pivotFlight ? 2.3 : left ? 1.1 : 0);
          x = p[0]; y = p[1]; z = left || pivotFlight ? ZN + 0.25 * Math.sin(Math.PI * st) : ZN - 0.35 * Math.sin(Math.PI * st);
        }
        const at = u < 0.5 ? a : b;
        let tint = null, tk = 0.4, ghost = 0;
        if (S.small.includes(at)) { tint = P.teal; tk = 0.48; }
        if (S.big.includes(at)) { tint = P.indigo; tk = 0.42; }
        if (S.focus.includes(at)) { tint = P.coral; tk = 0.5; }
        if (S.out.includes(at)) ghost = 1;
        if (S.found.includes(at) || (green >= 0 && green >= at)) { tint = P.found; tk = 0.62; ghost = 0; }
        if (s.dim && s.dim(at)) ghost = 1;
        const dy = s.dy ? s.dy(at) : 0;
        card[v].set({ x, y: y + dy, z, rz: s.rz ? s.rz(at) : 0, fade: fade * (s.show ? s.show(at) : 1) * lerp(1, 0.36, ghost), tint, tintK: tk, text: v, color: ghost > 0.5 ? P.ink3 : P.ink, refDist: 12 });
      }
      // the range being sorted: the trace's window
      const wx = (w, side) => (w ? (side ? X(w.end) + CW / 2 + 0.12 : X(w.start) - CW / 2 - 0.12) : 0);
      const wa = A.window ?? B.window, wb = B.window ?? A.window;
      const wfade = (A.window ? 1 : 0) * (1 - (B.window ? 0 : uu)) + (A.window ? 0 : B.window ? uu : 0);
      win3.set({ x0: lerp(wx(wa, 0), wx(wb, 0), uu), x1: lerp(wx(wa, 1), wx(wb, 1), uu), y: DY, z: ZN, h: 1.32, d: 1.05, fade: fade * wfade * (s.winOp ?? 1) });
      // the signature lock: a found-green frame snapping round a landed pivot
      const lk = s.lock ?? null;
      lock.set({ x0: lk ? X(lk.i) - CW / 2 - 0.08 : 0, x1: lk ? X(lk.i) + CW / 2 + 0.08 : 0.1, y: DY, z: ZN, h: lerp(2.2, 1.2, E.out(clamp(lk?.k ?? 0))), d: 0.7, fade: fade * (lk ? clamp(lk.k * 3) * (lk.op ?? 1) : 0) });
      // pointers: i and j on the floor in front of the desk, the pivot's pill over its paper
      const pa = (n) => (A.ptr[n] !== undefined ? A.ptr[n] : B.ptr[n]), pb = (n) => (B.ptr[n] !== undefined ? B.ptr[n] : A.ptr[n]);
      for (const [nm, el, dz] of [["i", pI, 0.95], ["j", pJ, 2.0]]) {
        const ia = pa(nm), ib = pb(nm), has = (A.ptr[nm] !== undefined ? 1 : 0) * (1 - (B.ptr[nm] !== undefined ? 0 : uu)) + (A.ptr[nm] !== undefined ? 0 : B.ptr[nm] !== undefined ? uu : 0);
        pin(W, el, [ia === undefined ? 0 : lerp(X(ia), X(ib), uu), 0.02, ZN + dz], fade * (s.ptrOp ?? 1) * has, { refDist: 12 });
      }
      const fA = A.focus[0], fB = B.focus[0], pvOp = (fA !== undefined ? 1 : 0) * (1 - (fB !== undefined ? 0 : uu)) + (fA !== undefined ? 0 : fB !== undefined ? uu : 0);
      const fx = fA !== undefined && fB !== undefined ? lerp(X(fA), X(fB), uu) : X(fA ?? fB ?? 0);
      pin(W, pv, [fx, DY + CW + 0.5, ZN], fade * (s.ptrOp ?? 1) * pvOp * (B.at === "place" ? 1 - clamp(u * 5) : 1), { refDist: 12 });
      pin(W, lblN, [X(0) - CW / 2 - 0.15, DY + 0.55, ZN], fade * (s.lblOp ?? 1), { refDist: 12, ax: -100 });
      const cast = s.cast ?? 1;
      tara.set({ x: -6.3, z: -0.2, pz: 0.5, face: 1, scale: 1.5, fade: fade * cast, hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1 });
      arjun.set({ x: 6.3, z: -0.2, pz: 0.5, face: -1, scale: 1.5, fade: fade * cast, hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1 });
    },
  };
}
export { E, ramp, win, clamp, lerp, arc };
