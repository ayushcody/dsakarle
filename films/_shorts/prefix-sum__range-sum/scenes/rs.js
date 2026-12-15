// rs.js: the Range sum short's set-up, its rows rig and its HUD (the Prefix Sum film's world.js road and rows.js).
// track(keys) turns a scene's cue keys [[t, frame], ...] into the trace frame on screen and the moment each prefix cell
// was filled, so every value, mark, pointer and window on screen is a real step of data/trace.json.
import { studio, eyebrow, tag, hud, text, stepped, pin } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, milestone } from "./world.js";
import { rows } from "./rows.js";
import { member, line1, mono, clamp, lerp, E, ramp, win } from "./cards.js";
import D from "./data.js";

export const F = D.frames, LAST = F.length - 1;
export const X = -1.4;            // rows centre
export const TARA = [X + (0 - 3) * 1.12 - 2.2, 2.4 + 0.9], ARJUN = [X + (6 - 3) * 1.12 + 1.35, 2.4 + 0.5]; // where the cast stands (left of prefix, right of prefix)
export const CX = X - 0.25;   // the run's camera centre (cast and rows in frame)
export const RUN = { pos: [CX, 8.0, 12.6], look: [CX, 0, 0.5] }, RUN2 = { pos: [CX - 0.1, 8.1, 12.9], look: [CX - 0.1, 0, 0.45] };
export function setup(ctx) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: 32 }), { fogNear: 30, fogFar: 140 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Prefix sum");
  const bd = backdrop(W, { z: -10 });
  const rd = road(W, { z0: -1.2, z1: 4.4 });
  const ms = milestone(W);
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c, world(t, o = {}) { bd.set(t, { dark: 0, glow: o.glow ?? 0 }); rd.set({}); ms.set({ x: X + 6.2, z: -1.5 }); } };
}

/** keys [[t, frame], ...] ascending; the first key is the frame already on screen at t = 0. */
export function track(keys) {
  const appear = {};
  keys.forEach(([t, fi], k) => F[fi].pre.forEach((v, j) => { if (v !== null && !(j in appear)) appear[j] = k === 0 ? -1e9 : t; }));
  return (t) => {
    const fi = stepped(t, keys), kk = keys.findIndex(([, f]) => f === fi);
    return { fi, f: F[fi], prev: F[keys[Math.max(0, kk - 1)][1]], tf: kk > 0 ? keys[kk][0] : -1e9, appear };
  };
}

const bump = (t, t0, d = 0.45) => Math.sin(Math.PI * clamp((t - t0) / d));
/** The rows and the cast. r.set(t, tr(t), {...}) */
export function rig(W) {
  const P = W.P;
  const rw = rows(W, { x: X, z: 0, pitch: 1.12, tw: 0.96 });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  return {
    rw,
    set(t, s, o = {}) {
      const { f, prev, tf, appear } = s, u = ramp(t, tf, 0.55, E.inOut);
      const ptrX = (name) => {
        const a = prev.ptr[name], b = f.ptr[name];
        if (b === undefined) return { x: rw.numX(a ?? 0), fade: a === undefined ? 0 : 1 - u };
        return { x: rw.numX(a === undefined ? b : lerp(a, b, u)), fade: a === undefined ? u : 1 };
      };
      const found = Object.values(f.numMarks).includes("found");
      const wA = prev.win ?? f.win, wB = f.win;
      rw.set({
        refDist: o.refDist ?? 15, t, fade: o.fade ?? 1,
        numFade: (i) => o.numFade?.(i) ?? 1, numScale: (i) => o.numScale?.(i) ?? 1,
        numText: (i) => String(D.nums[i]),
        numRole: (i) => (o.numRole ? o.numRole(i) : f.numMarks[i] ?? null),
        numLift: (i) => (f.numMarks[i] === "focus" ? 0.12 * u : 0),
        preFade: (i) => o.preFade?.(i) ?? 1,
        preText: (i) => (o.preText ? o.preText(i) : f.pre[i] === null ? "" : String(f.pre[i])),
        preRole: (i) => (o.preRole ? o.preRole(i) : f.preMarks[i] ?? null),
        preLift: (i) => (o.preLift ? o.preLift(i) : f.preMarks[i] === "compare" && f.at === "query" ? 0.14 * u : 0),
        preScale: (i) => 1 + 0.16 * bump(t, appear[i] ?? -1e9),
        idxOp: o.idxOp ?? 1, tickOp: o.tickOp ?? 0.8, labelOp: o.labelOp ?? 1, labPOp: o.labPOp ?? 1,
        i: o.noPtr ? null : ptrX("i"), l: o.noPtr ? null : ptrX("l"), r: o.noPtr ? null : ptrX("r"),
        win: o.win ?? (wB ? { a: lerp(wA[0], wB[0], u), b: lerp(wA[1], wB[1], u), fade: prev.win ? 1 : u, color: found ? P.found : P.coral } : { fade: 0 }),
      });
      const cast = o.cast ?? 1;
      tara.set({ x: o.taraX ?? TARA[0], z: o.taraZ ?? TARA[1], scale: 1.6, face: o.taraFace ?? 1, fade: cast * (o.taraFade ?? 1), refDist: 13, pz: 0.6, nameOp: o.names ?? 1, hop: o.taraHop ?? 0 });
      arjun.set({ x: o.arjunX ?? ARJUN[0], z: o.arjunZ ?? ARJUN[1], scale: 1.75, face: o.arjunFace ?? -1, fade: cast * (o.arjunFade ?? 1), refDist: 13, pz: 1.0, nameOp: o.names ?? 1, hop: o.arjunHop ?? 0 });
    },
  };
}

const neg = (v) => (v < 0 ? `(${v})` : String(v));
/** The bottom line for a frame: its arithmetic, every value from the trace. */
export function sumLine(P, f, o = {}) {
  const v = f.vars;
  if (f.at === "init") return `${mono("prefix[0] =", P.ink3)} ${mono("0", P.ink)}`;
  if (f.at === "build") return `${mono(`prefix[${v.i + 1}] =`, P.ink3)} ${mono(f.pre[v.i])} + ${mono(neg(D.nums[v.i]), P.coralInk)} = ${mono(f.pre[v.i + 1], P.ink)}`;
  const a = f.pre[v.r + 1], b = f.pre[v.l];
  return `${mono(`sum(${v.l}..${v.r}) =`, P.ink3)} ${mono(`prefix[${v.r + 1}] − prefix[${v.l}]`)}${o.vals !== false ? ` = ${mono(`${a} − ${b}`, P.amberInk)}` : ""}${v.answer !== null ? ` = ${mono(v.answer, P.foundInk)}` : ""}`;
}
/** The rule card: the frame's Stage anchor, the formula in mono. */
export function ruleCard(P, at, o = {}) {
  const a = D.anchors[at], isCode = a.includes("=");
  return `<div style="background:${P.raised};border:3px solid ${o.edge ?? P.coral};border-radius:18px;padding:10px 34px 12px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:center">
    <div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">rule · ${at}</div>
    <div style="${isCode ? "font-family:'JetBrains Mono',monospace;" : ""}font-size:${o.size ?? 48}px;font-weight:650;color:${isCode ? P.coralInk : P.ink};margin-top:2px">${a}</div></div>`;
}
/** HUD while the trace runs: rule card top centre, sum(l..r) counter top right, the arithmetic (or a step pill) bottom centre. */
export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), bot = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 118, o.ruleOp ?? 1, { ax: -50 });
    const ans = f.vars.answer;
    text(cnt, `<div style="text-align:center;background:${P.raised};border:3px solid ${ans !== null ? P.found : P.rule};border-radius:18px;padding:10px 34px;box-shadow:0 18px 50px rgba(0,0,0,.18)">
      <div style="font-size:32px;font-weight:650;letter-spacing:0.04em;color:${P.ink3};font-family:'JetBrains Mono',monospace">sum(l..r)</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:80px;font-weight:700;line-height:1.1;color:${ans !== null ? P.foundInk : P.ink3}">${ans ?? "?"}</div></div>`);
    hud(cnt, 1790, 330, f.at === "query" ? (o.cntOp ?? 1) : 0, { ax: -50, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - (o.ansT ?? -9)) / 0.4)) });
    text(bot, o.bottom ?? line1(P, sumLine(P, f), { size: 52 }));
    hud(bot, 960, 1010, o.botOp ?? 1, { ax: -50, ay: -100 });
  };
}
export { clamp, lerp, E, ramp, win, pin, tag, hud, text, line1, mono };
