// s01 "Add up to nine" (frame 0): the library's bookmark sale; five price tiles rise; Tara asks (s01b).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, track, RX, RZ } from "./ts.js";
import { line1, mono, speakHop, ramp, win, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, field, bd, c } = setup(ctx);
  const r = rig(W), tr = track([[0, 0]]);
  const q = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [RX + 4.0, 4.4, 15.5], look: [RX + 2.6, 0.6, RZ - 1] },
    { t: 0.3, pos: [RX + 1.8, 2.6, 11.4], look: [RX + 1.8, 0.7, RZ], d: Math.max(3, c("tara", 8) - 0.8) },
  ]);
  const prices = ["eight", "three", "two", "four", "six"];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0006, bloom: 0.42 }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.25 });
    r.set(t, tr(t), { rise: D.nums.map((_, i) => ramp(t, c(`num${i}`, 1 + i) - 0.1, 0.5, E.outBack)), mapFade: 0, arjunFade: 0, arjunName: 0, taraHop: speakHop(t, c("tara")) });
    text(q, line1(P, `two prices that add up to ${mono(D.target, P.coralInk)}`, { size: 52, edge: P.coral }));
    hud(q, 960, 110, win(t, c("nine") - 0.1, 1e9, 0.35), { ax: -50 });
    void prices;
  }
  return { W, frame };
}
