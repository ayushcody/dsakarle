// s04 "Write it on the stair" (the SIGNATURE): the exploding recursion tree in the sky collapses. Stair by stair, from
// the bottom up, every call that asked about stair k flies down and folds into stair k's stone, which lights and shows
// its number (code/examples.json "dp": 1 1 2 3 5 8 13 21 34 55 89). 177 calls become 11 numbers. Stair 10 reads the two
// stairs below it: 55 + 34 = 89. Then the click line (mentalModel.click), like a spreadsheet filled once.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, line } from "./lib.js";
import { setup, fort, cast, lantern, box, cap, mono, stairX, stairTop, N, FACE_Z } from "./fort.js";
import { skyTree } from "./tree.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const F = fort(W);
  const { ta, ar } = cast(W); lantern(ta, dark); lantern(ar, dark);
  const TR = skyTree(W), nodes = TR.nodes;
  const count = tag(W, "", { size: 44 }), sum = tag(W, "", { size: 44 }), sheet = tag(W, "", { size: 44 }), click = tag(W, "", { size: 44 });
  const arc = (a, b, h) => { const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; pts.push([lerp(stairX(a), stairX(b), u), lerp(stairTop(a), stairTop(b), u) + 0.25 + Math.sin(Math.PI * u) * h, FACE_Z + 0.35]); } return pts; };
  const a9 = line(W, arc(9, 10, 0.55), { color: P.amber, r: 0.045 }), a8 = line(W, arc(8, 10, 0.95), { color: P.amber, r: 0.045 });

  const T = { never: c("never", 0.8), carve: c("carve", 4), watch: c("watch", 7.5), fold: c("fold", 9.5),
    become: c("become", 15.5), reads: c("reads", 19.5), f55: c("f55", 22), ways: c("ways", 24.5),
    sheet: c("sheet", 27.5), once: c("once", 31), dp: c("dp", 35), solve: c("solve", 37) };
  // the collapse: stairs 0, 1, 2 ... 10 in turn, from the bottom up (the order answers are found)
  const span = Math.max(4.5, T.become - 0.6 - T.watch);
  const kT = (k) => T.watch + 0.2 + (k / N) * (span - 1.4);
  const flyT = (i) => kT(nodes[i].k) + TR.jit[i] * 0.45;
  const landT = (k) => kT(k) + 1.25;
  const target = (i) => { const k = nodes[i].k; return [stairX(k), stairTop(k) * 0.5, FACE_Z + 0.1]; };
  const cam = camRig([
    { t: 0, pos: [0.4, 7.4, 24.5], look: [0.3, 7.5, 0] },
    { t: T.carve - 0.2, pos: [0.4, 6.6, 23.0], look: [0.3, 6.4, 0], d: 2.5 },
    { t: T.watch + span * 0.55, pos: [0.3, 3.6, 15.0], look: [0.3, 3.0, 0], d: span * 0.5 + 0.6 },
    { t: T.reads - 0.4, pos: [2.2, 3.9, 9.0], look: [2.6, 3.3, 0], d: 2.0 },
    { t: T.sheet - 0.3, pos: [0.3, 3.0, 13.6], look: [0.3, 2.5, 0], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.45, dusk: 0.15, aperture: 0.0008, bloom: 0.45 });
    back.set(t, { glow: dark ? 0.6 : 0, cloudFade: ramp(t, T.reads, 2) });
    // stairs: a faint glow invites the carving; each lights fully when its calls land
    const lit = [...Array(N + 1)].map((_, k) => Math.max(0.18 * win(t, T.carve, T.watch + 0.4, 0.4), ramp(t, landT(k) - 0.1, 0.25) * lerp(1, 0.55, ramp(t, landT(k) + 0.4, 1.2))));
    const pop = [...Array(N + 1)].map((_, k) => lerp(0.6, 1, ramp(t, landT(k) - 0.05, 0.5, E.outBack)));
    const shown = [...Array(N + 1)].map((_, k) => ramp(t, landT(k) - 0.1, 0.25));
    const rd = t >= T.reads, hi = [...Array(N + 1)].map((_, k) => (rd && (k === 8 || k === 9) ? P.amber : rd && k === 10 && t >= T.ways ? P.found : null));
    F.set(t, { vals: D.dp, lit, plaqueOp: shown, plaqueScale: pop, refDist: 13, glowColor: hi.map((h) => h ?? P.amber),
      plaqueEdge: hi.map((h, k) => h ?? (shown[k] > 0.5 ? P.amber : P.edge)), plaqueColor: hi.map((h) => (h === P.found ? P.foundInk : h === P.amber ? P.amberInk : P.ink)), torches: dark ? 1 : 0.2 });
    ta.set({ x: F.PX - 0.7, y: F.PH, z: 0.3, scale: 1.45, face: -1, refDist: 9, nameOp: 0, fade: 1 - ramp(t, T.reads - 0.6, 0.5) });
    ar.set({ x: F.PX + 0.5, y: F.PH, z: 0.0, scale: 1.45, face: -1, refDist: 9, nameOp: 0, fade: 1 - ramp(t, T.reads - 0.6, 0.5) });
    // the tree: repeats still red as the scene opens; every call flies to its stair
    TR.set(t, {
      grow: () => 1,
      fly: (i) => ramp(t, flyT(i), 1.1, E.linear),
      target,
      color: (i) => (t >= flyT(i) ? P.amber : TR.repeat[i] ? P.error : dark ? "#E6DCCB" : "#3E4C5E"),
      glow: (i) => (TR.repeat[i] ? 0.4 : 0.12) + 1.1 * ramp(t, flyT(i), 0.3),
      labelColor: (i) => (TR.repeat[i] ? P.error : P.ink),
      labelOp: 1 - ramp(t, T.watch, 0.6), refDist: 20,
    });
    // the count: calls left in the sky, then 177 calls -> 11 numbers
    const left = nodes.filter((_, i) => t < flyT(i) + 1.0).length;
    const done = t >= T.become;
    text(count, box(P, done
      ? `<div style="display:flex;align-items:center;gap:26px"><div>${cap("calls", P.ink3, 30)}${mono(nodes.length, P.error, 80)}</div><div style="font-size:64px;color:${P.ink3}">→</div><div>${cap("numbers", P.ink3, 30)}${mono(D.calls.n10.cells, P.foundInk, 80)}</div></div>`
      : `${cap("calls in the sky", P.ink3, 30)}${mono(left, left > 0 ? P.error : P.foundInk, 88)}`, { edge: done ? P.found : P.rule, pad: "12px 36px" }));
    hud(count, 1640, 170, win(t, T.never, T.reads - 0.3, 0.3), { ax: -50, ay: 0 });
    // stair 10 reads the two stairs below it
    a9.draw(ramp(t, T.reads, 0.7), win(t, T.reads, T.sheet + 0.3, 0.3));
    a8.draw(ramp(t, T.reads + 0.3, 0.7), win(t, T.reads, T.sheet + 0.3, 0.3));
    const s55 = t >= T.f55;
    text(sum, box(P, `${mono(D.dp[9], P.amberInk, 80)} ${mono("+", P.ink2, 72)} ${mono(D.dp[8], P.amberInk, 80)}${t >= T.ways ? ` ${mono("=", P.ink2, 72)} ${mono(D.dp[10], P.foundInk, 96)} <span style="font-size:48px;font-weight:650;color:${P.ink}">ways</span>` : ""}`, { edge: t >= T.ways ? P.found : P.amber, bw: 3 }));
    hud(sum, 960, 150, win(t, T.f55 - 0.2, T.sheet - 0.2, 0.3) * (s55 ? 1 : 0), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, T.f55, 0.5, E.outBack)) });
    // like a spreadsheet: each cell reads cells already filled, worked out once
    text(sheet, box(P, `<span style="font-size:52px;font-weight:650;color:${P.ink}">like a spreadsheet: each cell is filled <span style="color:${P.coralInk}">once</span></span>`));
    hud(sheet, 960, 150, win(t, T.sheet, T.dp - 0.2, 0.35), { ax: -50, ay: 0 });
    text(click, box(P, `${cap("dynamic programming", P.coralInk, 32)}<div style="font-size:56px;font-weight:650;color:${P.ink};margin-top:6px">solve once · write it down · build up</div>`, { edge: P.coral, bw: 3, pad: "16px 44px" }));
    hud(click, 960, 150, win(t, T.dp, 1e9, 0.4), { ax: -50, ay: 0, scale: lerp(0.95, 1, ramp(t, T.dp, 0.6, E.outBack)) });
  }
  return { W, frame };
}
