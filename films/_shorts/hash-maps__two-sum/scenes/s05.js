// s05 "The pair" (frames 15-16), the SIGNATURE: found [1, 4] (15), done (16). On 'One pass' the camera glides low along
// the price row while a wave of hops runs 8 -> 3 -> 2 -> 4 -> 6 (looked-at prices stay grey), the pair (indexes 1 and 4) stays lit with its seen
// tile 3:1; the cost card is the Hash Maps template's. Arjun (s05b).
import { tag, hud, text, camRig, bump } from "./lib.js";
import { setup, rig, track, hudRun, RX, RZ } from "./ts.js";
import { line1, mono, speakHop, win, ramp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, field, bd, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const cost = tag(W, "", { size: 40 });
  const tr = track([[0, 14], [c("f15"), 15], [c("f16"), 16]]);
  const one = c("one", 5), [a, b] = D.result;
  const cam = camRig([
    { t: 0, pos: [-1.6, 3.1, 17.4], look: [-1.6, 2.3, 0.3] },
    { t: one - 1.4, pos: [RX - 0.4, 1.7, 8.0], look: [RX + 1.2, 0.8, RZ], d: 3.8, e: E.inOut },
    { t: one + 2.5, pos: [RX + 4.4, 1.7, 8.0], look: [RX + 4.6, 0.8, RZ], d: 3.4, e: E.inOutSine },
    { t: c("arjun", one + 8) - 0.6, pos: [-1.8, 3.2, 18.2], look: [-1.8, 2.3, 0.3], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, one, 2);
    W.mood({ sun: 0.2 + 0.2 * glow, aperture: 0.0006, bloom: 0.42 + 0.06 * glow }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.35 + 0.25 * glow });
    const s = tr(t);
    // the wave: each price hops as the one pass reaches it, in its own role from the trace: the looked-at ones stay
    // "visited" grey and only the pair (the done frame's marks, 1 and 4) is ever found-green
    const rowHop = D.nums.map((_, i) => 0.45 * bump(t, one + 0.3 + i * 0.45, 0.7));
    r.set(t, s, { rowHop, taraName: 1 - win(t, one - 1.2, c("arjun", one + 8) - 0.6, 0.4), bmarks: [{ bucket: 3, slot: 1, role: "found" }], arjunHop: speakHop(t, c("arjun")), idxOp: 1 - win(t, one - 0.6, c("arjun", one + 8) - 0.6, 0.4), arjunName: 1 - win(t, one - 1.2, c("arjun", one + 8) - 0.6, 0.4) });
    const fd = t >= c("f15") - 0.1;
    h(t, s.f, { ruleOp: win(t, 0, one - 0.3, 0.3),
      bottom: fd ? line1(P, `${mono(D.nums[a])} + ${mono(D.nums[b])} = ${mono(D.target)} <span style="color:${P.ink3}">·</span> pair ${mono(`[${a}, ${b}]`, P.foundInk)}`, { size: 56, edge: P.found }) : undefined,
      botOp: 1 });
    text(cost, line1(P, `<span style="color:${P.ink3}">time</span> ${mono(D.time, P.coralInk)}<br><span style="color:${P.ink3}">space</span> ${mono(D.space, P.coralInk)}`, { size: 46 }));
    hud(cost, 960, 110, win(t, one + 0.4, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
