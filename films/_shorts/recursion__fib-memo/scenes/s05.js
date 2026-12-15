// s05 "Never solve twice" (frames 19-21): fib(5) asks fib(3): the second hit (frame 20; the four calls plain recursion
// would make there grow as red ghosts and fold into slot 3); fib(5) = 3 + 2 = 5 is saved in slot 5 (21) and the root
// turns found-green. A found-green wave runs along the filled memo slots; the gauge ends at 9 (plain: 15); cost card
// from the lesson's worked example (Fibonacci Number: O(n) time, O(n) space).
import { camRig, tag, hud, text } from "./lib.js";
import { setup, box, mono } from "./fair.js";
import { rig, CAM_RUN, TZ, NX, NY, E, ramp, win, clamp } from "./memo.js";
import { hudRun } from "./run.js";
import { fposAt } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const cost = tag(W, "", { size: 44 });
  const hitId = D.frames[20].calls.at(-1).id, hj = D.pos[hitId], slot = +D.frames[20].calls.at(-1).label.match(/\d+/)[0];
  const T = { f19: c("f19", 1), f20: c("f20", 2.5), g: c("saved", 4), f21: c("f21", 6), nine: c("nine", 7.5), cost: c("cost", 10) };
  const cam = camRig([
    { t: 0, pos: CAM_RUN.pos, look: CAM_RUN.look },
    { t: 0.2, pos: [0.4, 2.9, 13.7], look: [0.4, 2.6, TZ], d: Math.max(3, T.f21 - 0.2) },
    { t: T.f21 + 0.2, pos: [0, 3.1, 14.6], look: [0, 2.6, TZ], d: 3.0 },
  ]);
  const K = [[0, 18], [T.f19, 19], [T.f20, 20], [T.f21, 21]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, T.f21, 2);
    mood({ sun: 0.34 + 0.15 * glow, aperture: 0.0008, bloom: 0.42 });
    back.set(t, { glow: 0.2 * glow });
    const fp = fposAt(t, K, 0.6);
    const grow = ramp(t, T.g - 0.3, 1.1, (x) => x), fold = ramp(t, T.g + 1.0, 0.9);
    const pulse = Math.max(0, Math.sin(Math.PI * clamp((t - T.g - 1.6) / 1.4)));
    // the wave: each filled slot (2..5) lifts green in turn once fib(5) is saved
    const wave = (q) => Math.max(0, Math.sin(Math.PI * clamp((t - T.nine - (q - 2) * 0.2) / 0.7)));
    const wq = [2, 3, 4, 5].reduce((b, q) => (wave(q) > wave(b) ? q : b), 2);
    r.set(t, fp, { ghost: { id: hitId, grow, fold },
      pulse: t < T.nine ? { slot, k: pulse } : { slot: wq, k: wave(wq) },
      saved: { html: `${D.saved[20]} calls saved`, at: [2.3, 1.4, TZ + 0.3], op: win(t, T.g + 0.2, T.f21, 0.3) } });
    h(t, r.frame(fp), { ruleOp: win(t, 0.1, T.cost - 0.4, 0.3), cntOp: 1 });
    text(cost, box(P, `${mono(D.time, P.coralInk, 72)} <span style="font-size:50px;font-weight:650;color:${P.ink}">time</span><span style="display:inline-block;width:40px"></span>${mono(D.space, P.coralInk, 72)} <span style="font-size:50px;font-weight:650;color:${P.ink}">space</span><div style="font-size:44px;color:${P.ink2};margin-top:4px">each k solved once</div>`, { edge: P.coral, bw: 3, pad: "12px 40px" }));
    hud(cost, 960, 110, win(t, T.cost - 0.2, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
