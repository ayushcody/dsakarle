// s04 "Name it: binary search": the board's numbers drop to the platform as nine sorted tiles, nums (the Find preset);
// lo, hi and mid are introduced on their words; then the row becomes the lesson page's picture (shape.scene: lo 5,
// hi 8, mid 6, indexes 0-4 gone) with the page's callouts, and the invariant lands as one line.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, text } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, row, card2, mono, cap, moodOf, PY } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W);
  const RZ = 2.6, R = row(W, { z: RZ, S: 1.05 }), N = D.nums.length;
  const name = card2(W), inv = card2(W);
  const callMid = pill(W, "check the middle", { size: 44, color: P.coralInk }), callGone = pill(W, "this half is gone", { size: 44, color: P.ink2 });
  const tNums = c("nums", 4), tMark = c("markers", 14), tLo = c("lo", 16), tHi = c("hi", 18), tMid = c("mid", 20), tOut = c("out", 23), tInv = c("inv", 27);
  const cam = camRig([
    { t: 0, pos: [0, 4.0, 12.5], look: [0, 2.2, -0.4] },
    { t: 0.2, pos: [0, 5.4, 14.4], look: [0, 0.4, RZ], d: Math.max(2, tNums) },
    { t: tOut - 0.3, pos: [0.5, 5.3, 14.0], look: [0.5, 0.4, RZ], d: 2.0 },
  ]);
  const B = D.frames[0], shape = { lo: 5, hi: 8, mid: 6 }; // content/topics/binary-search.json shape.scene

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.35, { aperture: 0.0014 });
    st.set(t, { board: t < tNums + 1.2 ? { top: "NUMS · SORTED", big: D.nums.join(" "), bigSize: 64 } : { top: "BINARY SEARCH", big: "" }, lantern: lan });
    // the tiles drop in, one per spoken number
    const per = Math.max(0.35, (tMark - 0.8 - tNums) / N);
    const drop = (i) => ramp(t, tNums + 0.3 + i * per, 0.6, E.outBack);
    const out = ramp(t, tOut, 0.8);
    const v = out > 0.5 ? shape : { lo: B.lo, hi: B.hi, mid: 4 };
    R.set(t, {
      vals: D.nums, refDist: 15, nameOp: ramp(t, tNums, 0.4), idxOp: ramp(t, tNums + 0.6, 0.5),
      lift: (i) => 1.3 * (1 - drop(i)),
      state: (i) => (out > 0.5 && i < 5 ? "gone" : out > 0.5 && i === 6 ? "cmp" : "live"),
      lo: v.lo, hi: v.hi, mid: v.mid,
      loX: lerp(R.X(B.lo, N), R.X(shape.lo, N), out), hiX: R.X(8, N), midX: lerp(R.X(4, N), R.X(shape.mid, N), out),
      loOp: ramp(t, tLo, 0.5, E.outBack), hiOp: ramp(t, tHi, 0.5, E.outBack), midOp: ramp(t, tMid, 0.5, E.outBack),
      win: [0, 8], winX0: lerp(R.X(0, N), R.X(5, N), out), winX1: R.X(8, N), winOp: ramp(t, tLo, 0.6),
    });
    name.set(`<div style="font-size:56px;font-weight:700">binary search</div>`, 960, 160, win(t, c("bs", 1.2), tNums + 1.6, 0.4), { edge: P.coral });
    // the page's callouts on the shape
    pin(W, callMid, [R.X(6, N), 2.75, RZ], ramp(t, tOut + 0.5, 0.4) * (1 - ramp(t, tInv - 0.2, 0.3)), { refDist: 15 });
    pin(W, callGone, [R.X(2, N), 1.35, RZ], ramp(t, tOut + 0.3, 0.4), { refDist: 15 });
    inv.set(`${cap("the invariant", P.ink3)}<div style="font-size:52px;font-weight:650;margin-top:4px">If it's here, it's between ${mono("lo", P.teal, 56)} and ${mono("hi", P.indigo, 56)}</div>`,
      960, 165, win(t, tInv, 1e9, 0.4), { edge: P.coral });
  }
  return { W, frame: frame_ };
}
