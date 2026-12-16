// s02 "What you need first": the arrays lesson's locker corridor. Lockers 0..5; 10 20 30 40 sit in 0..3. 25 must go
// into locker 2: 40 slides to locker 4, 30 to locker 3 (2 moves, code/examples.json array_shifts), then 25 drops in.
// The corridor runs on to 10,000 lockers: 9,998 moves (big_shifts). The "lockers" tool card drops to Tara.
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp, tile, card } from "./lib.js";
import { lockerRow, fair, line1, counter, mono } from "./fair.js";
import { setup, member } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const I = D.insert, V = I.values, GAP = 1.6, X0 = -4.0;
  const fr = fair(W, { z: -8.5, tents: 4 });
  const row = lockerRow(W, 6, { x0: X0, gap: GAP });
  const far = lockerRow(W, 40, { x0: X0 + 6 * GAP, gap: GAP });
  const cargo = V.map(() => tile(W, "", { w: 1.05, h: 1.05, d: 0.8, size: 72 }));
  const nw = tile(W, String(I.value), { w: 1.05, h: 1.05, d: 0.8, size: 72 });
  const tara = member(W, "Tara");
  const moves = tag(W, "", { size: 40 }), top = tag(W, "", { size: 40 }), tool = tag(W, "", { size: 40 });
  const toolCard = card(W, { edge: P.coral });
  const X = (i) => X0 + i * GAP;

  const cam = camRig([
    { t: 0, pos: [-2.4, 3.4, 11.2], look: [-1.6, 1.2, 0] },
    { t: 0.3, pos: [-1.4, 3.3, 10.8], look: [-1.2, 1.2, 0], d: c("put", 10) },
    { t: c("ten", 24) - 0.3, pos: [-6.5, 4.2, 9.5], look: [14, 0.8, -1], d: 4.74 },
    { cut: true, t: c("big", 28) + 2.6, pos: [-2.5, 2.8, 9.0], look: [-3.8, 1.2, 0.5]},
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ aperture: 0.0006, bloom: 0.4 }); fr.set(t, {});
    row.set({ fade: ramp(t, 0, 0.4), idxOp: ramp(t, c("zero", 3), 0.5), hi: t >= c("put", 1e9) && t < c("two", 1e9) ? 2 : -1 });
    far.set({ fade: ramp(t, c("ten", 1e9), 0.6), count: Math.floor(40 * ramp(t, c("ten", 1e9), 2.4, E.out)), idxOp: 0 });
    // the shift, back to front: 40 → locker 4, then 30 → locker 3, then 25 drops into locker 2
    const s40 = ramp(t, c("thirty", 1e9) - 0.9, 0.6, E.inOut), s30 = ramp(t, c("thirty", 1e9) - 0.1, 0.6, E.inOut);
    const pos = [X(0), X(1), lerp(X(2), X(3), s30), lerp(X(3), X(4), s40)];
    V.forEach((v, i) => {
      const hot = (i === 2 && s30 > 0 && s30 < 1) || (i === 3 && s40 > 0 && s40 < 1) ? 1 : 0;
      const pulse = i === 3 ? win(t, c("forty", 1e9), c("forty", 1e9) + 0.8, 0.2) : i === 2 ? win(t, c("thirty", 1e9) + 0.5, c("thirty", 1e9) + 1.3, 0.2) : 0;
      cargo[i].set({ x: pos[i], y: 0.1, z: 0.1, text: String(v), fade: ramp(t, 0.15 + i * 0.12, 0.4), lift: 0.25 * Math.max(hot, pulse) + 0, tint: Math.max(hot, pulse) > 0.05 ? P.coral : (W.theme === "dark" ? "#6E665E" : "#E2DCD2"), tintK: Math.max(hot, pulse) > 0.05 ? 0.4 * Math.max(hot, pulse) : 1, refDist: 10 });
    });
    const dk = ramp(t, c("put", 1e9), 0.6, E.out), inK = ramp(t, c("thirty", 1e9) + 0.8, 0.6, E.outBack);
    nw.set({ x: X(2), y: lerp(2.6, 0.1, inK), z: lerp(1.2, 0.1, inK), fade: dk, tint: P.changed, tintK: 0.7, refDist: 10 });
    const nm = t >= c("thirty", 1e9) + 0.5 ? 2 : t >= c("thirty", 1e9) - 0.3 ? 1 : 0;
    const big = t >= c("big", 1e9);
    text(moves, counter(P, big ? "moves · 10,000 lockers" : "moves", big ? I.big_shifts.toLocaleString("en-US") : String(nm), { color: big ? P.error : P.ink, edge: big ? P.error : P.rule }));
    hud(moves, 1600, 260, win(t, c("put", 1e9), 1e9, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - c("big", 1e9) - 1.2) / 0.5)) });
    text(top, line1(P, `put ${mono(I.value, P.coralInk)} into locker ${mono(2, P.coralInk)}`));
    hud(top, 960, 150, win(t, c("put", 1e9), c("ten", 1e9), 0.3), { ax: -50 });
    // Tara watches from the door; the tool card drops to her at the end
    tara.set({ x: X(0) - 1.5, z: 1.5, fade: ramp(t, 0.2, 0.5) });
    const tk = ramp(t, c("big", 1e9) + 2.8, 0.9, E.outBack);
    toolCard.set({ x: X(0) - 1.6 + 0.9, y: lerp(4.2, 0.9, tk), z: 1.6, w: 1.5, h: 0.95, d: 0.06, ry: -0.2, fade: ramp(t, c("big", 1e9) + 2.8, 0.3) });
    text(tool, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:14px;padding:8px 22px;font-size:44px;font-weight:650;color:${P.ink}"><span style="color:${P.coralInk};font-family:'JetBrains Mono',monospace">tool</span> lockers shift</div>`);
    pin(W, tool, [X(0) - 0.4, lerp(4.6, 2.3, tk), 1.6], ramp(t, c("big", 1e9) + 2.9, 0.4), { refDist: 9 });
  }
  return { W, frame };
}
