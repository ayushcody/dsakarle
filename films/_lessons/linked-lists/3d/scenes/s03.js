// s03 "A train of carriages": the fair train rolls in (cargo 12 7 31 5, the lesson's shape), couplings draw on as
// thick arrows, the last one runs to the buffer stop (nothing). Tara holds the front carriage; a pulse runs down
// the couplings; she walks through carriages 1-3 to reach the 4th; the click sentence lands.
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp, stepped } from "./lib.js";
import { node, arrow, nullStop, track, fair, line1, mono } from "./fair.js";
import { setup, member, SP, TOPY } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const V = D.shape, n = V.length, X = (i) => (i - (n - 1) / 2) * SP - 0.6;
  const fr = fair(W, { z: -8, tents: 4 });
  const trk = track(W);
  const nodes = V.map((_, i) => node(W, { roof: [P.coral, P.amber, P.teal, P.indigo][i] }));
  const arrows = V.map(() => arrow(W));
  const nul = nullStop(W);
  const tara = member(W, "Tara");
  const nothing = tag(W, "nothing", { font: "hand", size: 60, color: P.ink2 });
  const cargo = tag(W, "", { size: 40 });
  const click = tag(W, "", { size: 40 });
  const NX = X(n - 1) + SP * 0.85;

  const cam = camRig([
    { t: 0, pos: [-9, 3.4, 14], look: [-2, 1.0, 0] },
    { t: 0.3, pos: [-2, 3.6, 14.5], look: [0, 1.1, 0], d: c("coupling", 6) },
    { t: c("holds", 14) - 0.4, pos: [X(0) - 0.6, 2.4, 8.6], look: [X(0) + 0.4, 1.1, 0], d: 2.2 },
    { t: c("every", 17) - 0.2, pos: [-0.6, 3.6, 14.2], look: [-0.6, 1.1, 0], d: 2.6 },
    { t: c("good", 30) - 0.2, pos: [0.2, 3.0, 12.2], look: [0.2, 1.3, 0], d: 3 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ aperture: 0.0006, bloom: 0.4 }); fr.set(t, {});
    trk.set({ x0: X(0) - 14, x1: NX + 1.2, z: 0 });
    // the train rolls in from the left and settles (overshoot) as the narration starts
    const roll = ramp(t, 0.0, 3.2, E.out), off = lerp(-12, 0, roll) + Math.sin(Math.PI * clamp((t - 3.0) / 0.5)) * 0.06;
    const vk = ramp(t, c("value", 3), 0.5, E.outBack);
    V.forEach((v, i) => {
      const pulse = win(t, c("every", 1e9) + 0.35 * i, c("every", 1e9) + 0.35 * i + 0.5, 0.2);
      const walked = t >= c("follow", 1e9) && i <= stepped(t, [[0, -1], ...[0, 1, 2, 3].map((k) => [c("follow", 1e9) + 0.55 * k, k])]);
      nodes[i].set({ x: X(i) + off, car: 1, value: v, labelOp: vk, labelScale: lerp(0.6, 1, vk), tint: P.coral, tintK: (walked && i === 3 ? 0.35 : 0) + pulse * 0.15, edge: walked && i === 3 ? P.coral : undefined });
    });
    nul.set({ x: NX, car: 1, labelOp: 0, fade: ramp(t, c("nothing", 9) - 0.6, 0.5) });
    // couplings draw on, front to back; the last runs to the buffer stop
    V.forEach((_, i) => {
      const k = ramp(t, c("coupling", 6) + i * 0.35, 0.6, E.out);
      const last = i === n - 1, kl = last ? ramp(t, c("nothing", 9), 0.7, E.out) : k;
      const live = win(t, c("every", 1e9) + 0.35 * i, c("every", 1e9) + 0.35 * i + 0.55, 0.2);
      arrows[i].set({ a: nodes[i].out(), b: last ? nul.in() : nodes[i + 1].in(), k: kl, bend: 0.25, color: live > 0.5 ? P.coral : P.ink2 });
    });
    pin(W, nothing, [NX, 2.4, 0.4], win(t, c("nothing", 9) + 0.4, c("holds", 14), 0.3), { refDist: 12 });
    // cargo label docked top centre
    text(cargo, line1(P, `cargo = ${mono("value", P.coralInk)}`));
    hud(cargo, 960, 150, win(t, c("value", 1e9), c("coupling", 1e9) + 1.5, 0.3), { ax: -50 });
    // Tara holds the front carriage, then walks through 1, 2, 3 to reach the 4th
    // she climbs onto the front carriage, then hops roof to roof through 1, 2, 3 to the 4th
    const fk = c("follow", 1e9), up = ramp(t, c("ask", 1e9) - 0.6, 0.6, E.inOut);
    let p = 0; for (let k = 0; k < 3; k++) p += ramp(t, fk + 0.62 * k, 0.55, E.inOut);
    const at = Math.min(2, Math.floor(p)), f = p - Math.floor(p);
    const hx = p >= 3 ? X(3) : lerp(X(at), X(at + 1), f), hy = TOPY + 0.14 + (p >= 3 ? 0 : Math.sin(Math.PI * f) * 0.8);
    tara.set({ x: lerp(X(0) - 1.25, hx, up), y: lerp(0, hy, up), z: lerp(1.35, 0, up), fade: ramp(t, c("holds", 14) - 0.6, 0.6) });
    // the click
    text(click, line1(P, `A node knows its <span style="color:${P.coralInk}">value</span> and <span style="color:${P.coralInk}">who's next</span><div style="font-size:44px;color:${P.ink2};margin-top:6px">change a link = change the order</div>`, { size: 48 }));
    hud(click, 960, 860, ramp(t, c("knows", 1e9), 0.5), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, c("knows", 1e9), 0.6, E.out)) });
  }
  return { W, frame };
}
