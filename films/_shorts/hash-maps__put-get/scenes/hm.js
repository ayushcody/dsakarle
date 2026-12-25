// hm.js: the Put & get short's shared set-up and its library rig (the Hash Maps film's library.js: the field of
// bookcases, the brass hash machine, the five-shelf bucket bookcase).
// The rig draws the trace frame on screen (data.js): track(keys) turns the scene's cue keys [[t, frame], ...] into
// the frame at time t, when it began, when its op's key card went into the machine, and when each chain slot first
// appeared, so every card, every beam and every tile on screen is a real step of the tracer.
import { studio, eyebrow, tag, pin, text, beam, stepped } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { shelfField, hashMachine, bucketCase, ticket } from "./library.js";
import { member, clamp, lerp, E, ramp, win } from "./cards.js";
import D from "./data.js";

export const F = D.frames, LAST = F.length - 1;
export const BX = -1.7, MX = -4.35, MZ = 1.1;
export function setup(ctx) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: 32 }), { fogNear: 26, fogFar: 120 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Put & get");
  const field = shelfField(W, { seed: 9, rows: 16, z0: -9, c0: 50 });
  const bd = backdrop(W, { village: false, clouds: 5 });
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, field, bd, c };
}

/** keys [[t, frame], ...] (frames ascending; the first key is the frame already on screen at t = 0). */
export function track(keys) {
  const appear = {}, popAt = {};
  keys.forEach(([t, fi], k) => {
    F[fi].buckets.forEach((ch, b) => ch.forEach((_, s) => { const id = `${b}:${s}`; if (!(id in appear)) appear[id] = k === 0 ? -1e9 : t; }));
    if (F[fi].at === "update") F[fi].marks.forEach((m) => { if (m.slot !== undefined) popAt[`${m.bucket}:${m.slot}`] = t; });
  });
  // entries already on the shelf before the first key never animate in
  for (let i = 0; i <= keys[0][1]; i++) F[i].buckets.forEach((ch, b) => ch.forEach((_, s) => (appear[`${b}:${s}`] = -1e9)));
  return (t) => {
    const fi = stepped(t, keys.map(([tt, f]) => [tt, f]));
    const tf = keys.find(([, f]) => f === fi)?.[0] ?? -1e9;
    // the op began at its 'hash' frame (if that frame is in this scene)
    let opT = -1e9;
    for (const [tt, f] of keys) if (F[f].op === F[fi].op && F[f].at === "hash" && f <= fi) opT = tt;
    return { fi, f: F[fi], tf, opT, appear, popAt };
  };
}

export function rig(W, o = {}) {
  const P = W.P;
  const bc = bucketCase(W, { tileSize: 90, tileW: 2.0, tileH: 0.82 }), mach = hashMachine(W), tk = ticket(W);
  const ray = beam(W, P.coral, { r: 0.05 });
  const tara = member(W, "Tara", null);
  return {
    bc, mach,
    set(t, tr, s = {}) {
      const { f, tf, opT, appear, popAt } = tr;
      const fade = s.fade ?? 1, op = f.op >= 0 ? D.ops[f.op] : null;
      const view = { buckets: f.buckets, marks: s.marks ?? f.marks };
      bc.set(t, { x: BX, z: 0, view, appear, popAt, from: mach.slot(), roleK: ramp(t, tf, 0.3), dimOthers: s.dimOthers ?? 0, hi: s.hi,
        refDist: 13, tileRef: 12, fade, idxOp: s.idxOp ?? 1, entryFade: s.entryFade ?? 1 });
      // the machine: the op's key card drops in, the gears turn, the window shows the bucket, the beam points at it
      const hp = mach.hopper(), dk = ramp(t, opT, 0.7, E.inOut), work = ramp(t, opT + 0.5, 0.9, E.inOutSine);
      const b = f.hashing ? f.hashing.bucket : f.vars.bucket;
      mach.set(t, { x: MX, z: MZ, ry: 0.25, spin: Math.max(0, f.op) + work + 0.03 * t, display: s.display ?? (op && b !== null ? `→ ${b}` : ""),
        dispOp: s.dispOp ?? (op ? ramp(t, opT + 1.0, 0.3) : 0), glow: win(t, opT + 0.4, opT + 1.6, 0.3), refDist: 10, fade });
      tk.set({ x: hp[0], y: lerp(hp[1] + 1.4, hp[1] + 0.2, dk), z: hp[2], value: op ? String(op.key) : "", fade: op ? win(t, opT - 0.3, opT + 0.75, 0.2) : 0,
        labelOp: op ? win(t, opT - 0.3, opT + 0.9, 0.2) * fade : 0, refDist: 9, dy: 0.5 });
      const by = bc.bucketY(b ?? 0), sl = mach.slot();
      const rk = op && b !== null && b !== undefined ? ramp(t, opT + 1.0, 0.5, E.out) * (s.beam ?? 1) : 0;
      ray.set({ x0: sl[0] + 0.1, x1: lerp(sl[0] + 0.1, by[0] - 0.9, rk), y: lerp(sl[1], by[1], rk), z: 0.6, fade: rk * fade });
      tara.set({ x: MX - 1.4, z: 2.8, face: 1, fade: fade * (s.cast ?? 1), hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1, scale: 1.5, ...(s.taraAt || {}) });
    },
  };
}
export { clamp, lerp, E, ramp, win };
