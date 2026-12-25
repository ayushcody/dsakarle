// s10 "Spot it" (content/topics recognise + examples): two columns. Reach for a list: you're handed a head;
// rewiring the order; Reverse Linked List; Merge Two Sorted Lists; Remove Nth Node From End. Not this: k-th fast
// → array; look up by value → hash map; it loops → fast and slow pointers. The train waits behind, out of focus.
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp } from "./lib.js";
import { node, arrow, nullStop, track, fair, mono } from "./fair.js";
import { setup } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, theme } = setup(ctx);
  const R = D.insert.result, XS = R.map((_, i) => (i - 2) * 2.75);
  const fr = fair(W, { z: -8.5, tents: 4 });
  const trk = track(W);
  const nodes = R.map((_, i) => node(W, { roof: [P.coral, P.amber, P.found, P.teal, P.indigo][i] }));
  const arrows = R.map(() => arrow(W));
  const nul = nullStop(W);
  const L = [["head", "handed a <b>head</b>, not an array"], ["rewire", "rewiring the order"], ["rev", "Reverse Linked List"], ["merge", "Merge Two Sorted Lists"], ["remove", "Remove Nth Node From End"]];
  const Rn = [["kth", "k-th element fast", "array"], ["value", "look up by value", "hash map"], ["loops", "loops back", "fast &amp; slow pointers"]];
  const left = tag(W, "", { size: 40 }), right = tag(W, "", { size: 40 });
  const panel = theme === "dark" ? "rgba(27,26,24,.94)" : "rgba(255,255,255,.95)";

  const cam = camRig([
    { t: 0, pos: [0, 2.6, 13], look: [0, 3.2, 0] },
    { t: 0.2, pos: [0.8, 2.9, 14.5], look: [0.6, 3.4, 0], d: 20 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ aperture: 0.002, bloom: 0.42, sun: W.theme === "dark" ? 0 : 0.45 }); fr.set(t, {});
    W._focus = 30; // the world sits soft behind the two columns
    trk.set({ x0: -14, x1: 12, z: 0 });
    nul.set({ x: XS[4] + 2.35, car: 1, labelOp: 0 });
    R.forEach((v, i) => nodes[i].set({ x: XS[i] + Math.sin(t * 0.3) * 0.0, car: 1, value: v, labelOp: 0.6 }));
    R.forEach((_, i) => arrows[i].set({ a: nodes[i].out(), b: i < 4 ? nodes[i + 1].in() : nul.in(), bend: 0.2 }));
    const item = (k, html, col) => { const o = ramp(t, c(k, 1e9) - 0.15, 0.4, E.out); return `<div style="opacity:${o.toFixed(2)};transform:translateX(${((1 - o) * -30).toFixed(0)}px);margin-top:14px;padding:10px 20px;border-radius:14px;background:${panel};border:3px solid ${col};font-size:44px;font-weight:600;color:${P.ink}">${html}</div>`; };
    text(left, `<div style="width:720px"><div style="font-size:34px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${P.teal};padding:6px 12px;background:${panel};border-radius:12px;display:inline-block">✓ reach for a list</div>${L.map(([k, s]) => item(k, s, P.teal)).join("")}</div>`);
    hud(left, 120, 170, win(t, c("when", 0.4) - 0.1, 1e9, 0.3));
    text(right, `<div style="width:820px"><div style="font-size:34px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${P.error};padding:6px 12px;background:${panel};border-radius:12px;display:inline-block">✗ not this</div>${Rn.map(([k, s, a]) => item(k, `${s} <span style="color:${P.ink3}">→</span> <span style="color:${P.coralInk}">${a}</span>`, P.error)).join("")}</div>`);
    hud(right, 1000, 170, win(t, c("kth", 1e9) - 0.4, 1e9, 0.3));
  }
  return { W, frame };
}
