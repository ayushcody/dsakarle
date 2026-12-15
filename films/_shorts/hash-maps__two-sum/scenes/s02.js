// s02 "A seen map" (frame 0): the seen bookcase (number -> index, buckets 0-4) slides in beside the row; the Stage's
// rules on the rule card as they are named.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, track, RX } from "./ts.js";
import { ruleCard, line1, mono, ramp, win } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, field, bd, c } = setup(ctx);
  const r = rig(W), tr = track([[0, 0]]);
  const rule = tag(W, "", { size: 40 }), lab = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [RX + 1.8, 2.6, 11.4], look: [RX + 1.8, 0.7, 1.4] },
    { t: c("seen", 0.5) - 0.2, pos: [-1.8, 3.2, 18.2], look: [-1.8, 2.3, 0.3], d: 3.0 },
  ]);
  const order = [["seen", "init"], ["need", "need"], ["look", "check"], ["there", "found"], ["not", "store"]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.12, aperture: 0.0005, bloom: 0.4 }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.35 });
    r.set(t, tr(t), { mapFade: ramp(t, c("seen") - 0.3, 0.9), arjunFade: ramp(t, c("need") - 0.5, 0.6), arjunName: ramp(t, c("need"), 0.4) });
    let a = null; for (const [cn, an] of order) if (t >= c(cn) - 0.2) a = an;
    if (a) text(rule, ruleCard(P, D.anchors[a], { size: 48, color: a === "found" ? P.found : P.coral, ink: a === "found" ? P.foundInk : P.coralInk }));
    hud(rule, 960, 110, win(t, c("seen") - 0.2, 1e9, 0.3), { ax: -50 });
    text(lab, line1(P, `seen: ${mono("number → index", P.coralInk)}`, { size: 44 }));
    hud(lab, 1400, 1010, win(t, c("seen") + 0.4, 1e9, 0.4), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
