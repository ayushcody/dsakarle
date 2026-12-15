// s01 "Ten stairs" (frame 0): golden afternoon on the hill fort. Ten sandstone stairs climb to the gate; Tara at the
// bottom hops up one stair, then two (the only two moves). Card: "10 stairs: 1 or 2 at a time" (n from the trace), then
// the question "ways to reach stair 10 = ?". Tara's line (s01b) with a small hop.
import { camRig, tag, hud, pin, pill, text } from "./lib.js";
import { setup, cast, lantern, mono, onStair, hopPos, stairX, stairTop } from "./fort.js";
import { row, E, ramp, win, clamp } from "./run.js";
import { line1 } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const R = row(W);
  const { ta, ar } = cast(W); ar.set({ fade: 0 }); lantern(ta, false);
  const card = tag(W, "", { size: 44 }), q = tag(W, "", { size: 44 });
  const p1 = pill(W, `${mono("1", P.tealInk ?? P.teal, 48)} stair`, { size: 46, weight: 650, color: P.ink, style: `border:3px solid ${P.teal}` });
  const p2 = pill(W, `${mono("2", P.teal, 48)} stairs`, { size: 46, weight: 650, color: P.ink, style: `border:3px solid ${P.teal}` });
  const T = { one: c("one", 4), two: c("two", 5.5), how: c("how", 7.5), tara: c("tara", 11) };
  const cam = camRig([
    { t: 0, pos: [0.6, 4.4, 17.4], look: [0.6, 2.2, 0] },
    { t: 0.1, pos: [-0.6, 3.6, 15.2], look: [-0.4, 2.0, 0], d: T.how - 0.3 },
    { t: T.how, pos: [0.4, 3.9, 15.8], look: [0.6, 2.4, 0], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.5, dusk: 0.1, aperture: 0.0007, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.8 });
    R.set(t, 0, 0, { flat: 0, idxOp: 0, dpOp: 0, ptrOp: 0 });
    // Tara: 0 -> 1 on "one stair", 1 -> 3 on "or two"; a small hop on her own line
    const h1 = ramp(t, T.one, 0.55, E.inOut), h2 = ramp(t, T.two, 0.65, E.inOut);
    let p = { x: stairX(0) - 0.15, y: stairTop(0) + 0.06 };
    if (h1 > 0) p = hopPos(0, 1, h1);
    if (h2 > 0) p = hopPos(1, 3, h2);
    const hop = t > T.tara && t < T.tara + 0.6 ? Math.sin(Math.PI * (t - T.tara) / 0.6) * 0.25 : 0;
    ta.set({ x: p.x, y: p.y + hop, z: 0.1, scale: 1.4, face: 1, refDist: 12, nameOp: 1 });
    pin(W, p1, [stairX(0.5), stairTop(1) + 1.6, 0.4], win(t, T.one, T.two - 0.05, 0.25), { refDist: 13 });
    pin(W, p2, [stairX(2), stairTop(3) + 1.7, 0.4], win(t, T.two, T.how, 0.25), { refDist: 13 });
    text(card, line1(P, `${mono(D.n, P.coralInk, 72)} stairs <span style="color:${P.ink3}">·</span> ${mono("1", P.teal, 72)} or ${mono("2", P.teal, 72)} at a time`, { size: 52 }));
    hud(card, 960, 120, win(t, 0.2, T.how - 0.1, 0.35), { ax: -50 });
    text(q, line1(P, `ways to reach stair ${mono(D.n, P.coralInk, 72)} ${mono("=", P.ink3, 64)} ${mono("?", P.coralInk, 80)}`, { size: 54, edge: P.coral }));
    hud(q, 960, 120, win(t, T.how, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, T.how, 0.5, E.outBack) });
  }
  return { W, frame };
}
