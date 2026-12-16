// s02 "What you need first": one tool, sorting by a key (callback to the Sorting film's cards on the veranda).
// The four hook requests hang in rows over the lane; row 1 (nearest the lane) is "first". Sorted by start (code:
// 8–12, 9–10, 10–11, 11–12), then re-sorted by end (code: 9–10, 10–11, 8–12, 11–12): 8–12 slides back to third.
// The front of the list glows; the tool card "Sort by a key" drops into Tara's satchel.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, card2, mono, cap, moodOf, satchelHtml } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -11 });
  const L = lane(W, { h0: 8, h1: 12, HW: 2.4, z: 0 });
  const R = D.hook.reqs, key = (iv) => iv.join("-");
  const rS = Object.fromEntries(D.tools.by_start.map((iv, i) => [key(iv), i])), rE = Object.fromEntries(D.tools.by_end.map((iv, i) => [key(iv), i]));
  const st = R.map(() => stone(W));
  const ranks = [0, 1, 2, 3].map((i) => pill(W, String(i + 1), { font: "mono", size: 48, weight: 700, color: P.ink3 }));
  const tara = mkTara(W, { lantern: false });
  const top = card2(W), bag = card2(W), note = card2(W);
  const tCards = c("cards", 3), tKey = c("key", 8), tStart = c("start", 14), tEnd = c("end", 17), tSlide = c("slide", 19), tFront = c("front", 23);
  const rowY = (r) => L.top + 1.05 + r * 0.9;
  const cam = camRig([
    { t: 0, pos: [0.5, 3.6, 15.6], look: [0, 2.5, 0] },
    { t: 0.1, pos: [-0.4, 3.5, 14.8], look: [-0.3, 2.5, 0], d: 7 },
    { t: tEnd - 0.4, pos: [0.4, 3.4, 13.8], look: [0.3, 2.6, 0], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 0.12);
    ft.set(t, { lamp });
    L.set(t, { open: 8, openK: 1, refDist: 13 });
    const toEnd = ramp(t, tEnd, 1.1, E.inOut);
    R.forEach((iv, i) => {
      const a = rS[key(iv)], b = rE[key(iv)], mover = a !== b && iv[0] === 8;
      const r = mover ? lerp(a, b, ramp(t, tSlide - 0.2, 1.2, E.inOut)) : lerp(a, b, toEnd);
      const show = ramp(t, 0.1 + 0.15 * i, 0.5, E.outBack);
      const front = t >= tFront && b === 0;
      const role = front ? "cmp" : mover && t >= tSlide - 0.2 && t < tFront ? "amber" : "wait";
      st[i].set({ L, s: iv[0], e: iv[1], y: rowY(r) + (1 - show) * 1.6, z: -0.15, role, fade: show > 0.01 ? 1 : 0, refDist: 13, pop: front ? 1 + 0.05 * Math.sin(t * 6) : 1 });
    });
    ranks.forEach((el, r) => pin(W, el, [L.X(8) - 1.0, rowY(r) + 0.25, -0.15], win(t, tStart, 1e9, 0.3), { refDist: 13 }));
    tara.set({ x: -5.0, z: 1.8, scale: 1.6, fade: 1, glow: 0.2, refDist: 9, nameOp: 0, hop: 0.06 * Math.abs(Math.sin(t * 6)) * win(t, tFront, tFront + 1.6, 0.2) });
    note.set(`${cap("remember", P.ink3, 30)}<div style="font-size:48px;font-weight:650">${mono("Sorting", P.coralInk, 52)}: cards on the veranda</div>`, 960, 160, win(t, tCards, tKey - 0.2, 0.3), { edge: P.rule });
    const k = t >= tEnd ? "end" : "start";
    top.set(`<div style="font-size:54px;font-weight:650">sort key: ${mono(k, k === "end" ? P.coralInk : P.ink, 60)}</div>`, 960, 160, win(t, tKey, 1e9, 0.3), { edge: k === "end" ? P.coral : P.rule });
    bag.set(satchelHtml(P, ramp(t, tFront + 0.6, 0.5)), 60, 600, win(t, tFront + 0.3, 1e9, 0.4), { ax: 0, ay: -50, edge: P.amber, pad: "14px 30px", scale: lerp(0.9, 1, ramp(t, tFront + 0.3, 0.6, E.outBack)) });
  }
  return { W, frame: frame_ };
}
