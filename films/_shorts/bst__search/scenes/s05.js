// s05 "The door opens" (frames 5-6), the SIGNATURE: compare 6 with 6 (5), found (6). The node tiles rise back into Arjun's
// doors; every door the trace ruled out swings shut and its lantern goes out, branch by branch; the camera cranes down
// the walked path to door 6, which swings wide open and glows found-green. A strip of the trace's gauge (9 -> 5 -> 3 -> 1).
// Cost from the lesson's worked example for this tracer (O(h) time, O(1) space). Arjun's line.
import { setup, member, costHtml, dock, card2, mono, cap, moodOf, camRig, fposAt, ramp, win, clamp, E, talk, BY } from "./bk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), arjun = member(W, "Arjun"), cost = dock(W), strip = card2(W);
  const FIN = D.frames[D.frames.length - 1], key = FIN.curr, [kx, kz] = X.R.spot(key);
  const gauges = D.frames.map((F) => F.gauge).filter((g, i, a) => i === 0 || g !== a[i - 1]);
  const tDoor = c("found", 3), tShut = tDoor + 0.4;
  const cam = camRig([
    { t: 0, pos: [2.6, 16.0, 13.4], look: [2.6, 0, -1.8] },
    { t: c("f6", 2) - 0.2, pos: [-0.6, 6.8, 12.5], look: [-0.6, 0.8, -1.0], d: 1.6 },
    { t: tDoor + 0.2, pos: [kx + 3.4, 4.4, kz + 9.6], look: [kx - 0.2, 1.2, kz - 0.6], d: 4.2, e: E.inOut },
    { t: c("arjun", 16) - 0.3, pos: [kx + 4.2, 4.6, kz + 10.4], look: [kx + 0.6, 1.2, kz - 0.4], d: 2.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.62, { bloom: 0.5 }), pool: 0.9 });
    const fp = fposAt(t, [[0, 4], [c("f5"), 5], [c("f6"), 6]], 0.6), F = D.frames[Math.round(fp)];
    const gone = (id) => F.marks[id] === "discarded";
    X.set(t, fp, { refDist: 10, node: 1 - ramp(t, c("f6") + 0.2, 1.6, E.inOut), ptrs: 1 - ramp(t, c("f6"), 0.4), cardOp: 1 - ramp(t, c("f6"), 0.4),
      open: (id) => (id === key ? 0.35 + 1.7 * ramp(t, tDoor, 1.0, E.out) : gone(id) ? 0.35 * (1 - ramp(t, tShut + 0.25 * BY[id].d, 0.6)) : F.marks[id] === "visited" ? 1.2 : 0.35),
      lit: (id) => (gone(id) ? 1 - ramp(t, tShut + 0.25 * BY[id].d, 0.5) : id === key ? 1 + ramp(t, tDoor, 0.6) : 1),
      lift: (id) => (id === key ? 0.12 * Math.sin(Math.PI * clamp((t - tDoor) / 0.6)) : 0) });
    strip.set(`<div style="display:flex;align-items:center;gap:14px;white-space:nowrap">${cap(D.gaugeLabel, P.ink3, 26)}${gauges.map((g, i) => `${i ? `<span style="color:${P.ink3};font-size:40px">→</span>` : ""}${mono(String(g), i === gauges.length - 1 ? P.foundInk : P.ink, 60)}`).join("")}</div>`,
      960, 975, win(t, c("three") , 1e9, 0.35), { pad: "10px 28px", edge: P.found });
    cost.set(costHtml(P), 1880, 130, win(t, c("drops"), 1e9, 0.35), { ay: 0, ax: -100 });
    arjun.set({ x: kx + 0.2, z: kz + 1.5, face: -1, scale: 1.3, fade: ramp(t, c("arjun") - 1.0, 0.5), nameOp: win(t, c("arjun") - 0.4, 1e9, 0.3), hop: talk(t, c("arjun"), DUR) });
  }
  return { W, frame };
}
