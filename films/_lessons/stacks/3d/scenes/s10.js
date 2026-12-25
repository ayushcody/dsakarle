// s10 "Spot it" (recognise + examples): problem cards drop into two columns over the canteen at dusk.
//  reach for a stack: Valid Parentheses, Min Stack, Daily Temperatures (examples[].title)
//  not a stack: served in arrival order -> queue; always the smallest -> heap (recognise.notWhen)
// The board is DOM (UI never blooms); behind it the canteen, soft, with the lanterns lit and a slow push-in.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, tara, arjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen, noLantern } from "./world.js";

const YES = ["Valid Parentheses", "Min Stack", "Daily Temperatures"];
const NO = [["served in arrival order", "queue"], ["always the smallest", "heap"]];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W);
  const ta = noLantern(tara(W), true), ar = noLantern(arjun(W), true);
  const rule = tag(W, "", { size: 40 });
  const colY = tag(W, "", { size: 40 }), colN = tag(W, "", { size: 40 });
  const T = { when: c("when", 1), newest: c("newest", 3), y: [c("y1", 6), c("y2", 7.5), c("y3", 9)], n: [c("n1", 12), c("n2", 15)], q: c("queue", 13), h: c("heap", 16) };
  const cam = camRig([
    { t: 0, pos: [0, 2.4, 9.5], look: [0, 1.3, -1] },
    { t: 0.2, pos: [0, 2.2, 7.6], look: [0, 1.3, -1], d: 20, e: E.inOutSine },
  ]);
  const panel = (col, head, items) => `<div style="width:820px;background:${theme === "dark" ? "rgba(18,17,16,.86)" : "rgba(250,250,249,.9)"};border:3px solid ${col};border-radius:22px;padding:18px 26px 22px;box-shadow:0 24px 60px rgba(0,0,0,.22)"><div style="font-size:52px;font-weight:700;color:${P.ink};margin-bottom:8px">${head}</div>${items}</div>`;
  const chip = (html, k, col) => `<div style="opacity:${clamp(k).toFixed(2)};transform:translateY(${(-40 * (1 - E.outBack(clamp(k)))).toFixed(1)}px);margin-top:14px;background:${P.raised};border:2px solid ${col};border-radius:14px;padding:12px 22px;font-size:44px;font-weight:650;white-space:nowrap;color:${P.ink}">${html}</div>`;

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.85, storm: 0.15, aperture: 0.004, bloom: 0.55 });
    bd.set(t, { dark: 0.2, glow: 0.6 });
    cant.set(t, { glow: 1, laptop: 0 });
    ta.set({ x: -3.3, z: 0.4, scale: 1.7, fade: 1, glow: 1, nameOp: 0, refDist: 8 });
    ar.set({ x: 3.3, z: 0.4, scale: 1.7, face: -1, fade: 1, glow: 1, nameOp: 0, refDist: 8 });
    text(rule, `<div style="background:${P.raised};border:2px solid ${P.found};border-radius:16px;padding:12px 34px;font-size:52px;font-weight:650;color:${P.ink}">the newest unfinished thing comes first</div>`);
    hud(rule, 960, 130, win(t, T.newest, 1e9, 0.4), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, T.newest, 0.5, E.outBack)) });
    text(colY, panel(P.found, `<span style="color:${P.foundInk}">✓</span> reach for a stack`, YES.map((s, i) => chip(s, ramp(t, T.y[i] - 0.15, 0.5), P.found)).join("")));
    text(colN, panel(P.error, `<span style="color:${P.error}">✗</span> not a stack`, NO.map(([a, b], i) => chip(`${a} → <b style="color:${P.error}">${t >= (i ? T.h : T.q) - 0.1 ? b : ""}</b>`, ramp(t, T.n[i] - 0.15, 0.5), P.error)).join("")));
    hud(colY, 500, 330, win(t, T.y[0] - 0.5, 1e9, 0.4), { ax: -50, ay: 0 });
    hud(colN, 1420, 330, win(t, T.n[0] - 0.5, 1e9, 0.4), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
