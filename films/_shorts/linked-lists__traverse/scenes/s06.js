// s06 "Your turn": dusk at the fair, the walked train (frame 10: every node visited, the links green) behind the end
// card: "Step through it yourself" with the Stage track named exactly as on the site (Traverse).
import { tag, hud, camRig } from "./lib.js";
import { fair } from "./fair.js";
import { setup, rig, X, NXR, E, ramp, lerp } from "./trav.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const panel = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">${D.label}</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });
  const cam = camRig([
    { t: 0, pos: [3.0, 5.4, 17.0], look: [0.6, 1.4, 0] },
    { t: 0.2, pos: [2.0, 6.0, 18.5], look: [0.0, 1.6, 0], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    W.mood({ sun: lerp(0.8, 1, dusk), storm: 0.25 * dusk, aperture: 0.0006, bloom: 0.55 }); fr.set(t, { glow: 0.9, dark: 0.3 * dusk });
    r.set(t, 10, { car: 1, wave: 3.6, chipOp: 0, nameOp: 0, arjunAt: { x: NXR + 1.5, z: 1.1, face: -1, nameOp: 0 } });
    const ek = ramp(t, 0.4, 0.7, E.out);
    hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
    void X;
  }
  return { W, frame };
}
