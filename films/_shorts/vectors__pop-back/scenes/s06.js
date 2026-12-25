// s06 "Your turn": dusk in the lane, the family's new flat of eight rooms (three windows lit) behind the end card:
// "Step through it yourself" with the Stage track named exactly as on the site (Pop back).
import { tag, hud, camRig } from "./lib.js";
import { flat, RW } from "./flats.js";
import { setup, X, ZN, E, ramp, lerp } from "./vec.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, world } = setup(ctx);
  const home = flat(W, D.result.capacity);
  const panel = "rgba(250,250,249,0.9)";
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 64px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.18)">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">${D.label}</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });
  const cam = camRig([
    { t: 0, pos: [1.6, 4.8, 15.4], look: [-4.0, 1.2, ZN] },
    { t: 0.2, pos: [-2.0, 5.6, 17.5], look: [-4.0, 2.0, ZN], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    world(t, { sun: lerp(0.6, 1, dusk), sunK: lerp(0.8, 1, dusk), glow: dusk, bloom: 0.55 });
    home.set({ x0: X(3.5) - (D.result.capacity * RW) / 2, z: ZN, occ: [...Array(D.result.capacity)].map((_, i) => (i < D.result.items.length ? 1 : 0)), glow: 0.6 + 0.6 * dusk });
    const ek = ramp(t, 0.4, 0.7, E.out);
    hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
