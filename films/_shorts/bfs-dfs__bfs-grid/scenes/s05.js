// s05 "Five steps" (frame 36, done), the SIGNATURE: E pops with 5. The grid turns back into the rice field and the gate is
// open: water floods paddy by paddy in the trace's own distance order (0, 1, ... 5; numbers ride on the water) while the
// camera cranes up to look straight down; then the trace's found cells, the shortest path, light found-green from S round
// the wall to E. Cost from the lesson template (its tracer is this one): O(R·C) time and space. Arjun's line.
import { setup, member, costHtml, lineHtml, dock, mono, camRig, ramp, win, E, talk } from "./tk.js";
import { rig, paddy, DIST, dv, CAM_RUN } from "./run.js";
import { TX, TZ } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 33 });
  const R = rig(W), pd = paddy(W);
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  const res = dock(W), cost = dock(W);
  const keys = []; DIST.forEach((row, r) => row.forEach((v, cc) => { if (v !== "#") keys.push(`${r},${cc}`); }));
  const tw = c("shortest", 3) - 1.2, step = 0.42;
  const arrive = Object.fromEntries(keys.map((k) => [k, tw + dv(k) * step]));
  const labels = Object.fromEntries(keys.map((k) => [k, dv(k)]));
  const tPath = tw + D.result * step + 0.6;
  const cam = camRig([
    { t: 0, pos: [0.4, 11.6, 10.8], look: [0.4, -0.4, -2.9] },
    { t: 0.3, pos: [0, 15.4, 4.6], look: [0, 0, -1.9], d: 4.2 },
    { t: c("arjun", 12) - 1.2, pos: [2.6, 6.6, 9.8], look: [1.6, 0.4, -1.4], d: 2.8 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.62, { bloom: 0.5 });
    const m = ramp(t, tw - 1.1, 1.0, E.inOut);
    R.set(t, 36, { fade: 1 - m, showE: true });
    pd.set(t, { fade: m, open: 1, arrive, labels, endOp: 0, startOp: 0, path: ramp(t, tPath, 1.8, E.inOut), refDist: 15 });
    res.set(lineHtml(P, `E = ${mono(String(D.result), P.foundInk, 64)} <span style="color:${P.ink2}">steps · shortest way round</span>`, P.found), 960, 130, win(t, c("five", 0.6), 1e9, 0.35), { ay: 0 });
    cost.set(costHtml(P), 1880, 300, win(t, c("once"), 1e9, 0.35), { ay: 0, ax: -100 });
    tara.set({ x: TX, z: TZ, face: 1, nameOp: 0, fade: 1 - ramp(t, 0.2, 0.5) });
    arjun.set({ x: 4.6, z: -0.4, face: -1, fade: ramp(t, c("arjun") - 1.0, 0.5), nameOp: win(t, c("arjun") - 0.5, 1e9, 0.3), hop: talk(t, c("arjun"), DUR) });
    void CAM_RUN;
  }
  return { W, frame };
}
