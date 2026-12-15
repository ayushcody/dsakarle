// tk.js: the Greedy shorts' shared set-up and HUD cards (the same file in each greedy short).
// World (world.js, copied unchanged from the Greedy lesson film): the hill fort's courtyard and meeting hall, the day
// lane (a carved stone timeline), request stones whose length is their time, dust rings, HUD helpers.
// A short's rig draws the trace (data.js) at a FRACTIONAL frame position fpos: frame floor(fpos) moving towards the next,
// so every move on screen is a real step of the tracer.
import { walker, pill, pin, tag, text, hud, clamp, lerp, E, ramp, win, camRig, bump, studio, eyebrow } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, moodOf } from "./world.js";
import D from "./data.js";

export { E, ramp, win, clamp, lerp, camRig, tag, text, hud, pill, pin, bump };
export const N = D.frames.length;
export const mono = (s, c, px = 72, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:${w};color:${c}">${s}</span>`;
export const cap = (s, c, px = 30) => `<div style="font-size:${px}px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${c}">${s}</div>`;
export const ring = (P, k) => `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - clamp(k))).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;

/** The scene's set-up: the cinematic studio, the eyebrow and the fort. mood(t, k): k 0 morning → 1 evening (light only). */
export function setup({ canvas, overlay, theme, info }, o = {}) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: o.fortZ ?? -12 });
  const mood = (t, k = 0.45, m = {}) => { const lamp = moodOf(W, k, m); ft.set(t, { lamp }); return lamp; };
  return { W, P, DUR, brow, c, ft, mood };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.5) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
export const frameAt = (fp) => D.frames[clamp(Math.round(fp), 0, N - 1)];
/** keys from cue names f<a>..f<b> (missing ones are skipped) */
export const cueKeys = (c, a, b, start = [[0, a]]) => { const k = [...start]; for (let i = a + 1; i <= b; i++) { const v = c("f" + i, null); if (v !== null) k.push([v, i]); } return k; };

/** A cast member with a name pill on the ground in front of them (never above the head: the top belongs to the HUD). */
export function member(W, who, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: o.lantern ?? false });
  const name = pill(W, who, { size: 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: s.scale ?? 1.5, refDist: 12, hop: s.hop ?? 0, glow: s.glow ?? 0.3 });
      pin(W, name, [s.x ?? 0, (s.y ?? 0) + 0.06, (s.z ?? 0) + 1.1], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12 });
    },
  };
}
/** A speaking hop: small bounces while a line is said. */
export const talk = (t, t0, t1) => 0.08 * Math.abs(Math.sin((t - t0) * 7)) * win(t, t0, t1, 0.2);

// ---------------------------------------------------------------- HUD (docked cards, the Stage's own words)
export const box = (P, inner, edge, pad = "14px 34px") => `<div style="background:${P.raised};border:3px solid ${edge};border-radius:18px;padding:${pad};box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">${inner}</div>`;
/** The rule card: the anchor of the frame's step, in the Stage's words ("Yes: keep it…" → head + tail). */
export function ruleHtml(P, at, o = {}) {
  const a = D.anchors[at] ?? "";
  const k = a.search(/: /);
  const head = k > 0 ? a.slice(0, k) : a, tail = k > 0 ? a.slice(k + 2) : "";
  const edge = o.edge ?? P.coral;
  return box(P, `<div style="font-size:${o.size ?? 48}px;font-weight:650;color:${P.ink};white-space:nowrap">${head}</div>${tail ? `<div style="font-family:'JetBrains Mono',monospace;font-size:40px;color:${P.coralInk};margin-top:4px;white-space:nowrap">${tail}</div>` : ""}`, edge);
}
export function counterHtml(P, label, value, o = {}) {
  return box(P, `${cap(label, P.ink3, 30)}<div style="font-family:'JetBrains Mono',monospace;font-size:${o.size ?? 76}px;font-weight:700;color:${o.color ?? P.ink};line-height:1.1;white-space:nowrap">${value}</div>${o.sub ? `<div style="font-size:36px;font-weight:600;color:${P.ink2};margin-top:4px;white-space:nowrap">${o.sub}</div>` : ""}`, o.edge ?? P.rule, "12px 30px");
}
export function stepHtml(P, i) {
  return box(P, `<div style="font-size:48px;font-weight:650;white-space:nowrap"><span style="color:${P.coralInk}">▸▸</span> step ${mono(String(i), P.ink, 54)} <span style="color:${P.ink3}">of</span> ${mono(String(N - 1), P.ink, 54)}</div>`, P.rule, "10px 30px");
}
/** The predict card: "Pause · what happens next?" held, then the answer in found-green. */
export function predictHtml(P, question, answer, answered, hold) {
  return box(P, `<div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${answered ? P.foundInk : P.coralInk}">${answered ? "Answer" : "Pause · what happens next?"}</div>
    <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px;white-space:nowrap">${answered ? answer : ring(P, hold) + question}</div>`, answered ? P.found : P.coral, "16px 36px");
}
/** A docked HUD element: d.set(html, x, y, op, {ax, ay, scale}). */
export function dock(W) {
  const el = tag(W, "", { size: 40 });
  return { el, set(html, x, y, op, o = {}) { text(el, html); hud(el, x, y, op, { ax: o.ax ?? -50, ay: o.ay ?? -50, scale: o.scale ?? 1 }); } };
}
export function lineHtml(P, inner, edge, size = 52) { return box(P, `<div style="font-size:${size}px;font-weight:650;white-space:nowrap;color:${P.ink}">${inner}</div>`, edge ?? P.rule, "12px 34px"); }
export function costHtml(P) {
  const q = (s) => s.replace(/^O\([^)]*\)\s*/, "");
  const row = (o, word, rest) => `<div style="font-size:50px;font-weight:650;white-space:nowrap;color:${P.ink}">${mono(o, P.coralInk, 62)} ${word}${rest ? `<span style="font-size:34px;color:${P.ink3}"> · ${rest}</span>` : ""}</div>`;
  return box(P, row(D.timeShort, "time", "") + row(D.spaceShort, "space", ""), P.rule, "12px 34px");
}
/** The 1-3 rule chips of the picture beat, in the Stage's words; chips(t, [[cueTime, anchorKey], ...]). */
export function chips(W, n) {
  const P = W.P, els = [...Array(n)].map(() => tag(W, "", { size: 40 }));
  return (t, list, o = {}) => list.forEach(([t0, at], i) => {
    const a = D.anchors[at], k = a.indexOf(": "), name = k > 0 ? a.slice(0, k) : a, code = k > 0 ? a.slice(k + 2) : "";
    text(els[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:8px 24px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;text-align:left;font-weight:650;color:${P.ink};white-space:nowrap">
      <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}${code ? `<div style="font-family:'JetBrains Mono',monospace;font-size:36px;color:${P.ink2};margin-top:2px">${code}</div>` : ""}</div>`);
    const kk = ramp(t, t0 - 0.1, 0.45, E.out) * (o.op ?? 1);
    hud(els[i], o.x ?? 960, (o.y ?? 760) + i * (o.dy ?? 104), kk, { ax: -50, ay: -50, scale: 0.96 + 0.04 * kk });
  });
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
