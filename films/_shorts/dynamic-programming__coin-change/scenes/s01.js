// s01 "Six at the gate" (frame 0): the fort wall in the golden afternoon; the gate's toll box with its amount, 6; Tara
// with three coin tokens 1, 3, 4 (the preset's coins). Card: "make 6 with coins 1, 3, 4: fewest coins?". On Tara's
// line biggest first (code: greedy 4, 1, 1, run for real in make_data.py) drops its coins into the box one by one, and
// the card reads "biggest first: 4 + 1 + 1 = 3 coins".
import { camRig, tag, hud, pin, text } from "./lib.js";
import { setup, fort, cast, lantern, mono } from "./fort.js";
import { row, coinHtml, BOX, E, ramp, win, lerp, clamp } from "./run.js";
import { line1 } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const R = row(W);
  const { ta, ar } = cast(W); ar.set({ fade: 0 }); lantern(ta, false);
  const card = tag(W, "", { size: 44 }), gcard = tag(W, "", { size: 44 });
  const coins = D.coins.map((v) => tag(W, coinHtml(v), { size: 52 }));
  const drops = D.greedy.map((v) => tag(W, coinHtml(v, { s: 76, px: 44 }), { size: 52 }));
  const T = { coins: c("coins", 3), fewest: c("fewest", 7), tara: c("tara", 10), g: [c("g0", 10.5), c("g1", 11.4), c("g2", 12.1)] };
  const TX = 0.6;
  const cam = camRig([
    { t: 0, pos: [3.4, 3.2, 12.6], look: [3.4, 1.4, 0] },
    { t: 0.1, pos: [2.6, 2.8, 10.8], look: [2.8, 1.3, 0], d: T.tara },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.5, dusk: 0.15, aperture: 0.0007, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.8 });
    F.set(t, { stairs: false, towerFade: 0, torches: 0.25 });
    R.set(t, 0, 0, { fade: 0, idxOp: 0, dpOp: 0, plaqueOp: 0, coinOp: 0 });
    const hop = t > T.tara && t < T.tara + 0.6 ? Math.sin(Math.PI * (t - T.tara) / 0.6) * 0.25 : 0;
    ta.set({ x: TX, y: hop, z: 0.9, scale: 1.5, face: 1, refDist: 10, nameOp: 1 });
    coins.forEach((el, k) => pin(W, el, [TX - 0.9 + k * 0.9, 2.45, 0.9], win(t, T.coins + 0.25 * k, 1e9, 0.3), { refDist: 10 }));
    // biggest first: each coin flies from Tara to the toll box's slot
    D.greedy.forEach((v, k) => {
      const u = ramp(t, T.g[k], 0.7, E.inOut), from = [TX + 0.6, 1.4, 0.9], to = [BOX[0], 1.5, BOX[2]];
      const p = [lerp(from[0], to[0], u), lerp(from[1], to[1], u) + Math.sin(Math.PI * u) * 1.2, lerp(from[2], to[2], u)];
      pin(W, drops[k], p, t >= T.g[k] ? (u < 1 ? 1 : 1 - ramp(t, T.g[k] + 0.7, 0.2)) : 0, { refDist: 10 });
    });
    text(card, line1(P, `make ${mono(D.amount, P.coralInk, 72)} with ${D.coins.map((v) => mono(v, P.ink, 64)).join(", ")} <span style="color:${P.ink3}">·</span> fewest coins?`, { size: 50 }));
    hud(card, 960, 110, win(t, 0.2, T.g[2] + 0.4, 0.35), { ax: -50 });
    text(gcard, line1(P, `biggest first: ${D.greedy.map((v) => mono(v, P.ink, 64)).join(` ${mono("+", P.ink3, 56)} `)} ${mono("=", P.ink3, 56)} ${mono(D.greedy.length, P.coralInk, 76)} coins`, { size: 50 }));
    hud(gcard, 960, 110, win(t, T.g[2] + 0.5, 1e9, 0.35), { ax: -50 });
    void clamp;
  }
  return { W, frame };
}
