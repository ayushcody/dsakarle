// s01 "The problem" (frame 0): morning on the school veranda. The preset's numbers stand as paper cards, askew, on
// Tara's desk; each hops (bubble, selection) or is dealt (insertion) as the narration names it. The problem card
// (top centre) names the catch; Tara's line (s01b). Same file in the three simple-sort shorts; the sort picks the text.
import { camRig } from "./lib.js";
import { setup, rig, line1, mono, member, messy, N, X, G, CZ, DY, E, ramp, win, lerp, clamp, tag, hud, text } from "./srt.js";
import D from "./data.js";

const CATCH = { "bubble-sort": "Only neighbours may swap", "selection-sort": "Every swap is hard work", "insertion-sort": "One card at a time" }[D.algo];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { seed: 14 });
  const r = rig(W);
  const tara = member(W, "Tara", "");
  const ask = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [X(0) * 0.55, 3.0, 10.6], look: [X(0) * 0.4, 1.3, 0] },
    { t: 0.1, pos: [X(0) * 0.4, 2.9, 10.0], look: [X(0) * 0.3, 1.3, 0], d: c("tara", 9) - 0.4 },
    { t: c("tara", 9) - 0.4, pos: [-1.9, 2.6, 8.6], look: [-1.9, 1.2, 0.4], d: 2.4 },
  ]);
  const deal = D.algo === "insertion-sort";
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.2 });
    r.set(t, 0, {
      cast: 0, strips: 0, winOp: 0, idxOp: 0, slotOp: 0, keyLabel: 0,
      each: (n, s) => {
        const tn = c("n" + n, 1 + n * 0.6), m = messy(n);
        const k = deal ? ramp(t, tn - 0.25, 0.5, E.outBack) : 1;
        const hop = deal ? 0 : 0.35 * Math.sin(Math.PI * clamp((t - tn) / 0.5));
        return { ...s, x: s.x + m.dx, z: s.z + m.dz, rz: m.rz, y: s.y + (1 - k) * 1.6, lift: hop, fade: clamp(k * 1.5), tint: null, tintK: 0 };
      },
    });
    const th = c("tara", 9), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.25 : 0;
    tara.set({ x: X(0) - G / 2 - 0.75, face: 1, hop: hop + Math.abs(Math.sin(t * 7)) * 0.06 * (1 - ramp(t, 0, 1.6)), nameOp: ramp(t, 0.4, 0.5) });
    text(ask, line1(P, CATCH, { size: 56, weight: 700, edge: P.coral, bw: 3 }));
    hud(ask, 960, 120, win(t, c("catch", 5), 1e9, 0.35), { ax: -50, scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - c("catch", 5)) / 0.4)) });
    void mono; void N; void CZ; void DY; void lerp;
  }
  return { W, frame };
}
