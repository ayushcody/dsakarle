// s02 "What you need first": three tools, each a callback. (1) The course map from the Graphs film: the village's
// students fade into round nodes and the friendship threads flatten into links (pills 'thing', 'link'). (2) The ticket
// counter from the Queues film: three tokens A B C in line; the front one (A, joined first) leaves first. (3) The canteen
// plates from the Stacks film: plates A B C pushed in turn; the newest (C) comes off first. Each tool card drops into
// Tara's satchel.
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tile, bar, tag, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, meadow, villageMap, plates, tools, arc, paper, wood, woodTop, dark } from "./valley.js";
import D from "./data.js";

const QX = 15.5, SX = 22.5; // ticket counter and canteen table, to the right of the village

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 31, cx: 8 });
  const mw = meadow(W, { laneZ: 4.4, w: 90 });
  const V = villageMap(W, D.rumour);
  const pThing = pill(W, "thing", { size: 48, color: P.coralInk }), pLink = pill(W, "link", { size: 48, color: P.amberInk });
  // the ticket counter: a booth and three tokens in line
  const booth = bar(W, { w: 1.8, d: 1.4 }), roof = bar(W, { w: 2.3, d: 1.8 }), win0 = bar(W, { w: 1.0, d: 0.06 });
  const tok = ["A", "B", "C"].map((l) => tile(W, l, { w: 1.0, h: 1.0, d: 0.5, size: 64 }));
  const pFront = pill(W, "front", { size: 44, color: dark(W) ? P.teal : "#17665A" }), pBack = pill(W, "back", { size: 44, color: P.indigo });
  const pl = plates(W, { title: "stack of plates" });
  const T = mkTara(W, { lantern: false });
  const tl = tools(W);

  const cam = camRig([
    { t: 0, pos: [-0.8, 9.0, 16.0], look: [-0.8, 0.4, -1.0] },
    { t: 0.1, pos: [-0.8, 8.4, 14.6], look: [-0.8, 0.4, -1.0], d: 6 },
    { cut: true, t: c("counter", 14) - 0.6, pos: [QX + 0.5, 4.4, 9.2], look: [QX + 0.5, 0.9, 0.0]},
    { t: c("plates", 19) - 0.5, pos: [SX + 0.6, 3.6, 6.4], look: [SX + 0.6, 1.6, 0.0], d: 3.16 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: dark(W) ? 0.55 : 0.3, aperture: 0.0005, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    mw.set({});
    const g = ramp(t, c("graph", 5), 1.2);
    V.set({ people: 1 - g, houses: 1 - 0.65 * g, nodes: g, flat: g, threadColor: dark(W) ? "#D9CBB3" : "#6E5847", refDist: 14, names: 1 - g,
      nodeTint: Object.fromEntries([...Array(10)].map((_, i) => [i, t > c("things", 7) && t < c("link", 9) + 1.5 ? P.coral : null])),
      lit: Object.fromEntries(D.rumour.edges.map((_, e) => [e, t > c("link", 9) && t < c("link", 9) + 1.8 ? 1 : 0])) });
    pin(W, pThing, [V.head(0)[0], 0.75, V.head(0)[2]], win(t, c("things", 7), c("counter", 14) - 0.6, 0.3), { refDist: 14 });
    const mid = V.head(1); pin(W, pLink, [(mid[0] + V.head(4)[0]) / 2, 0.7, (mid[2] + V.head(4)[2]) / 2 + 0.3], win(t, c("link", 9), c("counter", 14) - 0.6, 0.3), { refDist: 14 });
    // the ticket counter
    booth.set({ x: QX - 2.6, y: 0, z: -0.2, h: 1.9, color: wood(W) }); roof.set({ x: QX - 2.6, y: 1.9, z: -0.2, h: 0.2, color: P.coral }); win0.set({ x: QX - 2.6, y: 1.0, z: 0.52, h: 0.6, color: dark(W) ? "#E8B060" : "#F4D27E" });
    const go = ramp(t, c("first", 15.5), 1.0, E.inOut), step = ramp(t, c("first", 15.5) + 0.6, 0.6);
    tok.forEach((m, i) => {
      const x0 = QX - 1.0 + i * 1.25;
      let x = i === 0 ? x0 : lerp(x0, x0 - 1.25, step), y = 0, z = 0.4;
      if (i === 0) { const p = arc([x0, 0, 0.4], [QX - 2.6, 0.4, 1.6], go, 1.2); x = p[0]; y = p[1]; z = p[2]; }
      m.set({ x, y, z, fade: (i === 0 ? 1 - ramp(t, c("first", 15.5) + 0.8, 0.3) : 1) * ramp(t, c("counter", 14) - 0.8 + i * 0.12, 0.4), tint: i === 0 ? P.teal : i === 2 ? P.indigo : paper(W), tintK: i === 1 ? 1 : 0.55, refDist: 9 });
    });
    const qOn = win(t, c("counter", 14) - 0.3, c("plates", 19) - 0.4, 0.3);
    pin(W, pFront, [lerp(QX - 1.0, QX - 2.25, step), 0.1, 1.5], qOn * (1 - step) + qOn * step, { refDist: 9 });
    pin(W, pBack, [QX + 1.5, 0.1, 1.5], qOn, { refDist: 9 });
    // the canteen plates: A, B, C pushed; the newest, C, comes off first
    const pushes = [c("plates", 19) - 0.2, c("plates", 19) + 0.4, c("plates", 19) + 1.0], pop = c("newest", 21);
    let items = ["A", "B", "C"].filter((_, i) => t >= pushes[i]), inc = null;
    const li = items.length - 1;
    if (li >= 0 && t < pushes[li] + 0.5) inc = { dir: "push", k: (t - pushes[li]) / 0.5 };
    if (t >= pop) { items = ["A", "B"]; inc = { dir: "pop", v: "C", k: (t - pop) / 0.9 }; if (t > pop + 0.9) inc = null; }
    pl.set({ x: SX, z: 0, items, incoming: inc, topTint: P.indigo, refDist: 9, label: (v) => v, fade: 1 });
    T.set({ x: lerp(-1.8, QX + 3.4, ramp(t, c("counter", 14) - 1.2, 1.5)), z: 2.0, face: 1, scale: 1.5, fade: ramp(t, c("counter", 14) - 1.2, 0.4) * (1 - ramp(t, c("plates", 19) - 1.2, 0.4)), refDist: 10 });
    tl(t, [c("link", 9) + 0.6, c("first", 15.5) + 1.2, c("newest", 21) + 1.0], { hold: 1.6, y: 300 });
  }
  return { W, frame };
}
