// rev.js: the Reverse short's shared set-up and its train rig.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every pointer hop and every arrow turn on screen is a real step of the tracer.
//   Tara = prev (teal, ptrA), Arjun = curr (indigo, ptrB), the coral flag = nxt (focus). null is a stop at each end:
//   the right one is the old tail's null, the left one is where 1's arrow turns to.
import { studio, eyebrow, walker, pill, pin, tag, text, clamp, lerp, E, ramp, win } from "./lib.js";
import { cinematic } from "./cine.js";
import { node, arrow, nullStop, track, fair, NY, NH, NW } from "./fair.js";
import D from "./data.js";

export const SP = 2.75;                                   // spacing between nodes
export const X = (i) => (i - 1.5) * SP;                   // node i's x
export const NXR = X(3) + 2.45, NXL = X(0) - 2.45;        // the two null stops
export const TOPY = NY + NH + 0.02, NULY = NY + NH / 2 + 0.42;
export const IDX = Object.fromEntries(D.ids.map((id, i) => [id, i]));

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  W.floor.material.color.set("#9DB184"); // the village green
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Reverse a linked list");
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps one frame on. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

/** A cast member with a name pill (who · role) near the feet, so it never covers a node's value. */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>`, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.55, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, refDist: 12 });
      // the pill sits on the ground in front of where the character stands, below the node, clear of the HUD cards up top
      pin(W, name, [s.x ?? 0, 0.06, (s.z ?? 0) + 1.3], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}

/** The train rig. r.set(t, fpos, {car, fade, hot, wave, lit}) */
export function rig(W, o = {}) {
  const P = W.P, n = D.ids.length;
  const nodes = D.ids.map((_, i) => node(W, { roof: [P.coral, P.amber, P.teal, P.indigo][i] }));
  const fwd = D.ids.map(() => arrow(W)), back = D.ids.map(() => arrow(W));
  const nulR = nullStop(W), nulL = nullStop(W);
  const trk = track(W, { n: 70 });
  const tara = member(W, "Tara", "prev"), arjun = member(W, "Arjun", "curr");
  // nxt: a coral flag on a pole, planted on the node it marks
  const flag = pill(W, `<span style="font-family:'JetBrains Mono',monospace">nxt</span>`, { size: 44, weight: 700, color: "#fff", style: `background:${P.coral};border:3px solid ${P.coral}` });
  const pole = arrow(W, { color: P.coral, r: 0.035, hl: 0.01, hr: 0.01 });
  // where a pointer stands: on a node's top, or on a null stop
  const spot = (id, side) => (id === "null" ? [side === "L" ? NXL : NXR, NULY] : [X(IDX[id]), TOPY]);
  const hopTo = (a, b, k, h = 0.9) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(Math.PI * clamp(k)) * h];

  return {
    nodes, nulR, nulL,
    /** world point of node i's top (for camera targets and pills) */
    top: (i) => [X(i), TOPY + 0.2, 0],
    set(t, fpos, s = {}) {
      // the last trace frame (done) re-lays the list out and drops prev/curr: the rig stops at the frame before it
      const F = D.frames, LAST = F.length - 2, fp0 = Math.min(fpos, LAST), k = clamp(Math.floor(fp0 + 1e-6), 0, LAST), u = clamp(fp0 - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const car = s.car ?? 0, fade = s.fade ?? 1, lit = s.lit ?? 0;
      trk.set({ x0: NXL - 2.5, x1: NXR + 2.5, z: 0, fade: car * fade });
      nulR.set({ x: NXR, car, fade, color: P.ink2 });
      nulL.set({ x: NXL, car, fade: fade * clamp(s.leftNull ?? 1), color: P.ink2 });
      const wave = s.wave ?? -1; // found-green wave: index along 4 -> 3 -> 2 -> 1 -> null (0..4)
      D.ids.forEach((id, i) => {
        const curNode = (A.curr === id && u < 0.5) || (B.curr === id && u >= 0.5);
        const won = wave >= 0 && wave >= n - 1 - i - 0.2;
        nodes[i].set({ x: X(i), car, fade, value: D.values[i], roof: [P.coral, P.amber, P.teal, P.indigo][i],
          tint: won ? P.found : curNode ? P.indigo : P.raised, tintK: won ? 0.4 : curNode ? 0.18 * (s.hot ?? 1) : 0,
          edge: won ? P.found : curNode ? P.indigo : undefined });
      });
      // arrows: forward (i -> i+1, or the old tail -> right null) until node i turns; then back (i -> i-1, or 1 -> left null)
      D.ids.forEach((id, i) => {
        const fl = D.flip[id], turning = k + 1 === fl ? u : k >= fl ? 1 : 0;
        const g = turning; // 0 forward, 1 turned
        const fb = i === n - 1 ? nulR.in() : nodes[i + 1].in();
        const fk = g < 0.5 ? 1 - g * 2 : 0;
        const hot = (g > 0 && g < 1) || (s.linkHot ?? -1) > i;
        fwd[i].set({ a: nodes[i].out(), b: fb, bend: 0.22, k: fk, fade: fade * (fk > 0 ? 1 : 0), color: hot ? P.coral : P.ink2 });
        const bk = g > 0.5 ? (g - 0.5) * 2 : 0;
        const from = [nodes[i].in()[0] + 0.02, nodes[i].in()[1], 0];
        const to = i === 0 ? [NXL + 0.52, NY + NH / 2, 0] : nodes[i - 1].out();
        const wv = wave >= 0 && wave >= n - 1 - i + 0.5;
        back[i].set({ a: from, b: to, bend: -0.38, k: bk, fade: fade * (bk > 0 ? 1 : 0), color: hot ? P.coral : wv ? P.found : P.ink2 });
      });
      // the cast: prev (Tara) starts on the left null; curr (Arjun) on the head; each hops when the trace moves it
      const pv = hopTo(spot(A.prev ?? "null", "L"), spot(B.prev ?? "null", "L"), A.prev === B.prev ? 0 : u);
      const cv = hopTo(spot(A.curr ?? "null", "R"), spot(B.curr ?? "null", "R"), A.curr === B.curr ? 0 : u);
      const cast = s.cast ?? 1;
      if (s.taraAt) tara.set({ ...s.taraAt, fade: fade * cast });
      else tara.set({ x: pv[0] - 0.15, y: pv[1] + (s.taraHop ?? 0), z: 0, fade: fade * cast, nameOp: s.nameOp ?? 1 });
      if (s.arjunAt) arjun.set({ ...s.arjunAt, fade: fade * cast });
      else arjun.set({ x: cv[0] + 0.15, y: cv[1] + (s.arjunHop ?? 0), z: 0, fade: fade * cast * (s.arjunOp ?? 1), nameOp: s.nameOp ?? 1 });
      // nxt flag: absent on init, planted on save; moves only when the trace moves it
      const nA = A.nxt, nB = B.nxt, has = (x) => (x ? 1 : 0);
      const fo = (nA ? 1 : 0) * (1 - (nB ? 0 : u)) + (nA ? 0 : nB ? u : 0);
      const pa = nA ? spot(nA, "R") : nB ? spot(nB, "R") : [0, 0];
      const pb = nB ? spot(nB, "R") : pa;
      const fp = hopTo(pa, pb, nA && nB && nA !== nB ? u : 0, 0.5);
      const fx = fp[0] + 0.45, fy = fp[1] + 0.02, flagOp = fade * clamp(fo) * (s.flagOp ?? 1) * has(nA || nB);
      pole.set({ a: [fx, fy, -0.15], b: [fx, fy + 1.55, -0.15], bend: 0, fade: flagOp, k: 1 });
      pin(W, flag, [fx + 0.35, fy + 1.45, -0.15], flagOp, { refDist: 12 });
      void lit; void win; void tag; void text; void NW;
    },
  };
}
export { E, ramp, win, clamp, lerp };
