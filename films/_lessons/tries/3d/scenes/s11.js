// s11 "Recap and your turn": night on the signpost trail, every lantern warm. Three recap lines and Tara's two tool
// cards. Self-test (conceptQuiz[0], code selftest): insert cat, then car, into an empty trie; how many nodes counting the
// root? Held pause, then root, c, a, t, r appear one by one on a Stage board: 5. End card hands over to Insert words.
import { E, ramp, win, lerp, clamp, camRig, studio, tile, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, trail, board, moodOf, card2, mono, cap, ringSvg, eyebrow40, satchelHtml, dark } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const fo = forest(W, { seed: 29, noTufts: [-4.2, 4.2, 1.4, 9.4] });
  const T = trail(W, D.insert.layout, { SX: 3.2, SZ: 2.4, z0: -9.0 });
  const ST = D.selftest, S = trail(W, ST.layout, { SX: 2.4, SZ: 1.55, z0: 2.4, cx: 0.9 });
  const wt = ST.words.map((w) => tile(W, w, { w: 1.6, h: 0.7, d: 0.3, font: "mono", size: 54, weight: 700 }));
  const bd = board(W);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const recap = card2(W), tools = card2(W), test = card2(W), ans = card2(W), endc = card2(W);
  const tTest = c("test", 20), tPause = c("pause", 25), tPauseEnd = c("pauseEnd", 27), tAns = c("ans", 30), tTurn = c("turn", 36);
  // cat's path is built as the question is asked; only r (the answer's crux) waits for the reveal
  const tN = ST.order.map((_, i) => (i < 4 ? tTest + 0.7 + i * 0.4 : c("n" + i, tAns + 3.6)));
  const cam = camRig([
    { t: 0, pos: [0.2, 6.5, 15.5], look: [0.2, 0.6, -3.5] },
    { t: 0.3, pos: [0.2, 7.0, 16.5], look: [0.2, 0.5, -3.5], d: 6 },
    { t: tTest - 0.6, pos: [0.2, 11.0, 14.2], look: [0.2, 0, 4.6], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 1.0, { bloom: 0.55 });
    fo.set(t, { fireflies: 1 });
    T.set(t, { mode: 0, refDist: 12, lit: () => 1, letterOp: () => 1 - ramp(t, tTest - 0.8, 0.5) });
    bd.set({ x0: -4.0, x1: 4.0, z0: 1.4, z1: 8.4, fade: ramp(t, tTest - 0.6, 0.8, E.out) });
    const nk = (id) => { const i = ST.order.indexOf(id); return i >= 0 && t >= tN[i] ? ramp(t, tN[i], 0.5, E.outBack) : 0; };
    S.set(t, {
      mode: 1, refDist: 12,
      show: (id) => nk(id),
      role: (id) => (nk(id) > 0 ? (id === ST.order[ST.order.length - 1] && t >= tN[4] && t < tN[4] + 0.8 ? "changed" : t >= tAns ? "found" : null) : null),
      edge: () => "live",
      text: (id) => String(ST.order.indexOf(id) + 1),
    });
    wt.forEach((tl, i) => tl.set({ x: -2.6, z: 2.6 + i * 1.1, fade: ramp(t, tTest + 0.4 + i * 0.5, 0.5, E.outBack), tint: P.coral, tintK: 1, color: "#FFFFFF", refDist: 12 }));
    tara.set({ x: -5.2, z: 4.8, scale: 1.5, fade: 1, glow: 0.8, refDist: 9, nameOp: win(t, tTest - 0.3, tPause, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tTest, tPause - 0.2, 0.2) });
    arjun.set({ x: 5.2, z: 4.8, face: -1, scale: 1.5, fade: 1, glow: 0.8, refDist: 9, nameOp: 0 });
    const lines = [["l1", `each word: a ${mono("path of letters", P.teal, 46)}`], ["l2", "same start, same road"], ["l3", `a ${mono("ring", P.amberInk, 46)} marks a real word`]];
    recap.set(lines.filter(([kk]) => t >= c(kk, 5)).map(([kk, s], i) => `<div style="font-size:48px;font-weight:650;text-align:left;padding:6px 0;opacity:${ramp(t, c(kk, 5 + 3 * i), 0.4).toFixed(2)}">${mono(String(i + 1), P.coral, 48)}&nbsp; ${s}</div>`).join("")
      + (t >= c("l4", 14) ? `<div style="font-size:46px;font-weight:650;text-align:left;padding-top:8px;opacity:${ramp(t, c("l4", 14), 0.4).toFixed(2)};color:${P.ink2}">reach a prefix: ${mono("1 step", P.coralInk, 46)} per letter</div>` : ""),
      960, 130, win(t, c("l1", 5) - 0.2, tTest - 0.5, 0.4), { pad: "18px 40px", ay: 0 });
    tools.set(satchelHtml(P), 70, 880, win(t, c("learned", 3), tTest - 0.5, 0.3), { ax: 0, ay: -50, edge: P.amber, pad: "14px 30px" });
    const answered = t >= tAns, hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
    test.set(`<div style="font-size:52px;font-weight:700;white-space:nowrap">${t >= tPause && !answered ? ringSvg(P, hold) : ""}insert ${mono("cat", P.coralInk, 58)}, then ${mono("car", P.coralInk, 58)}: how many nodes?</div>`,
      960, 165, win(t, tTest, tAns - 0.2, 0.3), { edge: P.coral });
    ans.set(`<div style="font-size:52px;font-weight:700;white-space:nowrap">root, ${mono("c", P.ink, 56)}, ${mono("a", P.ink, 56)} shared, ${mono("t", P.ink, 56)}, ${mono("r", P.ink, 56)} → ${mono(String(ST.nodes), P.foundInk, 64)} <span style="color:${P.foundInk}">nodes</span></div>`,
      960, 165, win(t, tAns, tTurn - 0.3, 0.3), { edge: P.found, pad: "16px 34px" });
    endc.set(`<div style="font-family:Fraunces,Georgia,serif;font-size:104px;font-weight:600;color:${P.ink};line-height:1.05">Your turn</div>
      <div style="font-size:48px;color:${P.ink2};margin:10px 0 22px">Step through it yourself</div>
      <div style="display:inline-block;padding:16px 40px;border-radius:999px;background:${P.coral};color:#fff;font-size:48px;font-weight:700">▶ Insert words</div>`,
      960, 540, win(t, tTurn, 1e9, 0.5), { pad: "40px 80px", scale: lerp(0.94, 1, ramp(t, tTurn, 0.7, E.outBack)) });
  }
  return { W, frame: frame_ };
}
