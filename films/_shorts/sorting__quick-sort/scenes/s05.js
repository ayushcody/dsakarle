// s05 "Every pivot lands" (frames 10-26): fast-forward with the step counter. The left side (0-3) gets pivot 3 (lands at
// index 2, frame 15), then 2 (19); 1 is alone (20); the right side (5-7) gets pivot 7: 8 waits, 6 swaps in, 7 lands (25).
// Done (26): every paper found-green; a green wave along the trace's result; cost from the lesson template's note.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, fposAt, ramp, win, clamp } from "./qck.js";
import { hudRun } from "./run.js";
import { line1, mono } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.0, 4.6, 12.8], look: [0.0, 0.9, 0.6] },
    { t: 0.2, pos: [0.0, 4.3, 12.2], look: [0.0, 0.9, 0.6], d: Math.max(3, c("f26", 10)) },
    { t: c("f26", 10) + 0.2, pos: [0.0, 4.0, 14.4], look: [0.0, 1.1, 0.4], d: 2.6 },
  ]);
  const K = [[0, 9], ...Array.from({ length: 17 }, (_, n) => [c("f" + (10 + n)), 10 + n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, c("f26"), 2.0);
    set(t, { sun: 0.24 + 0.2 * glow, glow: 0.3 * glow });
    const fp = fposAt(t, K, 0.36);
    const green = t < c("f26") + 0.3 ? -1 : clamp((t - c("f26") - 0.3) / 0.14, 0, D.n);
    r.set(t, fp, { green, cast: ramp(t, c("f26"), 0.6), ptrOp: 1 - ramp(t, c("f26") - 0.2, 0.3) });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0.2, c("cost") - 0.3, 0.3), cntOp: win(t, 0, c("cost") - 0.3, 0.3), stepOp: win(t, 0, c("f26") + 0.6, 0.3) });
    text(res, line1(P, mono(D.result.join(" "), P.foundInk), { size: 76, edge: P.found, bw: 3 }));
    hud(res, 960, 1000, ramp(t, c("f26") + 1.4, 0.4), { ax: -50, ay: -100 });
    text(cost, line1(P, `${mono(D.avg, P.coralInk)} average <span style="color:${P.ink3}">·</span> ${mono(D.worst, P.error)} worst <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 50 }));
    hud(cost, 960, 120, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
