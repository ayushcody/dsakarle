// s01 "Four queens" (frame 0): fair day at Arjun's toy stall. The empty 4 x 4 board lies on the fairground; four wooden
// queens drop in beside it. On "A queen attacks" one queen hops onto the board and her attack lines run along her row,
// her column and both diagonals (illustrative, at the solution's row-1 square); then Arjun's dare (s01b).
import { camRig } from "./lib.js";
import { setup, world, rig, mkQueen, X, Z, SQ, TOPY, E, ramp, clamp, win, lerp } from "./qns.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W);
  const spares = [0, 1, 2, 3].map(() => mkQueen(W));
  const SX = X(D.n - 1) + SQ / 2 + 0.95;
  const cam = camRig([
    { t: 0, pos: [4.6, 2.3, 5.6], look: [SX - 0.4, 0.6, 0.8] },
    { t: 0.1, pos: [4.2, 2.6, 6.4], look: [SX - 0.6, 0.6, 0.6], d: 2.2 },
    { t: 2.4, pos: [0.4, 5.4, 11.6], look: [0.2, 0.6, 0.2], d: Math.max(3, c("attacks", 5) - 2.2) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.3 });
    const ta = c("attacks"), back2 = c("arjun") - 0.2;
    const onB = ramp(t, ta - 0.2, 0.7, E.inOut) * (1 - ramp(t, back2, 0.7, E.inOut));
    spares.forEach((q, i) => {
      const k = ramp(t, 0.05 + i * 0.22, 0.5, E.out);
      let x = SX, y = TOPY - 0.1 + (1 - k) * 1.6, z = Z(i);
      if (i === 1) { // the demo queen hops onto (row 1, col D.result[1]) and back
        const tx = X(D.result[1]), tz = Z(1);
        x = lerp(SX, tx, onB); z = lerp(Z(i), tz, onB); y += Math.sin(Math.PI * onB) * 1.0 + 0.1 * onB;
      }
      q.g.position.set(x, y, z); q.g.scale.setScalar(1.25); q.g.visible = k > 0.01; q.mat.opacity = clamp(k * 2);
      q.mat.color.set(i === 1 && onB > 0.5 ? "#3A3330" : "#3A3330");
    });
    const sw = ramp(t, ta + 0.6, 1.2, E.out), lo = win(t, ta + 0.6, back2 - 0.4, 0.3);
    r.set(t, 0, { lblOp: 0, ptrOp: 0, sweep: (q) => (q === 1 ? sw : 0), lineOp: (q) => (q === 1 ? lo : 0), allGreen: 0,
      cast: ramp(t, 0.8, 0.6), arjunHop: speakHop(t, c("arjun")), nameOp: win(t, 1.2, 1e9, 0.4) });
  }
  return { W, frame };
}
