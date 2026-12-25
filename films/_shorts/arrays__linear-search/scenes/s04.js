// s04 "Keep looking" (frames 2-7): fast-forward with the step counter (Tara hops to 1: 3 is not 4; to 2: 9 is not 4),
// then Tara lands on box 3 (frame 6) and the trace's predict on frame 6 (found-yet: stop or keep looking?) is held
// 2.5 s; the answer (frame 7): stop, it's 4, found-green.
import { camRig } from "./lib.js";
import { setup, rig, rowCam, member, fposAt, frameAt, ruleCard, predictCard, stepLine, RZ, E, ramp, win, hud, text, tag } from "./arr.js";
import { taraAt, targetCard } from "./walk.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W), tara = member(W, "Tara", "i");
  const rule = tag(W, "", { size: 40 }), card = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 6);
  const cam = camRig([
    { t: 0, ...rowCam(0.98, -0.2, { ly: 1.0 }) },
    { t: 0.2, ...rowCam(0.96, 0.3, { ly: 1.0 }), d: 4.0 },
    { t: c("p6", 8) - 0.3, ...rowCam(0.9, 0.7, { ly: 0.95 }), d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0013, bloom: 0.4 });
    cor.set(t, { camX: 2, clock: 13 });
    const fp = fposAt(t, [[0, 1], ...[2, 3, 4, 5, 6, 7].map((k) => [c("f" + k), k])], 0.6);
    const f = frameAt(fp);
    r.set(t, fp, { ptrOp: 0, ann: false });
    const p = taraAt(fp);
    const tt = c("f7"), hop = t > tt + 0.4 && t < tt + 1.0 ? Math.sin(Math.PI * (t - tt - 0.4) / 0.6) * 0.3 : 0;
    tara.set({ ...p, y: p.y + hop, face: 1, scale: 1.2, refDist: 10, nameOp: 0 });
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.1, c("p6") - 0.3, 0.3) + win(t, c("found") + 0.1, 1e9, 0.3), { ax: -50 });
    const ans = t >= c("f7");
    text(pred, predictCard(P, q.prompt, q.options, ans, q.answer));
    hud(pred, 960, 120, win(t, c("p6") - 0.2, c("found") - 0.2, 0.35), { ax: -50 });
    text(card, targetCard(P, f, { gColor: P.coralInk, edge: ans ? P.found : P.coral }));
    hud(card, 1850, 360, win(t, 0.2, c("p6") - 0.3, 0.3) + win(t, c("found"), 1e9, 0.3), { ax: -100, ay: -50 });
    text(step, stepLine(P, f.i));
    hud(step, 960, 975, win(t, c("faster") - 0.1, c("p6") - 0.3, 0.3), { ax: -50, ay: -50 });
    void E; void ramp;
  }
  return { W, frame };
}
