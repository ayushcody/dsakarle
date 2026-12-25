// s04 "Name it": the four dolls from s03 stand in a row; the tiniest is the base case (found green), the others the
// recursive case (coral). Then the dolls morph into the site's call-tree picture (topic shape): fact(3) waits for fact(2),
// which waits for fact(1), the base case; beside it the call stack, newest on top. Callouts use the lesson page's words.
// Formula docked at the bottom: fact(n) = n × fact(n − 1), fact(1) = 1.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text } from "./lib.js";
import { setup, stall, doll, paintOf, lantern, cast, box, cap, mono, note, callNode, rod, CH, DOLL_H } from "./fair.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const st = stall(W);
  const R = 0.72, DS = 0.5, PZ = 0.1, rowX = [-1.55, -0.3, 0.75, 1.6];
  const dolls = [0, 1, 2, 3].map((k) => doll(W, paintOf(W, k), { solid: k === 3 }));
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const baseP = pill(W, "base case", { size: 52, weight: 700, color: P.foundInk, style: `border:3px solid ${P.found}` });
  const recP = pill(W, "recursive case", { size: 52, weight: 700, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  // the site's picture
  const TX = 0.8, TZ = 1.7, NY = [3.45, 2.45, 1.45];
  const labels = ["fact(3)", "fact(2)", "fact(1)"];
  const nodes = labels.map((l) => callNode(W, l, { w: 2.2, h: 0.75, size: 56 }));
  const rods = [0, 1].map(() => rod(W, P.ink3, 0.06));
  const SX = 3.9, notes = labels.map((l) => note(W, l, { w: 2.2, h: 0.5 }));
  const co = [pill(W, "waits for fact(2)", { size: 46, color: P.ink2 }), pill(W, "base case: no more calls", { size: 46, color: P.foundInk, style: `border:2px solid ${P.found}` })];
  const stackL = pill(W, "call stack, newest on top", { size: 46, color: P.ink });
  const formula = tag(W, "", { size: 44 });

  const T = { names: c("names", 1), base: c("base", 4), nomore: c("nomore", 7), rec: c("rec", 9), smaller: c("smaller", 13),
    fact: c("fact", 19), times: c("times", 22), tree: c("tree", 25), w3: c("w3", 27), w2: c("w2", 29), b: c("b", 32), stack: c("stack", 35), newest: c("newest", 38) };
  const morph = (t) => ramp(t, T.tree - 0.4, 1.6, E.inOut);
  const cam = camRig([
    { t: 0, pos: [0.2, CH + 1.35, PZ + 4.3], look: [0.1, CH + 0.55, PZ] },
    { t: 0.2, pos: [0.15, CH + 1.25, PZ + 3.9], look: [0.1, CH + 0.5, PZ], d: Math.max(2, T.fact - 0.5) },
    { t: T.tree - 0.6, pos: [1.0, 2.6, 11.6], look: [1.0, 2.35, TZ], d: 2.2 },
    { t: T.stack - 0.3, pos: [1.0, 2.5, 11.4], look: [1.0, 2.3, TZ], d: 1.8 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const mk = morph(t);
    mood({ sun: 0.3, aperture: lerp(0.002, 0.0012, mk), bloom: 0.4 });
    back.set(t, { glow: dark ? 0.6 : 0 });
    st.set(t, {});
    ta.set({ x: -3.4, z: 1.4, scale: 1.75, face: 1, refDist: 7, nameOp: 0, fade: 1 });
    ar.set({ x: 3.6, z: -0.9, scale: 1.9, face: -1, refDist: 7, nameOp: 0, fade: 1 - ramp(t, T.stack - 1, 0.5) });
    // dolls: the row from s03; then the three smaller dolls fly to the tree nodes and become them, the big doll bows out
    dolls.forEach((d, k) => {
      const s0 = DS * Math.pow(R, k), node = k - 1;
      const tx = node >= 0 ? TX : rowX[0] - 1.5, ty = node >= 0 ? NY[node] - 0.4 : CH, tz = node >= 0 ? TZ : PZ;
      const x = lerp(rowX[k], tx, mk), y = lerp(CH, ty, mk) + Math.sin(Math.PI * mk) * 0.6, z = lerp(PZ, tz, mk);
      const isBase = k === 3, isRec = k < 3;
      d.set({ x, y, z, s: s0 * lerp(1, 0.6, mk), fade: 1 - ramp(t, T.tree + 0.4, 0.6), ring: isBase ? win(t, T.base, T.tree, 0.3) : isRec ? win(t, T.rec, T.tree, 0.3) : 0, ringColor: isBase ? P.found : P.coral, glow: isBase ? 0.3 * win(t, T.base, T.tree) : 0 });
    });
    pin(W, baseP, [rowX[3], CH + DOLL_H * DS * Math.pow(R, 3) + 0.22, PZ], win(t, T.base, T.tree - 0.4, 0.3), { refDist: 4 });
    pin(W, recP, [rowX[1] - 0.25, CH + DOLL_H * DS + 0.3, PZ], win(t, T.rec, T.tree - 0.4, 0.3), { refDist: 4 });
    // the call tree (topic shape: fact(3) pending, fact(2) pending, fact(1) active / base case)
    const nk = ramp(t, T.tree + 0.2, 0.7, E.outBack);
    nodes.forEach((nd, i) => nd.set({ x: TX, y: NY[i] - 0.375, z: TZ, fade: ramp(t, T.tree + 0.1 + i * 0.12, 0.5), scale: lerp(0.5, 1, nk), status: i === 2 ? "active" : "pending", refDist: 11 }));
    rods[0].set([TX, NY[0] - 0.375, TZ], [TX, NY[1] + 0.375, TZ], ramp(t, T.w3, 0.6), ramp(t, T.tree + 0.3, 0.4));
    rods[1].set([TX, NY[1] - 0.375, TZ], [TX, NY[2] + 0.375, TZ], ramp(t, T.w2, 0.6), ramp(t, T.tree + 0.3, 0.4));
    pin(W, co[0], [TX - 1.3, NY[0], TZ], win(t, T.w3, 1e9, 0.3), { refDist: 11, ax: -100 });
    pin(W, co[1], [TX - 1.3, NY[2], TZ], win(t, T.b, 1e9, 0.3), { refDist: 11, ax: -100 });
    // the call stack: fact(3) at the bottom, fact(1) on top
    notes.forEach((n, i) => { const k = ramp(t, T.stack + 0.15 + i * 0.35, 0.5, E.outBack); n.set({ x: SX, y: 1.0 + i * 0.58 + (1 - k) * 0.8, z: TZ, fade: clamp(k * 1.5), strip: i === 2 ? P.coral : P.ink3, edge: i === 2 ? P.coral : undefined, refDist: 11 }); });
    pin(W, stackL, [SX, 1.0 + 3 * 0.58 + 0.45, TZ], win(t, T.newest - 0.5, 1e9, 0.3), { refDist: 11 });
    // the formula, docked bottom centre
    text(formula, box(P, `${mono("fact(n) = n × fact(n − 1)", P.ink, 60)}<span style="display:inline-block;width:40px"></span>${mono("fact(1) = 1", P.foundInk, 60)}`));
    hud(formula, 960, 945, win(t, T.fact, T.stack - 0.4, 0.35), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
