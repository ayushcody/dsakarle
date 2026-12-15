// ss.js: the Subarrays-that-sum-to-k short's set-up, rig and HUD (the Prefix Sum film's world.js road and rows.js,
// nums row only). track(keys) turns a scene's cue keys [[t, frame], ...] into the trace frame on screen, so Tara's index,
// the running sum on her pill, the seen map, need and count are always a real step of data/trace.json. Which stretches
// a match stands for comes from code/examples.json (brute force over the same preset).
import { studio, eyebrow, tag, hud, text, stepped, pin, pill, walker, frame as winFrame } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, milestone } from "./world.js";
import { rows } from "./rows.js";
import { member, line1, mono, clamp, lerp, E, ramp, win } from "./cards.js";
import D from "./data.js";

export const F = D.frames, LAST = F.length - 1;
export const X = -2.0;                       // nums row centre (the seen map docks top right)
export const TZ = 3.1;                       // Tara walks in front of the row
export const ARJUN = [X - 2.5 * 1.25 - 2.4, 0.9];
export const RUN = { pos: [X + 0.3, 7.4, 12.2], look: [X + 0.3, 0, 1.2] }, RUN2 = { pos: [X + 0.2, 7.6, 12.4], look: [X + 0.2, 0, 1.1] };
export function setup(ctx) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: 32 }), { fogNear: 30, fogFar: 140 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, "Prefix sum");
  const bd = backdrop(W, { z: -10 });
  const rd = road(W, { z0: -1.2, z1: 4.4 });
  const ms = milestone(W);
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c, world(t, o = {}) { bd.set(t, { dark: 0, glow: o.glow ?? 0 }); rd.set({}); ms.set({ x: X - 5.4, z: -1.5 }); } };
}

/** keys [[t, frame], ...] ascending; the first key is the frame already on screen at t = 0. */
export function track(keys) {
  return (t) => {
    const fi = stepped(t, keys), kk = keys.findIndex(([, f]) => f === fi);
    return { fi, f: F[fi], prev: F[keys[Math.max(0, kk - 1)][1]], tf: kk > 0 ? keys[kk][0] : -1e9 };
  };
}
/** the stretches a frame's match stands for (a check frame whose count went up): those ending at i */
export const hits = (f) => (f.at === "check" && f.vars.count > (F[f.i - 1]?.vars.count ?? 0) ? D.stretches.filter((s) => s[1] === f.ptr) : []);
/** the stretches still lit on frame f: from the check that found them until the next add */
export function litOn(f) {
  for (let j = f.i; j >= 0 && F[j].at !== "add"; j--) { const h = hits(F[j]); if (h.length) return h; }
  return [];
}

export function rig(W) {
  const P = W.P;
  const rw = rows(W, { x: X, z: 0, pitch: 1.25, tw: 1.05 });
  const w2 = winFrame(W, { color: P.found });
  const tw = walker(W, P.teal, { scarf: P.amber });
  const tp = pill(W, "", { size: 46, weight: 700, color: P.teal, style: `border:3px solid ${P.teal}` });
  const arjun = member(W, "Arjun", null);
  return {
    rw,
    set(t, s, o = {}) {
      const { f, prev, tf } = s, u = ramp(t, tf, 0.6, E.inOut);
      const lit = o.lit ?? litOn(f), litK = o.litK ?? (lit.length && hits(f).length ? ramp(t, tf, 0.35) : lit.length ? 1 : 0);
      rw.set({
        refDist: o.refDist ?? 13, t, fade: o.fade ?? 1,
        numFade: (i) => o.numFade?.(i) ?? 1, numScale: (i) => o.numScale?.(i) ?? 1,
        numText: (i) => String(D.nums[i]),
        numRole: (i) => (o.numRole ? o.numRole(i) : lit.some(([a, b]) => i >= a && i <= b) ? "found" : f.numMarks[i] === "focus" ? "focus" : null),
        numLift: (i) => (f.ptr === i && f.at === "add" ? 0.12 * u : 0),
        preFade: () => 0, labPOp: 0, tickOp: 0, idxOp: o.idxOp ?? 1, labelOp: o.labelOp ?? 1,
        i: o.noPtr || f.ptr === null || f.ptr < 0 ? null : { x: rw.numX(prev.ptr < 0 ? f.ptr : lerp(prev.ptr, f.ptr, u)), fade: prev.ptr < 0 ? u : 1 },
        win: o.win ?? (lit[0] ? { a: lit[lit.length - 1][0], b: lit[lit.length - 1][1], fade: litK, color: P.found } : { fade: 0 }),
      });
      const w = lit.length > 1 ? lit[0] : null;
      w2.set({ x0: w ? rw.numX(w[0]) - 0.48 : 0, x1: w ? rw.numX(w[1]) + 0.48 : 0.1, z: 0, y: 0.04, h: 1.15, d: 1.25, fade: w && !o.win ? litK * (o.fade ?? 1) : 0 });
      // Tara: in front of the row at index i, her lantern lit, the running sum on her ground pill
      const I0 = -0.2, a = prev.vars.i, b = f.vars.i; // Tara stands at the trace's i (vars), before index 0 at the start
      const ti = o.taraI ?? (b < 0 ? I0 : a < 0 ? lerp(I0, b, u) : lerp(a, b, u));
      const tx = o.taraX ?? rw.numX(ti), cast = o.cast ?? 1, walking = Math.abs(ti - Math.round(ti)) > 0.02;
      tw.set({ x: tx, z: o.taraZ ?? TZ, scale: 1.5, face: 1, glow: 0.8, fade: cast * (o.taraFade ?? 1), hop: (o.taraHop ?? 0) + (walking ? Math.abs(Math.sin(t * 9)) * 0.06 : 0), refDist: 13 });
      text(tp, o.plain ? "Tara" : `Tara <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· running ${mono(f.vars.running, P.ink)}</span>`);
      pin(W, tp, [tx, 0.06, (o.taraZ ?? TZ) + 0.75], cast * (o.taraFade ?? 1) * (o.names ?? 1), { refDist: 13 });
      arjun.set({ x: o.arjunX ?? ARJUN[0], z: o.arjunZ ?? ARJUN[1], scale: 1.7, face: 1, fade: cast * (o.arjunFade ?? 1), refDist: 13, pz: 1.0, nameOp: o.names ?? 1, hop: o.arjunHop ?? 0 });
    },
  };
}

const neg = (v) => (v < 0 ? `(${v})` : String(v));
/** The bottom line for a frame: i, need = running − k, a miss or a match, and the count; every value from the trace. */
export function needLine(P, f) {
  const v = f.vars;
  if (f.at === "init") return `${mono("running =", P.ink3)} ${mono("0")} <span style="color:${P.ink3}">·</span> ${mono("count =", P.ink3)} ${mono("0")}`;
  if (f.at === "add") return `${mono(`nums[${v.i}] =`, P.ink3)} ${mono(D.nums[v.i], P.coralInk)} <span style="color:${P.ink3}">→</span> ${mono("running =", P.ink3)} ${mono(v.running)}`;
  if (f.at === "done") return `${mono("count =", P.ink3)} ${mono(v.count, P.foundInk)}`;
  const need = `${mono("need =", P.ink3)} ${mono(`${v.running} − ${D.k} =`)} ${mono(v.need, P.coralInk)}`;
  const h = hits(f).length;
  const verdict = f.at === "check" ? (h ? ` <span style="color:${P.foundInk}">✓ seen ×${h}</span>` : ` <span style="color:${P.error}">✗ not seen</span>`) : "";
  return `${need}${verdict} <span style="color:${P.ink3}">·</span> ${mono("count =", P.ink3)} ${mono(v.count, v.count ? P.foundInk : P.ink)}`;
}
export const nameOf = (at) => D.anchors[at];
/** The rule card: the frame's Stage anchor. */
export function ruleCard(P, at, o = {}) {
  return `<div style="background:${P.raised};border:3px solid ${o.edge ?? P.coral};border-radius:18px;padding:10px 34px 12px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:center">
    <div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">rule · ${at}</div>
    <div style="font-size:${o.size ?? 48}px;font-weight:650;color:${P.ink};margin-top:2px">${D.anchors[at]}</div></div>`;
}
/** The seen map (top right): the trace's map, newest-or-bumped entry yellow, a matched one green. */
export function mapCard(P, f, o = {}) {
  const rows_ = f.map.map(([k, v]) => {
    const m = o.noMarks ? null : f.mapMarks[String(k)];
    const bg = m === "found" ? P.found : m === "changed" ? P.changed : "transparent", ink = m === "found" ? "#FFFFFF" : P.ink;
    return `<div style="margin-top:4px;padding:0 16px;border-radius:12px;background:${bg};font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${ink};text-align:left">${String(k).padStart(2, " ")} <span style="color:${m === "found" ? "#FFFFFF" : P.ink3}">→</span> ${v}</div>`;
  }).join("");
  return `<div style="background:${P.raised};border:3px solid ${P.rule};border-radius:18px;padding:8px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
    <div style="font-size:30px;font-weight:650;letter-spacing:0.06em;text-transform:uppercase;color:${P.ink3}">seen · sum → times</div>${rows_}</div>`;
}
/** HUD while the trace runs: rule card top centre, the seen map top right, the need line (or a step pill) bottom centre. */
export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), map = tag(W, "", { size: 40 }), bot = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    text(rule, ruleCard(P, f.at, { edge: f.at === "done" ? P.found : P.coral }));
    hud(rule, 860, 118, o.ruleOp ?? 1, { ax: -50 });
    text(map, mapCard(P, f));
    hud(map, 1890, 118, o.mapOp ?? 1, { ax: -100 });
    return map;
    text(bot, o.bottom ?? line1(P, needLine(P, f), { size: 50 }));
    hud(bot, 860, 1010, o.botOp ?? 1, { ax: -50, ay: -100 });
  };
}
export { clamp, lerp, E, ramp, win, pin, tag, hud, text, line1, mono, neg };
