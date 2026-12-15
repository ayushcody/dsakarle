// s05 "The loop's entry" (frame 16, done), the SIGNATURE: both stand on 15, found-green. The camera cranes straight over
// the junction where 42's arrow lands; the two equal roads light at once: head -> entry (4 -> 8 -> 15) in teal and
// meeting point -> entry (23 -> 42 -> 15) in indigo, each "2 steps" (links counted in data.js from the trace); a found-
// green ring pulses out from 15. Time and space from the lesson's worked example "Linked List Cycle II". Arjun's line.
import { setup, rig, ringPulse, X, N, LOOP, UZ, UBX, ruleCard, costCard, mono, num, hopAt, tag, hud, pin, text, camRig, E, ramp, win, clamp, lerp, TOPY } from "./fs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), ring = ringPulse(W);
  const rule = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const lab = (col) => tag(W, "", { size: 48, weight: 700, color: col, style: `background:${P.raised};border:3px solid ${col};padding:4px 18px;border-radius:12px` });
  const labA = lab(P.teal), labB = lab(P.indigo);
  const jx = X(LOOP);
  const cam = camRig([
    { t: 0, pos: [0.4, 10.6, 18.8], look: [0.4, -1.6, -3.0] },
    { t: c("roads", 4) - 1.4, pos: [jx + 1.2, 19.5, 7.0], look: [jx + 1.2, 0.0, -2.2], d: 4.2, e: E.inOutSine },
  ]);
  const inA = (i) => i < LOOP, inB = (i) => i >= D.meet;   // forward links on each road
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.6, storm: 0.03, haze: 0.28, glow: 0.3 });
    const rk = win(t, c("roads"), c("arjun") - 0.4, 0.5);
    const ov = ramp(t, c("roads") - 1.2, 1.2);
    r.set(t, 15 + ramp(t, c("f16"), 0.4), { labelScale: lerp(1.25, 2.1, ov), nameOp: 1 - ramp(t, c("roads") - 1.4, 0.4), arjunHop: hopAt(t, c("arjun")),
      arrowColor: (i) => (rk > 0.5 && inA(i) ? P.teal : rk > 0.5 && inB(i) ? P.indigo : P.ink2), arrowGlow: (i) => (inA(i) || inB(i) ? 0.12 + 0.4 * rk : 0.12),
      back: { color: rk > 0.5 ? P.indigo : P.ink2, glow: 0.2 + 0.4 * rk } });
    ring.set({ x: jx, z: 0, k: ((t - c("f16") - 0.3) % 1.8) / 1.8, fade: win(t, c("f16") + 0.3, c("arjun") - 0.4, 0.3) });
    text(labA, `${mono(D.headToEntry)} steps`); text(labB, `${mono(D.meetToEntry)} steps`);
    pin(W, labA, [lerp(X(0), X(LOOP), 0.5), TOPY + 0.2, 1.6], rk * ramp(t, c("roads") + 0.3, 0.4), { refDist: 14, minPx: 48 });
    const ub = [lerp(X(N - 1), X(LOOP), 0.5) + UBX, 0.3, UZ * 0.5 - 0.6];
    pin(W, labB, ub, rk * ramp(t, c("roads") + 0.8, 0.4), { refDist: 14, minPx: 48 });
    text(rule, ruleCard(P, "done"));
    hud(rule, 960, 120, win(t, c("f16") - 0.2, c("cost") - 0.3, 0.3), { ax: -50 });
    text(cost, costCard(P));
    hud(cost, 1860, 120, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -100 });
    void num; void clamp;
  }
  return { W, frame };
}
