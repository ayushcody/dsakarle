// s03 "First look" (frames 0-1), at full pace: Tara (i) on box 0, the Stage's focus (coral); compare: 7 is not 4
// (frame 1, amber, the trace's 'not 4' on the ground in front), slots checked 1 / 5.
import { camRig } from "./lib.js";
import { setup, rig, rowCam, member, fposAt, frameAt, ruleCard, RZ, E, ramp, win, hud, text, tag } from "./arr.js";
import { taraAt, targetCard } from "./walk.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W), tara = member(W, "Tara", "i");
  const rule = tag(W, "", { size: 40 }), card = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, ...rowCam(1.05, 0, { ly: 1.05 }) },
    { t: 0.2, ...rowCam(0.92, -0.6, { ly: 1.0 }), d: 3.4 },
    { t: c("on", 8) - 0.3, ...rowCam(0.98, -0.2, { ly: 1.0 }), d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0014, bloom: 0.4 });
    cor.set(t, { camX: 2, clock: 12 });
    const fp = fposAt(t, [[0, 0], [c("f1"), 1]], 0.6);
    const f = frameAt(fp);
    r.set(t, fp, { ptrOp: 0, annPos: (i) => [i, 0.03, RZ + 1.35], annOp: win(t, c("f1") + 0.3, 1e9, 0.3) });
    const p = taraAt(fp);
    tara.set({ ...p, face: 1, scale: 1.2, refDist: 10, pillDz: 1.65, nameOp: 1 - win(t, c("f1") + 0.2, 1e9, 0.3) });
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, 0.1, 1e9, 0.3), { ax: -50 });
    text(card, targetCard(P, f, { gColor: f.gauge.value ? P.coralInk : P.ink }));
    hud(card, 1850, 360, win(t, 0.2, 1e9, 0.3), { ax: -100, ay: -50 });
    void E; void ramp;
  }
  return { W, frame };
}
