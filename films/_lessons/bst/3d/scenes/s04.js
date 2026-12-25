// s04 "Name it: binary search tree": the six doors 8; 3, 10; 1, 6, 14 (topic shape.scene) shrink into the lesson page's
// node picture. Callouts in the page's words: the root splits the tree; left subtree: all below 8 (teal pad);
// right subtree: all above 8 (indigo pad); the BST invariant (whole subtree, not just children); in-order reads
// 1 3 6 8 10 14, sorted (code name.inorder).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, doorTree, card2, mono, cap, moodOf, pad } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: -1 });
  const nodes = D.name.nodes, IO = D.name.inorder, T = doorTree(W, nodes, { SX: 2.0, SZ: 2.8, z0: -3.4 });
  const depth = Object.fromEntries(nodes.map((n) => [n.v, n.d]));
  const padL = pad(W, P.teal), padR = pad(W, P.indigo);
  const Lroot = pill(W, "root", { size: 48, color: P.coralInk }), LL = pill(W, "left subtree: all below 8", { size: 46, color: P.teal }), LR = pill(W, "right subtree: all above 8", { size: 46, color: P.indigo });
  const tara = mkTara(W, { lantern: false });
  const top = card2(W), bottom = card2(W);
  const tBST = c("bst", 1.5), tNode = c("node", 4), tRoot = c("root", 7), tLeft = c("left", 9), tRight = c("right", 12);
  const tEvery = c("every", 16), tWhole = c("whole", 18), tInv = c("inv", 21), tBonus = c("bonus", 24), tRead = c("read", 26), tSorted = c("sorted", 32);
  const tIO = IO.map((_, i) => c("io" + i, tRead + 1 + i * 0.5));
  const cam = camRig([
    { t: 0, pos: [0, 10.5, 12.5], look: [0, 0.6, -1.0] },
    { t: 0.2, pos: [0, 12.5, 10.5], look: [0, 0.3, -0.7], d: Math.max(2, tNode + 1.4) },
    { t: tRead - 0.6, pos: [0, 11.5, 11.0], look: [0, 0.3, 0.9], d: 2.2 },
  ]);
  const bx = (v) => T.base[v][0], bz = (v) => T.base[v][1];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.5);
    gd.set(t, { lantern: lan, pool: 0.7 });
    const nodeK = ramp(t, tNode, 1.2, E.inOut);
    const ioK = (v) => ramp(t, tIO[IO.indexOf(v)], 0.35, E.outBack);
    T.set(t, {
      node: nodeK, refDist: 14,
      role: (v) => (t >= tSorted ? "found" : t >= tRead && ioK(v) > 0.5 ? "changed" : v === 8 && t >= tRoot && t < tEvery ? "cmp" : "live"),
      lift: (v) => (t >= tRead ? 0.35 * ioK(v) * (1 - ramp(t, tSorted + 0.4, 0.5)) : 0),
      edge: () => "live",
    });
    // subtree pads (the page's callouts), again on "whole subtree"
    const L = nodes.filter((n) => n.v < 8), R = nodes.filter((n) => n.v > 8);
    const box = (ns) => ({ x0: Math.min(...ns.map((n) => bx(n.v))) - 1.0, x1: Math.max(...ns.map((n) => bx(n.v))) + 1.0, z0: Math.min(...ns.map((n) => bz(n.v))) - 0.9, z1: Math.max(...ns.map((n) => bz(n.v))) + 0.9 });
    const pk = (t0) => win(t, t0, tInv + 1.5, 0.4) * (t >= tEvery && t < tWhole ? 0.4 : 1);
    padL.set({ ...box(L), fade: pk(tLeft) });
    padR.set({ ...box(R), fade: pk(tRight) });
    pin(W, Lroot, [bx(8), 2.0, bz(8)], win(t, tRoot, tEvery, 0.3), { refDist: 14 });
    pin(W, LL, [bx(3), 0.1, box(L).z1 + 0.5], win(t, tLeft, tInv - 0.2, 0.3), { refDist: 14 });
    pin(W, LR, [bx(10) + 1.6, 0.1, box(R).z1 + 0.5], win(t, tRight, tInv - 0.2, 0.3), { refDist: 14 });
    tara.set({ x: -6.4, z: 3.2, scale: 1.3, fade: 1, glow: 0.3, refDist: 11, nameOp: 0 });
    // top: the name; bottom: the invariant, then the in-order read
    top.set(`<div style="font-family:Fraunces,Georgia,serif;font-size:64px;font-weight:600">binary search tree</div>`, 960, 160, win(t, tBST, tEvery - 0.3, 0.3), { edge: P.coral, pad: "10px 40px" });
    if (t < tBonus - 0.2)
      bottom.set(`<div style="font-size:50px;font-weight:700">${t >= tInv ? `<span style="color:${P.coralInk}">BST invariant</span> · ` : ""}${mono("left", P.teal, 54)} &lt; node &lt; ${mono("right", P.indigo, 54)}</div><div style="font-size:44px;font-weight:600;color:${P.ink2}">for the <b>whole subtree</b>, not just the two children</div>`,
        960, 870, win(t, tEvery, tBonus - 0.2, 0.3), { edge: P.coral, pad: "16px 40px" });
    else {
      const seq = IO.map((v) => `<span style="opacity:${(0.15 + 0.85 * ioK(v)).toFixed(2)}">${mono(String(v), t >= tSorted ? P.foundInk : P.ink, 64)}</span>`).join("&nbsp;&nbsp;");
      bottom.set(`<div>${cap("read left to right", P.ink3, 28)}<div style="white-space:nowrap">${seq}${t >= tSorted ? `<span style="font-size:52px;font-weight:700;color:${P.foundInk}">&nbsp;&nbsp;sorted!</span>` : ""}</div></div>`,
        960, 880, win(t, tRead - 0.2, 1e9, 0.3), { edge: t >= tSorted ? P.found : P.rule, pad: "14px 40px" });
    }
  }
  return { W, frame: frame_ };
}
