// s06 "Your turn": golden light over Grandma's courtyard, the minimum found (the last frame); the end card: "Step through
// it yourself" with the Stage track named exactly as on the site.
import { camRig } from "./lib.js";
import { setup, rig, LAST, tag, hud, ramp, lerp, E } from "./ss.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, world } = setup(ctx);
  const r = rig(W);
  const panel = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">${D.label}</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });
  const cam = camRig([
    { t: 0, pos: [0, 5.4, 16.0], look: [0, 1.2, 0] },
    { t: 0.2, pos: [0, 6.4, 19.0], look: [0, 1.6, -1.0], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const gold = ramp(t, 0, 3, E.inOutSine);
    world(t, { sun: lerp(0.3, 0.7, gold), glow: 0.4 + 0.4 * gold });
    r.set(t, LAST, { nameOp: 0, ptrOp: 0, sortedOp: 0 });
    const ek = ramp(t, 0.4, 0.7, E.out);
    hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
