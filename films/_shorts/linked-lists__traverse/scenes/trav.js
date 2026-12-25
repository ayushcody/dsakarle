// trav.js: the Traverse short's shared set-up and its train rig.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every hop and every addition on screen is a real step of the tracer.
//   Tara = head (teal, ptrA, stays by the first node), Arjun = curr (indigo, ptrB) who stands on the node he is on.
//   null is the buffer stop at the end of the line. On a visit, curr's node lights coral and "+value" lifts off it.
import { studio, eyebrow, walker, pill, pin, clamp, lerp, E, ramp, win } from "./lib.js";
import { cinematic } from "./cine.js";
import { node, arrow, nullStop, track, NY, NH } from "./fair.js";
import D from "./data.js";

export const SP = 2.75;                                   // spacing between nodes
export const X = (i) => (i - 1.5) * SP;                   // node i's x
export const NXR = X(3) + 2.45;                           // the null stop
export const TOPY = NY + NH + 0.02, NULY = NY + NH / 2 + 0.42;
export const IDX = Object.fromEntries(D.ids.map((id, i) => [id, i]));
export const VAL = D.ids.map((id) => D.values[id]);
export const TARA = { x: X(0) - 2.2, z: 1.0 };            // where Tara (head) stands, on the ground by the first node
export const ROOF = (P) => [P.coral, P.amber, P.teal, P.indigo];

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  W.floor.material.color.set("#9DB184"); // the village green
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Traverse a linked list");
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps one frame on. */
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

/** A rule in the Stage's own words, split into a name and a second line ("Name: code" or "Name (detail)"). */
export function ruleParts(at) {
  const s = D.anchors[at];
  if (s.includes(": ")) return s.split(": ");
  const m = s.match(/^(.*?) \((.*)\)$/);
  return m ? [m[1], m[2]] : [s, ""];
}

/** A cast member with a name pill (who · role) on the ground in front of them, never above the head. */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>`, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.55, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, refDist: 12 });
      pin(W, name, [(s.x ?? 0) + (s.pdx ?? 0), 0.06, (s.z ?? 0) + 1.3], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}

const hasMark = (f, id, role) => (f.marks || []).some((m) => m.id === id && m.role === role);

/** The train rig. r.set(t, fpos, {car, fade, wave, linkHot, taraAt, arjunAt, nameOp, chipOp}) */
export function rig(W, o = {}) {
  const P = W.P, n = D.ids.length;
  const nodes = D.ids.map((_, i) => node(W, { roof: ROOF(P)[i] }));
  const fwd = D.ids.map(() => arrow(W));
  const nul = nullStop(W);
  const trk = track(W, { n: 70 });
  const tara = member(W, "Tara", "head"), arjun = member(W, "Arjun", "curr");
  const chip = pill(W, "", { font: "mono", size: 56, weight: 700, color: "#fff", style: `background:${P.coral};border:3px solid ${P.coral}` });
  const spot = (id) => (id === "null" ? [NXR, NULY] : [X(IDX[id]), TOPY]);
  const hopTo = (a, b, k, h = 0.9) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(Math.PI * clamp(k)) * h];

  return {
    nodes, nul,
    set(t, fpos, s = {}) {
      const F = D.frames, LAST = F.length - 1, fp0 = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp0 + 1e-6), LAST), u = clamp(fp0 - k), A = F[k], B = F[Math.min(k + 1, LAST)];
      const car = s.car ?? 0, fade = s.fade ?? 1, wave = s.wave ?? -1;
      trk.set({ x0: X(0) - 5.5, x1: NXR + 2.5, z: 0, fade: car * fade });
      nul.set({ x: NXR, car, fade, color: P.ink2 });
      const AB = u < 0.5 ? A : B;
      D.ids.forEach((id, i) => {
        const focus = hasMark(AB, id, "focus"), seen = hasMark(AB, id, "visited") && !focus, won = wave >= i;
        nodes[i].set({ x: X(i), car, fade, value: VAL[i], roof: ROOF(P)[i],
          tint: won ? P.found : focus ? P.coral : seen ? "#CFCAC4" : P.raised, tintK: won ? 0.4 : focus ? 0.3 : seen ? 0.55 : 0,
          edge: won ? P.found : focus ? P.coral : undefined, color: seen && !won ? P.ink2 : P.ink });
      });
      // arrows: fixed (traversal never changes a link); the one curr is following lights coral while he hops along it
      const hopping = A.ptr.curr !== B.ptr.curr && u > 0 && u < 1 ? IDX[A.ptr.curr] : -1;
      D.ids.forEach((id, i) => {
        const hot = hopping === i || (s.linkHot ?? -1) > i + 0.0;
        fwd[i].set({ a: nodes[i].out(), b: i === n - 1 ? nul.in() : nodes[i + 1].in(), bend: 0.22, fade, color: hot ? P.coral : wave >= i + 0.5 ? P.found : P.ink2 });
      });
      // the cast: Tara holds the head (she never moves); Arjun is curr and hops when the trace moves curr
      const cast = s.cast ?? 1;
      tara.set({ ...TARA, face: 1, nameOp: (s.nameOp ?? 1) * (s.taraName ?? 1), ...(s.taraAt || {}), fade: fade * cast * (s.taraOp ?? 1) });
      const cv = hopTo(spot(A.ptr.curr), spot(B.ptr.curr), A.ptr.curr === B.ptr.curr ? 0 : u);
      if (s.arjunAt) arjun.set({ ...s.arjunAt, fade: fade * cast });
      else arjun.set({ x: cv[0] + 0.15, y: cv[1] + (s.arjunHop ?? 0), z: 0, fade: fade * cast, nameOp: s.nameOp ?? 1 });
      // "+value" lifts off curr's node on a visit and fades as he moves on
      const vk = B.at === "visit" && k + 1 <= LAST && u > 0 ? u : A.at === "visit" ? 1 - u : 0;
      const vf = B.at === "visit" && u > 0 ? B : A;
      const ci = IDX[vf.ptr.curr] ?? 0;
      chip.textContent = `+${VAL[ci]}`;
      pin(W, chip, [X(ci) + 1.15, TOPY + 0.35 + 0.45 * clamp(vk * 1.4), 0.3], fade * clamp(vk * 1.6) * (s.chipOp ?? 1), { refDist: 12, minPx: 48 });
    },
  };
}
export { E, ramp, win, clamp, lerp };
