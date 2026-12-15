// s03 "Stretch" (frames 0-4), full pace: the row as given (0); sorted by start, tiles and stones slide (1); 1–3 drops into
// the lane as the first block, last end 3 (2); 2–6 checked, 2 ≤ 3 (3); the block stretches to 1–6, last end 6 (4).
import { setup, member, ruleHtml, counterHtml, dock, camRig, fposAt, cueKeys, win, bump } from "./tk.js";
import { rig, CAM_RUN } from "./run.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W);
  const tara = member(W, "Tara");
  const rule = dock(W), vars = dock(W);
  const cam = camRig([
    { t: 0, pos: [0.0, 4.6, 17.6], look: [0.0, 3.8, -0.8] },
    { t: 0.2, ...CAM_RUN, d: 4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.8);
    const fp = fposAt(t, cueKeys(c, 0, 4), 0.6);
    const F = R.set(t, fp, {});
    rule.set(ruleHtml(P, F.at), 960, 130, win(t, 0.2, 1e9, 0.3), { ay: 0 });
    vars.set(counterHtml(P, "last end", String(F.vars.last_end), { color: P.amberInk, sub: `merged ${F.vars.merged.join(", ") || "—"}` }), 1880, 300, 1, { ax: -100, ay: 0, scale: 1 + 0.08 * bump(t, c("f4"), 0.5) });
    tara.set({ x: -7.4, z: 0.4, face: 1, nameOp: 0 });
  }
  return { W, frame };
}
