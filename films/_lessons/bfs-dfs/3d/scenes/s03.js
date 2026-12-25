// s03 "The ripple and the string" (SIGNATURE): an afternoon at the rice fields. Two plots with the same layout (data.js
// field: S..#... / .#.#.#. / .#...## / .###.#. / ......E). Left: Tara lifts the sluice gate and water floods paddy by
// paddy, ring by ring (field.dist), each paddy showing its ring number. Right: a hedge maze of the same shape; Arjun's
// string unspools along field.walk (right, up, down, left), into the dead end at (1,6), winds back to the fork at (2,4)
// and dives again to the far corner; maze cells show their visit order. Then both hold with the click on screen.
import * as THREE from "three";
import { E, ramp, win, lerp, clamp, camRig, pin, pill, bar, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, meadow, plot, string, ball, walkPaths, docked, cardHtml, wood, woodTop, dark } from "./valley.js";
import D from "./data.js";

const F = D.field, FX = -4.75, MX = 4.75;
const PATHS = walkPaths(F.walk);
const ORDER = {}; F.walk.forEach((k) => { if (!(k in ORDER)) ORDER[k] = Object.keys(ORDER).length; });

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 33 });
  const mw = meadow(W, { laneZ: 5.6 });
  const field = plot(W, F.rows, { kind: "field", cx: FX, cz: 0, size: 52 });
  const maze = plot(W, F.rows, { kind: "maze", cx: MX, cz: 0, size: 48 });
  const str = string(W, { color: P.amber }), bl = ball(W);
  // the sluice gate and its canal, behind S
  const canal = bar(W, { w: 1.0, d: 3.2 }), post = [bar(W, { w: 0.16, d: 0.16 }), bar(W, { w: 0.16, d: 0.16 })], plank = bar(W, { w: 1.0, d: 0.12 });
  const cmat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.water), emissive: new THREE.Color(P.water), emissiveIntensity: 0.25, roughness: 0.1, transparent: true, opacity: 0.85 });
  const cwater = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 3.0), cmat); W.scene.add(cwater);
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const lab = docked(W), lab2 = docked(W), click = docked(W);
  const pRing = pill(W, "ring = steps from the gate", { size: 50, color: P.waterInk }), pOrder = pill(W, "visit order", { size: 50, color: P.amberInk });
  const pDead = pill(W, "dead end", { size: 46, color: P.error }), pFork = pill(W, "last fork", { size: 46, color: P.coralInk });

  // ring arrival times: rings 0-3 on the words, the rest spread to "That's BFS"
  const gate = c("gate", 3), t3 = c("three", 9), maxD = F.rings.length - 1;
  const RT = (d) => d === 0 ? c("rush", 4) : d === 1 ? c("one", 6) : d === 2 ? c("two", 7.5) : d === 3 ? t3 : t3 + (d - 3) * Math.max(0.42, (c("bfs", 14) - 0.3 - t3) / (maxD - 3));
  const arrive = {}; Object.entries(F.dist).forEach(([k, d]) => (arrive[k] = RT(d)));
  // walk timing: forward to the dead end, wind back to the fork, dive again to the corner
  const iDead = F.walk.indexOf("1,6"), iFork = F.walk.lastIndexOf("2,4"), last = F.walk.length - 1;
  const t0 = c("follows", 20), tD = c("dead", 24), tW = c("winds", 25), tV = c("dives", 28), tE = c("dfs", 30) + 0.4;
  const wk = (t) => t < t0 ? 0 : t < tD ? (t - t0) / (tD - t0) * iDead : t < tW ? iDead : t < tV ? iDead + (t - tW) / (tV - tW) * (iFork - iDead) : Math.min(last, iFork + (t - tV) / (tE - tV) * (last - iFork));
  const reach = {}; F.walk.forEach((k, i) => { if (!(k in reach)) reach[k] = i; });

  const cam = camRig([
    { t: 0, pos: [FX - 1.2, 6.2, 8.6], look: [FX - 0.6, 0.2, -0.8] },
    { t: 0.1, pos: [FX - 0.6, 7.0, 8.4], look: [FX, 0.1, -0.4], d: 3 },
    { t: c("ring", 11) - 0.6, pos: [FX, 8.0, 8.8], look: [FX, 0, -0.2], d: 2.4 },
    { t: c("arjun", 16) - 0.5, pos: [MX, 7.6, 8.2], look: [MX, 0.1, -0.3], d: 3.66 },
    { t: c("corner", 33) - 0.4, pos: [0, 14.2, 15.8], look: [0, 0, 0.6], d: 2.6 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: dark(W) ? 0.75 : 0.45, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.6 });
    mw.set({});
    // the field: water arrives ring by ring; the ring number appears with it
    const labels = {}; Object.entries(F.dist).forEach(([k, d]) => (labels[k] = d));
    const onMaze = t > c("arjun", 16) - 0.3 && t < c("corner", 33) - 0.2, wideK = ramp(t, c("corner", 33) - 0.4, 2.6, E.inOut);
    const rdW = lerp(16, 22, wideK);
    field.set(t, { arrive, labels, labelOp: onMaze ? Object.fromEntries(Object.keys(labels).map((k) => [k, 0])) : {}, endOp: 0, refDist: rdW, flash: 1 });
    // the gate and canal
    const open = ramp(t, gate, 0.6, E.outBack);
    const gx = field.X(0), gz = field.Z(0) - field.cs * 0.75;
    canal.set({ x: gx, y: 0, z: gz - 1.6, h: 0.1, color: wood(W) });
    cwater.position.set(gx, 0.16, gz - 1.55);
    post.forEach((p, i) => p.set({ x: gx + (i ? 0.55 : -0.55), y: 0, z: gz, h: 1.3, color: wood(W) }));
    plank.set({ x: gx, y: 0.1 + 0.9 * open, z: gz, h: 0.5, color: woodTop(W) });
    // the maze: string along the stack path at this step, maze cells numbered in visit order as they are reached
    const k = wk(t), i = Math.floor(k), fr = k - i;
    const path = PATHS[i], next = F.walk[Math.min(last, i + 1)];
    const pts = path.map((key) => { const p = maze.pos(key); return [p[0], 0.42, p[2]]; });
    const cur = maze.pos(F.walk[i]), nx = maze.pos(next);
    const ax = lerp(cur[0], nx[0], E.inOut(fr)), az = lerp(cur[2], nx[2], E.inOut(fr));
    if (i < last && fr > 0) {
      if (PATHS[i + 1].length > path.length) pts.push([ax, 0.42, az]);
      else pts[pts.length - 1] = [ax, 0.42, az];
    }
    const started = t >= t0 - 0.3;
    str.set(pts, { fade: started ? 1 : 0, r: 0.1 });
    const mlab = {}, mlo = {}, tint = {};
    Object.keys(ORDER).forEach((key) => {
      if (reach[key] <= k) { mlab[key] = ORDER[key]; mlo[key] = clamp((k - reach[key]) * 3); tint[key] = path.includes(key) ? (dark(W) ? "#C9A66B" : "#E2C48E") : (dark(W) ? "#8A7E6E" : "#C4B8A2"); }
    });
    if (t >= tD - 0.2 && t < tV + 0.5) tint["1,6"] = dark(W) ? "#B0605A" : "#D99A93";
    maze.set(t, { labels: mlab, labelOp: mlo, tint, refDist: rdW });
    // Arjun walks the walk; the ball rides in his hand and shrinks a little as string pays out
    const arjunOn = ramp(t, c("arjun", 16) - 0.8, 0.5);
    A.set({ x: started ? ax : maze.X(0) - 0.2, z: (started ? az : maze.Z(0)) + 0.25, face: started && nx[0] < cur[0] ? -1 : 1, scale: 1.35, fade: arjunOn, refDist: 12, hop: started ? 0.05 * Math.abs(Math.sin(t * 9)) * (fr > 0 && fr < 1 ? 1 : 0) : 0.1 * Math.max(0, Math.sin((t - c("ball", 17)) * 7)) * win(t, c("ball", 17), c("ball", 17) + 1, 0.2) });
    bl.set({ x: (started ? ax : maze.X(0) - 0.2) + 0.32, y: 0.55, z: (started ? az : maze.Z(0)) + 0.5, fade: arjunOn, spin: t * 2, scale: lerp(1.2, 0.8, clamp(k / last)) });
    // Tara at the gate
    T.set({ x: gx - 1.3, z: gz + 0.2, face: 1, scale: 1.45, fade: 1, refDist: 12, hop: 0.12 * Math.max(0, Math.sin((t - gate) * 7)) * win(t, gate, gate + 1.0, 0.2) });
    // labels
    pin(W, pRing, [FX, 0.6, field.Z(4) + 1.25], win(t, c("ring", 11), c("arjun", 16) - 0.4, 0.4) + win(t, c("corner", 33) + 0.4, DUR + 1, 0.4), { refDist: rdW, minPx: 46 });
    pin(W, pOrder, [MX, 0.6, maze.Z(4) + 1.25], win(t, c("dfs", 31), DUR + 1, 0.4), { refDist: rdW, minPx: 46 });
    pin(W, pDead, [maze.X(6), 1.6, maze.Z(1)], win(t, tD - 0.2, tV, 0.3), { refDist: 14 });
    pin(W, pFork, [maze.X(4), 1.6, maze.Z(2) + 0.2], win(t, c("fork", 26), tV + 1.2, 0.3), { refDist: 14 });
    lab(cardHtml(P, `<div style="font-size:56px;font-weight:700;color:${P.waterInk}">BFS: a ripple</div>`, { edge: P.water, bw: 3, pad: "10px 32px" }), 960, 128, win(t, c("bfs", 14), c("arjun", 16) - 0.3, 0.4));
    lab2(cardHtml(P, `<div style="font-size:56px;font-weight:700;color:${P.amberInk}">DFS: go deep, then back up</div>`, { edge: P.amber, bw: 3, pad: "10px 32px" }), 960, 128, win(t, c("dfs", 31), c("click", 35) - 0.3, 0.4));
    const kOld = ramp(t, c("oldest", 37), 0.4), kNew = ramp(t, c("newest", 39), 0.4);
    click(cardHtml(P, `<div style="font-size:50px;font-weight:650;color:${P.ink}">Next place off a to-do pile, never twice</div>
      <div style="display:flex;gap:40px;justify-content:center;margin-top:8px;font-size:50px;font-weight:700">
      <span style="opacity:${kOld.toFixed(2)};color:${P.waterInk}">oldest → rings</span><span style="opacity:${kNew.toFixed(2)};color:${P.amberInk}">newest → dive</span></div>`, { edge: P.coral, bw: 3 }), 960, 128, win(t, c("click", 35), DUR + 1, 0.4));
  }
  return { W, frame };
}
