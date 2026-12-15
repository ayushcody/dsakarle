// s05 "Empty means valid" (frame 13, done), the SIGNATURE: the camera glides up over the string. Green arcs spring between
// each matched pair in the order the trace matched them (the two found tiles of every pop frame): ( ) inside [ ] inside
// { }, then ( ); a found-green wave runs along the row and the empty pile's walls turn green; the counter shows the
// answer, true. The cost card (the lesson template: O(n) time, O(n) space). Arjun's line.
import { camRig, line } from "./lib.js";
import { setup, hopAt, costCard, F, E, ramp, win, tag, hud, text, clamp } from "./stk.js";
import { rigOf, rowOf, tara, arjun, hudOf, TARA, ZR, BEHIND, X } from "./br.js";

const PAIRS = F.filter((f) => f.at === "pop").map((f) => Object.keys(f.arrays[0].marks).filter((k) => f.arrays[0].marks[k].includes("found")).map(Number).sort((a, b) => a - b));
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), row = rowOf(W), ta = tara(W), ar = arjun(W), H = hudOf(W);
  const arcs = PAIRS.map(([a, b]) => { const h = 1.25 + 0.42 * (b - a); return line(W, [[X(a), 1.05, ZR], [X(a) + 0.12 * (b - a), h * 0.85, ZR], [(X(a) + X(b)) / 2, h, ZR], [X(b) - 0.12 * (b - a), h * 0.85, ZR], [X(b), 1.05, ZR]], { r: 0.055, color: P.found }); });
  const cost = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.9, 5.6, 18.8], look: [-0.9, 1.6, ZR] },
    { t: 0.3, pos: [-3.6, 7.2, 17.4], look: [-2.0, 1.9, ZR], d: 5.0, e: E.inOut },
    { t: c("arjun", 14) - 0.8, pos: [-0.8, 6.2, 19.0], look: [-1.0, 1.9, ZR], d: 3.0 },
  ]);
  const arcT = (k) => c("found", 3) + k * 0.55;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const warm = ramp(t, 0, 6);
    world(t, { sun: 0.5 + 0.3 * warm, lamps: 0.2 + 0.3 * warm });
    const ok = ramp(t, c("true", 6), 0.4);
    r.set(t, 13, { idxOp: 0.5, wall: ok > 0.5 ? P.found : undefined });
    const wave = (j) => ramp(t, c("true", 6) + j * 0.12, 0.3);
    row.set(t, 13, { wave, scale: (j) => 1 + 0.07 * Math.sin(Math.PI * clamp((t - c("true", 6) - j * 0.12) / 0.4)) });
    arcs.forEach((a, k) => a.draw(ramp(t, arcT(k), 0.6, E.out), 1));
    ar.set({ x: X(7) + 0.2, z: ZR - BEHIND, y: hopAt(t, c("arjun")), scale: 1.55, face: 1 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1 });
    H.counter(F[13], win(t, c("true") - 0.2, 1e9, 0.3), { scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - c("true")) / 0.45)) });
    H.rule(F[13], win(t, 0.1, c("cost") - 0.3, 0.3));
    text(cost, costCard(P, "time, one pass"));
    hud(cost, 960, 100, win(t, c("cost") - 0.1, 1e9, 0.4), { ax: -50 });
  }
  return { W, frame };
}
