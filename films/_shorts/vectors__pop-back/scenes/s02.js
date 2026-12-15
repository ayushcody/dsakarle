// s02 "Pop, then check" (frame 0): on "As an array" the sixteen rooms sink and the site's array 'data' rises: 9 values in
// 16 slots. Tara walks to slot 9: she is size. The counters dock top right; the Stage's three rules appear as named
// (anchors pop / check / shrink).
import { camRig } from "./lib.js";
import { flat, person, RW } from "./flats.js";
import { setup, rig, counterCard, FRONT, G, X, ZO, E, ramp, tag, hud, text, lerp } from "./vec.js";
import { FX0 } from "./s01.js";
import D from "./data.js";

const RULES = [["pop", "pop"], ["check", "check"], ["shrink", "shrink"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const f0 = D.frames[0], used = f0.cur.cells.filter((v) => v !== null).length;
  const home = flat(W, f0.vars.capacity);
  const stay = [0, 1, 2].map((i) => person(W, ["#8C6A56", "#6F7F5A", "#7A6FA0"][i]));
  const hx = (i) => FX0 + (i + 0.5) * RW;
  const r = rig(W);
  const cnt = tag(W, "", { size: 40 });
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [-1.4, 3.4, 13.4], look: [-1.6, 1.2, 1.0] },
    { t: 0.2, pos: [-0.6, 6.2, 15.4], look: [-0.6, 0.4, -0.2], d: c("list", 2) + 1.8 },
    { t: c("pop", 6) - 0.4, pos: [0.2, 6.0, 14.6], look: [0.2, 0.3, -0.2], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    const m = ramp(t, c("list", 1e9), 1.2, E.inOut);
    home.set({ x0: FX0, z: 0, occ: [...Array(f0.vars.capacity)].map((_, i) => (i < used ? 1 : 0)), glow: 0.5, rise: 1 - m, fade: m < 0.995 ? 1 : 0 });
    stay.forEach((p, i) => p.set({ x: hx(2 + i * 2), z: 1.2, face: i % 2 ? -1 : 1, scale: 1.2, fade: 1 - ramp(t, c("list", 1e9), 0.6) }));
    const tk = ramp(t, c("cap", 1e9) - 0.2, 1.4, E.inOut), nOp = ramp(t, c("cap", 1e9) + 1.2, 0.4);
    r.set(t, 0, { oldFade: ramp(t, c("list", 1e9) + 0.5, 0.8), newFade: 0,
      taraAt: { x: lerp(hx(7), X(f0.vars.size) - G / 2, tk), z: lerp(1.4, ZO + FRONT, tk), y: Math.sin(Math.PI * tk) * 1.3, face: 1, nameOp: nOp } });
    text(cnt, counterCard(P, f0));
    hud(cnt, 1840, 150, ramp(t, c("cap", 1e9), 0.4), { ax: -100 });
    RULES.forEach(([cueName, anchor], i) => {
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;width:590px;white-space:normal;text-align:center;font-weight:650;color:${P.ink};line-height:1.15">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[anchor]}</div>`);
      const k = ramp(t, c(cueName, 1e9) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 620, 1010, k, { ax: -50, ay: -100, scale: 0.96 + 0.04 * k });
    });
  }
  return { W, frame };
}
