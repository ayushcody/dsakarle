// s04 "Faster + predict": the remaining steps with a "▸▸ step N of M" counter, and the trace's predict pause: on frame
// PF the predict card (the trace's own question) replaces the rule card, held through the pause (gap_before 2.5 s on
// the answer beat), then its answer as frame PF + 1 plays. Same file in the three simple-sort shorts.
import { camRig } from "./lib.js";
import { setup, rig, fposAt, keysFor, varsCard, counterRows, ruleCard, RULEX, predictCard, stepCard, F, win, tag, hud, text } from "./srt.js";
import D from "./data.js";

const { A, PF, END } = { "bubble-sort": { A: 10, PF: 19, END: 20 }, "selection-sort": { A: 8, PF: 12, END: 22 }, "insertion-sort": { A: 10, PF: 11, END: 31 } }[D.algo];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === PF);
  const cam = camRig([
    { t: 0, pos: [0, 4.1, 11.3], look: [0, 1.4, 0] },
    { t: 0.2, pos: [0, 4.3, 11.8], look: [0, 1.45, 0], d: c("p" + PF, 8) - 0.5 },
    { t: c("p" + PF, 8) - 0.2, pos: [0, 4.5, 12.4], look: [0, 1.5, 0], d: 3.2 },
    { t: c("f" + (PF + 1), 12) + 1.5, pos: [0, 4.3, 11.8], look: [0, 1.45, 0], d: 4 },
  ]);
  const K = keysFor(c, A, END);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const fp = fposAt(t, K, 0.5);
    const p0 = c("p" + PF) - 0.2, p1 = c("f" + (PF + 1)) + 2.0;
    const inPred = win(t, p0, p1, 0.35);
    r.set(t, fp, { keyLabel: 1 - inPred, winLabel: 1 - inPred });
    const f = F[Math.min(END, Math.round(fp))];
    text(rule, ruleCard(P, f.at));
    hud(rule, RULEX, 120, win(t, 0.1, p0 - 0.1, 0.3) + win(t, p1 + 0.4, 1e9, 0.3), { ax: -50 });
    text(pred, predictCard(P, q, t >= c("f" + (PF + 1))));
    hud(pred, 760, 110, inPred, { ax: -50 });
    text(vars, varsCard(P, counterRows(P, f)));
    hud(vars, 1860, 100, 1, { ax: -100 });
    text(step, stepCard(P, f));
    hud(step, 960, 1040, win(t, 0.2, p0 - 0.1, 0.3) + win(t, p1 + 0.4, 1e9, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
