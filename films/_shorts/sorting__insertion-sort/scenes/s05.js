// s05 "The sorted hand" (frame 32), the SIGNATURE: the camera glides along the desk from the left end. The run's sorted
// hand replays: the teal frame stretches one card at a time (the trace's window at each pick, 1 card at frame 0 up to
// all 6), each card flashing teal and hopping as it joins, while a pill counts "sorted hand · k of 6"; then the row
// turns found-green. The counter keeps the trace's totals (comparisons 12, slides 9). Cost card; Arjun's line (s05b).
import { camRig } from "./lib.js";
import { setup, rig, varsCard, counterRows, resultCard, costCard, F, LAST, X, DY, CZ, N, E, ramp, win, clamp, bump, tag, hud, text, pin, pill } from "./srt.js";
import D from "./data.js";

// the hand's size after each key is placed, read from the trace: the window end at each place frame (and 1 at the start)
const HAND = [0, ...F.filter((f) => f.at === "place").map((f) => f.window.end)];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 });
  const cnt = pill(W, "", { size: 46, weight: 700, color: P.teal, style: `border:3px solid ${P.teal}` });
  const tg = c("grew", 1.0), step = 0.75, tk = (k) => tg + 0.4 + k * step, tEnd = tk(HAND.length - 1) + 0.6;
  const cam = camRig([
    { t: 0, pos: [0, 4.3, 11.8], look: [0, 1.45, 0] },
    { t: 0.3, pos: [X(0) - 1.2, 4.2, 9.4], look: [X(0) + 0.6, 1.35, CZ], d: Math.max(1.5, tg - 0.2), e: E.inOut },
    { t: tg + 0.2, pos: [X(N - 1) + 1.0, 4.2, 9.6], look: [X(N - 1) - 0.8, 1.35, CZ], d: tEnd - tg },
    { t: tEnd + 0.3, pos: [0, 4.4, 12.2], look: [0, 1.55, 0], d: 3.2 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    let k = -1; HAND.forEach((_, i) => { if (t >= tk(i)) k = i; });
    const replay = t >= tk(0) - 0.3 && t < tEnd + 0.4;
    const g = ramp(t, tEnd, 1.0);
    world(t, { sun: 0.12 + 0.15 * g });
    const th = c("arjun"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    r.set(t, 31 + ramp(t, c("f32"), 0.8), {
      glow: g, nameOp: 1 - ramp(t, c("f32"), 0.5), strips: 1 - ramp(t, c("f32"), 0.5),
      window: replay ? (ws, we) => [0, k < 0 ? 0 : HAND[k], clamp(ramp(t, tk(0) - 0.3, 0.3)) * (1 - ramp(t, tEnd, 0.4))] : null,
      winOp: replay ? 1 : 0, winLabel: 0,
      each: (n, s) => {
        const idx = D.result.indexOf(D.nums[n]);
        const j = HAND.findIndex((e) => e >= idx);                     // the step at which this slot joined the hand
        const fl = j >= 0 ? bump(t, tk(j), 0.6) : 0;
        if (!replay || g >= 0.5) return s;
        const inHand = k >= 0 && idx <= HAND[k];
        return { ...s, lift: (s.lift ?? 0) + 0.3 * fl, tint: inHand ? P.teal : null, tintK: inHand ? 0.3 + 0.3 * fl : 0, color: P.ink };
      },
      taraAt: { x: X(N - 1) + 1.0, face: -1, nameOp: 0 }, arjunAt: { x: X(N - 1) + 1.75, face: -1, hop, nameOp: 0 },
    });
    text(cnt, `sorted hand · <span style="font-family:'JetBrains Mono',monospace">${(k < 0 ? 0 : HAND[k]) + 1} of ${N}</span>`);
    pin(W, cnt, [X(0) + (X(k < 0 ? 0 : HAND[k]) - X(0)) / 2, DY + 1.35 + 0.5, CZ], replay ? clamp(ramp(t, tk(0) - 0.2, 0.3)) * (1 - ramp(t, tEnd, 0.4)) : 0, { refDist: 12 });
    text(res, resultCard(P));
    hud(res, 960, 1040, win(t, tEnd - 0.2, 1e9, 0.4), { ax: -50, ay: -100, scale: 0.92 + 0.08 * ramp(t, tEnd - 0.2, 0.5, E.outBack) });
    text(cost, costCard(P));
    hud(cost, 960, 110, win(t, c("time") - 0.1, 1e9, 0.4), { ax: -50 });
    text(vars, varsCard(P, counterRows(P, F[LAST]), { edge: P.found }));
    hud(vars, 1860, 150, win(t, 0, tg - 0.2, 0.3) + win(t, th - 0.3, 1e9, 0.3), { ax: -100 });
  }
  return { W, frame };
}
