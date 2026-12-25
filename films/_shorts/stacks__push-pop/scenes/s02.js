// s02 "Push, pop, peek" (frame 0): on "the pile is a stack" the plates lift off the counter and fade as the camera pulls
// back to the site's stack picture, empty (ghost slots, indexes 0-3). The Stage's three rules appear as they are named,
// in the Stage's own words (trace anchors push / pop / peek).
import { camRig } from "./lib.js";
import { plate } from "./world.js";
import { setup, E, ramp, win, lerp, tag, hud, text, clamp } from "./stk.js";
import { rigOf, taraOf, TARA, BASE, SX, SZ } from "./pp.js";
import D from "./data.js";

const RULES = ["push", "pop", "peek"];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const RIMS = [P.water, P.amber, "#8C6A56", P.coral, "#9A7B4F"];
  const plates = RIMS.map((r) => plate(W, r, { r: 0.6, h: 0.1 }));
  const r = rigOf(W), tara = taraOf(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const m0 = c("stack", 1.5);
  const cam = camRig([
    { t: 0, pos: [-1.2, 2.0, 4.6], look: [-1.6, 1.0, -0.8] },
    { t: m0 - 0.3, pos: BASE.pos, look: BASE.look, d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.35 });
    const m = ramp(t, m0 - 0.2, 1.6, E.inOut);
    plates.forEach((p, i) => p.set({ x: -1.2, y: 0.98 + i * 0.11 + m * (0.4 + i * 0.12), z: -1.2, fade: 1 - ramp(t, m0 + 0.2, 0.9) }));
    const pic = ramp(t, m0 + 0.6, 0.9);
    r.set(t, 0, { fade: pic, idxOp: 0.8 * ramp(t, c("empty", 4), 0.6) });
    tara.set({ x: TARA.x, z: TARA.z, scale: 1.55, fade: ramp(t, m0 + 1.2, 0.8), nameOp: 0, face: 1 });
    RULES.forEach((k, i) => {
      const [name, rest] = D.anchors[k].split(": ");
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;width:600px;white-space:normal;text-align:center;font-weight:650;color:${P.ink};line-height:1.15">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${name}</span>: ${rest}</div>`);
      const kk = ramp(t, c(k) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 620, 1010, kk, { ax: -50, ay: -100, scale: 0.96 + 0.04 * kk });
    });
    void win; void lerp; void clamp; void SX; void SZ;
  }
  return { W, frame };
}
