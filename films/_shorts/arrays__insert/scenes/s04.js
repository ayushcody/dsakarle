// s04 "Write it in" (frames 3-4), fast-forward with the step counter: the 9 hops from index 2 to 3 (frame 3); the gap
// reaches index 2 and Arjun's 8 arcs into it (frame 4); the gauge goes 5 / 7 -> 6 / 7 from the trace.
import { camRig } from "./lib.js";
import { setup, rig, rowCam, member, fposAt, frameAt, counter, ruleCard, stepLine, RZ, E, ramp, win, hud, text, tag } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W), V = D.frames[0].vars;
  const arjun = member(W, "Arjun", null), tara = member(W, "Tara", null);
  const rule = tag(W, "", { size: 40 }), gauge = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, ...rowCam(0.98, 0.4) },
    { t: 0.2, ...rowCam(0.96, 0.1), d: 3.4 },
    { t: c("f4", 6) - 0.4, ...rowCam(0.95, 0.6, { ly: 0.55 }), d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0013, bloom: 0.4 });
    cor.set(t, { camX: 3, clock: 33 });
    const fp = fposAt(t, [[0, 2], [c("f3"), 3], [c("f4"), 4]], 0.75);
    const f = frameAt(fp);
    r.set(t, fp, { ptrOp: 1, ann: false, enter: [7.4 - 0.62, 1.0] });
    const thrown = fp > 3.02;
    arjun.set({ x: 7.4, z: RZ + 0.3, pillDz: 0.7, face: -1, scale: 1.3, refDist: 10, carry: thrown ? null : String(V.value), nameOp: 1 });
    tara.set({ x: -1.85, z: RZ + 0.3, pillDz: 0.7, face: 1, scale: 1.3, refDist: 10, nameOp: 1 });
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.1, 1e9, 0.3), { ax: -50 });
    const g = f.gauge;
    text(gauge, counter(P, g.label, `${g.value} / ${g.max}`, { color: g.value > D.frames[0].gauge.value ? P.coralInk : P.ink, edge: g.value > D.frames[0].gauge.value ? P.coral : P.rule }));
    hud(gauge, 1700, 330, win(t, 0.2, 1e9, 0.3), { ax: -50, ay: -50 });
    text(step, stepLine(P, f.i));
    hud(step, 960, 975, win(t, c("faster") - 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
    void E; void ramp;
  }
  return { W, frame };
}
