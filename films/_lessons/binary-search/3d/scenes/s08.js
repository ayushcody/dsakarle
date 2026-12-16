// s08 "The other track: first position" (other Stage tracks): the Boundary track (data/boundary/trace.json).
// nums 1 3 5 5 5 8 12 15 20, target 5: the yes/no answers to "≥ 5?" flip once (no no yes yes ...); the first 5 is
// index 2. The trick, from trace frames 1-3: mid 4 holds 5, big enough, so keep it: hi = mid = 4.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, text } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, row, card2, mono, cap, moodOf, PY } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W);
  const RZ = 2.6, R = row(W, { z: RZ, S: 1.05 }), N = D.bnums.length;
  const yn = D.flips.map((y) => pill(W, y ? "yes" : "no", { size: 44, color: y ? P.foundInk : P.ink3 }));
  const flag = pill(W, "first ≥ 5", { size: 46, color: P.foundInk });
  const top = card2(W), code = card2(W), endc = card2(W);
  const tTrack = c("track", 1), tBound = c("boundary", 3), tHere = c("here", 8), tTrick = c("trick", 13), tMight = c("might", 16);
  const cam = camRig([
    { t: 0, pos: [0.4, 6.2, 16.0], look: [0.4, 0.3, RZ] },
    { t: tTrick - 0.4, pos: [0.2, 6.0, 15.2], look: [0.2, 0.3, RZ], d: 2.0 },
  ]);
  const S1 = D.bsteps[0];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.82);
    st.set(t, { board: { top: "SECOND TRACK", big: "" }, lantern: lan });
    const here = t >= tHere && t < tTrick - 0.4, keep = ramp(t, tMight, 0.7, E.inOut), trick = t >= tTrick - 0.4;
    R.set(t, {
      vals: D.bnums, refDist: 15, nameOp: 1, idxOp: 1, fade: ramp(t, 0.1, 0.5),
      state: (i) => (here && i === D.bfound ? "found" : trick && i === S1.mid ? "cmp" : trick && keep > 0.5 && i > S1.mid ? "gone" : "live"),
      lift: (i) => (here && i === D.bfound ? 0.3 * ramp(t, tHere, 0.4, E.outBack) : 0),
      lo: 0, hi: trick ? S1.mid : N, loX: R.X(0, N), hiX: trick ? lerp(R.X(N, N), R.X(S1.mid, N), keep) : R.X(N, N),
      loOp: trick ? 1 : 0, hiOp: trick ? 1 : 0, mid: S1.mid, midOp: trick ? ramp(t, tTrick - 0.3, 0.4) : 0,
      win: [0, N - 1], winX0: R.X(0, N), winX1: trick ? lerp(R.X(N - 1, N), R.X(S1.mid, N), keep) : R.X(N - 1, N), winOp: trick ? 1 : 0,
    });
    // the yes/no strip under the row: it flips once
    yn.forEach((el, i) => pin(W, el, [R.X(i, N), 0.02, RZ + 1.85], ramp(t, tBound + 0.6 + i * 0.12, 0.3) * (1 - ramp(t, tTrick - 0.5, 0.3)), { refDist: 15 }));
    pin(W, flag, [R.X(D.bfound, N), 2.2, RZ], here ? ramp(t, tHere, 0.3) : 0, { refDist: 15 });
    top.set(`<div style="font-size:54px;font-weight:650">first position ${mono("≥ 5", P.coralInk, 62)}</div>`, 960, 165, win(t, tTrack, tTrick - 0.4, 0.3), { edge: P.coral });
    code.set(`<div>${mono(`nums[4] = 5 ≥ 5 → keep: hi = mid`, P.ink, 52, 650)}</div>`, 960, 165, win(t, tTrick, DUR - 2.2, 0.3), { edge: P.amber });
    endc.set(`<div style="font-size:50px;font-weight:650">its own track: ${mono("First position ≥ target", P.coralInk, 50)}</div>`, 960, 885, win(t, DUR - 2.6, 1e9, 0.3), { edge: P.coral });
  }
  return { W, frame: frame_ };
}
