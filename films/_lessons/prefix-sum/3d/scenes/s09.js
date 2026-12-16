// s09 "Spot it" (recognise.useWhen / notWhen, examples[].title): at the market gate in golden light, problem cards
// drop into two columns. Reach for prefix sums: Range Sum Query - Immutable, Subarray Sum Equals K, Find Pivot Index.
// Not this: the array keeps changing (readings go stale), the max of a stretch (can't subtract), one window once
// (sliding window). The board is DOM (UI never blooms); behind it the market, soft, with a slow push-in.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, tara, arjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, market, noLantern } from "./world.js";

const YES = ["Range Sum Query - Immutable", "Subarray Sum Equals K", "Find Pivot Index"];
const NO = [["array changes", "stale"], ["max of a stretch", "can't subtract"], ["one window, once", "sliding window"]];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Prefix sum");
  const bd = backdrop(W, { z: -11 });
  const rd = road(W);
  const mk = market(W);
  const ta = noLantern(tara(W)), ar = noLantern(arjun(W));
  const colY = tag(W, "", { size: 40 }), colN = tag(W, "", { size: 40 });
  const T = { when: c("when", 1), y: [c("y1", 9), c("y2", 11), c("y3", 13)], n: [c("n1", 17), c("n2", 22), c("n3", 27)], sw: c("sw", 29) };
  const cam = camRig([{ t: 0, pos: [0, 2.6, 11.5], look: [0, 1.5, -2] }, { t: 0.2, pos: [0, 2.3, 9.4], look: [0, 1.4, -2], d: 30, e: E.inOutSine }]);
  const panel = (col, head, items) => `<div style="width:840px;background:${theme === "dark" ? "rgba(18,17,16,.88)" : "rgba(250,250,249,.92)"};border:3px solid ${col};border-radius:22px;padding:18px 26px 22px;box-shadow:0 24px 60px rgba(0,0,0,.22)"><div style="font-size:52px;font-weight:700;color:${P.ink};margin-bottom:6px">${head}</div>${items}</div>`;
  const chip = (html, k, col) => `<div style="opacity:${clamp(k).toFixed(2)};transform:translateY(${(-40 * (1 - E.outBack(clamp(k)))).toFixed(1)}px);margin-top:14px;background:${P.raised};border:2px solid ${col};border-radius:14px;padding:12px 22px;font-size:44px;font-weight:650;color:${P.ink}">${html}</div>`;

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.9, aperture: 0.004, bloom: 0.5 });
    bd.set(t, { dark: 0.1, glow: 0.3 });
    rd.set({});
    mk.set(t, { glow: 0.35 });
    ta.set({ x: -3.6, z: 0.6, scale: 1.7, fade: 0, nameOp: 0, refDist: 8 });
    ar.set({ x: 3.6, z: 0.6, scale: 1.7, face: -1, fade: 0, nameOp: 0, refDist: 8 });
    text(colY, panel(P.found, `<span style="color:${P.foundInk}">✓</span> reach for prefix sums`, YES.map((s, i) => chip(s, ramp(t, T.y[i] - 0.15, 0.5), P.found)).join("")));
    text(colN, panel(P.error, `<span style="color:${P.error}">✗</span> not this`, NO.map(([a, b], i) => chip(`${a} <span style="color:${P.ink3}">→</span> <b style="color:${P.error}">${b}</b>`, ramp(t, T.n[i] - 0.15, 0.5), P.error)).join("")));
    hud(colY, 500, 300, win(t, T.when, 1e9, 0.4), { ax: -50, ay: 0 });
    hud(colN, 1420, 300, win(t, T.when + 0.15, 1e9, 0.4), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
