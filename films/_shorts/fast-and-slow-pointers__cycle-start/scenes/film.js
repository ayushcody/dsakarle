// film.js: shared set-up for the Fast & Slow Pointers scenes (cinematic studio on the station square, eyebrow,
// the cast with role pills, and the race track used by the cycle preset: a straight run of stones and a U-shaped
// return from the tail back to the loop entry, the shape of the Greek letter rho).
import { studio, eyebrow, walker, pill, pin, clamp, lerp, E, ramp, win, THREE } from "./lib.js";
import { cinematic } from "./cine.js";
import { TOPY } from "./world.js";

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  // the station square: mid-tone paving under the graph-paper grid (never near-white: grayscale test)
  W.floor.material.color.set(ctx.theme === "dark" ? "#5A534B" : "#A89C88");
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Fast &amp; slow pointers");
  const c = (k, d = 1e9) => cue[k] ?? d;
  /** haze: scene fog distance (0 = clear morning, 1 = thick); the horizon colour comes from W.mood */
  const haze = (k) => { W.scene.fog.near = lerp(40, 9, k); W.scene.fog.far = lerp(170, 38, k); };
  return { W, P, cue, DUR, brow, c, haze, theme: ctx.theme };
}

/**
 * A cast member with a name pill above the head. role: "slow" (Tara, teal) or "fast" (Arjun, indigo).
 * m.set({x, y, z, fade, face, hop, scale, nameOp, glow})
 */
export function member(W, who, role = null, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral });
  const label = role ? `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>` : who;
  const name = pill(W, label, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    w, name,
    set(s = {}) {
      const sc = s.scale ?? 1.55, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, hop: s.hop ?? 0, scale: sc, glow: s.glow ?? 0.5, refDist: 12 });
      pin(W, name, [s.x ?? 0, (s.y ?? 0) + (s.hop ?? 0) + 0.95 * sc + (s.ny ?? 0.45), s.z ?? 0], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1, dx: s.ndx ?? 0 });
    },
  };
}

/** A hop arc from (x0,z0) to (x1,z1) (k 0..1), standing on node tops. */
export const hopAt = (a, b, k, h = 0.8) => ({ x: lerp(a[0], b[0], k), z: lerp(a[1], b[1], k), y: TOPY + Math.sin(Math.PI * clamp(k)) * h });

// ---------------------------------------------------------------- the race track (cycle preset 3, 2, 0, -4; tail -> 2)
export const XS = [-6.0, -2.25, 1.5, 5.25];       // node x, all at z = 0
export const UZ = -8.6;                            // the return U's control point (z)
/** The U from the tail back to the loop entry, on the ground: u 0..1 -> [x, z] (quadratic bezier). */
export function uPath(xFrom = XS[3], xTo = XS[1], zc = UZ) {
  const xm = (xFrom + xTo) / 2 + 1.5;
  return (u) => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), cc = u * u; return [a * xFrom + b * xm + cc * xTo, b * zc]; };
}
/** The whole track as one path for the cinder: straight from before the head to the tail, then the U. */
export function rhoPath(x0 = XS[0] - 1.8, xs = XS) {
  const U = uPath(xs[3], xs[1]);
  const L1 = xs[3] - x0, L2 = 15.5; // approximate U length
  const tot = L1 + L2;
  return (u) => { const d = u * tot; return d <= L1 ? [x0 + d, 0] : U((d - L1) / L2); };
}
/** Where a runner is when going from node i to node j (k 0..1): a hop, or the U when going tail -> entry. */
export function stepPos(i, j, k, xs = XS) {
  if (i === 3 && j === 1) {
    const U = uPath(xs[3], xs[1]), e = 0.12;
    // jump down off the tail, run the U on the ground, jump up onto the entry
    if (k < e) { const q = k / e, p = U(0.02 * q); return { x: lerp(xs[3], p[0], q) + 0.4 * q, z: p[1], y: TOPY * (1 - q) + Math.sin(Math.PI * q) * 0.5 }; }
    if (k > 1 - e) { const q = (k - (1 - e)) / e, p = U(0.98 + 0.02 * q); return { x: lerp(p[0], xs[1], q), z: lerp(p[1], 0, q), y: TOPY * q + Math.sin(Math.PI * q) * 0.5 }; }
    const p = U((k - e) / (1 - 2 * e) * 0.96 + 0.02); return { x: p[0], z: p[1], y: 0 };
  }
  const h = hopAt([xs[i], 0], [xs[j], 0], k, 0.85);
  return h;
}
export { E, ramp, win, clamp, lerp, THREE };
