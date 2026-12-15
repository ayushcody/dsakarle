// s03 "Sort, then keep" (frames 0-6), full pace: the row as given (0); sorted by end, the tiles slide (1); last end −∞ (2);
// 1–2 checked (3) and kept: its stone drops into the lane, last end 2 (4); 2–3 checked, start 2 ≥ 2 (5) and kept,
// touching, last end 3 (6). Rule card in the Stage's words; last end / removed card (the trace's vars).
import { setup, member, ruleHtml, counterHtml, dock, camRig, fposAt, cueKeys, win, bump } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const tara = member(W, "Tara");
  const rule = dock(W), vars = dock(W);
  const cam = camRig([
    { t: 0, pos: [0.2, 6.0, 16.4], look: [0.2, 1.7, -0.6] },
    { t: 0.2, ...CAM_RUN, d: 4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.3);
    const fp = fposAt(t, cueKeys(c, 0, 6), 0.6);
    const F = R.set(t, fp, {});
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    vars.set(counterHtml(P, "last end", String(F.vars.last_end), { color: P.amberInk ?? P.ink, sub: `removed ${F.vars.removed}` }), 1880, 300, 1, { ax: -100, ay: 0, scale: 1 + 0.08 * bump(t, c("f4"), 0.5) + 0.08 * bump(t, c("f6"), 0.5) });
    tara.set({ x: -5.4, z: 0.2, face: 1, nameOp: 0 });
  }
  return { W, frame };
}
