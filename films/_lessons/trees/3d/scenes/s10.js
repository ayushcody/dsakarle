// s10 "Spot it": the lesson's examples go to "reach for it" (Maximum Depth of Binary Tree, Invert Binary Tree,
// Binary Tree Level Order Traversal); recognise.notWhen goes to "not this" (sorted lookups: a binary search tree;
// always the smallest next: a heap; things that loop back: a graph with a visited set).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, card2, mono, cap, moodOf } from "./world.js";
import D from "./data.js";

const YES = ["Maximum Depth of Binary Tree", "Invert Binary Tree", "Level Order Traversal"];
const NO = [["kept sorted for lookups", "binary search tree"], ["always the smallest next", "a heap"], ["things loop back", "a graph + visited set"]];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  const TR = btree(W, D.lvl_layout, { cx: 0, top: 7.4, dy: 1.1, span: 7.6, z: -2.5, R: 0.48 });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const rule = card2(W), yes = card2(W, { size: 40 }), no = card2(W, { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 4.3, 13.8], look: [0, 4.9, 0] },
    { t: 1, pos: [0.4, 4.4, 14.4], look: [0.3, 4.9, 0], d: DUR - 1 },
  ]);
  const yk = ["y1", "y2", "y3"], nk = ["n1", "n2", "n3"];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.95);
    fo.set(t, {});
    TR.set(t, { mode: "lantern", ropes: 1, ropeTop: 10.4, refDist: 14, lit: () => 1 });
    tara.set({ x: -1.4, z: 2.6, fade: 0, glow: 0.5, scale: 1.4, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2)) });
    arjun.set({ x: 1.4, z: 2.6, face: -1, fade: 0, glow: 0.5, scale: 1.4, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2 + 1)) });
    rule.set(`<div style="font-size:50px;font-weight:650">handed a ${mono("root", P.coralInk, 54)}, or a hierarchy</div>`, 960, 975, win(t, c("when", 0.5), 1e9, 0.3));
    const item = (html, k, col) => `<div style="margin-top:12px;padding:12px 24px;border-radius:14px;background:${P.sunken};border-left:8px solid ${col};text-align:left;opacity:${k.toFixed(2)};transform:translateY(${(30 * (1 - k)).toFixed(1)}px)">${html}</div>`;
    const ya = YES.map((_, i) => ramp(t, c(yk[i], 4 + i * 4), 0.5, E.outBack)), na = NO.map((_, i) => ramp(t, c(nk[i], 18 + i * 3), 0.5, E.outBack));
    yes.set(`${cap("✓ reach for it", P.foundInk, 40)}${YES.map((s, i) => item(`<span style="font-size:46px;font-weight:650;color:${P.ink}">${s}</span>`, ya[i], P.found)).join("")}`,
      480, 660, win(t, c(yk[0], 4) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.found, style: "min-width:700px" });
    no.set(`${cap("✕ not this", P.error, 40)}${NO.map(([a, b], i) => item(`<div style="font-size:44px;font-weight:650;color:${P.ink}">${a}</div><div style="font-size:42px;color:${P.ink2}">→ ${b}</div>`, na[i], P.error)).join("")}`,
      1440, 660, win(t, c(nk[0], 18) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.error, style: "min-width:640px" });
  }
  return { W, frame: frame_ };
}
