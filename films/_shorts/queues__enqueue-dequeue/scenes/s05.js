// s05 "Full" (frame 10), the SIGNATURE: the row curls back into the belt's ring while the camera glides up and over it;
// enqueue 6 (the preset's last op) bounces off the front's own slot in red: the 'full' rule; then a found-green wave runs
// round the ring from the front, 7 -> 2 -> 9 -> 5 -> 8 -> 3 (the trace's result queue), and the cost card (lesson template).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, F, LAST } from "./cq.js";
import { counter, ruleCard, line1, mono, speakHop, fposAt, win, ramp, clamp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, bd, fr, c } = setup(ctx);
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), used = tag(W, "", { size: 40 }), res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const six = D.preset.value.ops.at(-1).value;
  const cam = camRig([
    { t: 0, pos: [0.2, 6.6, 13.0], look: [0.0, 1.5, 0.3] },
    { t: 0.2, pos: [0.0, 13.8, 14.6], look: [0.0, 0.0, 2.85], d: 3.6 },
    { t: c("each", 9) - 0.3, pos: [-4.0, 13.2, 14.4], look: [0.0, 0.0, 2.85], d: 4.5 },
    { t: c("arjun", 16) - 0.2, pos: [3.0, 13.0, 14.6], look: [0.2, 0.0, 2.85], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, c("each"), 2);
    W.mood({ sun: 0.6, aperture: 0.0006, bloom: 0.48 + 0.08 * glow }); bd.set(t, { glow: 0.3 }); fr.set(t, { glow: 0.35 + 0.3 * glow });
    const curl = ramp(t, 0.1, 3.0, E.inOutSine);
    const fp = fposAt(t, [[0, 9], [c("f10"), 10]], 0.6);
    const g6 = c("f10") - 0.3, bounce = Math.abs(Math.sin((t - g6) * 5)) * 0.4 * (1 - ramp(t, g6 + 1.8, 0.6));
    const wave = t < c("each") ? undefined : clamp((t - c("each")) / 0.4, 0, D.K + 0.2);
    r.set(t, fp, { curl, wave, ghost: win(t, g6, c("each") - 0.2, 0.3), ghostV: six, ghostBounce: t > g6 ? bounce : 0, notes: t < c("each") ? 1 : 0,
      taraAt: { x: -5.0, z: 4.6, face: 1 }, arjunAt: { x: 5.0, z: 4.6, face: -1, hop: speakHop(t, c("arjun")) }, nameOp: 1 - ramp(t, c("each") + 2.2, 0.4) });
    const f = F[Math.round(fp)], full = f.at === "full";
    text(rule, ruleCard(P, D.anchors[f.at], { color: full ? P.error : P.coral, ink: full ? P.error : P.coralInk }));
    hud(rule, 960, 120, win(t, 0.2, c("each") - 0.3, 0.3), { ax: -50 });
    const g = f.gauge;
    text(used, counter(P, g.label, `${g.value} / ${g.max}`, { size: 76, color: g.value === g.max ? P.error : P.ink, edge: g.value === g.max ? P.error : P.rule }));
    hud(used, 1830, 300, win(t, 0.2, 1e9, 0.3), { ax: -100, ay: -50 });
    text(cost, line1(P, `<span style="color:${P.ink3}">time</span> ${mono(D.time, P.coralInk)}<div style="margin-top:4px"><span style="color:${P.ink3}">space</span> ${mono(D.space, P.coralInk)}</div>`, { size: 46 }));
    hud(cost, 960, 110, win(t, c("each") + 0.2, 1e9, 0.35), { ax: -50 });
    text(res, line1(P, `queue: ${mono(D.result.queue.join(" → "), P.foundInk)}`, { size: 64, edge: P.found, bw: 3 }));
    hud(res, 960, 1000, win(t, c("each") + 2.6, 1e9, 0.4), { ax: -50, ay: -100 });
    void LAST;
  }
  return { W, frame };
}
