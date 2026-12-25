// s01 "Who hears it first?" (cold open): morning in the valley village. Ten students by their houses, linked by
// friendship threads (data.js rumour: edges, hour). The starter whispers (coral halo, badge 0); on "hour one / two /
// three" a glowing bead runs along each BFS tree thread and the friend's badge shows the hour (hours from code).
// Tara (hour 2) hops on her line. On "hedge maze" a glimpse of the fair's maze; on "spreads out" a ripple ring crosses
// the village, on "dives in" a string darts down one chain of friends; title "BFS & DFS".
import * as THREE from "three";
import { E, ramp, win, lerp, clamp, camRig, pin, pill, hud } from "./lib.js";
import { setup, meadow, villageMap, plot, string, docked, cardHtml, titleCard, dark } from "./valley.js";
import D from "./data.js";

const RU = D.rumour, N = RU.hour.length;
// BFS from 0 with sorted neighbours: who passes it to whom (the tree threads)
const adj = [...Array(N)].map(() => []); RU.edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); }); adj.forEach((l) => l.sort((x, y) => x - y));
const parent = {}; { const seen = new Set([0]), q = [0]; while (q.length) { const u = q.shift(); for (const v of adj[u]) if (!seen.has(v)) { seen.add(v); parent[v] = u; q.push(v); } } }
const treeEdge = RU.edges.map(([a, b]) => (parent[b] === a ? 1 : parent[a] === b ? -1 : 0));
// one DFS chain for the "dives in" shot: keep taking the first new friend
const chain = [0]; { const seen = new Set([0]); let u = 0; for (;;) { const v = adj[u].find((x) => !seen.has(x)); if (v === undefined) break; seen.add(v); chain.push(v); u = v; } }

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 14, vz: -14 });
  const theme = ctx.theme;
  const mw = meadow(W, { laneZ: 4.4 });
  const V = villageMap(W, RU);
  const mz = plot(W, D.field.rows, { kind: "maze", cx: 15.5, cz: -3.5, cs: 0.9 });
  const dive = string(W, { color: P.amber });
  const rip = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.water), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  rip.rotation.x = -Math.PI / 2; W.scene.add(rip);
  const q = docked(W), say = docked(W);
  const pMaze = pill(W, "the fair's hedge maze", { size: 46, color: P.ink });
  const title = titleCard(W, theme, "today's lesson", `BFS <span style="color:${P.ink3}">&amp;</span> DFS`);

  const H = [c("whisper", 4), c("h1", 12), c("h2", 14), c("h3", 16)];
  const cam = camRig([
    { t: 0, pos: [-0.2, 4.6, 10.6], look: [-0.5, 0.9, 0.2] },
    { t: 0.1, pos: [-0.4, 5.2, 11.4], look: [-0.5, 0.9, 0.0], d: 4 },
    { t: c("every", 7) - 0.3, pos: [-0.8, 9.0, 16.0], look: [-0.8, 0.4, -1.0], d: 3.2 },
    { t: c("tara", 19) - 0.4, pos: [-2.4, 4.0, 6.8], look: [-2.6, 1.0, -2.2], d: 1.8 },
    { cut: true, t: c("maze", 23) - 1.0, pos: [15.0, 8.2, 5.6], look: [15.3, 0, -3.3]},
    { t: c("spreads", 26) - 0.5, pos: [-0.8, 10.5, 17.0], look: [-0.8, 0.2, -1.0], d: 4.49 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: dark(W) ? 0.55 : 0.3, aperture: 0.0005, bloom: 0.45 }); bd.set(t, { cloudFade: 0.8 });
    mw.set({});
    const heard = [], badges = [], beads = {}, dir = {}, lit = {}, pulse = [], hop = [];
    for (let i = 0; i < N; i++) {
      const at = H[RU.hour[i]];
      heard[i] = ramp(t, at + (RU.hour[i] ? 0.55 : 0), 0.4);
      badges[i] = ramp(t, at + (RU.hour[i] ? 0.6 : 0.2), 0.35, E.outBack);
      pulse[i] = clamp((t - at - (RU.hour[i] ? 0.55 : 0)) / 0.6);
      hop[i] = i === RU.tara ? 0.15 * Math.max(0, Math.sin((t - c("tara", 19)) * 7)) * win(t, c("tara", 19), c("tara", 19) + 1.4, 0.2) : 0;
    }
    RU.edges.forEach(([a, b], e) => {
      if (!treeEdge[e]) return;
      const v = treeEdge[e] > 0 ? b : a, at = H[RU.hour[v]];
      beads[e] = clamp((t - at) / 0.6); dir[e] = treeEdge[e] < 0; lit[e] = ramp(t, at + 0.5, 0.3);
    });
    V.set({ heard, badges, beads, dir, lit, pulse, hop, hour: RU.hour, starter: 0, refDist: 14, glow: 0 });
    mz.set(t, { fade: 1, refDist: 14 });
    // "spreads out": a ripple crosses the village; "dives in": a string darts down one chain of friends
    const rk = ramp(t, c("spreads", 26), 1.6, E.out), ro = win(t, c("spreads", 26), c("spreads", 26) + 1.2, 0.3);
    rip.position.set(V.spot(0)[0], 0.06, V.spot(0)[2]); rip.scale.setScalar(0.5 + 11 * rk); rip.material.opacity = 0.85 * ro; rip.visible = ro > 0.01;
    const dk = ramp(t, c("dives", 27.5), 1.2, E.inOut);
    const pts = []; const L = chain.length - 1;
    for (let j = 0; j <= L; j++) { if (j / L > dk + 1e-6) { const a = V.head(chain[j - 1]), b = V.head(chain[j]), f = (dk * L) - (j - 1); pts.push([lerp(a[0], b[0], f), 1.2, lerp(a[2], b[2], f)]); break; } const h = V.head(chain[j]); pts.push([h[0], 1.2, h[2]]); }
    dive.set(pts, { fade: win(t, c("dives", 27.5), c("title", 30) + 1.5, 0.3), r: 0.08 });
    pin(W, pMaze, [15.5, 1.6, -3.5 - 3.4], win(t, c("maze", 23), c("spreads", 26) - 0.6, 0.4), { refDist: 12 });
    // the question (top), answered only by the world
    q(cardHtml(P, `<div style="font-size:56px;font-weight:650;color:${P.ink}">Who hears it in hour <span style="color:${P.coralInk}">1</span>, <span style="color:${P.coralInk}">2</span>, <span style="color:${P.coralInk}">3</span>?</div>`, { edge: P.coral, bw: 3 }), 960, 128, win(t, c("who", 10), c("maze", 23) - 0.4, 0.4));
    say(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">Every hour: tell <span style="color:${P.amberInk}">all</span> your friends</div>`), 960, 880, win(t, c("tells", 8), c("tara", 19) - 0.3, 0.4));
    hud(title, 960, 140, win(t, c("title", 30), DUR + 1, 0.6), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, c("title", 30), 2, E.out)) });
  }
  return { W, frame };
}
