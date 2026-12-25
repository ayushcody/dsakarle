// s03 "Skip or take" (frames 1-4), the one cell at full pace: dp[1][1] is too heavy and copies the cell above (frame
// 2); dp[1][2] turns coral and reads the cell above (skip: 0) and the cell up and back by item one's weight (take:
// 0 + 3), both amber with arcs and pills (frame 3); 3 wins and flashes in (frame 4). Rule card in the Stage's words,
// the trace's 'cells filled' counter, the formula from the frame's vars at the bottom.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, fort } from "./fort.js";
import { shelf, formula, cx, cy, E, ramp, win } from "./run.js";
import { fAt, ruleCard, counterCard, line1 } from "./hudkit.js";
import D from "./data.js";

export const filledCard = (P, fr) => counterCard(P, D.gaugeLabel, String(fr.filled), { of: D.gaugeMax, color: fr.filled === D.gaugeMax ? P.foundInk : P.ink, edge: fr.filled === D.gaugeMax ? P.found : P.rule });
export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const S = shelf(W);
  const rule = tag(W, "", { size: 44 }), cnt = tag(W, "", { size: 44 }), form = tag(W, "", { size: 44 });
  const KEYS = [[0, 1], [c("f2", 2), 2], [c("f3", 5), 3], [c("f4", 10), 4]];
  const cam = camRig([
    { t: 0, pos: [1.4, 3.3, 13.0], look: [1.2, 2.85, 0] },
    { t: 0.1, pos: [cx(1.4), cy(0.5) + 0.2, 9.6], look: [cx(1.4), cy(0.5) + 0.35, 0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.45, dusk: 0.25, aperture: 0.0007, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.8 });
    F.set(t, { stairs: false, towerFade: 0, torches: 0.35 });
    const { f, since } = fAt(t, KEYS), fr = D.frames[f];
    S.set(t, f, since, { refDist: 9, capOp: 0 });
    text(rule, ruleCard(P, D.anchors[fr.at]));
    hud(rule, 960, 110, win(t, 0.2, 1e9, 0.3), { ax: -50 });
    text(cnt, filledCard(P, fr));
    hud(cnt, 1700, 300, win(t, 0.3, 1e9, 0.3), { ax: -50, ay: -50 });
    text(form, line1(P, formula(P, fr), { edge: P.coral }));
    hud(form, 960, 960, win(t, c("f2") - 0.2, 1e9, 0.3), { ax: -50, ay: -50 });
    void E; void ramp;
  }
  return { W, frame };
}
