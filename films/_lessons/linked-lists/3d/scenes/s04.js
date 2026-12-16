// s04 "Name it: a linked list": match-cut from the train; wheels and roofs fold away and the carriages become the
// site's node boxes (value | next), 12 7 31 5 (content/topics shape.scene), next links, head ▲ (ptrA, teal), and
// the buffer stop becomes "null". Callouts use the lesson's exact words: value, next link, end: null.
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp, pointer } from "./lib.js";
import { node, arrow, nullStop, track, fair, line1, mono, NY, NH } from "./fair.js";
import { setup, member, SP } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, theme } = setup(ctx);
  const V = D.shape, n = V.length, X = (i) => (i - (n - 1) / 2) * SP - 0.6;
  const fr = fair(W, { z: -8, tents: 4 });
  const trk = track(W);
  const nodes = V.map((_, i) => node(W, { roof: [P.coral, P.amber, P.teal, P.indigo][i] }));
  const arrows = V.map(() => arrow(W));
  const nul = nullStop(W);
  const head = tag(W, `▲ head`, { font: "mono", size: 52, weight: 700, color: P.teal, style: `background:${theme === "dark" ? "rgba(18,17,16,.85)" : "rgba(255,255,255,.92)"};padding:4px 18px;border-radius:14px;border:3px solid ${P.teal}` });
  const tara = member(W, "Tara");
  const title = tag(W, "", { size: 40 });
  const cNode = tag(W, "node", { font: "mono", size: 52, weight: 700, color: P.coralInk });
  const cVal = tag(W, "value", { size: 44, weight: 650, color: P.ink, style: `background:${P.raised};padding:6px 18px;border-radius:14px;border:2px solid ${P.coral}` });
  const cNext = tag(W, "next link", { size: 44, weight: 650, color: P.ink, style: `background:${P.raised};padding:6px 18px;border-radius:14px;border:2px solid ${P.coral}` });
  const cNull = tag(W, "end: null", { size: 44, weight: 650, color: P.ink, style: `background:${P.raised};padding:6px 18px;border-radius:14px;border:2px solid ${P.coral}` });
  const NX = X(n - 1) + SP * 0.85;

  const cam = camRig([
    { t: 0, pos: [0.2, 3.0, 12.2], look: [0.2, 1.3, 0] },
    { t: 0.4, pos: [0.4, 4.2, 12.8], look: [0.4, 0.9, 0], d: 3 },
    { t: c("value", 6) - 0.4, pos: [X(0) + 1.4, 2.6, 8.0], look: [X(0) + 1.0, 0.9, 0], d: 2.2 },
    { t: c("reads", 10) - 0.3, pos: [0.4, 4.0, 12.8], look: [0.4, 0.8, 0], d: 2.2 },
    { t: c("null", 22) - 0.5, pos: [X(1) + 0.9, 3.8, 12.9], look: [X(2) + 0.5, 0.9, 0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ aperture: 0.0005, bloom: 0.4 }); fr.set(t, {});
    const morph = ramp(t, 0.25, 1.6, E.inOut), car = 1 - morph;
    trk.set({ x0: X(0) - 14, x1: NX + 1.2, z: 0, fade: car });
    const lose = win(t, c("lose", 1e9), c("whole", 1e9) + 1.3, 0.35);
    const vt = [c("v1", 1e9) - 1.0, c("v1", 1e9), c("v2", 1e9), c("v3", 1e9)];
    V.forEach((v, i) => {
      const hi = win(t, vt[i], vt[i] + 0.7, 0.15);
      nodes[i].set({ x: X(i), car, value: v, tint: P.coral, tintK: 0.3 * hi, edge: hi > 0.4 ? P.coral : undefined, fade: lerp(1, 0.25, lose), slotOp: morph });
    });
    nul.set({ x: NX, car: Math.max(car, 1 - ramp(t, c("null", 1e9) - 0.3, 0.8, E.inOut)), labelOp: ramp(t, c("null", 1e9) + 0.3, 0.4), color: t >= c("null", 1e9) ? P.coralInk : P.ink2, fade: lerp(1, 0.25, lose) });
    V.forEach((_, i) => {
      const last = i === n - 1, nx = ramp(t, c("next", 1e9), 0.4);
      const isNext = i === 0 ? win(t, c("next", 1e9), c("reads", 1e9), 0.3) : 0;
      const isNull = last ? win(t, c("null", 1e9), 1e9, 0.3) : 0;
      arrows[i].set({ a: nodes[i].out(), b: last ? nul.in() : nodes[i + 1].in(), k: 1, bend: lerp(0.25, 0, morph), color: isNext + isNull > 0.4 ? P.coral : P.ink2, fade: lerp(1, 0.25, lose) });
      void nx;
    });
    // labels (at most three at a time)
    text(title, line1(P, `a <b>linked list</b>`, { size: 56 }));
    hud(title, 960, 150, win(t, c("ll", 0.5), c("value", 1e9) - 0.3, 0.3), { ax: -50 });
    pin(W, cNode, [X(0), NY + NH + 0.55, 0], win(t, c("node", 1e9), c("reads", 1e9), 0.3), { refDist: 12 });
    pin(W, cVal, [X(0) - 0.2, NY - 0.45, 0.7], win(t, c("value", 1e9), c("reads", 1e9), 0.3), { refDist: 10 });
    const m0 = arrows[0].mid();
    pin(W, cNext, [m0[0], m0[1] + 0.75, m0[2]], win(t, c("next", 1e9), c("reads", 1e9), 0.3), { refDist: 10 });
    pin(W, cNull, [NX, NY + NH + 0.75, 0], win(t, c("end", 1e9) - 0.6, 1e9, 0.3), { refDist: 10 });
    // head: the site's ▲ marker under the first node, and Tara holding it
    const hk = win(t, c("head", 1e9), 1e9, 0.4) * (1 - 0.85 * lose);
    pin(W, head, [X(0), 0.05, 0.95], hk, { refDist: 11, ay: 0 });
    tara.set({ x: X(0) - 1.35, z: 1.4, fade: lerp(1, 0.3, lose) });
  }
  return { W, frame };
}
