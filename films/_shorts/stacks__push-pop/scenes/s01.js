// s01 "Only the top" (frame 0): after lunch at the canteen, Tara stacks clean plates by the basin, each landing on top of
// the last (the Stacks film's own props); a coral "on top" pill follows the newest plate. Tara's question (s01b).
import { camRig } from "./lib.js";
import { plate } from "./world.js";
import { setup, member, hopAt, E, ramp, win, clamp, lerp, pin, pill } from "./stk.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const RIMS = [P.water, P.amber, "#8C6A56", P.coral, "#9A7B4F"];
  const plates = RIMS.map((r) => plate(W, r, { r: 0.6, h: 0.1 }));
  const tara = member(W, "Tara", "");
  const onTop = pill(W, "on top", { size: 46, color: P.coralInk, style: `border:2px solid ${P.coral}` });
  const PX = -1.2, PZ = -1.2, TOPY = 0.98, PH = 0.11;
  const land = (i) => 0.35 + i * 0.95;
  const cam = camRig([
    { t: 0, pos: [-1.0, 2.2, 3.6], look: [-1.3, 1.1, -1.1] },
    { t: 0.1, pos: [-0.6, 2.3, 4.2], look: [-1.2, 1.1, -1.1], d: c("tara", 8) },
    { t: c("tara", 8) - 0.4, pos: [-1.2, 2.0, 4.6], look: [-1.6, 1.0, -0.8], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3 });
    let topIdx = -1;
    plates.forEach((p, i) => {
      const k = ramp(t, land(i), 0.5, E.outBack);
      const x = lerp(-2.1, PX, ramp(t, land(i) - 0.4, 0.5)), y = TOPY + i * PH + (1 - k) * 0.6;
      if (t >= land(i) + 0.3) topIdx = i;
      p.set({ x, y, z: PZ, rz: (1 - k) * 0.25, fade: ramp(t, land(i) - 0.45, 0.3) });
    });
    const bob = plates.reduce((a, _, i) => a + Math.max(0, Math.sin(Math.PI * clamp((t - land(i) + 0.4) / 0.5))) * 0.05, 0);
    tara.set({ x: -2.45, z: -0.45, y: hopAt(t, c("tara")), hop: bob, scale: 1.7, nameOp: 0, refDist: 5 });
    pin(W, onTop, [PX + 0.78, TOPY + Math.max(0, topIdx) * PH + 0.05, PZ + 0.3], topIdx >= 0 ? win(t, c("top", 3), 1e9, 0.3) : 0, { refDist: 4, ax: 0 });
  }
  return { W, frame };
}
