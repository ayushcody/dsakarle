// s05 "Name it: greedy": the request stones on a small lane (1 to 4, the Stage preset) fold into the lesson page's picture,
// the "intervals" row sorted by end: 1–2, 2–3, 1–3, 3–4 (lesson shape.scene). The page's own callouts land on their words:
// "ends first, so keep it" (cell 0, found), "starts before 3: overlap" (cell 2, compare), "next one to judge" (pointer i).
// The term "greedy choice" docks at the top; "last end" in amber on the right.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tile, pointer, pill, pin, text } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, dropY, card2, mono, cap, moodOf, COL } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, C = COL(W), cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -12 });
  const L = lane(W, { h0: 1, h1: 4, HW: 1.9, z: -3.2 });
  const cells = D.name.cells, callouts = D.name.callouts;
  const parse = (s) => s.split("–").map(Number);
  const IV = cells.map(parse);
  const st = IV.map(() => stone(W, { size: 44 }));
  const tiles = cells.map((s) => tile(W, s, { w: 2.1, h: 1.15, d: 0.55, size: 76 }));
  const ip = pointer(W, "i", P.coral, { flat: true, size: 56 });
  const label = pill(W, "intervals", { size: 44, weight: 650, color: P.ink3 });
  const co = callouts.map((s, i) => pill(W, s, { size: 46, weight: 700, color: i === 0 ? P.foundInk : P.coralInk }));
  const top = card2(W), right = card2(W);
  const tGreedy = c("greedy", 1.5), tChoice = c("choice", 5), tRow = c("row", 10), tKeep = c("keep", 14), tLast = c("last", 17), tOver = c("over", 21), tI = c("i", 24);
  const X = (i) => (i - 1.5) * 2.45, TZ = 1.4;
  const rowY = (r) => L.top + 0.55 + r * 0.5;
  const cam = camRig([
    { t: 0, pos: [0, 5.2, 14.5], look: [0, 1.6, -2.4] },
    { t: 0.1, pos: [0.3, 5.0, 13.6], look: [0, 1.5, -2.2], d: 6 },
    { t: tRow - 0.3, pos: [0, 4.6, 11.8], look: [0, 0.9, 0.2], d: 2.2 },
    { t: tOver - 0.4, pos: [0.5, 4.4, 11.6], look: [0.4, 0.8, 0.4], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 0.25);
    ft.set(t, { lamp });
    L.set(t, { open: t >= tLast ? 3 : 1, openK: 1, refDist: 13, labelOp: 1 - ramp(t, tRow, 0.5) });
    const fold = ramp(t, tRow, 1.0, E.inOut);
    IV.forEach((iv, i) => {
      // on the lane: rows in sorted order; keep 1–2 and 2–3 drop in when the callouts name them
      const kept = (i === 0 && t >= tKeep) || (i === 1 && t >= tLast);
      const role = kept ? "keep" : i === 2 && t >= tOver ? "cmp" : "wait";
      const y = kept ? dropY(t, i === 0 ? tKeep : tLast, rowY(i), L.top) : rowY(i);
      st[i].set({ L, s: iv[0], e: iv[1], y, z: -3.2, role, fade: ramp(t, 0.1 + i * 0.12, 0.4), refDist: 13, h: 0.4, labelOp: 1 - fold * 0.0 });
      // the page's row
      const mk = (i === 0 && t >= tKeep) || (i === 1 && t >= tLast) ? "found" : i === 2 && t >= tOver ? "compare" : null;
      const tint = mk === "found" ? P.found : mk === "compare" ? P.coral : (theme === "dark" ? "#E9DFC9" : "#F1E8D4");
      const rise = ramp(t, tRow + 0.15 * i, 0.7, E.outBack);
      tiles[i].set({ x: X(i), y: lerp(-1.3, 0, rise), z: TZ, fade: rise > 0.01 ? 1 : 0, tint, tintK: 1, color: mk ? "#FFFFFF" : "#1C1917", refDist: 12, lift: mk === "compare" ? 0.15 : 0 });
    });
    pin(W, label, [X(0), 1.75, TZ], win(t, tRow + 0.4, tKeep - 0.1, 0.3), { refDist: 12 });
    ip.set({ x: X(2), z: TZ + 1.0, fade: ramp(t, tI, 0.4), refDist: 12 });
    // the page's callouts
    pin(W, co[0], [X(0), 1.75, TZ], win(t, tKeep + 0.2, tI - 0.1, 0.3), { refDist: 12 });
    pin(W, co[1], [X(2), 1.9, TZ], win(t, tOver + 0.2, 1e9, 0.3), { refDist: 12 });
    pin(W, co[2], [X(2), 0.02, TZ + 2.1], win(t, tI + 0.2, 1e9, 0.3), { refDist: 12 });
    top.set(`<div style="font-size:52px;font-weight:650">${mono("greedy choice", P.coralInk, 56)}: best now, never undone</div>`, 960, 160, win(t, tChoice, tKeep - 0.2, 0.3), { edge: P.coral });
    right.set(`${cap("last end", P.amberInk, 32)}${mono(String(D.run.frames[6].last_end), P.ink, 96)}`, 1720, 330, win(t, tLast, 1e9, 0.3), { edge: P.amber, pad: "14px 40px" });
    if (t < tChoice) top.set(`<div style="font-size:56px;font-weight:700">a ${mono("greedy", P.coralInk, 60)} algorithm</div>`, 960, 160, win(t, tGreedy, tChoice - 0.1, 0.3), { edge: P.coral });
  }
  return { W, frame: frame_ };
}
