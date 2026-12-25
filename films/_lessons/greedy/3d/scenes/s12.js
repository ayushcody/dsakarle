// s12 "Recap and your turn": evening at the fort, lamps lit. Three recap lines and Tara's tool card. Self-test (code:
// selftest): five requests 1–3, 2–5, 3–4, 4–7, 6–8: how many fit? Held pause, then sorted by end they are decided on their
// words: 1–3 yes, 3–4 yes, 2–5 clashes, 4–7 yes, 6–8 clashes: 3 meetings. End card hands over to the Stage's Meetings track.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, dust, dropY, card2, mono, cap, ring, moodOf, satchelHtml } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -11 });
  const ST = D.selftest, L = lane(W, { h0: 1, h1: 8, HW: 1.3, z: 0 });
  const st = ST.reqs.map(() => stone(W)), dd = ST.reqs.map(() => dust(W));
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const recap = card2(W), tools = card2(W), test = card2(W), ans = card2(W), endc = card2(W);
  const tLearn = c("learned", 2), tTest = c("test", 18), tPause = c("pause", 22), tPauseEnd = c("pauseEnd", 24), tAns = c("ans", 27), tSorted = c("sorted", 28), tTurn = c("turn", 36);
  const tD = ST.order.map((_, i) => c("d" + i, tSorted + 1 + i * 1.4));
  const key = (iv) => iv.join("-");
  const sortedRow = Object.fromEntries(ST.order.map((iv, i) => [key(iv), i]));
  const rowY = (r) => L.top + 1.0 + r * 0.62;
  const cam = camRig([
    { t: 0, pos: [0, 4.4, 17.5], look: [0, 2.4, -2.0] },
    { t: 0.3, pos: [0.3, 4.6, 18.2], look: [0.2, 2.4, -2.0], d: 6 },
    { t: tTest - 0.6, pos: [-0.4, 3.6, 13.8], look: [-0.2, 2.3, 0], d: 2.0 },
    { t: tTurn - 0.3, pos: [0, 4.4, 17.0], look: [0, 2.6, -1.0], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 1.0, { bloom: 0.5 });
    ft.set(t, { lamp });
    let kept = 0;
    ST.reqs.forEach((iv, i) => {
      const s = sortedRow[key(iv)], k = ST.order.findIndex((q) => key(q) === key(iv)), keep = ST.keep[k];
      const show = ramp(t, tTest - 0.2 + 0.12 * i, 0.5, E.outBack);
      const r = lerp(i, s, ramp(t, tSorted, 0.9, E.inOut));
      let y = rowY(r) + (1 - show) * 1.4, z = -0.15, role = "wait", fade = show > 0.01 ? 1 : 0;
      if (t >= tD[k] - 0.5) role = "cmp";
      if (t >= tD[k]) {
        if (keep) { role = "keep"; y = dropY(t, tD[k], rowY(s), L.top); z = 0; if (t >= tD[k] + 0.45) kept++; }
        else { role = "drop"; const q = ramp(t, tD[k] + 0.6, 0.7); y = rowY(s) + 0.3 * q; if (q > 0.98) role = "gone"; }
      }
      st[i].set({ L, s: iv[0], e: iv[1], y, z, role, fade: fade * (1 - ramp(t, tTurn, 0.5) * 0.7), refDist: 13 });
      dd[i].set({ x: (L.X(iv[0]) + L.X(iv[1])) / 2, y: L.top, k: keep ? (t - tD[k] - 0.45) / 0.8 : 0, r: 1.8, sx: 1.3 });
    });
    L.set(t, { open: null, refDist: 13, fade: 1 });
    tara.set({ x: -6.8, z: 1.6, scale: 1.6, fade: 1, glow: lamp, refDist: 9, nameOp: win(t, tTest - 0.3, tPause, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tTest, tPause - 0.2, 0.2) });
    arjun.set({ x: 6.8, z: 1.6, face: -1, scale: 1.65, fade: 1, glow: lamp, refDist: 9, nameOp: 0 });
    const lines = [["l1", `sort by the right ${mono("key", P.coralInk, 48)}`], ["l2", `take what frees you ${mono("soonest", P.foundInk, 48)}`], ["l3", `keep a ${mono("proof", P.amberInk, 48)}: rules can fail`]];
    recap.set(`${cap("what Tara learned", P.ink3, 30)}` + lines.map(([kk, s], i) => `<div style="font-size:48px;font-weight:650;text-align:left;padding:6px 0;opacity:${(0.3 + 0.7 * ramp(t, c(kk, 5 + 3 * i), 0.4)).toFixed(2)}">${mono(String(i + 1), P.coral, 48)}&nbsp; ${s}</div>`).join(""),
      960, 130, win(t, 0.3, tTest - 0.5, 0.4), { pad: "18px 40px", ay: 0 });
    tools.set(satchelHtml(P), 60, 600, win(t, 0.5, tTest - 0.5, 0.3), { ax: 0, ay: -50, edge: P.amber, pad: "14px 30px" });
    const answered = t >= tAns, hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
    test.set(`<div style="font-size:54px;font-weight:700">${t >= tPause && !answered ? ring(P, hold) : ""}How many of these ${mono("fit", P.coralInk, 60)}?</div>`,
      960, 160, win(t, tTest, tTurn - 0.3, 0.3), { edge: answered ? P.found : P.coral });
    ans.set(`<div style="font-size:54px;font-weight:700;color:${P.foundInk}">${mono(String(kept), P.foundInk, 66)} ${kept === 1 ? "meeting" : "meetings"}</div>`,
      1720, 700, win(t, tD[0] + 0.4, tTurn - 0.3, 0.3), { edge: P.found, pad: "16px 34px" });
    endc.set(`<div style="font-family:Fraunces,Georgia,serif;font-size:104px;font-weight:600;color:${P.ink};line-height:1.05">Your turn</div>
      <div style="font-size:46px;color:${P.ink2};margin:10px 0 22px">Step through it yourself</div>
      <div style="display:inline-block;padding:16px 40px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">▶ Meetings: earliest end first</div>`,
      960, 540, win(t, tTurn, 1e9, 0.5), { pad: "40px 80px", scale: lerp(0.94, 1, ramp(t, tTurn, 0.7, E.outBack)) });
  }
  return { W, frame: frame_ };
}
