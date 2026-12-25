// s06 "Your turn": dusk at the valley station, lanterns lit, the found row (the last frame) on the platform, the board still
// showing the first hour that works; the end card: "Step through it yourself" with the Stage track named exactly as on the site.
import { camRig } from "./lib.js";
import { setup, rig, LAST, tag, hud, ramp, lerp, E } from "./bs.js";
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
    { t: 0, pos: [3.0, 5.0, 16.5], look: [0.6, 1.6, 0] },
    { t: 0.2, pos: [0.4, 4.4, 19.0], look: [0.2, 2.0, -0.5], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, lerp(0.7, 1, ramp(t, 0, 3, E.inOutSine)), { top: `FIRST ≥ ${D.target}`, big: String(D.nums[D.result]), bigColor: "#86E3A0" });
    r.set(t, LAST, { nameOp: 0, ptrOp: 0, winOp: 0 });
    const ek = ramp(t, 0.4, 0.7, E.out);
    hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
