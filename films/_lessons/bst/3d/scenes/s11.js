// s11 "Recap and your turn": night in the door garden, every lantern warm. Three recap lines and Tara's two tool cards.
// Self-test on the Stage's Search tree (8 3 10 1 6 14 4 7 13): how many compares to find 13? Held pause, then the path
// 8 -> 10 -> 14 -> 13 lights up: 4 compares (code selftest). End card hands over to the Stage's Search track.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, doorTree, card2, mono, cap, ring, moodOf, satchelHtml } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: -1, seed: 29 });
  const S = D.search, ST = D.selftest, T = doorTree(W, S.nodes, { SX: 1.5, SZ: 1.8, z0: -2.7 });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const recap = card2(W), tools = card2(W), test = card2(W), ans = card2(W), endc = card2(W);
  const tTest = c("test", 20), tPause = c("pause", 25), tPauseEnd = c("pauseEnd", 27), tAns = c("ans", 30), tTurn = c("turn", 36);
  const tP = ST.path.map((_, i) => c("p" + i, tAns + 0.6 + i * 0.7));
  const cam = camRig([
    { t: 0, pos: [0.2, 12.5, 14.5], look: [0.2, 0.4, -2.6] },
    { t: 0.3, pos: [0.2, 13.0, 15.0], look: [0.2, 0.2, -2.6], d: 6 },
    { t: tTest - 0.6, pos: [-1.0, 10.5, 13.0], look: [-0.6, 0.4, 0.2], d: 2.0 },
    { t: tAns - 0.4, pos: [0.6, 18.0, 8.4], look: [0.6, 0, 0], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 1.0, { bloom: 0.55 });
    gd.set(t, { lantern: lan });
    const nodeK = ramp(t, tTest - 0.4, 1.0, E.inOut);
    const k = (v) => { const i = ST.path.indexOf(v); return i >= 0 && t >= tP[i]; };
    T.set(t, {
      node: nodeK, refDist: nodeK > 0.5 ? 16 : 12, labelOp: 1,
      role: (v) => (k(v) ? (v === ST.key ? "found" : "visited") : v === ST.key && t >= tTest && t < tAns ? "cmp" : "live"),
      edge: (v) => (k(v) ? "path" : "live"),
      lit: () => 1,
    });
    tara.set({ x: -4.6, z: 4.0, scale: 1.4, fade: 1, glow: 0.8, refDist: 10, nameOp: win(t, tTest - 0.3, tPause, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tTest, tPause - 0.2, 0.2) });
    arjun.set({ x: 5.0, z: 4.0, face: -1, scale: 1.4, fade: 1, glow: 0.8, refDist: 10, nameOp: 0 });
    const lines = [["l1", `${mono("smaller", P.teal, 46)} left, ${mono("bigger", P.indigo, 46)} right`], ["l2", "each compare closes a whole subtree"], ["l3", `one path: ${mono("O(h)", P.coralInk, 46)}, quick when balanced`]];
    recap.set(lines.map(([kk, s], i) => `<div style="font-size:46px;font-weight:650;text-align:left;padding:6px 0;opacity:${ramp(t, c(kk, 5 + 3 * i), 0.4).toFixed(2)}">${mono(String(i + 1), P.coral, 46)}&nbsp; ${s}</div>`).join(""),
      960, 120, win(t, c("l1", 5) - 0.2, tTest - 0.5, 0.4), { pad: "18px 40px", ay: 0 });
    tools.set(satchelHtml(P), 70, 880, win(t, c("learned", 3), tTest - 0.5, 0.3), { ax: 0, ay: -50, edge: P.amber, pad: "14px 30px" });
    const answered = t >= tAns, hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
    test.set(`<div style="font-size:52px;font-weight:700">${t >= tPause && !answered ? ring(P, hold) : ""}How many compares to find ${mono(String(ST.key), P.coralInk, 60)}?</div>`,
      960, 160, win(t, tTest, tTurn - 0.3, 0.3), { edge: answered ? P.found : P.coral });
    const pi = tP.reduce((m, tt, i) => (t >= tt ? i : m), -1);
    ans.set(`<div style="font-size:52px;white-space:nowrap">${ST.path.map((v, i) => `<span style="opacity:${i <= pi ? 1 : 0.2}">${mono(String(v), i === ST.path.length - 1 ? P.foundInk : P.ink, 60)}</span>`).join(`<span style="color:${P.ink3};font-size:40px"> → </span>`)}&nbsp;&nbsp;<span style="font-weight:700;color:${P.foundInk}">${mono(String(ST.compares), P.foundInk, 64)} compares</span></div>`,
      960, 885, win(t, tAns, tTurn - 0.3, 0.3), { edge: P.found, pad: "16px 34px" });
    endc.set(`<div style="font-family:Fraunces,Georgia,serif;font-size:104px;font-weight:600;color:${P.ink};line-height:1.05">Your turn</div>
      <div style="font-size:46px;color:${P.ink2};margin:10px 0 22px">Step through it yourself</div>
      <div style="display:inline-block;padding:16px 40px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">▶ Search</div>`,
      960, 540, win(t, tTurn, 1e9, 0.5), { pad: "40px 80px", scale: lerp(0.94, 1, ramp(t, tTurn, 0.7, E.outBack)) });
  }
  return { W, frame: frame_ };
}
