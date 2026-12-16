// s05 "Bubbling up" (frame 21), the SIGNATURE: the camera glides low to the right end of the desk and looks back down
// the row. The numbers each pass settled (data.js settle, from the trace's check frames: 8 in pass 1, 5 in pass 2,
// 4 in pass 3) rise in that order like bubbles, each with a found-green "pass N" pill, and stay up; then the row is
// the trace's result, all green. Cost card (O(n²) time, O(1) space; source in STATE.md). Arjun's line (s05b).
import { camRig } from "./lib.js";
import { setup, rig, varsCard, counterRows, resultCard, costCard, F, LAST, X, DY, CZ, N, E, ramp, win, clamp, lerp, tag, hud, text, pin, pill } from "./srt.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 });
  const pills = D.settle.map((s) => pill(W, `pass <span style="font-family:'JetBrains Mono',monospace">${s.pass}</span>`, { size: 44, weight: 700, color: P.foundInk, style: `border:3px solid ${P.found}` }));
  const tb = c("bubbles", 6), rise = (k) => tb + 0.2 + k * 0.9;
  const cam = camRig([
    { t: 0, pos: [0, 4.3, 11.8], look: [0, 1.45, 0] },
    { t: 0.3, pos: [X(N - 1) + 3.6, 2.9, 8.8], look: [X(1) - 0.3, 1.5, CZ], d: Math.max(4, tb - 0.5), e: E.inOut },
    { t: c("time", 11) - 0.4, pos: [0.6, 4.4, 12.4], look: [0.4, 1.6, 0], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const g = ramp(t, c("f21"), 1.2);
    world(t, { sun: 0.12 + 0.15 * g });
    const fp = 20 + ramp(t, c("f21"), 0.8);
    const th = c("arjun"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    const down = 1 - ramp(t, c("time", 1e9) - 0.6, 0.8);
    const up = D.settle.map((s, k) => ramp(t, rise(k), 0.8, E.outBack) * down);
    r.set(t, fp, {
      nameOp: 1 - ramp(t, c("f21"), 0.5), strips: 1 - ramp(t, c("f21"), 0.5),
      each: (n, s) => { const k = D.settle.findIndex((x) => x.value === D.nums[n]); return k < 0 ? s : { ...s, lift: (s.lift ?? 0) + 0.55 * up[k] }; },
      arjunAt: { x: X(0) - 1.3, face: 1, hop, nameOp: 1 - ramp(t, c("f21"), 0.5) },
    });
    D.settle.forEach((s, k) => pin(W, pills[k], [X(s.index), DY + 1.1 + 0.55 * up[k] + 0.62 + 0.45 * k, CZ], clamp(up[k]), { refDist: 12 }));
    text(res, resultCard(P));
    hud(res, 960, 1010, win(t, c("f21"), 1e9, 0.4), { ax: -50, ay: -100, scale: 0.92 + 0.08 * ramp(t, c("f21"), 0.5, E.outBack) });
    text(cost, costCard(P));
    hud(cost, 960, 110, win(t, c("time") - 0.1, 1e9, 0.4), { ax: -50 });
    text(vars, varsCard(P, counterRows(P, F[LAST]), { edge: P.found }));
    hud(vars, 1860, 100, win(t, 0, c("bubbles") - 0.3, 0.3) + win(t, c("time") + 0.3, 1e9, 0.3), { ax: -100 });
    void lerp;
  }
  return { W, frame };
}
