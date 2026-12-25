// s05 "Seven" (frame 26, done), the SIGNATURE: dp[3][5] = 7 turns found-green; then the trail climbs back through the
// shelf (D.path, from the final table: a row whose value differs from the row above took its item): row 3 skipped,
// straight up; row 2 taken, up and back by weight 3; row 1 taken, up and back by weight 2; each cell on it turns
// found-green, and as each 'take' lights, that item's crate lifts off the floor and drops into Tara's satchel.
// Card: weight 5 / 5 · value 7. Cost: O(n · W) time and space (see STATE.md: from the lesson's definition).
import { camRig, tag, hud, text, line } from "./lib.js";
import { setup, fort, cast, lantern, satchel, mono } from "./fort.js";
import { shelf, crates, cx, cy, E, ramp, win, lerp } from "./run.js";
import { costCard, line1 } from "./hudkit.js";
import { CR, TARA5 as TARA, ARJ5 as ARJ } from "./s01.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const S = shelf(W), K = crates(W), bag = satchel(W);
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const res = tag(W, "", { size: 44 }), cost = tag(W, "", { size: 44 });
  const steps = D.path.map(([i, w, took]) => ({ i, w, took, to: [i - 1, took ? w - D.wt[i - 1] : w] }));
  const hops = steps.map((s) => line(W, S.arcPts(s.i, s.w, s.to[0], s.to[1], 0.8), { color: P.coral, r: 0.06 }));
  const T = { f26: c("f26", 0.8), items: c("items", 2.2), each: c("each", 5), arj: c("arj", 11) };
  const HOP = 1.0, tH = (k) => T.items + 0.1 + k * HOP, tEnd = tH(steps.length);
  const cam = camRig([
    { t: 0, pos: [cx(2.9), 4.0, 15.5], look: [cx(2.9), 3.7, 0] },
    { t: 0.1, pos: [3.0, 3.9, 15.4], look: [2.8, 3.15, 0.6], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.45, dusk: 0.3 + 0.15 * ramp(t, T.each, 3), aperture: 0.0007, bloom: 0.42 });
    back.set(t, { glow: 0.1, cloudFade: 0.8 });
    F.set(t, { stairs: false, towerFade: 0, torches: 0.4 });
    const found = [];
    steps.forEach((s, k) => { if (t >= tH(k) + HOP * 0.6) found.push(s.to); hops[k].draw(ramp(t, tH(k), HOP * 0.7, E.inOut), 1); });
    S.set(t, D.frames.length - 1, 1, { found, refDist: 11, capOp: 0 });
    // crates: the taken ones fly into the satchel when their 'take' hop lands
    D.wt.forEach((_, k) => {
      const sk = steps.findIndex((s) => s.took && s.i - 1 === k);
      const u = sk >= 0 ? ramp(t, tH(sk) + HOP * 0.5, 1.1, E.inOut) : 0;
      const [x, z] = CR[k], to = [TARA[0] + 0.35, 0.5, TARA[1] + 0.25];
      K.set(k, { x: lerp(x, to[0], u), y: lerp(0, to[1], u) + Math.sin(Math.PI * u) * 1.2, z: lerp(z, to[2], u), scale: lerp(1, 0.35, u), fade: 1 - ramp(u, 0.85, 0.15), labelOp: (1 - u) * (sk >= 0 ? 1 : 0.6) });
    });
    ta.set({ x: TARA[0], y: 0, z: TARA[1], scale: 1.5, face: 1, refDist: 10, nameOp: 1 });
    const fill = steps.filter((s, k) => s.took && t >= tH(k) + HOP * 0.5 + 1.0).length;
    bag.set({ x: TARA[0] + 0.32, y: 0.45, z: TARA[1] + 0.2, scale: 1.4 + 0.15 * fill, open: win(t, tH(0), tEnd + 0.8, 0.3) });
    const hop = t > T.arj && t < T.arj + 0.6 ? Math.sin(Math.PI * (t - T.arj) / 0.6) * 0.25 : 0;
    ar.set({ x: ARJ[0], y: hop, z: ARJ[1], scale: 1.5, face: -1, refDist: 10, nameOp: 1 });
    text(res, line1(P, `items ${D.take.map((k) => mono(k + 1, P.foundInk, 72)).join(` ${mono("+", P.ink3, 56)} `)} <span style="color:${P.ink3}">·</span> weight ${mono(D.takeWeight, P.foundInk, 72)}${mono(` / ${D.W}`, P.ink3, 56)} <span style="color:${P.ink3}">·</span> value ${mono(D.result, P.foundInk, 80)}`, { edge: P.found, size: 50 }));
    hud(res, 700, 980, win(t, T.items, 1e9, 0.4), { ax: -50, ay: -50 });
    text(cost, costCard(P, D.time, D.space));
    hud(cost, 960, 110, win(t, T.each - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
