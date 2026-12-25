// ts.js: the Two Sum short's set-up, its library rig and its HUD (the Hash Maps film's library.js: the field of
// bookcases, the price row, the seen bookcase number -> index). track(keys) turns a scene's cue keys [[t, frame], ...]
// into the trace frame on screen and when each seen entry first appeared, so every tile, mark and card is a real step.
import { studio, eyebrow, tag, hud, text, stepped } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { shelfField, bucketCase, numRow } from "./library.js";
import { member, ruleCard, line1, mono, clamp, lerp, E, ramp, win } from "./cards.js";
import D from "./data.js";

export const F = D.frames, LAST = F.length - 1;
export const RX = -6.4, RZ = 1.4, BX = 1.2;
export function setup(ctx) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: 32 }), { fogNear: 26, fogFar: 120 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Two Sum");
  const field = shelfField(W, { seed: 17, rows: 14, z0: -10, c0: 50 });
  const bd = backdrop(W, { village: false, clouds: 5 });
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, field, bd, c };
}

/** keys [[t, frame], ...] ascending; the first key is the frame already on screen at t = 0. */
export function track(keys) {
  const appear = {};
  keys.forEach(([t, fi], k) => F[fi].buckets.forEach((ch, b) => ch.forEach((_, s) => { const id = `${b}:${s}`; if (!(id in appear)) appear[id] = k === 0 ? -1e9 : t; })));
  // Arjun's walk: i changes ease over 0.6 s from 0.5 s before the frame that moves it
  const iKeys = []; keys.forEach(([t, fi]) => { const p = F[fi].ptr; if (p !== null && p !== undefined && (!iKeys.length || iKeys[iKeys.length - 1][1] !== p)) iKeys.push([iKeys.length ? t - 0.5 : -1e9, p]); });
  return (t) => {
    const fi = stepped(t, keys);
    const tf = keys.find(([, f]) => f === fi)?.[0] ?? -1e9;
    let ai = iKeys.length ? iKeys[0][1] : 0;
    for (let k = 1; k < iKeys.length; k++) ai = lerp(ai, iKeys[k][1], ramp(t, iKeys[k][0], 0.6, E.inOut));
    return { fi, f: F[fi], tf, appear, ai, moving: iKeys.some(([tt]) => t > tt && t < tt + 0.6) };
  };
}

export function rig(W) {
  const P = W.P;
  const row = numRow(W, D.nums, { gap: 1.4 });
  const bc = bucketCase(W, { tileW: 1.7, width: 5.4, tileSize: 72 });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", "i");
  const title = tag(W, "", { size: 40 });
  return {
    row, bc,
    set(t, tr, s = {}) {
      const { f, tf, appear, ai, moving } = tr;
      const roles = D.nums.map((_, i) => (s.roles ? s.roles[i] : f.marks[i]) ?? null);
      row.set(t, { x0: RX, z: RZ, roles, hop: s.rowHop, rise: s.rise ?? 1, refDist: 11 });
      const from = [row.X(f.ptr ?? 0, RX), 1.2, RZ];
      bc.set(t, { x: BX, z: 0, view: { buckets: f.buckets, marks: s.bmarks ?? f.bmarks }, appear, from, roleK: ramp(t, tf, 0.3), fade: s.mapFade ?? 1,
        refDist: 13, tileRef: 12, idxOp: s.idxOp ?? 1, dimOthers: s.dimOthers ?? 0, hi: s.hi });
      arjun.set({ x: row.X(ai, RX), z: RZ - 1.1, scale: 1.6, face: 1, fade: s.arjunFade ?? 1, pz: 3.0, nameOp: s.arjunName ?? 1, refDist: 9,
        hop: (s.arjunHop ?? 0) + (moving ? Math.abs(Math.sin(t * 9)) * 0.08 : 0) });
      tara.set({ x: RX - 1.6, z: RZ + 1.0, scale: 1.6, face: 1, fade: 1, refDist: 9, nameOp: s.taraName ?? 1, hop: s.taraHop ?? 0 });
    },
  };
}

/** The HUD while the trace runs: rule card (the frame's anchor), i and need on the line at bottom centre (the bookcase fills the top right). */
export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), bot = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    const good = f.at === "found" || f.at === "done";
    text(rule, ruleCard(P, D.anchors[f.at], { size: 48, color: good ? P.found : P.coral, ink: good ? P.foundInk : P.coralInk }));
    hud(rule, 960, 110, o.ruleOp ?? 1, { ax: -50 });
    const v = f.vars;
    if (o.bottom !== undefined) text(bot, o.bottom);
    else if (v.i !== null) text(bot, line1(P, `${mono("i =", P.ink3)} ${mono(v.i)} <span style="color:${P.ink3}">·</span> ${mono("nums[i] =", P.ink3)} ${mono(D.nums[v.i], P.coralInk)}${v.need !== null ? ` <span style="color:${P.ink3}">·</span> ${mono("need =", P.ink3)} ${mono(`${D.target} − ${D.nums[v.i]} =`)} ${mono(v.need, P.coralInk)}` : ""}`, { size: 50 }));
    hud(bot, 960, 1010, v.i !== null || o.bottom !== undefined ? (o.botOp ?? 1) : 0, { ax: -50, ay: -100 });
  };
}
export { clamp, lerp, E, ramp, win };
