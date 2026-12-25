// s06 "The doctor calls: pop": the Stage's pop track, frames 0-8 (data.js pop.frames) on the heap 2 4 3 6 5 9 7.
// The door lamp lights; the root card 2 flies out through the doctor's door (found green), leaving a hole; the last
// card 7 jumps up into the root and the array shrinks to six; 7 compares its children 4 and 3 (the smaller, 3, ringed),
// swaps down to index 2; its one child 9 is not smaller: it stops. 3 is on top, ready for the next call.
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, room, corkboard, shelf, heapView, counters, docked, cardHtml, arc } from "./clinic.js";
import D from "./data.js";

const F = D.pop.frames;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 29 });
  const rm = room(W, { doorX: 7.2 }), cork = corkboard(W), sh = shelf(W, { w: 9.6 });
  const H = heapView(W, 7);
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const pWhy = pill(W, "3 sits above 4 and 7", { size: 46, color: P.coralInk });
  const cnt = counters(W), why = docked(W);

  const FT = [0.2, c("take", 2), c("last", 6), c("looks", 13), c("looks", 13) + 1.4, c("smaller", 15) + 0.4, c("nine", 20), c("nine", 20) + 0.9, c("stops", 22)];
  const fAt = (t) => { let f = 0; FT.forEach((ft, i) => { if (t >= ft) f = i; }); return f; };
  const cam = camRig([
    { t: 0, pos: [1.0, 3.5, 14.0], look: [1.0, 3.2, 0] },
    { t: 0.1, pos: [1.2, 3.4, 13.8], look: [1.2, 3.2, 0], d: 5 },
    { t: c("looks", 13) - 0.3, pos: [0, 3.4, 13.4], look: [0, 3.2, 0], d: 1.8 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.6 });
    const door = Math.max(win(t, c("opens", 1), c("hole", 5) + 1, 0.4), win(t, c("next", 26), DUR + 1, 0.4));
    rm.set({ z: -3, glow: 0.45, door });
    cork.set({}); sh.set({ z: 0.7, y: 0.25 });
    const f = fAt(t), fr = F[f], pf = f > 0 ? F[f - 1] : fr, since = t - FT[f];
    let cells = fr.cells.slice(), from = {}, p = 1;
    const out = ramp(t, c("urgent", 3.5), 1.3, E.inOut); // the root card flies to the door
    if (f === 1 && out > 0.05) cells[0] = null;
    if (fr.at === "move") { from = { 0: 6 }; p = since / 0.8; }
    if (fr.at === "swap") { const a = pf.vars.i, b = fr.vars.i; from = { [a]: b, [b]: a }; p = since / 0.6; }
    const ROLE = { focus: P.coral, compare: P.indigo, found: P.found, changed: P.amber };
    const tint = {}; Object.entries(fr.marks).forEach(([i, r]) => (tint[i] = ROLE[r] ?? null));
    if (fr.at === "take") tint[0] = P.found;
    if (fr.at === "settle") { tint[2] = P.found; delete tint[5]; }
    if (t >= c("ontop", 24)) tint[0] = P.found;
    const rings = [];
    if (fr.at === "children" || fr.at === "compare") {
      const kids = fr.at === "children" ? Object.keys(fr.marks).filter((k) => fr.marks[k] === "compare").map(Number) : [fr.vars.child];
      kids.forEach((k) => rings.push({ i: k, color: fr.at === "compare" ? P.coral : P.indigo }));
    }
    const shrink = ramp(t, c("shrinks", 9), 0.5);
    H.set({ cells, from, p, tint, rings, refDist: 12, capShown: f >= 2 && shrink > 0.5 ? 6 : 7,
      cordTint: fr.at === "compare" || fr.at === "swap" ? { [Math.max(fr.vars.i ?? 0, fr.vars.child ?? 0)]: P.coral } : {},
      extra: f >= 1 && out > 0.02 && out < 0.999 ? (() => { const q = arc(H.TP(0), [7.2, 1.6, -2.6], out, 1.2); return { v: 2, x: q[0], y: q[1], z: q[2] + 0.3, tint: P.found, fade: 1 - ramp(t, c("urgent", 3.5) + 1.1, 0.2) }; })() : null });
    pin(W, pWhy, [H.TP(0)[0] + 0.75, H.TP(0)[1], 0.3], win(t, c("both", 18), c("nine", 20) - 0.2, 0.3), { refDist: 12, ax: 0 });
    cnt([["called", t >= c("urgent", 3.5) + 1 ? "2" : "–", P.foundInk], ["heap size", f >= 2 && shrink > 0.5 ? 6 : 7, P.ink]].filter((r, i) => i || t >= c("urgent", 3.5) + 1), ramp(t, 0.3, 0.4), { y: 200, vsize: 64, minW: 260 });
    let line = "";
    if (fr.at === "init") line = "pop: take the root";
    else if (fr.at === "take") line = "the root, 2, is called";
    else if (fr.at === "move") line = "last card 7 → root";
    else if (fr.at === "children") { const k2 = fr.cells[2 * fr.vars.i + 2]; line = k2 === undefined ? `one child: ${fr.cells[2 * fr.vars.i + 1]}` : `children ${fr.cells[2 * fr.vars.i + 1]} and ${k2}: take the smaller`; }
    else if (fr.at === "compare") line = `${fr.cells[fr.vars.child]} <span style="color:${P.ink3}">vs</span> 7`;
    else if (fr.at === "swap") line = `3 &lt; 7: <span style="color:${P.coralInk}">swap down</span>`;
    else if (fr.at === "settle") line = `9 is not smaller: <span style="color:${P.foundInk}">7 stops</span>`;
    why(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:650;color:${P.ink}">${line}</div>`, { pad: "10px 32px" }), 960, 96, ramp(t, 0.3, 0.3));
    T.set({ x: -5.2, z: 1.3, face: 1, scale: 1.5, fade: 1, nameOp: 0, refDist: 10 });
    A.set({ x: 5.2, z: 1.3, face: -1, scale: 1.5, fade: 1, nameOp: 0, refDist: 10 });
  }
  return { W, frame };
}
