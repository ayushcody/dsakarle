// s11 "Spot it": the lesson's examples go to "reach for it" (Non-overlapping Intervals, Jump Game, Jump Game II);
// recognise.notWhen goes to "not this" (a pick that blocks a better one later: coins 1, 3, 4 -> dynamic programming;
// counting every way; no reason the pick is safe). Golden afternoon in the courtyard, the day's six stones in the lane.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, card2, mono, cap, moodOf } from "./world.js";
import D from "./data.js";

const YES = ["Non-overlapping Intervals", "Jump Game", "Jump Game II"];
const NO = [["a pick blocks a better one later", "like coins 1, 3, 4"], ["you must count every way", "recursion, dynamic programming"], ["you can't say why it's safe", "find the argument first"]];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -11 });
  const Y = D.day, L = lane(W, { h0: Y.h0, h1: Y.h1, HW: 1.05, z: -2.2 });
  const kept = Y.kept.map(() => stone(W, { size: 40 }));
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const rule = card2(W), yes = card2(W, { size: 40 }), no = card2(W, { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 3.4, 11.0], look: [0, 1.5, -2.5] },
    { t: 0.2, pos: [0.4, 3.6, 11.8], look: [0.2, 1.5, -2.5], d: DUR - 0.5 },
  ]);
  const yk = ["y1", "y2", "y3"], nk = ["n1", "n2", "n3"];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 0.75, { bloom: 0.45 });
    ft.set(t, { lamp });
    L.set(t, { open: null, refDist: 12, labelOp: 0 });
    Y.kept.forEach((iv, i) => kept[i].set({ L, s: iv[0], e: iv[1], y: L.top, z: -2.2, role: "keep", refDist: 12, h: 0.42, labelOp: 0, fade: ramp(t, 0.1 + 0.08 * i, 0.4) }));
    tara.set({ x: -0.55, z: 2.2, fade: 1, glow: lamp, scale: 1.35, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2)) });
    arjun.set({ x: 0.55, z: 2.2, face: -1, fade: 1, glow: lamp, scale: 1.4, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2 + 1)) });
    rule.set(`<div style="font-size:50px;font-weight:650">the ${mono("most", P.coralInk, 54)} or ${mono("fewest", P.coralInk, 54)} · one sort shows the pick</div>`, 960, 160, win(t, c("rule", 1.5), 1e9, 0.3), { edge: P.coral });
    const item = (html, k, col) => `<div style="margin-top:12px;padding:10px 24px;border-radius:14px;background:${P.sunken};border-left:8px solid ${col};text-align:left;opacity:${k.toFixed(2)};transform:translateY(${(30 * (1 - k)).toFixed(1)}px)">${html}</div>`;
    const ya = YES.map((_, i) => ramp(t, c(yk[i], 6 + i * 1.5), 0.5, E.outBack)), na = NO.map((_, i) => ramp(t, c(nk[i], 14 + i * 3), 0.5, E.outBack));
    yes.set(`${cap("✓ reach for it", P.foundInk, 34)}${YES.filter((_, i) => ya[i] > 0).map((s, i) => item(`<span style="font-size:46px;font-weight:650;color:${P.ink}">${s}</span>`, ya[i], P.found)).join("")}`,
      420, 640, win(t, c(yk[0], 6) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.found, style: "min-width:600px" });
    no.set(`${cap("✕ not this", P.error, 34)}${NO.filter((_, i) => na[i] > 0).map(([a, b], i) => item(`<div style="font-size:44px;font-weight:650;color:${P.ink}">${a}</div><div style="font-size:40px;color:${P.ink2}">→ ${b}</div>`, na[i], P.error)).join("")}`,
      1450, 640, win(t, c(nk[0], 14) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.error, style: "min-width:640px" });
  }
  return { W, frame: frame_ };
}
