// s06 "Your turn": the corridor in late light, Tara at the open locker; the end card names the Stage track as on the site.
import { camRig } from "./lib.js";
import { setup, member, E, ramp, lerp, hud, tag } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, cor } = setup(ctx, { fogNear: 18, fogFar: 95 });
  const I = D.frames[3].vars.i;
  const tara = member(W, "Tara", null);
  const panel = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">${D.label}</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });
  const cam = camRig([
    { t: 0, pos: [4.6, 2.0, 8.6], look: [2.4, 1.3, 0.6] },
    { t: 0.2, pos: [3.4, 2.4, 10.4], look: [2.2, 1.5, 0.6], d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.55, 0.95, dusk), aperture: 0.0008, bloom: 0.5 });
    cor.set(t, { camX: 2, clock: 55, lantern: 0.15 + 0.5 * dusk, heroes: [{ k: I, glow: 1, open: 1 }], labels: { from: 0, to: 6, op: 1, refDist: 6, hot: [I], hotColor: P.coral } });
    tara.set({ x: I + 0.62, z: 1.0, face: 1, scale: 1.3, nameOp: 0 });
    const ek = ramp(t, 0.4, 0.7, E.out);
    hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
