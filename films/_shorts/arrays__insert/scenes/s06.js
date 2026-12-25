// s06 "Your turn": the row after the insert in the corridor's late light; the end card names the Stage track.
import { camRig } from "./lib.js";
import { setup, rig, rowCam, member, RZ, E, ramp, lerp, hud, tag } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, cor } = setup(ctx);
  const r = rig(W), arjun = member(W, "Arjun", null), tara = member(W, "Tara", null);
  const panel = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">${D.label}</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });
  const cam = camRig([
    { t: 0, ...rowCam(1.0, 0.2, { ly: 0.6 }) },
    { t: 0.2, ...rowCam(1.12, 0, { ly: 1.2 }), d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.45, 0.95, dusk), aperture: 0.0009, bloom: 0.5 });
    cor.set(t, { camX: 3, clock: 55, treeFade: 0, lantern: 0.15 + 0.5 * dusk });
    r.set(t, D.frames.length - 1, { ptrOp: 0.4, ann: false });
    arjun.set({ x: 7.4, z: RZ + 0.3, pillDz: 0.7, face: -1, scale: 1.3, refDist: 10, nameOp: 0 });
    tara.set({ x: -1.85, z: RZ + 0.3, pillDz: 0.7, face: 1, scale: 1.3, refDist: 10, nameOp: 0 });
    const ek = ramp(t, 0.4, 0.7, E.out);
    hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
