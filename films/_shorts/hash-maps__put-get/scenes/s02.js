// s02 "Hash, then walk" (frame 0): the bookcase's five shelves get their bucket numbers 0-4 (the Stage's picture); the
// machine's window shows 'key % 5'; the Stage's rules appear on the rule card as they are named.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, track } from "./hm.js";
import { ruleCard, ramp, win } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, field, bd, c } = setup(ctx);
  const r = rig(W), tr = track([[0, 0]]);
  const rule = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-3.0, 3.0, 13.0], look: [-3.0, 2.2, 0.5] },
    { t: c("five", 1) - 0.2, pos: [0.8, 3.4, 18.4], look: [0.8, 2.6, 0], d: 3.0 },
  ]);
  const order = [["five", "init"], ["hash", "hash"], ["walk", "walk"], ["put", "insert"], ["repl", "update"], ["get", "found"], ["none", "missing"]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0005, bloom: 0.4 }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.3 });
    r.set(t, tr(t), { idxOp: ramp(t, c("five") + 0.2, 0.6), display: `key % ${D.NB}`, dispOp: ramp(t, c("mod") - 0.1, 0.3), nameOp: 1 });
    let a = null; for (const [cn, an] of order) if (t >= c(cn) - 0.2) a = an;
    if (a) text(rule, ruleCard(P, D.anchors[a], { size: 48 }));
    hud(rule, 960, 110, win(t, c("five") - 0.2, 1e9, 0.3), { ax: -50 });
  }
  return { W, frame };
}
