// s03 "Last number first" (frames 1-2): j lands on the first free slot and the last number (1) hops from index 4 to 5
// (frame 1); the trace's predict on frame 1 (which-moves-next: slot 4 is free, which number moves in?), held 2.5 s;
// the answer (frame 2): the 4, from index 3. Rule card, gauge and the trace's annotation are the three texts.
import { camRig } from "./lib.js";
import { setup, rig, rowCam, member, fposAt, frameAt, counter, ruleCard, predictCard, big, RZ, E, ramp, win, hud, text, tag } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W), V = D.frames[0].vars;
  const arjun = member(W, "Arjun", null), tara = member(W, "Tara", null);
  const rule = tag(W, "", { size: 40 }), gauge = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 1), mover = D.frames[1].cells[q.answer];
  const cam = camRig([
    { t: 0, ...rowCam(1.02) },
    { t: 0.2, ...rowCam(0.96, 0.5), d: 3.2 },
    { t: c("p1", 9) - 0.3, ...rowCam(0.94, 0.5, { ly: 0.45 }), d: 2.6 },
    { t: c("end", 14) - 0.3, ...rowCam(0.96, 0.6), d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0014, bloom: 0.4 });
    cor.set(t, { camX: 3, clock: 32 });
    const fp = fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2]], 1.1);
    const f = frameAt(fp);
    r.set(t, fp, { ptrOp: 1, annOp: win(t, c("f1") + 0.8, c("p1") - 0.3, 0.3) + win(t, c("end") + 0.2, 1e9, 0.3) });
    arjun.set({ x: 7.4, z: RZ + 0.3, pillDz: 0.7, face: -1, scale: 1.3, refDist: 10, carry: String(V.value), nameOp: 1 });
    tara.set({ x: -1.85, z: RZ + 0.3, pillDz: 0.7, face: 1, scale: 1.3, refDist: 10, nameOp: 1 });
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f1") - 0.2, c("p1") - 0.3, 0.3) + win(t, c("end"), 1e9, 0.3), { ax: -50 });
    const ans = t >= c("f2");
    text(pred, predictCard(P, ans ? `${big(mover, P.foundInk, 72)} moves in, from index ${big(q.answer, P.ink, 72)}` : q.prompt, null, ans));
    hud(pred, 960, 120, win(t, c("p1") - 0.2, c("end") - 0.2, 0.35), { ax: -50 });
    text(gauge, counter(P, f.gauge.label, `${f.gauge.value} / ${f.gauge.max}`));
    hud(gauge, 1700, 330, win(t, 0.2, 1e9, 0.3), { ax: -50, ay: -50 });
    void E; void ramp;
  }
  return { W, frame };
}
