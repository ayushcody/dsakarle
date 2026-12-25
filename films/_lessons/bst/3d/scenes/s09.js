// s09 "Three traps" (topic template.notes and examples, checked in code/examples.py traps):
// 1) Checking only the parent: [5, 4, 6, null, null, 3, 7]. Every parent check passes (green), but 3 sits in 5's right
//    subtree, where everything must be > 5; carrying the range (5, 6) down, 3 fails (red).
// 2) Sorted input 1 2 3 4 5 builds a chain, 5 levels deep; finding 5 checks every node (red). Balanced: 3 levels (green).
// 3) Cutting out a node with two children drops a whole side (red); the in-order successor fills the seat (green).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, doorTree, card2, mono, cap, moodOf, pad } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: -1, seed: 19 });
  const V = D.traps.validate, K = D.traps.skew, X = D.other.delete;
  const T1 = doorTree(W, V.nodes, { SX: 2.0, SZ: 2.2, z0: -2.2 });
  const T2 = doorTree(W, K.nodes, { SX: 1.5, SZ: 1.4, z0: -2.8, cx: -3.6 }), T2b = doorTree(W, K.bnodes, { SX: 1.5, SZ: 2.2, z0: -2.2, cx: 4.6 });
  const T3 = doorTree(W, X.nodes, { SX: 1.45, SZ: 1.8, z0: -2.7 });
  const rpad = pad(W, P.indigo), range = pill(W, "", { font: "mono", size: 50, color: P.error });
  const top = card2(W), bottom = card2(W), side = card2(W, { size: 40 });
  const t1 = c("t1", 1), tFine = c("fine", 4), tSub = c("sub", 7), tCarry = c("carry", 10), tFail = c("fail", 12);
  const t2 = c("t2", 15), tIns = c("ins", 17), tChain = c("chain", 21), tFind = c("find5", 23), tSelf = c("self", 26);
  const t3 = c("t3", 31), tCut = c("cutout", 33), tFall = c("falls", 35), tFix = c("instead", 37);
  const cam = camRig([
    { t: 0, pos: [0.6, 17.0, 8.6], look: [0.6, 0, 0] },
    { t: t2 - 0.6, pos: [0.4, 18.0, 8.4], look: [0.4, 0, 0], d: 1.6 },
    { t: t3 - 0.6, pos: [0, 18.0, 8.4], look: [0, 0, 0], d: 1.6 },
  ]);
  const red = theme === "dark" ? "#F07171" : P.error;

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.86, { bloom: 0.5 });
    gd.set(t, { lantern: lan });
    const sec = t < t2 - 0.4 ? 1 : t < t3 - 0.4 ? 2 : 3;
    const o1 = (1 - ramp(t, t2 - 0.7, 0.4)), o2 = ramp(t, t2 - 0.4, 0.5) * (1 - ramp(t, t3 - 0.7, 0.4)), o3 = ramp(t, t3 - 0.4, 0.5);
    // ---- trap 1: parent checks pass, the range check fails on 3
    T1.set(t, {
      node: 1, refDist: 16, show: (v) => ramp(t, 0.05 + 0.03 * v, 0.4, E.outBack) * o1,
      role: (v) => (v === 3 && t >= tFail ? (t >= tFail ? "cmp" : "live") : "live"),
      edge: (v) => (t >= tFine && t < tSub ? "found" : v === 3 && t >= tFail ? "cut" : "live"),
      lift: (v) => (v === 3 && t >= tFail ? 0.25 * ramp(t, tFail, 0.4, E.outBack) : 0),
    });
    const sub = V.nodes.filter((n) => n.v >= 6 || n.v === 3), bx = (v) => T1.base[v][0], bz = (v) => T1.base[v][1];
    rpad.set({ x0: Math.min(...sub.map((n) => bx(n.v))) - 1.0, x1: Math.max(...sub.map((n) => bx(n.v))) + 1.0, z0: bz(6) - 0.9, z1: bz(3) + 0.9, fade: win(t, tSub, t2 - 0.7, 0.4) });
    range.innerHTML = `(${V.bad.lo}, ${V.bad.hi}) ✗`; range.style.color = red;
    pin(W, range, [bx(3), 0.2, bz(3) + 1.25], win(t, tCarry, t2 - 0.7, 0.3) * o1, { refDist: 16 });
    // ---- trap 2: sorted input makes a chain; balanced keeps it short
    const ins = (v) => ramp(t, tIns + (v - 1) * 0.45, 0.5, E.outBack);
    T2.set(t, {
      node: 1, refDist: 16, show: (v) => ins(v) * o2,
      role: (v) => (t >= tFind && t < tSelf ? (t >= tFind + (v - 1) * 0.3 ? "cmp" : "live") : "live"),
      edge: (v) => (t >= tChain && t < tSelf ? "cut" : "live"),
    });
    T2b.set(t, { node: 1, refDist: 16, show: (v) => ramp(t, tSelf + 0.1 * K.border.indexOf(v), 0.5, E.outBack) * o2, role: () => "found", edge: () => "found" });
    // ---- trap 3: cut 3 out and its children fall; the successor 4 takes the seat instead
    const fall = ramp(t, tFall, 0.8, E.in), fix = ramp(t, tFix, 0.6, E.inOut), under3 = [1, 6, 4, 7];
    T3.set(t, {
      node: 1, refDist: 16,
      show: (v) => o3 * (v === 3 ? 1 - ramp(t, tCut, 0.4) * (1 - fix) : v === 4 ? 1 - ramp(t, tFix, 0.3) : under3.includes(v) ? 1 - 0.55 * fall * (1 - fix) : 1),
      text: (v) => (v === 3 && fix > 0.5 ? "4" : String(v)),
      lift: (v) => (under3.includes(v) ? -0.3 * fall * (v === 4 ? 1 : 1 - fix) : 0),
      posOf: (v) => (under3.includes(v) ? [T3.base[v][0] - 0.6 * fall * (1 - fix) * (v === 4 ? 0 : 1), T3.base[v][1] + 0.9 * fall * (1 - fix) * (v === 4 ? 0 : 1)] : null),
      role: (v) => (v === 3 && fix > 0.5 ? "found" : under3.includes(v) && t >= tFall && fix < 0.5 ? "bad" : "live"),
      edge: (v) => (v === 3 ? (t >= tCut && fix < 0.5 ? "none" : fix > 0.5 ? "found" : "live") : (v === 1 || v === 6) && t >= tCut && fix < 0.5 ? "cut" : v === 4 && fix > 0.3 ? "none" : "live"),
    });
    // HUD
    const titles = ["checking only the parent", "sorted input", "cutting out a two-child node"];
    top.set(`<div style="font-size:52px;font-weight:650">${mono(String(sec), P.error, 58)}&nbsp; ${titles[sec - 1]}</div>`, 960, 160, (sec === 1 ? win(t, 0.3, t2 - 0.5, 0.3) : sec === 2 ? win(t, t2, t3 - 0.5, 0.3) : win(t, t3, 1e9, 0.3)), { edge: P.error });
    let b = null, be = P.rule;
    if (sec === 1) { if (t >= tCarry) { b = `carry the range down: ${mono("5 &lt; 3 &lt; 6", red, 54)}? no`; be = P.error; } else if (t >= tSub) { b = `3 is in 5's right subtree: must be &gt; 5`; be = P.indigo; } else if (t >= tFine) { b = `every parent check passes ✓`; be = P.found; } }
    if (sec === 2) { if (t >= tSelf) { b = `balanced: ${mono(String(K.balanced_levels), P.foundInk, 56)} levels · AVL, red-black trees`; be = P.found; } else if (t >= tChain) { b = `a chain: ${mono(String(K.levels), red, 56)} levels, find 5 checks ${mono(String(K.find5), red, 56)}`; be = P.error; } else if (t >= tIns) b = `insert ${K.vals.join(", ")} in order`; }
    if (sec === 3) { if (t >= tFix) { b = `use the in-order successor: ${mono("4", P.foundInk, 56)}`; be = P.found; } else if (t >= tFall) { b = `a whole side falls off`; be = P.error; } else if (t >= tCut) { b = `cut 3 out: two children, one link`; be = P.error; } }
    bottom.set(`<div style="font-size:50px;font-weight:650;white-space:nowrap">${b ?? ""}</div>`, 960, 885, b ? 1 : 0, { edge: be });
  }
  return { W, frame: frame_ };
}
