// s03 "Whatever frees you soonest" (the idea, in the world): the four hook requests, sorted by end (code: 9–10, 10–11,
// 8–12, 11–12). Arjun's question: which one frees the hall soonest? Each yes drops into the lane (found green) and the
// sunlit open strip moves to its end; 8–12 clashes (error red) and lifts away. Three meetings (code), against one.
// The click line lands: "Take what frees you soonest. Never look back."
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, dust, dropY, card2, mono, cap, moodOf } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -11 });
  const L = lane(W, { h0: 8, h1: 12, HW: 2.4, z: 0 });
  const R = D.tools.by_end, keepSet = new Set(D.hook.end_first.map((iv) => iv.join("-")));
  const st = R.map(() => stone(W)), dd = R.map(() => dust(W));
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const top = card2(W), counter = card2(W);
  const tQ = c("q", 3), tFirst = c("e10", 6), tYes = [c("yes0", 9), c("yes1", 15), null, c("yes2", 19)];
  const tFocus = [tFirst, c("f1", 14), c("f2", 16.5), c("f3", 18.5)], tClash = c("clash", 17), tThree = c("three", 20), tClick = c("click", 24), tArjun = c("arjun", 11);
  const DEC = [tYes[0], tYes[1], tClash, tYes[3]];
  const rowY = (r) => L.top + 1.05 + r * 0.9;
  const cam = camRig([
    { t: 0, pos: [0.6, 3.5, 14.6], look: [0.2, 2.5, 0] },
    { t: 0.1, pos: [0, 3.4, 15.2], look: [0, 2.4, 0], d: 4 },
    { t: tArjun - 0.4, pos: [2.6, 2.8, 12.4], look: [2.4, 1.9, 0.6], d: 1.8 },
    { t: tFocus[1] - 0.6, pos: [0, 3.4, 15.0], look: [0, 2.3, 0], d: 1.8 },
    { t: tClick - 0.4, pos: [0, 4.2, 16.5], look: [0, 2.2, -0.5], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 0.18);
    ft.set(t, { lamp });
    let le = 8, kept = 0;
    R.forEach((iv, i) => {
      const keep = keepSet.has(iv.join("-"));
      let y = rowY(i) + (1 - ramp(t, 0.05 + 0.1 * i, 0.5, E.outBack)) * 1.4, z = -0.15, role = "wait", fade = 1;
      if (t >= tFocus[i]) role = "cmp";
      if (t >= DEC[i]) {
        if (keep) { role = "keep"; y = dropY(t, DEC[i], rowY(i), L.top); z = 0; if (t >= DEC[i] + 0.45) { le = iv[1]; kept++; } }
        else { role = "drop"; const q = ramp(t, DEC[i] + 0.6, 0.8, E.inOut); y = rowY(i) + 0.9 * q; z = -0.15 - 0.8 * q; if (q > 0.98) role = "gone"; }
      }
      st[i].set({ L, s: iv[0], e: iv[1], y, z, role, fade, refDist: 13, pop: role === "cmp" ? 1 + 0.05 * Math.sin(t * 6) : 1 });
      dd[i].set({ x: (L.X(iv[0]) + L.X(iv[1])) / 2, y: L.top, k: keep ? (t - DEC[i] - 0.45) / 0.8 : 0, r: 2.0, sx: 1.4 });
    });
    L.set(t, { open: le, openK: 1, refDist: 13 });
    tara.set({ x: -6.0, z: 1.6, scale: 1.6, fade: 1, glow: 0.2, refDist: 9, nameOp: win(t, c("tara", 8) - 0.3, c("tara", 8) + 3, 0.3), hop: 0.06 * Math.abs(Math.sin(t * 7)) * win(t, tThree, tThree + 1.5, 0.2) });
    arjun.set({ x: 6.0, z: 1.6, face: -1, scale: 1.65, fade: 1, glow: 0.2, refDist: 9, nameOp: win(t, 0.4, tFocus[1], 0.3), hop: 0.06 * Math.abs(Math.sin(t * 6)) * win(t, tArjun, tArjun + 2.4, 0.2) });
    if (t < tClick - 0.2) top.set(`<div style="font-size:52px;font-weight:650">which one ${mono("frees the hall", P.coralInk, 54)} soonest?</div>`, 960, 160, win(t, tQ, tClick - 0.3, 0.3), { edge: P.coral });
    else top.set(`<div style="font-family:Fraunces,Georgia,serif;font-size:62px;font-weight:600">Take what frees you soonest. <span style="color:${P.coralInk}">Never look back.</span></div>`, 960, 165, ramp(t, tClick, 0.5), { edge: P.coral, pad: "18px 44px" });
    counter.set(`${cap("meetings", P.ink3)}${mono(String(kept), kept === 3 && t >= tThree ? P.foundInk : P.ink, 110)}<div style="font-size:44px;font-weight:650;color:${P.ink2}">start-first gave ${mono(String(D.hook.start_first.length), P.error, 50)}</div>`,
      1690, 360, win(t, tYes[0] + 0.3, 1e9, 0.3), { edge: t >= tThree ? P.found : P.rule, pad: "14px 30px" });
  }
  return { W, frame: frame_ };
}
