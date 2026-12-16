// s05 "Pops are cheap" (frame 19, done), the SIGNATURE: the camera glides up and round the new block while 7 3 9 (the
// trace's result) light found-green in a wave and the popped 4 stays grey past the end. A tally card: pops 6 · copies 4.
// Time and space from the lesson text (pop_back is O(1); the vector's space). On "Space stays" the array rises back into
// a flat of eight rooms, three windows lit.
import { camRig } from "./lib.js";
import { flat, RW } from "./flats.js";
import { setup, rig, line1, mono, X, ZN, E, ramp, win, tag, hud, text, clamp } from "./vec.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const cap = D.result.capacity, home = flat(W, cap), FX = X(3.5) - (cap * RW) / 2;
  const tally = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-4.6, 5.8, 14.2], look: [-4.6, 0.5, ZN + 0.6] },
    { t: 0.3, pos: [-0.6, 3.8, 11.4], look: [-4.9, 0.7, ZN + 0.6], d: 4.2, e: E.inOut },
    { t: c("space", 12) - 0.4, pos: [1.6, 4.8, 15.4], look: [-4.0, 1.2, ZN], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const warm = ramp(t, 0, 6);
    world(t, { sun: 0.45 + 0.25 * warm, sunK: 0.7 + 0.2 * warm });
    const wave = t < c("six") ? -1 : clamp((t - c("six")) / 0.3, 0, 3);
    const rise = ramp(t, c("space"), 1.4, E.inOut);
    r.set(t, 18 + ramp(t, 0.05, 0.6), { wave, newFade: 1 - ramp(t, c("space"), 0.5), cast: 1 - ramp(t, c("space"), 0.6) });
    home.set({ x0: FX, z: ZN, rise, fade: rise > 0.01 ? 1 : 0, occ: [...Array(cap)].map((_, i) => (i < D.result.items.length ? 1 : 0)), glow: 0.6 });
    text(tally, line1(P, `pops ${mono(String(D.ops), P.teal)} <span style="color:${P.ink3}">·</span> copies ${mono(String(D.result.copies), P.amberInk)}`, { size: 56, edge: P.found, bw: 3 }));
    hud(tally, 960, 1030, win(t, c("six"), 1e9, 0.4), { ax: -50, ay: -100 });
    text(cost, line1(P, `${mono(D.time, P.foundInk)} per pop <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 60, weight: 700, edge: P.found, bw: 3 }));
    hud(cost, 960, 110, win(t, c("one") - 0.1, 1e9, 0.4), { ax: -50 });
  }
  return { W, frame };
}
