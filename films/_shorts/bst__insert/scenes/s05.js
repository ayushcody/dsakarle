// s05 "Still sorted" (frame 8, done), the SIGNATURE: the in-order sweep. The tiles rise back into doors and the camera
// drops low in front of the garden; a green wave of light sweeps left to right along the doors in in-order (the trace's
// final tree, 1 3 6 7 8 10 14), each door lifting and turning found-green as it is read, while the sorted row fills in
// at the bottom. Cost from the lesson template (its tracer is this one). Arjun's line.
import { setup, member, costHtml, dock, card2, mono, moodOf, camRig, ramp, win, clamp, E, talk, LAY } from "./bk.js";
import { line } from "./lib.js";
import { run, NEW } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), arjun = member(W, "Arjun"), cost = dock(W), row = card2(W);
  const order = [...LAY].sort((a, b) => a.x - b.x).map((n) => n.id), vals = D.inorderEnd;
  const t0 = c("one", 3), t1 = c("fourteen", 7), at = (k) => t0 + ((t1 - t0) * k) / (order.length - 1);
  const xs = order.map((id) => X.R.spot(id)[0]), zmax = Math.max(...order.map((id) => X.R.spot(id)[1]));
  const wave = line(W, [[xs[0] - 1, 0.06, zmax + 1.4], [xs[xs.length - 1] + 1, 0.06, zmax + 1.4]], { color: P.found, r: 0.09 });
  const cam = camRig([
    { t: 0, pos: [2.6, 12.6, 10.0], look: [1.8, 0, -2.0] },
    { t: 0.4, pos: [0.0, 2.4, zmax + 10.5], look: [0.0, 1.3, -1.0], d: Math.max(1.6, t0 - 0.8), e: E.inOut },
    { t: c("arjun", 16) - 0.3, pos: [1.2, 3.2, zmax + 11.5], look: [0.6, 1.3, -0.6], d: 2.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.62, { bloom: 0.5 }), pool: 0.9 });
    const read = (id) => t >= at(order.indexOf(id));
    X.set(t, 8, { node: 1 - ramp(t, 0.3, 1.4, E.inOut), ptrs: 0, cardOp: 0,
      roleOf: (F, id) => (read(id) ? "found" : id === NEW ? "new" : "live"),
      lift: (id) => 0.35 * Math.sin(Math.PI * clamp((t - at(order.indexOf(id))) / 0.6)),
      open: (id) => (read(id) ? 0.9 : 0.35), edgeOf: (F, id) => (id === NEW ? (read(id) ? "found" : "new") : null) });
    const wk = clamp((t - t0 + 0.3) / (t1 - t0 + 0.6));
    wave.draw(wk, 1 - ramp(t, t1 + 0.8, 0.6));
    const n = order.filter(read).length;
    row.set(`<div style="display:flex;align-items:center;gap:12px;white-space:nowrap">${vals.map((v, i) => `<span style="display:inline-block;min-width:74px;padding:4px 10px;border-radius:12px;background:${i < n ? P.found : P.sunken};opacity:${i < n ? 1 : 0.5}">${mono(String(v), i < n ? "#fff" : P.ink3, 54)}</span>`).join("")}</div>`,
      960, 985, win(t, t0 - 0.4, 1e9, 0.3), { pad: "10px 22px", edge: n === vals.length ? P.found : P.rule });
    cost.set(costHtml(P), 960, 130, win(t, c("step"), 1e9, 0.35), { ay: 0 });
    arjun.set({ x: 4.5, z: zmax + 1.6, face: -1, scale: 1.2, fade: ramp(t, c("arjun") - 1.0, 0.5), nameOp: win(t, c("arjun") - 0.4, 1e9, 0.3), hop: talk(t, c("arjun"), DUR) });
  }
  return { W, frame };
}
