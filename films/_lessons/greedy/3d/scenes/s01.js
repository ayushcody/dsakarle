// s01 "One hall, four requests" (cold open): morning at the hill fort. The day lane runs 8 to 12 in front of the meeting
// hall; four request stones (lesson hook: 8–12, 9–10, 10–11, 11–12) hang over it, each on its words. Tara books the one
// that starts first: 8–12 drops in and fills the lane, the three short ones turn red and are turned away (code: 1 meeting).
// The question is left open under the title.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, dust, dropY, card2, mono, cap, moodOf, fmt } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -11 });
  const L = lane(W, { h0: 8, h1: 12, HW: 2.4, z: 0 });
  const R = D.hook.reqs, booked = D.hook.start_first[0];
  const st = R.map(() => stone(W)), dd = dust(W);
  const tara = mkTara(W, { lantern: false });
  const top = card2(W), counter = card2(W), title = tag(W, "", { size: 40 });
  const tR = [c("r1", 3), c("r2", 4.5), c("r3", 6), c("r4", 7.5)];
  const tTara = c("tara", 12), tBook = c("book", 16), tGone = c("gone", 18), tAway = c("away", 20), tOne = c("onem", 22), tQ = c("q", 24);
  const rowY = (r) => L.top + 1.05 + r * 0.9;
  const cam = camRig([
    { t: 0, pos: [-1.2, 3.2, 14.0], look: [-0.6, 2.2, -0.5] },
    { t: 0.1, pos: [-0.6, 3.4, 15.6], look: [-0.4, 2.15, 0], d: 6 },
    { t: tTara - 0.5, pos: [-2.4, 2.6, 12.0], look: [-1.4, 1.7, 0.4], d: 1.8 },
    { t: tBook - 0.3, pos: [0, 3.4, 14.6], look: [0, 1.9, 0], d: 1.8 },
    { t: tQ - 0.3, pos: [0, 5.2, 17.5], look: [0, 2.6, -1.5], d: 2.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 0.08);
    ft.set(t, { lamp });
    const bookedK = t >= tBook;
    L.set(t, { open: bookedK ? lerp(8, 12, ramp(t, tBook + 0.45, 0.8)) : 8, openK: ramp(t, 0.2, 0.6), refDist: 13 });
    R.forEach((iv, i) => {
      const isB = iv[0] === booked[0] && iv[1] === booked[1];
      // the stones arrive at once (the problem is on screen in the first second); each plate shows on its words
      const show = ramp(t, 0.15 + 0.22 * i, 0.55, E.outBack), lab = ramp(t, tR[i], 0.3);
      let y = rowY(i) + (1 - show) * 2.4, role = "wait", fade = show > 0.01 ? 1 : 0;
      if (isB) {
        if (t >= tTara) role = "cmp";
        if (bookedK) { role = "amber"; y = dropY(t, tBook, rowY(i), L.top); }
      } else if (t >= tAway) {
        role = "drop";
        const k = ramp(t, tAway + 0.5 + 0.15 * i, 0.9, E.inOut);
        y = rowY(i) + 0.8 * k; fade = 1 - 0.6 * k;
        if (k > 0.98) role = "gone";
      }
      st[i].set({ L, s: iv[0], e: iv[1], y, z: isB && bookedK ? 0 : -0.15, fade, role, refDist: 13, labelOp: lab, pop: isB && t >= tTara && !bookedK ? 1 + 0.05 * Math.sin(t * 6) : 1 });
    });
    dd.set({ x: L.X(10), y: L.top, z: 0, k: (t - tBook - 0.45) / 0.9, r: 3.2, sx: 1.6 });
    tara.set({ x: lerp(-8.5, -5.9, ramp(t, 0, 1.6, E.out)), z: 1.2, scale: 1.6, fade: 1, glow: 0.2, refDist: 9, nameOp: win(t, 0.8, tQ - 0.4, 0.3),
      hop: 0.07 * Math.abs(Math.sin(t * 8)) * (win(t, 0, 1.6, 0.2) + win(t, tTara, tTara + 1.6, 0.2)) });
    // counter: meetings booked
    counter.set(`${cap("meetings", P.ink3)}${mono(String(bookedK ? 1 : 0), t >= tOne ? P.error : P.ink, 110)}<div style="font-size:44px;font-weight:650;color:${P.ink2}">in ${mono(String(D.hook.hours), P.ink, 50)} hours</div>`,
      1700, 330, win(t, tBook + 0.4, tQ - 0.2, 0.3), { edge: t >= tOne ? P.error : P.rule, pad: "14px 34px" });
    top.set(`<div style="font-size:52px;font-weight:650">one hall · ${mono("one", P.coralInk, 56)} meeting at a time</div>`, 960, 160, win(t, c("one", 9), tTara - 0.2, 0.3), { edge: P.coral });
    text(title, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.76)" : "rgba(250,250,249,.86)"};padding:22px 56px 26px;border-radius:26px">
      <div style="font-size:40px;font-weight:650;color:${P.ink2}">Which request do you say yes to ${mono("first", P.coralInk, 44)}?</div>
      <div style="font-family:Fraunces,Georgia,serif;font-size:120px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};line-height:1.05">Greedy</div></div>`);
    hud(title, 960, 880, win(t, tQ, 1e9, 0.6), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, tQ, 1.6, E.out)) });
  }
  return { W, frame: frame_ };
}
