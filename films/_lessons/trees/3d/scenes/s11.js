// s11 "Recap and your turn": night; every lantern in the crew tree is lit. Three recap lines and Tara's two tool cards.
// Self-test (conceptQuiz[2]): a chain of five nodes, each with only a left child: how deep does the stack get? Held pause,
// then the five calls stack up as sticky notes: 5 (code/examples.json "selftest"). End card: the Depth-first track.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, notes, card2, mono, cap, ring, moodOf } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  const TR = btree(W, D.lvl_layout, { cx: 0, top: 7.6, dy: 1.6, span: 8.0, z: -1.5, R: 0.52 });
  const N = D.selftest, chain = [...Array(N)].map((_, i) => ({ v: "", d: i, p: 0, parent: i ? i - 1 : null, side: "left" }));
  const CH = btree(W, chain, { R: 0.38, size: 40 });
  const ST = notes(W, N, { w: 2.0, h: 0.5, size: 44 });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const recap = card2(W), tools = card2(W), test = card2(W), ans = card2(W), endc = card2(W);
  const tTest = c("test", 18), tPause = c("pause", 24), tPauseEnd = c("pauseEnd", 26), tAns = c("ans", 29), tWaits = c("waits", 30), tTurn = c("turn", 38);
  const cam = camRig([
    { t: 0, pos: [4, 4.0, 17.5], look: [0, 4.2, -1.5] },
    { t: 0.3, pos: [1.5, 3.8, 16.0], look: [0, 3.8, -1.0], d: 5 },
    { t: tTest - 0.6, pos: [-1.6, 2.6, 12.0], look: [-1.6, 2.0, 1.2], d: 2.0 },
    { t: tAns - 0.3, pos: [-0.8, 2.6, 12.6], look: [-0.8, 1.9, 1.2], d: 2.0 },
    { t: tTurn - 0.3, pos: [0, 4.0, 16.0], look: [0, 4.0, -1.0], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 1.0, { bloom: 0.5, warm: 0.6 });
    fo.set(t, { fireflies: 1 });
    const showQ = win(t, tTest, tTurn - 0.3, 0.4);
    // the lit tree drops below the recap card while it reads, and steps out for the self-test so nothing clips the cards
    const low = win(t, c("l1", 3) - 0.6, tTest, 0.6, E.inOut);
    TR.set(t, { mode: "lantern", ropes: 1, ropeTop: 10.2, refDist: 14, fade: 1 - showQ, posOf: (i) => { const [x, y, z] = TR.pos(i); return [x, y - 1.9 * low, z]; }, lit: (i) => 0.7 + 0.3 * Math.sin(t * 1.4 + i) });
    tara.set({ x: lerp(-3.8, -5.05, showQ), z: 2.4, scale: 1.5, fade: 1, glow: 0.6, refDist: 9, nameOp: win(t, tTest - 0.3, tPause, 0.3), hop: 0.07 * Math.abs(Math.sin(t * 7)) * win(t, tTest, tPause - 0.2, 0.2) });
    arjun.set({ x: 4.6, z: 2.4, face: -1, scale: 1.5, fade: 1 - showQ, glow: 0.6, refDist: 9, nameOp: 0 });
    // the self-test: a chain of five (left children only) and its stack of calls
    CH.set(t, { mode: "diagram", refDist: 11, fade: showQ, labelOp: () => 0, posOf: (i) => [-1.4 - i * 0.62, 3.5 - i * 0.7, 1.4], nodeOp: (i) => ramp(t, tTest + 0.4 + i * 0.2, 0.3),
      role: (i) => (t >= tAns + 0.3 + i * 0.35 ? (t >= tWaits ? "found" : "focus") : "visited") });
    const items = [...Array(N)].map((_, i) => `call ${i + 1}`).filter((_, i) => t >= tAns + 0.3 + i * 0.35);
    ST.set(t, { items, x: 1.4, y: 0.2, z: 1.4, refDist: 11, fade: showQ, k: (i) => ramp(t, tAns + 0.3 + i * 0.35, 0.35, E.outBack), capText: items.length ? `stack · ${items.length} deep` : "stack", capOp: t >= tAns ? 1 : 0 });
    // recap: three lines (top), the two tool cards (left)
    const lines = [["l1", "You hold only the root."], ["l2", "Depth first: recursion, one branch down."], ["l3", "Level by level: a queue, row by row."]];
    recap.set(lines.map(([k, s], i) => `<div style="font-size:46px;font-weight:650;text-align:left;padding:6px 0;opacity:${ramp(t, c(k, 3 + 3 * i), 0.4).toFixed(2)}">${mono(String(i + 1), P.coral, 46)}&nbsp; ${s}</div>`).join(""),
      960, 130, win(t, c("l1", 3) - 0.2, tTest - 0.5, 0.4), { pad: "18px 40px", ay: 0 });
    tools.set(`${cap("Tara's satchel", P.ink3, 40)}<div style="font-size:44px;font-weight:650;text-align:left;margin-top:6px">${mono("1", P.coral, 44)} Recursion</div><div style="font-size:44px;font-weight:650;text-align:left">${mono("2", P.coral, 44)} Queue</div>`,
      70, 880, win(t, c("learned", 2), tTest - 0.5, 0.3), { ax: 0, ay: -50, edge: P.amber, pad: "14px 30px" });
    const answered = t >= tAns, hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
    test.set(`<div style="font-size:50px;font-weight:700">${t >= tPause && !answered ? ring(P, hold) : ""}A chain of ${mono(String(N), P.coralInk, 58)}: how deep is the stack?</div>`,
      960, 175, showQ, { edge: answered ? P.found : P.coral });
    ans.set(`<div style="font-size:54px;font-weight:700;color:${P.foundInk}">${mono(String(N), P.foundInk, 72)} deep · all waiting at once</div>`, 960, 965, win(t, tWaits, tTurn - 0.3, 0.3), { edge: P.found });
    endc.set(`<div style="font-family:Fraunces,Georgia,serif;font-size:104px;font-weight:600;color:${P.ink};line-height:1.05">Your turn</div>
      <div style="font-size:46px;color:${P.ink2};margin:10px 0 22px">Step through it yourself</div>
      <div style="display:inline-block;padding:16px 40px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">▶ Depth-first: pre / in / post</div>`,
      960, 560, win(t, tTurn, 1e9, 0.5), { pad: "40px 80px", scale: lerp(0.94, 1, ramp(t, tTurn, 0.7, E.outBack)) });
  }
  return { W, frame: frame_ };
}
