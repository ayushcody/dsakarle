// s01 "Exactly eighteen" (frame 0): morning market. Tara walks up to the toy stall with her gift card (top right: the
// preset's target, $18). The seven gifts stand on the shelf, heights climbing with their price; each price tag (the
// preset's nums) pops as the narration reaches the price list. Tara asks her question (s01b).
import { camRig, card, THREE } from "./lib.js";
import { gifts, X, CH } from "./market.js";
import { setup, member, varsCard, line1, mono, E, ramp, win, lerp, clamp, tag, hud, text } from "./tp.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const gf = gifts(W, D.nums);
  const tara = member(W, "Tara", "");
  const handCard = card(W, {});
  const gc = tag(W, "", { size: 40 }), ask = tag(W, "", { size: 40 });
  const TX = X(0) - 1.4;
  const cam = camRig([
    { t: 0, pos: [-1.8, 3.2, 14.6], look: [-1.2, 1.9, 0] },
    { t: 0.1, pos: [-1.0, 3.1, 13.8], look: [-0.7, 1.9, 0], d: c("tara", 11) - 0.8 },
    { t: c("tara", 11) - 0.6, pos: [-2.0, 2.8, 12.4], look: [-1.7, 1.7, 0.4], d: 2.6 },
  ]);
  const L0 = c("one", 6), L1 = c("fifteen", 9);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3 * (1 - ramp(t, 4, 6)) + 0.1 });
    // the gifts hop as they are named, then each price tag pops in turn
    gf.set(t, {
      each: (i) => {
        const hop = Math.sin(Math.PI * clamp((t - c("gifts", 4) - 0.1 * i) / 0.5));
        return { lift: 0.3 * hop, tagOp: ramp(t, lerp(L0, L1, i / (D.nums.length - 1)) - 0.1, 0.35, E.outBack) };
      },
    });
    // Tara walks up with her gift card
    const wk = ramp(t, 0, 2.4, E.out), th = c("tara", 11);
    const tx = lerp(TX - 2.6, TX, wk);
    tara.set({ x: tx, face: 1, hop: Math.abs(Math.sin(t * 7)) * 0.07 * (1 - wk) + 0.25 * (t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) : 0), nameOp: ramp(t, 0.3, 0.5) });
    const lift = 0.06 * Math.sin(t * 2.2);
    handCard.set({ x: tx + 0.45, y: 0.78 + lift + 0.2 * ramp(t, c("card", 2), 0.5, E.outBack), z: 1.55, w: 0.4, h: 0.26, d: 0.03, rz: -0.25, color: new THREE.Color(P.coral), edge: P.coralInk, fade: ramp(t, 0.2, 0.4) });
    text(gc, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:10px 30px 14px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:left">
      <div style="font-size:44px;font-weight:650;color:${P.coralInk}">gift card</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:88px;font-weight:700;color:${P.ink};line-height:1.05">$${D.target}</div></div>`);
    hud(gc, 1840, 150, win(t, c("card", 2) - 0.1, th - 0.3, 0.35), { ax: -100, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - c("card", 2)) / 0.45)) });
    text(ask, line1(P, `Which two make ${mono("$" + D.target, P.coralInk)}?`, { size: 56, weight: 700, edge: P.coral, bw: 3 }));
    hud(ask, 960, 120, win(t, th, 1e9, 0.35), { ax: -50 });
    void CH;
  }
  return { W, frame };
}
