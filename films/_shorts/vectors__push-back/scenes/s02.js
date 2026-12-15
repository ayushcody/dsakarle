// s02 "Size and capacity" (frame 0): on "As an array" the four rooms sink into the site's array 'data' (4 empty slots,
// indexes 0-3) and the cousins step away; Tara walks to slot 0: she is size. The counters (size 0, capacity 4) dock top
// right, and the Stage's three rules appear as they are named, in the Stage's own words (anchors room / write / grow).
import { camRig } from "./lib.js";
import { flat, person } from "./flats.js";
import { setup, rig, counterCard, BEHIND, X, X0, G, ZO, E, ramp, win, tag, hud, text, lerp, clamp } from "./vec.js";
import D from "./data.js";

const COUS = ["#A0567A", "#8C6A56", "#6F7F5A", "#7A6FA0", "#B07A4A", "#5F8A8A"];
const RULES = [["room", "room"], ["write", "write"], ["grow", "grow"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const home = flat(W, 4);
  const cousins = COUS.map((col) => person(W, col, { caseColor: P.coral }));
  const r = rig(W);
  const cnt = tag(W, "", { size: 40 });
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [-0.2, 3.6, 12.6], look: [-0.4, 1.2, 1.0] },
    { t: 0.2, pos: [-2.0, 5.0, 11.2], look: [-2.2, 0.5, -0.2], d: c("list", 2) + 1.6 },
    { t: c("room", 7) - 0.4, pos: [-1.6, 4.8, 10.6], look: [-1.8, 0.5, -0.4], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3 });
    const m = ramp(t, c("list", 1e9), 1.2, E.inOut);
    home.set({ x0: X0 - G / 2, z: 0, occ: [0, 0, 0, 0], glow: 0.2, rise: 1 - m, fade: m < 0.995 ? 1 : 0 });
    cousins.forEach((p, i) => p.set({ x: 1.2 + i * 1.05, z: 2.5, face: -1, case: true, scale: 1.25, fade: 1 - ramp(t, c("list", 1e9) + 0.2, 0.8) }));
    const tk = ramp(t, c("size", 1e9) - 0.3, 1.0, E.inOut);
    r.set(t, 0, { oldFade: ramp(t, c("list", 1e9) + 0.5, 0.8), newFade: 0, nameOp: ramp(t, c("size", 1e9) + 0.6, 0.4),
      taraAt: { x: lerp(X(0) - 0.2, X(0), tk), z: lerp(1.7, ZO - BEHIND, tk), y: Math.sin(Math.PI * tk) * 1.3, face: 1, nameOp: ramp(t, c("size", 1e9) + 0.6, 0.4) } });
    text(cnt, counterCard(P, D.frames[0]));
    hud(cnt, 1840, 150, ramp(t, c("cap", 1e9), 0.4), { ax: -100 });
    RULES.forEach(([cueName, anchor], i) => {
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;width:560px;white-space:normal;text-align:center;font-weight:650;color:${P.ink};line-height:1.15">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[anchor].replace(/\+ 1/g, "+&nbsp;1")}</div>`);
      const k = ramp(t, c(cueName, 1e9) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 600, 1010, k, { ax: -50, ay: -100, scale: 0.96 + 0.04 * k });
    });
    void clamp;
  }
  return { W, frame };
}
