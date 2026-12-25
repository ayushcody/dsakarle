// s04 "Name it: a min-heap": the pyramid board becomes the lesson page's picture (shape: 2; 4, 3; 9, 5, 8, 6).
// Pills: 'min-heap', 'parent <= both children', 'smallest is always the root'. SIGNATURE: on "row by row" the tree's
// cards lift off level by level and fall into one array row of seven cells while the cords dissolve; arcs from cell 1
// land on cells 3 and 4 ("its children: cells 3 and 4"). Then the tree rises back above the row: both on screen.
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tara as mkTara } from "./lib.js";
import { setup, room, corkboard, shelf, heapView, docked, cardHtml, cap } from "./clinic.js";
import D from "./data.js";

const SH = D.shape;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 22 });
  const rm = room(W), cork = corkboard(W), sh = shelf(W);
  const H = heapView(W, 7);
  const T = mkTara(W, { lantern: false });
  const pMin = pill(W, "min-heap", { size: 52, color: P.coralInk });
  const pRule = pill(W, "parent ≤ both children", { size: 46, color: P.ink });
  const pRoot = pill(W, "smallest is always the root", { size: 46, color: P.foundInk });
  const fx = docked(W);

  const L0 = c("l0", 14), L1 = c("l1", 16), L2 = c("l2", 18), back = c("kids", 26) + 1.6;
  const cam = camRig([
    { t: 0, pos: [0.4, 4.2, 12.4], look: [0, 4.3, 0] },
    { t: 0.1, pos: [0, 4.3, 11.8], look: [0, 4.3, 0], d: 6 },
    { t: c("surprise", 10) - 0.2, pos: [0, 3.75, 13.6], look: [0, 3.5, 0], d: 2.2 },
    { t: c("formula", 22) - 0.4, pos: [0, 2.2, 10.2], look: [0, 1.7, 0.5], d: 1.8 },
    { t: back - 0.2, pos: [0, 3.75, 13.6], look: [0, 3.5, 0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0004, bloom: 0.4 }); bd.set(t, { cloudFade: 0.6 });
    rm.set({ z: -3, glow: 0.25 });
    cork.set({});
    sh.set({ z: 0.7, y: 0.25, fade: ramp(t, c("surprise", 10) - 0.4, 0.6) });
    // morph: each level falls on its numbers, then (back) the tree rises again above the row
    const lvT = [L0, L1, L1, L2, L2, L2, L2];
    const down = SH.map((_, i) => ramp(t, lvT[i] + (i - [0, 1, 1, 3, 3, 3, 3][i]) * 0.16, 0.8));
    const up = ramp(t, back, 1.2, E.inOut);
    const morph = down.map((d) => d * (1 - up));
    const inArr = t >= back;
    const tint = {};
    const rootK = win(t, c("root", 8), c("rows", 12) - 0.2, 0.3);
    if (rootK > 0.5 || t >= back + 0.6) tint[0] = P.found;
    const ruleOn = win(t, c("rule", 6), c("root", 8), 0.3) > 0.5;
    if (ruleOn) { tint[2] = P.indigo; tint[5] = P.coral; tint[6] = P.coral; }
    const kidsK = ramp(t, c("kids", 24), 0.7, E.out), formK = ramp(t, c("formula", 22), 0.6, E.out);
    if (t >= c("formula", 22) && t < back + 2) { tint[1] = P.indigo; if (kidsK > 0.3) { tint[3] = P.coral; tint[4] = P.coral; } }
    const intro = ramp(t, 0.05, 0.5, E.outBack);
    H.set({
      cells: SH, tree: 1, arr: inArr ? 1 : 0, slotFade: ramp(t, c("surprise", 10), 0.6), idxOp: ramp(t, c("nogaps", 20) - 1.2, 0.5),
      morph, tint, show: SH.map((_, i) => clamp(ramp(t, 0.05 + i * 0.06, 0.5, E.outBack))), refDist: 12,
      rings: ruleOn ? [{ i: 2, color: P.indigo }] : [],
      arcs: t >= c("formula", 22) - 0.1 && t < back + 3 ? [[1, 3, P.coral, formK], [1, 4, P.coral, formK]] : [],
    });
    void intro;
    // pills
    const TP = H.TP;
    pin(W, pRule, [TP(2)[0] + 0.7, TP(2)[1], 0.3], win(t, c("rule", 6), c("root", 8), 0.3), { refDist: 12, ax: 0 });
    pin(W, pRoot, [TP(0)[0] + 0.7, TP(0)[1], 0.3], win(t, c("root", 8), c("rows", 12) - 0.3, 0.3), { refDist: 12, ax: 0 });
    fx(cardHtml(P, `${cap(P, "a binary tree with one rule")}<div style="font-size:72px;font-weight:700;color:${P.coralInk}">min-heap</div>`, { edge: P.coral, bw: 3 }), 960, 92, win(t, c("minheap", 2), c("rule", 6) - 0.1, 0.35));
    if (t > c("formula", 22) - 0.5) fx(cardHtml(P, `${cap(P, "children of index i")}<div style="font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:700;color:${P.ink}">2i + 1 <span style="color:${P.ink3}">and</span> 2i + 2</div>${t >= c("kids", 24) ? `<div style="font-size:46px;font-weight:650;color:${P.coralInk};opacity:${ramp(t, c("kids", 24), 0.4).toFixed(2)}">index 1 → cells 3 and 4</div>` : ""}`, { edge: P.coral }), 960, 92, win(t, c("formula", 22), back + 0.3, 0.35));
    else if (t > c("surprise", 10)) fx(cardHtml(P, `<div style="font-size:60px;font-weight:700;color:${P.ink}">the tree <span style="color:${P.coralInk}">is</span> an array</div>`, { edge: P.coral, bw: 3 }), 960, 92, win(t, c("surprise", 10) + 0.3, c("formula", 22) - 0.6, 0.35));
    T.set({ x: -5.2, z: 1.9, face: 1, scale: 1.5, fade: 1, refDist: 10 });
    pin(W, pMin, [0, 0, 0], 0);
  }
  return { W, frame };
}
