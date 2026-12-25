// s05 "Get" (frames 11-18), the SIGNATURE: get 17: bucket 2 (11), skip 12 (12), there it is (13), c (14, found green);
// get 22: bucket 2 (15), no 12 (16), no 17 (17), nothing (18, red). On 'Each lookup' the camera glides in low along shelf 2
// while the other four shelves dim and the beam lands on bucket 2 alone; cost card (see STATE.md for its source). Tara (s05b).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, track, LAST, MX } from "./hm.js";
import { hudRun } from "./hud.js";
import { line1, mono, speakHop, win, ramp, E } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, field, bd, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const cost = tag(W, "", { size: 40 });
  const tr = track([[0, 10], ...[11, 12, 13, 14, 15, 16, 17, 18].map((n) => [c(`f${n}`), n])]);
  const each = c("each", 14);
  const cam = camRig([
    { t: 0, pos: [1.4, 3.4, 17.0], look: [1.4, 2.7, 0] },
    { t: c("f15", 6) - 0.3, pos: [1.8, 3.4, 16.6], look: [1.8, 2.7, 0], d: 3.0 },
    { t: each - 0.2, pos: [6.6, 3.0, 9.6], look: [0.6, 3.1, 0], d: 4.4, e: E.inOut },
    { t: c("tara", each + 7) - 0.3, pos: [4.6, 3.4, 11.8], look: [-0.6, 2.9, 0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, each, 2);
    W.mood({ sun: 0.2 + 0.2 * glow, aperture: 0.0006, bloom: 0.42 + 0.06 * glow }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.35 + 0.3 * glow });
    const s = tr(t);
    const sig = t >= each;
    // the signature: shelf 2 alone, 17:c (found on frame 14) glowing green
    const marks = sig ? [{ bucket: 2, role: "focus" }, { bucket: 2, slot: 1, role: "found" }] : undefined;
    r.set(t, s, { marks, dimOthers: sig ? ramp(t, each, 0.8) : 0, hi: sig ? 2 : undefined, beam: 1, taraHop: speakHop(t, c("tara")) });
    h(t, s.f, { ruleOp: win(t, 0.2, each - 0.3, 0.3), opOp: win(t, 0, each - 0.3, 0.3) });
    text(cost, line1(P, `<span style="color:${P.ink3}">time</span> ${mono(D.time, P.coralInk)} <span style="color:${P.ink3}">· space</span> ${mono(D.space, P.coralInk)}`, { size: 50 }));
    hud(cost, 960, 110, win(t, each + 0.4, 1e9, 0.35), { ax: -50 });
    void LAST; void MX;
  }
  return { W, frame };
}
