// s05 "Every max" (frames 13-26), the SIGNATURE: frames 13-25 fast-forwarded with the step counter; on 'Each index' the
// trace's done frame (26): the camera glides down and round to a low angle along the row while a found-green wave lights the
// winners (the done frame's found marks) left to right, and the maxima land at the bottom. Cost: the lesson's own
// 'Sliding Window Maximum' example (content/topics/queues.json). Arjun's line (s05b).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, F, LAST, X, N } from "./wm.js";
import { hudRun } from "./run.js";
import { line1, mono, speakHop, ffKeys, fposAt, win, ramp, clamp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd, fr, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const t0 = c("same", 0.3), done = c("each", 8);
  const cam = camRig([
    { t: 0, pos: [0.4, 6.6, 12.0], look: [0.2, 1.0, 1.8] },
    { t: 0.3, pos: [1.0, 7.4, 13.4], look: [0.8, 1.0, 1.6], d: Math.max(3, done - 0.6) },
    { t: done - 0.2, pos: [6.4, 5.0, 11.8], look: [0.2, 0.8, 1.2], d: 4.2, e: E.inOut },
    { t: c("arjun", done + 8) - 0.3, pos: [5.4, 5.6, 12.6], look: [0.0, 0.9, 1.2], d: 3.0 },
  ]);
  // every fast-forwarded frame has its own f<N> cue (0.42 s apart after 'Then the same moves'), so the Stage sync is exact
  const keys = [[0, 12], ...Array.from({ length: LAST - 13 }, (_, i) => [c(`f${13 + i}`), 13 + i]), [done, LAST]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, done, 2);
    W.mood({ sun: 0.65, aperture: 0.0006, bloom: 0.48 + 0.08 * glow }); bd.set(t, { glow: 0.3 }); fr.set(t, { glow: 0.35 + 0.3 * glow });
    const fp = fposAt(t, keys, 0.4);
    const wave = t < done + 0.3 ? undefined : clamp((t - done - 0.3) / 0.25, 0, N + 0.2);
    r.set(t, fp, { wave, arjunAt: t > done - 0.5 ? { x: X(N - 1) + 0.9, z: -1.2, face: -1, hop: speakHop(t, c("arjun")) } : undefined,
      nameOp: 1 - ramp(t, done, 0.4) });
    const f = F[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0.2, done - 0.3, 0.3), outOp: 1, stepOp: win(t, t0 - 0.2, done - 0.2, 0.3), allGreen: t >= done });
    text(cost, line1(P, `<span style="color:${P.ink3}">time</span> ${mono(D.time, P.coralInk)} <span style="color:${P.ink3}">· space</span> ${mono(D.space, P.coralInk)}`, { size: 46 }));
    hud(cost, 960, 110, win(t, done + 0.6, 1e9, 0.35), { ax: -50 });
    text(res, line1(P, `maxima: ${mono(D.result.join(" "), P.foundInk)}`, { size: 66, edge: P.found, bw: 3 }));
    hud(res, 960, 1010, win(t, done + 1.8, 1e9, 0.4), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
