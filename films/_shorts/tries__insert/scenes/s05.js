// s05 "Shared roads glow" (frames 20-42). Fast-forward with the step counter: card reuses c, a and r and adds d
// (20-30); dog shares nothing and builds its own path (31-41); done (42): 13 letters, 8 new nodes, 5 rode on shared
// roads (the done frame's own numbers). SIGNATURE: the Stage picture folds back into Arjun's signpost trail in golden
// light; the camera glides down to trail height while the three shared roads (c, a, r: the trace's reused edges) glow
// teal with their ride counts and the word posts' lanterns light one by one; the cost card; Arjun's line.
import { tag, hud, text, pill, pin, camRig } from "./lib.js";
import { setup, rig, ramp, win, clamp, E } from "./ins.js";
import { hudRun, ruleHtml } from "./run.js";
import { mono, speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const r = rig(W, { seed: 9 }), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const roads = Object.entries(D.sharedRoads);
  const rides = roads.map(([, n]) => pill(W, `<span style="font-family:'JetBrains Mono',monospace">×${n}</span>`, { size: 52, weight: 700, color: P.teal, style: `border:3px solid ${P.teal}` }));
  const K = [[0, 19], ...Array.from({ length: 23 }, (_, n) => [c("f" + (n + 20)), n + 20])];
  for (let i = 1; i < K.length; i++) K[i][0] = Math.max(K[i][0], K[i - 1][0] + 0.3);
  const tS = c("f42", 12) + 0.5; // the signature starts
  const cam = camRig([
    { t: 0, pos: [-1.7, 14.4, 11.6], look: [-1.7, 0, -0.3] },
    { t: 0.2, pos: [-1.3, 15.0, 12.0], look: [-1.3, 0, -0.2], d: 3.0 },
    { t: tS, pos: [1.6, 5.6, 9.4], look: [-1.4, 0.4, -1.0], d: 5.0, e: E.inOut },
    { t: tS + 5.2, pos: [1.0, 5.2, 9.0], look: [-1.6, 0.4, -1.0], d: Math.max(3, DUR - tS - 5.4) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const mk = 1 - ramp(t, tS + 0.4, 2.8, E.inOut), sh = ramp(t, tS + 2.6, 0.8);
    const order = ["t-cat", "t-car", "t-card", "t-dog"];
    const { f, Fr } = r.set(t, { K, mode: mk, mood: 0.38 + 0.24 * ramp(t, tS, 4), board: mk, shared: sh, words: mk,
      roles: t < tS + 0.4, found: true, cast: 0, arjunCast: ramp(t, tS + 2.0, 0.8), arjunX: 4.4, arjunZ: -0.6, arjunHop: speakHop(t, c("arjun", 1e9)),
      lit: (id) => (D.sharedRoads[id] ? sh : 0) + (order.includes(id) ? ramp(t, tS + 3.2 + order.indexOf(id) * 0.35, 0.4) : 0) + (id === "t-" ? sh : 0),
      ringPop: (id) => (order.includes(id) ? 0.5 * win(t, tS + 3.2 + order.indexOf(id) * 0.35, tS + 4.4 + order.indexOf(id) * 0.35, 0.3) : 0) });
    const ff = t < c("f42", 1e9);
    h(t, Fr, f, { ruleOp: win(t, 0.1, tS - 0.1, 0.3), cntOp: win(t, 0.1, c("cost", 1e9) - 0.3, 0.3), lowOp: win(t, 0.1, tS, 0.3), step: ff || t < tS });
    // ride counts on the shared roads
    roads.forEach(([id, n], i) => {
      const a = r.T.pos(D.layout.find((q) => q.id === id).p), b = r.T.pos(id), k = 0.45; // above the road's own letter sign (world.js puts it 45% down the road, 0.62 to the right)
      pin(W, rides[i], [a[0] + (b[0] - a[0]) * k + 0.62, 1.3, a[2] + (b[2] - a[2]) * k + 0.02], ramp(t, tS + 2.8 + i * 0.3, 0.4), { refDist: 10, ay: -100 });
    });
    text(res, ruleHtml(P, `${mono(String(D.letters), P.ink)} letters → ${mono(String(D.made), P.amberInk)} new nodes <span style="color:${P.ink3}">·</span> ${mono(String(D.shared), P.teal)} <span style="color:${P.teal}">shared</span>`, P.found));
    hud(res, 960, 110, win(t, tS - 0.1, c("cost", 1e9) - 0.3, 0.3), { ax: -50 });
    text(cost, ruleHtml(P, `${mono(D.time, P.coralInk)} ${D.timeWhat} <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, P.coral));
    hud(cost, 960, 110, win(t, c("cost", 1e9) - 0.1, 1e9, 0.35), { ax: -50 });
    void clamp;
  }
  return { W, frame };
}
