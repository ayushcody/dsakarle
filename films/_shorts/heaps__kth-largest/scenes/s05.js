// s05 "The root is the answer" (frame 15) -- SIGNATURE: the podium. The four cards left in the heap lift off the tree
// one by one onto four wooden steps in front of the board, largest highest (6, 5, 5, 4: data.js ranked, from the
// trace's last heap); the camera glides round and down to the lowest step, where the 4 (the heap's root, the trace's
// result) lights found-green, '4th largest'. Cost from the lesson's worked example (code/make_data.py); Arjun's line.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, hudRun, ramp, win, E } from "./kl.js";
import { line1, mono, speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd, c } = setup(ctx);
  const set = world(W, bd), r = rig(W), h = hudRun(W);
  const cost = tag(W, "", { size: 40 });
  const tp = c("pod", 2), tg = Math.max(c("root", 5), tp + 2.9);
  const cam = camRig([
    { t: 0, pos: [0.0, 3.25, 12.8], look: [0.0, 3.05, 0] },
    { t: tp + 0.3, pos: [-2.6, 2.4, 11.2], look: [-0.8, 1.7, 0.6], d: 3.4, e: E.inOut },
    { t: c("arjun", tg + 8) - 2.6, pos: [0.6, 2.8, 12.4], look: [0.4, 1.9, 0.4], d: 2.4, e: E.inOut },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const green = ramp(t, tg, 0.6);
    set(t, { sun: 0.66 + 0.1 * green, glow: 0.6 });
    r.set(t, D.frames.length - 1, { podium: ramp(t, tp, 3.0, (x) => x), green, ansOp: ramp(t, tg + 0.3, 0.4), kOp: 0, cast: ramp(t, c("arjun", 1e9) - 1.0, 0.6), arjunHop: speakHop(t, c("arjun", 1e9)), taraOp: 0, arjunX: 4.4, sshow: () => 1 - ramp(t, tp, 1.0) });
    const f = D.frames[D.frames.length - 1];
    h(t, f, { ruleOp: win(t, 0.2, c("cost") - 0.4, 0.3), cntOp: win(t, 0, tp + 0.5, 0.3) });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 56 }));
    hud(cost, 960, 110, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
