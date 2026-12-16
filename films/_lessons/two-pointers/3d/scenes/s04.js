// s04 "Name it: two pointers": the gifts morph into the site's picture (content/topics/two-pointers.json shape):
// nums = 1 2 4 6 8 10 15 on the counter, indexes 0-6, a teal "left" pointer on 1 (smallest), an indigo "right" pointer
// on 15 (largest), the coral span between them ("move the one that helps"). Tara and Arjun stay at their ends.
import { E, ramp, win, lerp, clamp, camRig, frame as spanFrame, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, stall, gifts, numRow, marker, X, CH, CZ, hudCard, mono, giftCard, SIDE } from "./market.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR } = setup(ctx);
  const st = stall(W), gf = gifts(W, D.nums), row = numRow(W, D.nums, { name: "nums" });
  const L = marker(W, "left", P.teal), R = marker(W, "right", P.indigo);
  const span = spanFrame(W, { color: P.coral });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const top = hudCard(W), rule = hudCard(W), gc = giftCard(W);
  const cam = camRig([
    { t: 0, pos: [0, 3.4, 12.6], look: [0, 1.6, 0] },
    { t: c("morph", 1) + 1.6, pos: [0, 3.0, 12.4], look: [0, 1.3, 0], d: 2.5 },
    { t: c("left", 10) - 0.4, pos: [-1.0, 2.8, 11.4], look: [-1.0, 1.3, 0], d: 1.6 },
    { t: c("right", 14) - 0.4, pos: [1.0, 2.8, 11.4], look: [1.0, 1.3, 0], d: 1.8 },
    { t: c("pointerIs", 18) - 0.3, pos: [0, 3.2, 12.6], look: [0, 1.4, 0], d: 2.0 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0005, bloom: 0.32 });
    back.set(t, {}); st.set(t);
    gc("$18", 1, { scale: 0.85, y: 120 });
    // morph: each gift shrinks into the counter while its number tile rises out of it, left to right
    const mk = (i) => ramp(t, c("morph", 1) + 0.12 * i, 0.8, E.inOut);
    gf.set(t, { each: (i) => ({ scale: lerp(1, 0.2, mk(i)), fade: 1 - ramp(t, c("morph", 1) + 0.12 * i + 0.45, 0.35), tagOp: 1 - mk(i) }) });
    const vk = (i) => ramp(t, c("values", 5) + 0.28 * i, 0.5, E.outBack);
    row.set({
      each: (i) => { const k = ramp(t, c("morph", 1) + 0.12 * i + 0.3, 0.7, E.outBack); return { fade: clamp(k * 1.4), scale: lerp(0.3, 1, k), lift: 0.25 * Math.sin(Math.PI * vk(i)), labelOp: 1 }; },
      idxOp: ramp(t, c("indexes", 8), 0.5), nameOp: ramp(t, c("nums", 3), 0.5),
    });
    // pointers: left on 0, right on 6; "an index you can move": left hops to 1 and back; then both lean inward
    const hop = ramp(t, c("move", 20), 0.6, E.inOut) - ramp(t, c("move", 20) + 1.3, 0.6, E.inOut);
    const lean = Math.sin(Math.PI * clamp((t - c("toward", 22)) / 1.6)) * 0.45;
    const lx = lerp(X(0), X(1), hop) + lean, rx = X(6) - lean;
    L.set({ x: lx, y: CH + 1.12, fade: ramp(t, c("left", 10), 0.5, E.outBack), t });
    R.set({ x: rx, y: CH + 1.12, fade: ramp(t, c("right", 14), 0.5, E.outBack), t });
    span.set({ x0: lx - 0.62, x1: rx + 0.62, z: CZ, y: CH, h: 1.25, d: 0.95, fade: win(t, c("toward", 22), 1e9, 0.5) });
    tara.set({ x: X(0) - SIDE, z: 1.35, scale: 1.45, fade: 1, refDist: 9, nameOp: 1, face: 1 });
    arjun.set({ x: X(6) + SIDE, z: 1.35, scale: 1.45, fade: 1, refDist: 9, nameOp: 1, face: -1 });
    // docked words (the lesson page's own labels)
    const say = t >= c("toward", 22) ? `converging pointers` : t >= c("right", 14) ? `${mono("right", P.indigo, 54)} is on the largest` : t >= c("left", 10) ? `${mono("left", P.teal, 54)} is on the smallest` : `an array called ${mono("nums", P.ink, 54)}`;
    top.set(`<div style="font-size:52px;font-weight:650;color:${P.ink}">${say}</div>`, 960, 175, win(t, c("nums", 3), c("rule", 26) - 0.3, 0.3), { edge: t >= c("toward", 22) ? P.coral : P.rule });
    rule.set(`<div style="font-size:30px;font-weight:650;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">the rule</div><div style="font-size:60px;font-weight:700;color:${P.coralInk}">move the one that helps</div>`, 960, 175, win(t, c("rule", 26), 1e9, 0.4), { edge: P.coral });
  }
  return { W, frame };
}
