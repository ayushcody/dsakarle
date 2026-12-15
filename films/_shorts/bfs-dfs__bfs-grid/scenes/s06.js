// s06 "Your turn": the flooded field at dusk with the green path, the end card over it: "Step through it yourself",
// Stage · BFS on a grid (the track's label on the site).
import { setup, endCard, camRig, ramp, lerp, E } from "./tk.js";
import { paddy, DIST, dv } from "./run.js";

export default function create(ctx) {
  const { W, DUR, brow, mood } = setup(ctx, { seed: 33 });
  const pd = paddy(W);
  const end = endCard(W);
  const keys = []; DIST.forEach((row, r) => row.forEach((v, cc) => { if (v !== "#") keys.push(`${r},${cc}`); }));
  const arrive = Object.fromEntries(keys.map((k) => [k, -10]));
  const labels = Object.fromEntries(keys.map((k) => [k, dv(k)]));
  const cam = camRig([
    { t: 0, pos: [2.6, 6.6, 9.8], look: [1.6, 0.4, -1.4] },
    { t: 0.2, pos: [1.6, 8.6, 11.6], look: [0.6, 0.2, -1.6], d: 6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, lerp(0.7, 0.95, ramp(t, 0, 3, E.inOutSine)), { bloom: 0.55 });
    pd.set(t, { open: 1, arrive, labels, labelOp: Object.fromEntries(keys.map((k) => [k, 1 - ramp(t, 0.2, 0.5)])), path: 1 });
    end(t);
  }
  return { W, frame };
}
