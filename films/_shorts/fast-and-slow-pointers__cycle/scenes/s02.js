// s02 "Slow and fast" (frame 0): the camera rises off the runners; the fog pulls back off the row and the stones read as
// the Stage's nodes 3, 2, 0, -4 (named one by one). The tail's arrow runs into the fog: "?". Tara (slow) and Arjun (fast)
// on the head; the Stage's three rules stack in as they are named (anchors move / check / meet).
import { setup, rig, X, N, fogMask, ruleChip, line1, tag, hud, pin, text, camRig, arrow, E, ramp, win, clamp, lerp } from "./fs.js";
import D from "./data.js";

const RULES = [["move", "move"], ["check", "check"], ["meet", "meet"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { fog: true });
  const r = rig(W);
  const stub = arrow(W, { color: P.coral });
  const what = tag(W, "?", { font: "serif", size: 140, weight: 700, color: P.coralInk });
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [X(0) - 3.4, 3.6, 9.6], look: [X(2), 1.0, -2.2] },
    { t: 0.2, pos: [-0.6, 7.4, 17.6], look: [-0.4, -0.6, -1.6], d: c("tara", 5) },
    { t: c("each", 10) - 0.4, pos: [-0.9, 7.8, 18.4], look: [-0.5, -0.9, -1.6], d: 3.0 },
  ]);
  const thick = (x, z) => clamp(0.12 + clamp((x - (X(1) + 0.9)) / 1.8) + fogMask(x, z));
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const clr = ramp(t, 0.3, 2.4, E.inOut);
    world(t, { sun: 0.3, storm: 0.18, haze: lerp(0.75, 0.6, clr), glow: 0.8, fogOp: lerp(0.6, 0.45, clr), fogMask: (x, z) => lerp(thick(x, z), clamp(fogMask(x, z)), clr) });
    // the values are named one by one: 3, 2, 0, -4
    const nk = (i) => (i < 2 ? 1 : ramp(t, c("nodes") + 0.45 * i, 0.5));
    const tp = ramp(t, c("tara"), 0.4), ap = ramp(t, c("arjun"), 0.4);
    // the role pills land as they are named
    r.set(t, 0, { back: { fade: 0 }, nodeFade: nk, taraName: tp, arjunName: ap, headOp: win(t, c("head"), 1e9, 0.3) });
    const fk = ramp(t, c("nodes") + 2.0, 1.0, E.out);
    stub.set({ a: r.nodes[N - 1].out(), b: [X(N - 1) + 1.9, 0.6, -2.8], bend: 0.15, bx: 0.6, k: fk, color: P.coral, glow: 0.3, fade: fk > 0 ? 1 : 0 });
    pin(W, what, [X(N - 1) + 1.5, 2.6, -2.6], win(t, c("nodes") + 2.6, 1e9, 0.4), { refDist: 12, scale: 1 + 0.06 * Math.sin(t * 3) });
    RULES.forEach(([cueName, at], i) => {
      text(chips[i], ruleChip(P, i + 1, at));
      const k = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], 960, 790 + i * 96, k, { ax: -50, ay: -50, scale: 0.96 + 0.04 * k });
    });
    void D; void line1;
  }
  return { W, frame };
}
