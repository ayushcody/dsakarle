// s05 "The hand-over" (frames 6-8), the SIGNATURE: the tiles rise back into doors and the camera orbits the left half of
// the garden; the successor's value (the trace's copy, frame 6) lifts off its door as a glowing plate and flies up the
// path into the door that held the key, which turns amber and reads it; then (frame 7, relink) 6's left path fades and the
// old door sinks into the lawn, its lantern out; done (8): the in-order row from the trace's final tree. Cost from the
// lesson's worked example for this tracer (O(h) time, O(1) space). Arjun's line.
import { setup, member, costHtml, dock, card2, mono, pill, pin, moodOf, camRig, fposAt, ramp, win, clamp, lerp, E, talk, LAY } from "./bk.js";
import { run } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), arjun = member(W, "Arjun"), cost = dock(W), row = card2(W);
  const F6 = D.frames[6], to = D.frames[5].curr, from = D.frames[5].succ, val = F6.values[to];
  const [fx, fz] = X.R.spot(from), [tx, tz] = X.R.spot(to);
  const plate = pill(W, mono(String(val), "#fff", 64), { size: 44, style: `background:${P.amber};border:3px solid ${P.amber}` });
  const vals = D.inorderEnd;
  const tc = c("copy", 2), tk = c("skips", 6), tr = c("read", 9);
  const mid = [(fx + tx) / 2, (fz + tz) / 2];
  const cam = camRig([
    { t: 0, pos: [mid[0] + 7.0, 5.2, mid[1] + 8.5], look: [mid[0], 1.2, mid[1] - 0.5] },
    { t: tc + 0.2, pos: [mid[0] - 5.5, 5.6, mid[1] + 9.0], look: [mid[0], 1.2, mid[1] - 0.5], d: tr - tc - 0.2, e: E.inOutSine },
    { t: tr, pos: [0.4, 7.5, 16.5], look: [0, 1.4, -1.2], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.62, { bloom: 0.5 }), pool: 0.9 });
    const fp = fposAt(t, [[0, 5], [tc + 1.1, 6], [tk, 7], [tr, 8]], 0.6), sink = ramp(t, tk + 0.2, 1.2, E.in);
    X.set(t, fp, { node: 1 - ramp(t, 0.1, 0.9, E.inOut), ptrs: 1 - ramp(t, 0.2, 0.4), cardOp: 1 - ramp(t, 0.2, 0.4), refDist: 11,
      lift: (id) => (id === from && fp > 6.5 ? -0.35 - 1.9 * sink : 0),
      lit: (id) => (id === from && fp > 6.5 ? 1 - sink : 1),
      show: (id) => (id === from ? 1 - ramp(t, tk + 1.2, 0.4) : 1),
      roleOf: (F, id) => (id === to && F.i >= 6 ? "changed" : F.i >= 8 ? "live" : ({ compare: "cmp", visited: "visited", discarded: "gone", found: "found", changed: "changed" })[F.marks[id]] ?? (F.succ === id ? "cmp" : "live")) });
    // the flying plate: from the successor's door up the path to the key's door
    const u = ramp(t, tc, 1.1, E.inOut);
    pin(W, plate, [lerp(fx, tx, u), 2.9 + 1.4 * Math.sin(Math.PI * u), lerp(fz, tz, u)], win(t, tc - 0.2, tc + 1.2, 0.2), { refDist: 11 });
    const n = Math.min(vals.length, Math.floor(clamp((t - tr) / 3.2) * vals.length + (t >= tr ? 1 : 0)));
    row.set(`<div style="display:flex;align-items:center;gap:12px;white-space:nowrap">${vals.map((v, i) => `<span style="display:inline-block;min-width:74px;padding:4px 10px;border-radius:12px;background:${i < n ? (v === val ? P.amber : P.found) : P.sunken};opacity:${i < n ? 1 : 0.5}">${mono(String(v), i < n ? "#fff" : P.ink3, 54)}</span>`).join("")}</div>`,
      960, 985, win(t, tr - 0.3, 1e9, 0.3), { pad: "10px 22px", edge: n === vals.length ? P.found : P.rule });
    cost.set(costHtml(P), 960, 130, win(t, c("walk"), 1e9, 0.35), { ay: 0 });
    arjun.set({ x: 2.4, z: 3.6, face: -1, scale: 1.3, fade: ramp(t, c("arjun") - 1.0, 0.5), nameOp: win(t, c("arjun") - 0.4, 1e9, 0.3), hop: talk(t, c("arjun"), DUR) });
    void LAY;
  }
  return { W, frame };
}
