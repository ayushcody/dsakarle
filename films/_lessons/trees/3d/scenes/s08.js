// s08 "The other track: maximum depth": the Stage's Maximum depth track on 3, 9, 20, null, null, 15, 7
// (data/depth/trace.json). Each null side answers 0; each leaf returns 1 + max(0, 0) = 1; 20 returns 2; the root returns 3.
// Returns from code/examples.json "depth_rets" (re-checked against the trace).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, card2, mono, cap, moodOf, pin } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  const TR = btree(W, D.lvl_layout, { cx: -1.0, top: 4.1, dy: 1.65, span: 8.4, z: 0, R: 0.6, size: 70 });
  const ret = Object.fromEntries(D.depth_rets.map(([v, r]) => [v, r]));
  const vi = Object.fromEntries(D.lvl_layout.map((n, i) => [n.v, i]));
  const zeros = TR.stubs.map(() => pill(W, "0", { font: "mono", size: 60, weight: 700, color: P.ink2 }));
  const rets = D.lvl_layout.map(() => pill(W, "", { font: "mono", size: 66, weight: 700, color: P.foundInk }));
  const formula = card2(W), result = card2(W);
  const tTrack = c("track", 1), tAsk = c("ask", 4), tAdd = c("adds", 8), tLeaf = c("leaf", 10), tOne = c("one", 12), tTw = c("twenty", 14), tTwo = c("two", 15.5), tRoot = c("root", 17), tThree = c("three", 18.5);
  const retAt = { 9: tOne, 15: tOne + 0.3, 7: tOne + 0.6, 20: tTwo, 3: tThree };
  const cam = camRig([
    { t: 0, pos: [0.0, 3.2, 13.6], look: [-0.2, 2.6, 0] },
    { t: tLeaf - 0.4, pos: [0.3, 3.0, 12.8], look: [0.0, 2.4, 0], d: 2.2 },
    { t: tRoot - 0.4, pos: [0.0, 3.1, 13.6], look: [-0.2, 2.5, 0], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.8);
    fo.set(t, {});
    const v = (i) => D.lvl_layout[i].v;
    TR.set(t, {
      mode: "diagram", refDist: 12, nullOp: ramp(t, tAsk, 0.4), nullLabelOp: 0,
      role: (i) => (t >= retAt[v(i)] ? (v(i) === 3 ? "found" : "changed") : t >= tAsk && t < tLeaf && v(i) === 3 ? "focus" : null),
      scale: (i) => 1 + 0.14 * Math.sin(Math.PI * clamp((t - retAt[v(i)]) / 0.5)),
    });
    // each null side says 0 (on "zero and zero"), each node's return rises above it
    TR.stubs.forEach((st, k) => {
      const a = TR.pos(st.i), b = [lerp(a[0], st.slot[0], 0.5), lerp(a[1], st.slot[1], 0.5), a[2]];
      pin(W, zeros[k], [b[0], b[1] - 0.45, 0.1], win(t, tLeaf + 0.2, tRoot, 0.3), { refDist: 12, minPx: 60 });
    });
    D.lvl_layout.forEach((n, i) => {
      rets[i].textContent = `→ ${ret[n.v]}`; rets[i].style.color = n.v === 3 ? P.foundInk : P.amberInk;
      const [x, y] = TR.pos(i);
      pin(W, rets[i], [x + 1.25, y + 0.6, 0.2], win(t, retAt[n.v], 1e9, 0.3), { refDist: 12, minPx: 66, scale: 1 + 0.2 * Math.sin(Math.PI * clamp((t - retAt[n.v]) / 0.4)) });
    });
    formula.set(`${mono("depth", P.ink2, 54, 650)} ${mono("= 1 + max(left, right)", P.ink, 54, 650)}`, 960, 965, win(t, tAdd, 1e9, 0.3), { edge: P.coral });
    result.set(`${cap("maximum depth", P.ink3, 40)}${mono(String(D.depth), P.foundInk, 96)}`, 1660, 420, win(t, tThree + 0.3, 1e9, 0.3), { edge: P.found, pad: "14px 34px" });
  }
  return { W, frame: frame_ };
}
