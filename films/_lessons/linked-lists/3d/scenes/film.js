// film.js: shared set-up for the Linked Lists scenes (cinematic studio, eyebrow, cast with role pills).
import { studio, eyebrow, walker, pill, pin, clamp, lerp, E, ramp, win } from "./lib.js";
import { cinematic } from "./cine.js";
import { NY, NH } from "./fair.js";

export const SP = 2.75; // spacing between nodes (world units)

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  // the fair is on the village green: a mid-tone grass ground under the graph-paper grid
  W.floor.material.color.set(ctx.theme === "dark" ? "#485A42" : "#9DB184");
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Linked lists");
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c, theme: ctx.theme };
}

/**
 * A cast member with a name pill above the head (never on top of a node's value).
 * role: "head" (Tara, teal) or "curr" (Arjun, indigo) adds the pointer name to the pill.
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
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, hop: s.hop ?? 0, scale: sc, glow: s.glow ?? 0.4, refDist: 12 });
      pin(W, name, [s.x ?? 0, (s.y ?? 0) + (s.hop ?? 0) + 0.95 * sc + (s.ny ?? 0.45), s.z ?? 0], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1 });
    },
  };
}

/** Height of the top of a node (where a walker stands on it). */
export const TOPY = NY + NH + 0.02;
/** A hop arc from x0 to x1 (k 0..1), standing on node tops. */
export const hopAt = (x0, x1, k, h = 0.9) => ({ x: lerp(x0, x1, k), y: TOPY + Math.sin(Math.PI * clamp(k)) * h });
export { E, ramp, win, clamp, lerp };
