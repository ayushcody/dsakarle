// s07 "What it costs" (slow vs smart): every node is entered once → the six-node Depth-first tree takes 6 visits;
// 1,000 nodes, 1,000 visits: O(n). Then the call stack: a balanced tree of 1,023 nodes is 10 levels tall (10 notes),
// the same nodes as one chain are 1,023 tall (a tower that runs out of frame): O(h). Level order's queue holds one row.
// All figures from code/examples.json "cost".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, tile } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, card2, mono, cap, moodOf, dark, pin } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  const C = D.cost;
  const T6 = btree(W, D.dfs_layout, { cx: -0.6, top: 3.9, dy: 1.5, span: 7.2, z: 0, R: 0.6, size: 68 });
  // the balanced tree (4 drawn levels of the 10) and the chain
  const bal = []; for (let d = 0; d < 4; d++) for (let p = 0; p < 2 ** d; p++) bal.push({ v: "", d, p, parent: d ? bal.findIndex((n) => n.d === d - 1 && n.p === p >> 1) : null, side: p % 2 ? "right" : "left" });
  const BT = btree(W, bal, { cx: -4.2, top: 5.0, dy: 1.15, span: 6.0, z: 0, R: 0.3, size: 40 });
  const chain = [...Array(9)].map((_, i) => ({ v: "", d: i, p: 0, parent: i ? i - 1 : null, side: "left" }));
  const CH = btree(W, chain, { R: 0.3, size: 40 });
  const chainPos = (i) => [1.3 + i * 0.42, 5.0 - i * 0.6, 0];
  // stack towers: 10 notes beside the balanced tree, a runaway tower beside the chain
  const towerB = [...Array(C.levels)].map(() => tile(W, null, { w: 0.9, h: 0.26, d: 0.1 }));
  const towerC = [...Array(26)].map(() => tile(W, null, { w: 0.9, h: 0.26, d: 0.1 }));
  const visits = card2(W), balC = card2(W), chC = card2(W), bottom = card2(W);
  const rowP = pill(W, "queue: one whole row", { size: 44, color: P.amberInk });
  const tOnce = c("once", 3), tSix = c("six", 6), tThousand = c("thousand", 8), tOn = c("on", 10);
  const tMem = c("mem", 13), tBal = c("bal", 16), tTen = c("ten", 19), tChain = c("chain", 22), tTall = c("tall", 24), tOh = c("oh", 27), tLevel = c("level", 29);
  const cam = camRig([
    { t: 0, pos: [0.4, 3.0, 13.0], look: [0.4, 2.6, 0] },
    { t: tMem - 0.5, pos: [0.0, 3.4, 15.2], look: [0.0, 3.0, 0], d: 2.4 },
  ]);
  const order = D.dfs_result.map((v) => D.dfs_layout.findIndex((n) => n.v === v));

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.75);
    fo.set(t, {});
    // part 1: six visits, one per node, in pre-order
    const out1 = ramp(t, tMem - 0.6, 0.6);
    const visitT = (i) => tOnce + 0.2 + order.indexOf(i) * Math.max(0.35, (tSix - tOnce) / 6);
    T6.set(t, { mode: "diagram", refDist: 12, fade: (1 - out1) * ramp(t, 0.1, 0.5), role: (i) => (t >= visitT(i) ? "found" : null), scale: (i) => 1 + 0.12 * Math.sin(Math.PI * clamp((t - visitT(i)) / 0.4)) });
    const nv = order.filter((i) => t >= visitT(i)).length;
    visits.set(`${cap("visits", P.ink3, 40)}${mono(String(nv), P.foundInk, 88)}${t >= tThousand ? `<div style="font-size:44px;font-weight:650;margin-top:6px">${mono("1,000", P.ink, 50)} nodes</div><div style="font-size:44px;font-weight:650">→ ${mono("1,000", P.foundInk, 50)}</div>` : ""}`,
      1600, 440, win(t, tOnce, tMem - 0.4, 0.3) * (1 - out1), { edge: P.found, pad: "14px 30px" });
    // part 2: balanced vs chain, and their call stacks
    const in2 = ramp(t, tBal - 0.3, 0.7);
    BT.set(t, { mode: "diagram", refDist: 14, fade: in2, labelOp: () => 0, nodeOp: (i) => ramp(t, tBal + bal[i].d * 0.2, 0.4), linkK: (i) => ramp(t, tBal + bal[i].d * 0.2, 0.4), role: (i) => (t >= tLevel && bal[i].d === 3 ? "changed" : null) });
    const chK = ramp(t, tChain - 0.2, 0.6);
    CH.set(t, { mode: "diagram", refDist: 14, fade: chK, labelOp: () => 0, posOf: chainPos, nodeOp: (i) => ramp(t, tChain + i * 0.12, 0.3), linkK: (i) => ramp(t, tChain + i * 0.12, 0.3) });
    towerB.forEach((tl, i) => { const k = ramp(t, tTen - 0.6 + i * 0.12, 0.35, E.outBack); tl.set({ x: -0.6, y: 0.3 * i, z: 0.6, lift: 0.6 * (1 - k), fade: k > 0.01 ? clamp(k * 1.5) : 0, tint: P.amber, tintK: 0.6 }); });
    towerC.forEach((tl, i) => { const k = ramp(t, tTall - 0.8 + i * 0.06, 0.3, E.outBack); tl.set({ x: 5.9, y: 0.3 * i, z: 0.6, lift: 0.6 * (1 - k), fade: k > 0.01 ? clamp(k * 1.5) : 0, tint: P.error, tintK: 0.45 }); });
    balC.set(`${cap(`balanced · ${C.n.toLocaleString("en-US")} nodes`, P.ink3, 40)}${mono(String(C.levels), P.foundInk, 88)} <span style="font-size:46px;font-weight:650">tall</span>`,
      520, 900, win(t, tTen, 1e9, 0.3), { edge: P.found, pad: "12px 30px" });
    chC.set(`${cap(`one chain · ${C.n.toLocaleString("en-US")} nodes`, P.ink3, 40)}${mono(C.n.toLocaleString("en-US"), P.error, 88)} <span style="font-size:46px;font-weight:650">tall</span>`,
      1400, 900, win(t, tTall, 1e9, 0.3), { edge: P.error, pad: "12px 30px" });
    const btm = t < tMem ? `${mono("O(n)", P.coralInk, 64)} <span style="font-size:50px;font-weight:650">time: each node once</span>` : `${mono("O(h)", P.coralInk, 64)} <span style="font-size:50px;font-weight:650">space: as deep as it's tall</span>`;
    bottom.set(btm, 960, 175, win(t, tOn, tMem - 0.3, 0.3) + win(t, tOh, 1e9, 0.3), { edge: P.coral });
    const [bx, by] = BT.pos(bal.findIndex((n) => n.d === 3 && n.p === 4));
    pin(W, rowP, [-7.3, by + 0.7, 0.2], win(t, tLevel, 1e9, 0.3), { refDist: 14, ax: 0 });
  }
  return { W, frame: frame_ };
}
