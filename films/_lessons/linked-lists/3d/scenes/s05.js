// s05 "Walk the list" (data/traverse): 3 5 8 2 → null. Arjun is curr and stands on his node; on each "follow" he
// hops along the arrow (which lights coral). The total plate reads the trace's totals 0 3 8 16 18; visited nodes go
// grey; on "steps off the end" he hops onto null and the walk stops: 4 nodes visited, O(n).
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp, stepped } from "./lib.js";
import { node, arrow, nullStop, fair, line1, counter, mono, NY, NH } from "./fair.js";
import { setup, member, hopAt, SP, TOPY } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const T = D.traverse, V = T.values, n = V.length, X = (i) => (i - n / 2) * SP + 1.0, NX = X(n) - 0.3;
  const fr = fair(W, { z: -8, tents: 4 });
  const nodes = V.map(() => node(W));
  const arrows = V.map(() => arrow(W));
  const nul = nullStop(W);
  const tara = member(W, "Tara", "head"), arjun = member(W, "Arjun", "curr");
  const total = tag(W, "", { size: 40 }), visits = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 });

  const cam = camRig([
    { t: 0, pos: [-0.6, 5.0, 16.4], look: [-0.6, 1.0, 0] },
    { t: 0.3, pos: [-0.9, 4.6, 15.4], look: [-0.9, 1.1, 0], d: c("head", 6) },
    { t: c("head", 6) - 0.2, pos: [X(1) - 0.5, 3.6, 11.5], look: [X(1) - 0.6, 1.2, 0], d: 2.2 },
    { t: c("h2", 16) - 0.3, pos: [X(2) + 0.6, 3.6, 11.5], look: [X(2) + 0.6, 1.2, 0], d: 3.2 },
    { t: c("last", 26) - 0.3, pos: [X(3) + 0.8, 3.4, 11.0], look: [X(3) + 0.9, 1.1, 0], d: 2.2 },
    { t: c("four", 30) - 0.3, pos: [-0.6, 5.0, 16.4], look: [-0.6, 1.0, 0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ aperture: 0.0006, bloom: 0.4, sun: W.theme === "dark" ? 0 : 0.1 }); fr.set(t, {});
    // hop k (0..4): to node k at hopT[k]; visits at visitT[k] (total = totals[k+1])
    const hopT = [-1, c("h1", 1e9), c("h2", 1e9), c("h3", 1e9), c("off", 1e9)];
    const visitT = [c("v0", 1e9), c("t8", 1e9) - 0.6, c("h2", 1e9) + 1.0, c("h3", 1e9) + 1.0];
    let p = 0; for (let k = 1; k <= 4; k++) p += ramp(t, hopT[k], 0.7, E.inOut);
    const at = Math.floor(p + 1e-6), f = p - at;
    const xs = [...V.map((_, i) => X(i)), NX];
    const h = hopAt(xs[Math.min(4, at)], xs[Math.min(4, at + 1)], f);
    const onNull = p > 3.5;
    nul.set({ x: NX, tintK: 0, fade: ramp(t, 0.8, 0.4), color: onNull ? P.coralInk : P.ink2 });
    V.forEach((v, i) => {
      const visited = t >= visitT[i], focus = visited && at === i && f < 0.01;
      nodes[i].set({ x: X(i), value: v, fade: ramp(t, 0.1 + 0.12 * i, 0.4), tint: focus ? P.coral : (W.theme === "dark" ? "#57504A" : "#CFC8BE"), tintK: focus ? 0.3 : visited ? 0.85 : 0, edge: focus ? P.coral : undefined, color: visited && !focus ? (W.theme === "dark" ? P.ink2 : P.ink3) : P.ink });
    });
    V.forEach((v, i) => {
      const live = at === i && f > 0 && f < 1;
      arrows[i].set({ a: nodes[i].out(), b: i === n - 1 ? nul.in() : nodes[i + 1].in(), bend: 0.2, k: ramp(t, 0.4 + 0.15 * i, 0.5), color: live ? P.coral : P.ink2 });
    });
    tara.set({ x: X(0) - 1.35, z: 1.4, fade: ramp(t, 0.2, 0.5) });
    const yOff = onNull ? lerp(TOPY, NY + NH * 0.8 + 0.02, clamp((p - 3) * 1)) : h.y;
    arjun.set({ x: h.x, y: onNull ? yOff + Math.sin(Math.PI * clamp(p - 3)) * 0.9 : h.y, z: 0, fade: ramp(t, c("curr", 2) - 0.2, 0.4) * (1 - 0.6 * ramp(t, c("four", 1e9), 0.4)) });
    const tot = stepped(t, [[0, T.totals[0]], ...visitT.map((tv, i) => [tv, T.totals[i + 1]])]);
    const done = t >= c("four", 1e9);
    text(total, counter(P, "total", tot, { color: done ? P.foundInk : P.ink, edge: done ? P.found : P.rule }));
    hud(total, 1700, 250, win(t, c("head", 1e9) - 0.2, 1e9, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * Math.max(...visitT.map((tv) => Math.sin(Math.PI * clamp((t - tv) / 0.4)))) });
    const nv = stepped(t, [[0, 0], ...visitT.map((tv, i) => [tv, i + 1])]);
    text(visits, counter(P, "nodes visited", `${nv}`, { size: 72 }));
    hud(visits, 1700, 860, win(t, c("v0", 1e9), 1e9, 0.3), { ax: -50, ay: -50 });
    const cl = t >= c("four", 1e9) ? `${mono("O(n)", P.coralInk)} <span style="font-size:40px;color:${P.ink2}">one visit per node</span>` : t >= c("off", 1e9) ? mono("curr = null → stop", P.coralInk) : mono("curr = curr.next", P.coralInk);
    text(code, line1(P, cl, { size: 56 }));
    hud(code, 960, 880, win(t, c("next", 1e9), 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
