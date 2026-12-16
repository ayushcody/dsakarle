// s10 "Spot it": the lesson's examples and recognise.useWhen go to "reach for it" (Search in a BST, Delete Node in a BST,
// Validate Binary Search Tree, the next bigger value); recognise.notWhen goes to "not this" (never changes: sorted array;
// only "is it in there?": hash map; only the smallest: heap). Dusk in the door garden.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, doorTree, card2, mono, cap, moodOf } from "./world.js";
import D from "./data.js";

const YES = ["Search in a BST", "Delete Node in a BST", "Validate Binary Search Tree", "the next bigger value"];
const NO = [["never changes", "sorted array + binary search"], ["only “is it in there?”", "hash map"], ["only the smallest", "heap"]];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: -4, seed: 23 });
  const T = doorTree(W, D.idea.nodes, { SX: 1.3, SZ: 2.4, z0: -13 });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const rule = card2(W), yes = card2(W, { size: 40 }), no = card2(W, { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 4.6, 10.5], look: [0, 1.4, -5] },
    { t: 1, pos: [0.5, 4.8, 11.3], look: [0.3, 1.4, -5], d: DUR - 1 },
  ]);
  const yk = ["y1", "y2", "y3", "y4"], nk = ["n1", "n2", "n3"];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.9, { bloom: 0.5 });
    gd.set(t, { lantern: lan });
    T.set(t, { node: 0, refDist: 12, labelOp: 0 });
    tara.set({ x: -1.6, z: 1.2, fade: 1, glow: 0.6, scale: 1.4, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2)) });
    arjun.set({ x: 1.6, z: 1.2, face: -1, fade: 1, glow: 0.6, scale: 1.4, refDist: 9, nameOp: 0, hop: 0.05 * Math.abs(Math.sin(t * 2.2 + 1)) });
    rule.set(`<div style="font-size:50px;font-weight:650">values ${mono("come and go", P.coralInk, 54)}, and order matters</div>`, 960, 160, win(t, 0.3, 1e9, 0.3));
    const item = (html, k, col) => `<div style="margin-top:12px;padding:10px 24px;border-radius:14px;background:${P.sunken};border-left:8px solid ${col};text-align:left;opacity:${k.toFixed(2)};transform:translateY(${(30 * (1 - k)).toFixed(1)}px)">${html}</div>`;
    const ya = YES.map((_, i) => ramp(t, c(yk[i], 4 + i * 2), 0.5, E.outBack)), na = NO.map((_, i) => ramp(t, c(nk[i], 14 + i * 3), 0.5, E.outBack));
    yes.set(`${cap("✓ reach for it", P.foundInk, 34)}${YES.filter((_, i) => ya[i] > 0).map((s, i) => item(`<span style="font-size:44px;font-weight:650;color:${P.ink}">${s}</span>`, ya[i], P.found)).join("")}`,
      500, 640, win(t, c(yk[0], 4) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.found, style: "min-width:680px" });
    no.set(`${cap("✕ not this", P.error, 34)}${NO.filter((_, i) => na[i] > 0).map(([a, b], i) => item(`<div style="font-size:44px;font-weight:650;color:${P.ink}">${a}</div><div style="font-size:42px;color:${P.ink2}">→ ${b}</div>`, na[i], P.error)).join("")}`,
      1420, 640, win(t, c(nk[0], 14) - 0.3, 1e9, 0.3), { pad: "20px 30px", edge: P.error, style: "min-width:660px" });
  }
  return { W, frame: frame_ };
}
