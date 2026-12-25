// s05 "One swap per pass" (frame 23), the SIGNATURE: the camera cranes up over the desk; every swap of the run
// (data.js swapList, from the trace's swap frames) is drawn as a coral arc above the row between the two slots it
// traded, one per pass, each with a "pass N" pill at its top; the pass whose slot already held its smallest gets a grey
// "pass N · no swap" pill. The counter reads the trace's totals (comparisons, swaps). Cost card; Arjun's line (s05b).
import { camRig, line } from "./lib.js";
import { setup, rig, varsCard, counterRows, resultCard, costCard, F, LAST, X, DY, CZ, E, ramp, win, clamp, tag, hud, text, pin, pill } from "./srt.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 }), vars = tag(W, "", { size: 40 });
  const Y0 = DY + 1.25;
  const arcs = D.swapList.map((s) => {
    if (s.a === null) return { s, l: null, apex: [X(s.pass - 1), Y0 + 0.55, CZ] };
    const h = 0.75 + 0.32 * Math.abs(s.b - s.a), pts = [];
    for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([X(s.a) + (X(s.b) - X(s.a)) * u, Y0 + h * Math.sin(Math.PI * u), CZ]); }
    return { s, l: line(W, pts, { color: P.coral, r: 0.05 }), apex: [(X(s.a) + X(s.b)) / 2, Y0 + h + 0.38, CZ] };
  });
  const pills = arcs.map((a) => pill(W, a.l ? `pass <span style="font-family:'JetBrains Mono',monospace">${a.s.pass}</span>` : `pass <span style="font-family:'JetBrains Mono',monospace">${a.s.pass}</span> · no swap`,
    { size: 44, weight: 700, color: a.l ? P.coralInk : P.ink3, style: `border:3px solid ${a.l ? P.coral : P.edge}` }));
  const ta = c("swaps", 6), at = (k) => ta + 0.3 + k * 0.85;
  const cam = camRig([
    { t: 0, pos: [0, 4.3, 11.8], look: [0, 1.45, 0] },
    { t: 0.3, pos: [0.4, 6.4, 11.6], look: [0.2, 2.1, 0], d: Math.max(4, ta), e: E.inOut },
    { t: c("time", 12) + 1.2, pos: [0, 5.0, 12.6], look: [0, 1.9, 0], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const g = ramp(t, c("f23"), 1.2);
    world(t, { sun: 0.12 + 0.15 * g });
    const fp = 22 + ramp(t, c("f23"), 0.8);
    const th = c("arjun"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    r.set(t, fp, { nameOp: 1 - ramp(t, c("f23"), 0.5), strips: 1 - ramp(t, c("f23"), 0.5), arjunAt: { x: X(D.nums.length - 1) + 1.3, face: -1, hop, nameOp: 1 - ramp(t, c("f23"), 0.5) } });
    arcs.forEach((a, k) => {
      const p = ramp(t, at(k), 0.7, E.inOut);
      if (a.l) a.l.draw(p, 1);
      pin(W, pills[k], a.apex, ramp(t, at(k) + (a.l ? 0.5 : 0), 0.35, E.outBack), { refDist: 12 });
    });
    text(res, resultCard(P));
    hud(res, 960, 1040, win(t, c("f23"), 1e9, 0.4), { ax: -50, ay: -100, scale: 0.92 + 0.08 * ramp(t, c("f23"), 0.5, E.outBack) });
    text(cost, costCard(P));
    hud(cost, 960, 110, win(t, c("time") - 0.1, 1e9, 0.4), { ax: -50 });
    const fin = F[LAST];
    text(vars, varsCard(P, counterRows(P, fin), { edge: t > ta ? P.coral : P.found, bw: t > ta ? 3 : 2 }));
    hud(vars, 1860, 150, 1, { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - th) / 0.5)) });
    void CZ; void clamp;
  }
  return { W, frame };
}
