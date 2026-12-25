// s05 "Two coins" (frame 31, done), the SIGNATURE: dp[6] = 2 turns found-green; then the trail back through the row
// (D.trail, from the trace's last improving 'keep' for each amount): a coral hop of 3 from dp[6] to dp[3], another from
// dp[3] to dp[0], each cell turning green as the trail passes, each hop dropping a gold 3-coin that flies into the toll
// box, where the two coins settle beside biggest-first's three (4, 1, 1), dimmed. The camera glides round to the box.
// Cost card: O(amount · number of coins) time, O(amount) space (the lesson's Coin Change example).
import { camRig, tag, hud, pin, text, line } from "./lib.js";
import { setup, fort, cast, lantern, mono } from "./fort.js";
import { row, coinHtml, ax, BH, BD, BOX, E, ramp, win, lerp, clamp } from "./run.js";
import { costCard, line1 } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const R = row(W);
  const { ta, ar } = cast(W); ar.set({ fade: 0 }); lantern(ta, false);
  const res = tag(W, "", { size: 44 }), cost = tag(W, "", { size: 44 });
  const hops = D.trail.map(([a, coin]) => line(W, R.arcPts(a - coin, a), { color: P.coral, r: 0.06 }));
  const flying = D.trail.map(([, coin]) => tag(W, coinHtml(coin), { size: 52 }));
  const greedy = D.greedy.map((v) => tag(W, coinHtml(v, { s: 64, px: 36, op: 0.45 }), { size: 40 }));
  const T = { f31: c("f31", 0.8), three: c("three", 2.2), every: c("every", 5), tara: c("tara", 12) };
  const HOP = 1.1, tH = (k) => T.three + 0.1 + k * HOP;
  const cam = camRig([
    { t: 0, pos: [1.2, 3.2, 12.2], look: [1.2, 1.5, 0] },
    { t: 0.1, pos: [1.6, 3.4, 13.6], look: [1.6, 1.3, 0], d: 2.0 },
    { t: tH(D.trail.length), pos: [8.6, 3.4, 9.4], look: [3.2, 1.2, 0], d: 3.6, e: E.inOut },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.5, dusk: 0.3 + 0.15 * ramp(t, T.every, 3), aperture: 0.0007, bloom: 0.42 });
    back.set(t, { glow: 0.1, cloudFade: 0.8 });
    F.set(t, { stairs: false, towerFade: 0, torches: 0.3 });
    // cells the trail has reached turn green: 6 first (done frame), then 3, then 0
    const found = [];
    D.trail.forEach(([a, coin], k) => { if (t >= tH(k) + HOP * 0.7) found.push(a - coin); });
    R.set(t, D.frames.length - 1, 1, { found });
    D.trail.forEach(([a, coin], k) => {
      hops[k].draw(ramp(t, tH(k), HOP * 0.7, E.inOut), 1);
      const b = a - coin, h = R.arcH(coin), top = [(ax(a) + ax(b)) / 2, BH + 0.62 + h + 0.15, BD / 2 - 0.2];
      const u = ramp(t, tH(k) + HOP * 0.6, 1.2, E.inOut), rest = [BOX[0] - 0.25 + k * 0.5, 1.55, BOX[2] + 0.2];
      const p = [lerp(top[0], rest[0], u), lerp(top[1], rest[1], u) + Math.sin(Math.PI * u) * 1.0, lerp(top[2], rest[2], u)];
      pin(W, flying[k], p, ramp(t, tH(k) + 0.3, 0.3), { refDist: 10.5 });
    });
    greedy.forEach((el, k) => pin(W, el, [BOX[0] - 1.0 + k * 0.42, 0.25, BOX[2] + 1.0], ramp(t, tH(D.trail.length), 0.5), { refDist: 10.5 }));
    ta.set({ x: BOX[0] + 1.0, y: t > T.tara && t < T.tara + 0.6 ? Math.sin(Math.PI * (t - T.tara) / 0.6) * 0.25 : 0, z: 1.5, scale: 1.5, face: 1, refDist: 10, nameOp: 1, fade: ramp(t, tH(D.trail.length) - 0.5, 0.6) });
    text(res, line1(P, `${D.trail.map(([, cn]) => mono(cn, P.foundInk, 76)).join(` ${mono("+", P.ink3, 60)} `)} ${mono("=", P.ink3, 60)} ${mono(D.result, P.foundInk, 84)} coins <span style="color:${P.ink3};font-size:44px">· biggest first: ${D.greedy.length}</span>`, { edge: P.found, size: 52 }));
    hud(res, 960, 960, win(t, T.three, 1e9, 0.4), { ax: -50, ay: -50 });
    text(cost, costCard(P, D.time, D.space));
    hud(cost, 960, 110, win(t, T.every - 0.1, 1e9, 0.35), { ax: -50 });
    void clamp;
  }
  return { W, frame };
}
