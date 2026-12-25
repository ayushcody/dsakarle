// s05 "The total" (frames 9-10), the SIGNATURE: curr is null, so the loop stops (check, frame 9); done (frame 10).
// A cut to a low angle by the buffer stop, looking back up the whole train. On "visited exactly once" the four crate
// numbers lift off their carriages one after another and arc onto the tally board at the end of the line, which counts
// the trace's totals 3, 8, 16, 18 and lands on 18 in found-green. Time and space from the lesson template. On Arjun's
// line the boxes turn back into carriages and he hops down beside the tally board.
import { tag, hud, pin, text, camRig, pill } from "./lib.js";
import { fair, line1, mono, cluePost } from "./fair.js";
import { setup, rig, X, NXR, NULY, VAL, TOPY, E, ramp, win, clamp, lerp } from "./trav.js";
import { ruleCard } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const BX = NXR + 2.6, BZ = 2.4;                         // the tally board at the end of the line
  const board = cluePost(W);
  const flyers = VAL.map((v) => pill(W, mono(String(v)), { size: 60, weight: 700, color: "#fff", style: `background:${P.coral};border:3px solid ${P.coral}` }));
  const totals = D.frames.filter((f) => f.at === "visit").map((f) => f.vars.total); // 3 8 16 18
  const cam = camRig([
    { t: 0, pos: [2.0, 4.6, 14.6], look: [2.4, 1.1, 0] },
    { t: c("f9", 1) + 0.6, cut: true, pos: [13.8, 3.4, 11.6], look: [2.0, 1.1, 0.4] },
    { t: c("f9", 1) + 0.8, pos: [13.0, 3.2, 10.8], look: [1.8, 1.1, 0.4], d: 4.0 },
    { t: c("arjun", 14) - 0.3, pos: [13.4, 3.6, 11.6], look: [2.2, 1.1, 0.4], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.8, storm: 0.06, aperture: 0.0006, bloom: 0.44 }); fr.set(t, { glow: 0.25, dark: 0.06 });
    const car = ramp(t, c("arjun") + 0.1, 1.1, E.inOut);
    const t0 = c("visited") + 0.2, gap = 0.75;               // chip i leaves at t0 + i*gap and lands 0.9 s later
    const landed = VAL.map((_, i) => ramp(t, t0 + i * gap, 0.9, E.inOut));
    const nLand = landed.filter((k) => k >= 1).length;
    const wave = t < t0 + 3 * gap + 1.0 ? -1 : clamp((t - (t0 + 3 * gap + 1.0)) / 0.35, 0, 3.6);
    const hk = ramp(t, c("arjun") - 0.2, 0.7, E.inOut);
    const ax = lerp(NXR + 0.15, BX - 1.1, hk), ay = lerp(NULY, 0, hk) + Math.sin(Math.PI * hk) * 0.8;
    r.set(t, 8 + ramp(t, c("f9"), 0.5) + ramp(t, c("f10"), 0.5), { car, wave, chipOp: 0,
      arjunAt: { x: ax, y: ay, z: lerp(0, BZ - 0.4, hk), face: 1, nameOp: 1 } });
    // the tally board: 0 until the first crate number lands, then the trace's running totals
    const done = nLand === 4;
    board.set({ x: BX, z: BZ, ry: 0.42, fade: ramp(t, c("f9") + 0.8, 0.5), label: String(nLand ? totals[nLand - 1] : D.frames[0].vars.total), color: done ? P.foundInk : P.ink, tint: done ? "#CFE6D5" : undefined });
    VAL.forEach((_, i) => {
      const k = landed[i], a = [X(i), TOPY + 0.4, 0.3], b = [BX, 1.9, BZ + 0.1];
      const p = [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(Math.PI * k) * (2.2 + 0.25 * (3 - i)), lerp(a[2], b[2], k)];
      pin(W, flyers[i], p, ramp(t, t0 + i * gap - 0.15, 0.2) * (1 - ramp(t, t0 + i * gap + 0.85, 0.12)), { refDist: 12, minPx: 48 });
    });
    text(rule, ruleCard(P, "check"));
    hud(rule, 960, 120, win(t, c("f9") - 0.2, c("visited") - 0.2, 0.3), { ax: -50 });
    text(res, line1(P, `total = ${mono(String(D.result), P.foundInk)}`, { size: 76, edge: P.found }));
    hud(res, 1844, 132, win(t, c("eighteen") + 0.2, 1e9, 0.4), { ax: -100 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 54 }));
    hud(cost, 76, 150, win(t, c("visit1") - 0.1, 1e9, 0.35));
  }
  return { W, frame };
}
