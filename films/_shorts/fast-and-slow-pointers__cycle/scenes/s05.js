// s05 "The loop, proved" (frame 10, done), the SIGNATURE: slow and fast stand together on -4. The fog lifts in slow
// motion while the camera cranes high round the right of the square; the hidden arrow -4 -> 2 draws on through the
// clearing fog (coral), then turns found-green on "Return true", and a found-green ring pulses out from -4.
// Time and space from the lesson template (data.js). Arjun's line on the way back down.
import { setup, rig, ringPulse, X, N, LOOP, ruleCard, costCard, line1, mono, hopAt, tag, hud, text, camRig, E, ramp, win, clamp, lerp } from "./fs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { fog: true });
  const r = rig(W), ring = ringPulse(W);
  const rule = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 }), res = tag(W, "", { size: 40 });
  const mid = (X(LOOP) + X(N - 1)) / 2;
  const cam = camRig([
    { t: 0, pos: [X(3) - 0.6, 4.8, 11.6], look: [X(3) - 0.8, 0.8, -0.4] },
    { t: c("lifts", 0.3), pos: [mid + 8.5, 14.5, 10.5], look: [mid + 1.0, 0.0, -0.6], d: 4.6, e: E.inOutSine },
    { t: c("arjun", 14) - 1.0, pos: [mid + 4.0, 9.0, 14.0], look: [mid, 0.4, -2.6], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lift = ramp(t, c("lifts") - 0.1, 3.8, E.inOutSine);
    world(t, { sun: lerp(0.3, 0.6, lift), storm: lerp(0.14, 0, lift), haze: lerp(0.6, 0.15, lift), glow: lerp(0.75, 0.3, lift), fogLift: lift });
    const bk = ramp(t, c("loop") - 0.2, 1.8, E.inOut), proved = ramp(t, c("ret"), 0.5);
    const cheer = Math.abs(Math.sin((t - c("arjun")) * 7)) * 0.16 * win(t, c("arjun"), c("arjun") + 1.2, 0.2);
    const ov = win(t, c("lifts") + 0.4, c("arjun") - 0.8, 1.4);
    r.set(t, 9 + ramp(t, c("ret"), 0.4), { labelScale: lerp(1.25, 2.0, ov), back: { k: bk, fade: bk > 0 ? 1 : 0, color: proved > 0.5 ? P.found : P.coral, glow: 0.35 },
      arrowColor: (i) => (proved > 0.5 && i >= LOOP ? P.found : P.ink2), arjunHop: hopAt(t, c("arjun")) + cheer, taraHop: cheer, nameOp: 1 - ramp(t, c("lifts"), 0.6) });
    ring.set({ x: X(N - 1), z: 0, k: clamp((t - c("ret")) / 1.6), fade: t > c("ret") ? 1 : 0 });
    text(rule, ruleCard(P, "done"));
    hud(rule, 960, 120, win(t, c("ret") - 0.2, c("arjun") - 0.3, 0.3), { ax: -50 });
    text(res, line1(P, `cycle → ${mono("return " + String(D.result), P.foundInk)}`, { size: 64, edge: P.found, bw: 3 }));
    hud(res, 960, 1000, win(t, c("ret"), 1e9, 0.4), { ax: -50, ay: -100 });
    text(cost, costCard(P));
    hud(cost, 1860, 240, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -100 });
  }
  return { W, frame };
}
