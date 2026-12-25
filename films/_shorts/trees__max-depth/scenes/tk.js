// tk.js: the Binary Trees shorts' shared set-up, HUD cards and the lantern-tree rig (same file in each trees short).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one, so every hop of curr, every role and every lit lantern on screen is a real step of the tracer.
// World (world.js, copied unchanged from the Trees lesson film): the forest clearing on lantern-festival night, the
// site's binary-tree picture as paper lanterns, the call stack as sticky notes.
import { studio, eyebrow, walker, pill, tag, text, hud, clamp, lerp, E, ramp, win, camRig } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, card2, mono, cap, ring, cells, moodOf, pin, panel, notes } from "./world.js";
import D from "./data.js";

export { E, ramp, win, clamp, lerp, camRig, tag, text, hud, pill, pin, mono, cap, ring, cells, moodOf, card2, notes, panel };
export const N = D.frames.length;
export const LAY = D.layout;
export const IDX = Object.fromEntries(LAY.map((n, i) => [String(n.v), i]));

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, o.topic ?? "Binary trees");
  const fo = forest(W);
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, DUR, brow, c, fo };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.55) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
export const frameAt = (fp) => D.frames[clamp(Math.round(fp), 0, N - 1)];

/** A cast member with a name pill on the ground in front of them (never above the head: the top belongs to the HUD). */
export function member(W, who, role = "") {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, role ? `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>` : who, { size: 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: s.scale ?? 1.6, refDist: 12, hop: s.hop ?? 0, glow: 0.3 });
      pin(W, name, [s.x ?? 0, 0.06, (s.z ?? 0) + 1.15], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12 });
    },
  };
}
/** A speaking hop: small bounces while a line is said. */
export const talk = (t, t0, t1) => 0.07 * Math.abs(Math.sin((t - t0) * 7)) * win(t, t0, t1, 0.2);

// ---------------------------------------------------------------- HUD (docked cards, the Stage's own words)
const box = (P, inner, edge, pad = "14px 34px") => `<div style="background:${P.raised};border:3px solid ${edge};border-radius:18px;padding:${pad};box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">${inner}</div>`;
/** The rule card: the anchor of the frame's step, in the Stage's words ("Visit: write…" → name + second line). */
export function ruleHtml(P, at) {
  const a = D.anchors[at] ?? "";
  const k = a.search(/: |; /);
  const head = k > 0 ? a.slice(0, k) : a, tail = k > 0 ? a.slice(k + 2) : "";
  return box(P, `<div style="font-size:50px;font-weight:650;color:${P.ink};white-space:nowrap">${head}</div>${tail ? `<div style="font-family:'JetBrains Mono',monospace;font-size:40px;color:${P.coralInk};margin-top:4px;white-space:nowrap">${tail}</div>` : ""}`, P.coral);
}
export function counterHtml(P, label, value, o = {}) {
  return box(P, `${cap(label, P.ink3, 30)}<div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 76}px;font-weight:700;color:${o.color ?? P.ink};line-height:1.1">${value}</div>${o.sub ? `<div style="font-size:36px;font-weight:600;color:${P.ink2};margin-top:4px">${o.sub}</div>` : ""}`, o.edge ?? P.rule, "12px 30px");
}
export function stepHtml(P, i) {
  return box(P, `<div style="font-size:48px;font-weight:650;white-space:nowrap"><span style="color:${P.coralInk}">▸▸</span> step ${mono(String(i), P.ink, 54)} <span style="color:${P.ink3}">of</span> ${mono(String(N - 1), P.ink, 54)}</div>`, P.rule, "10px 30px");
}
/** The predict card: "Pause. What happens next?" held, then the answer in found-green. */
export function predictHtml(P, question, answer, answered, hold) {
  return box(P, `<div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${answered ? P.foundInk : P.coralInk}">${answered ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px;white-space:nowrap">${answered ? answer : ring(P, hold) + question}</div>`, answered ? P.found : P.coral, "16px 36px");
}
/** A docked HUD element for the boxed html above: d.set(html, x, y, op, {ax, ay, scale}). */
export function dock(W) {
  const el = tag(W, "", { size: 40 });
  return { el, set(html, x, y, op, o = {}) { text(el, html); hud(el, x, y, op, { ax: o.ax ?? -50, ay: o.ay ?? -50, scale: o.scale ?? 1 }); } };
}
export function lineHtml(P, inner, edge) { return box(P, `<div style="font-size:52px;font-weight:650;white-space:nowrap">${inner}</div>`, edge ?? P.rule, "12px 34px"); }
export function costHtml(P) {
  return box(P, `<div style="font-size:54px;font-weight:650;white-space:nowrap">${mono(D.time, P.coralInk, 64)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk, 64)} space</div>`, P.rule, "12px 34px");
}

/** The end card over the world at dusk: "Your turn. / Step through it yourself / Stage · <track label>". */
export function endCard(W) {
  const P = W.P, bg = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${bg};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">${D.label}</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${bg};padding:6px 18px;border-radius:12px` });
  return (t) => { const ek = ramp(t, 0.4, 0.7, E.out); hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) }); hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 }); };
}

// ---------------------------------------------------------------- the lantern-tree rig
export const TREE = { cx: -1.2, top: 3.9, dy: 1.4, span: 8.2, z: 0, R: 0.6 };
/**
 * rig(W, o) → { T, pos(i), set(t, fpos, s) }. s: { lantern 0..1 (ropes, caps), lit(frame, i) 0..1, labelOp, nullOp,
 *   nullHot(frame) → [i, side] | null, ptr (curr pill opacity), ann(text) → show this annotation as a pill?, fade,
 *   roleOf(frame, i) override, scale(i), linkOp, green 0..1 (every node found-green) }
 */
export function rig(W, o = {}) {
  const P = W.P, cf = { ...TREE, ...o };
  const T = btree(W, LAY, { cx: cf.cx, top: cf.top, dy: cf.dy, span: cf.span, z: cf.z, R: cf.R, size: 72 });
  const ptr = pill(W, `<span style="font-family:'JetBrains Mono',monospace">${o.ptrName ?? "curr"}</span>`, { size: 46, weight: 700, color: "#fff", style: `background:${P.coral};border:3px solid ${P.coral}` });
  const anns = LAY.map(() => pill(W, "", { size: 44, weight: 700, color: P.amberInk, style: `border:3px solid ${P.amber}` }));
  const at = (i) => (AT.posOf ? AT.posOf(i) : T.pos(i)); const AT = {};
  return {
    T, pos: at,
    set(t, fpos, s = {}) {
      const k = clamp(Math.floor(fpos + 1e-6), 0, N - 1), u = clamp(fpos - k), A = D.frames[k], B = D.frames[Math.min(k + 1, N - 1)];
      AT.posOf = s.posOf; const Fr = u < 0.5 ? A : B, lant = clamp(s.lantern ?? 0), fade = s.fade ?? 1;
      const litOf = (F, i) => (s.lit ? s.lit(F, i) : 0);
      const role = (i) => {
        if (s.green !== undefined && s.green > 0.5) return "found";
        if (s.roleOf) return s.roleOf(Fr, i);
        const r = Fr.marks[i];
        return r === "compare" ? "focus" : r === "discarded" ? "visited" : r ?? null;
      };
      const nh = s.nullHot ? s.nullHot(Fr) : null;
      T.set(t, {
        mode: lant > 0.5 ? "lantern" : "diagram", ropes: lant, ropeTop: 10.2, refDist: s.refDist ?? 13, fade,
        nodeOp: s.nodeOp, labelOp: s.labelOp, scale: s.scale, posOf: s.posOf,
        role, lit: (i) => lerp(litOf(A, i), litOf(B, i), u),
        linkOp: () => (s.linkOp ?? 1) * (1 - lant),
        linkK: s.linkK,
        linkColor: (i) => (s.linkColor ? s.linkColor(i) : s.green > 0.5 ? P.found : Fr.path.includes(i) ? P.coral : null),
        nullOp: (s.nullOp ?? 0) * (1 - lant), stubK: 0.42,
        nullRole: (i, side) => (nh && nh[0] === i && nh[1] === side ? "hot" : null),
        nullLabel: (i, side) => (nh && nh[0] === i && nh[1] === side ? 1 : 0),
      });
      // curr: a coral pill above-left of its lantern, hopping when the trace moves it
      const pa = A.curr, pb = B.curr, mv = pa === pb ? 0 : u;
      const a = pa === null ? (pb === null ? null : at(pb)) : at(pa), b = pb === null ? a : at(pb);
      const pop = (pa === null) !== (pb === null) ? (pb === null ? 1 - u : u) : pa === null ? 0 : 1;
      if (a) {
        const sa = s.ptrRight?.(pa ?? pb) ? 1 : 0, sb = s.ptrRight?.(pb ?? pa) ? 1 : 0, swap = sa !== sb; // on the node's right instead
        const x = swap ? (mv < 0.5 ? a[0] : b[0]) : lerp(a[0], b[0], mv), y = swap ? (mv < 0.5 ? a[1] : b[1]) : lerp(a[1], b[1], mv) + Math.sin(Math.PI * mv) * 0.7;
        const rs = mv < 0.5 ? sa : sb, sop = swap ? Math.abs(2 * mv - 1) : 1; // changing sides it fades out and in, so it never slides across a number
        pin(W, ptr, s.ptrUp ? [x, y + cf.R + 0.5, 0.3] : [x + lerp(-cf.R - 0.75, cf.R + 0.75, rs), y + 0.15, 0.3], fade * pop * sop * (s.ptr ?? 1) * (1 - lant), { refDist: s.refDist ?? 13 });
      } else pin(W, ptr, [0, 0, 0], 0);
      // annotations ("depth 1") as amber pills to the right of their lantern
      LAY.forEach((n, i) => {
        const an = (s.ann ? Fr.ann.filter((x) => x.i === i && s.ann(x.text)) : []).pop();
        if (an) text(anns[i], an.text);
        const p = at(i), born = an ? ramp(t, s.annT ? s.annT(i) : -1, 0.35, E.outBack) : 0;
        const below = typeof s.annBelow === "function" ? s.annBelow(i) : s.annBelow; // below the lantern (centred) instead of to its right
        pin(W, anns[i], below ? [p[0], p[1] - cf.R - 0.42, 0.3] : [p[0] + cf.R + 0.35, p[1] - 0.05, 0.3], an ? fade * (1 - lant) * clamp(born + (s.annT ? 0 : 1)) : 0, { refDist: s.refDist ?? 13, ax: below ? -50 : 0, scale: an ? lerp(0.7, 1, clamp(born + (s.annT ? 0 : 1))) : 1 });
      });
      return Fr;
    },
  };
}
