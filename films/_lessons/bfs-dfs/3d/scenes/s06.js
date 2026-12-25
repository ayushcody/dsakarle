// s06 "Now dive: DFS": the Stage's dfs-graph track, all 26 frames (data/dfs-graph/trace.json via data.js dfs.frames).
// Dusk at the fair: six stepping stones (0-5, the diamond with a fork) joined by hedge paths. Arjun stands on the
// current node; an amber string runs along the call stack's path; discovery badges #1-#6 appear under the stones; the
// call stack is a pile of canteen plates on the right (dfs(0), dfs(1)...), pushed on each dive, popped on each
// backtrack. End: DFS order 0 1 3 2 4 5 against BFS order 0 1 2 3 4 5 (code).
import { E, ramp, win, lerp, clamp, camRig, pin, pill, arjun as mkArjun, tara as mkTara } from "./lib.js";
import { setup, meadow, graphView, plates, string, ball, counters, docked, cardHtml, cap, dark } from "./valley.js";
import D from "./data.js";

const F = D.dfs.frames;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 36 });
  const mw = meadow(W, { laneZ: 6.6 });
  const G = graphView(W, D.dfs.nodes, D.dfs.edges, { cx: -2.6, cz: -0.6, sx: 3.0, sz: 2.3 });
  const pl = plates(W, { title: "call stack" });
  const str = string(W, { color: P.amber }), bl = ball(W);
  const A = mkArjun(W, { lantern: true }), T = mkTara(W, { lantern: false });
  const cnt = counters(W), end = docked(W), why = docked(W), stk = docked(W);

  const FT = [c("track", 2), c("zero", 5), c("dive", 6), c("one", 7.5), c("one", 7.5) + 0.6, c("three", 9), c("three", 9) + 0.6, c("two", 10.5) - 0.5, c("two", 10.5), c("two", 10.5) + 0.6,
    c("visited", 17), c("visited", 17) + 0.8, c("back3", 21), c("four", 22.5), c("four", 22.5) + 0.5, c("four", 22.5) + 0.9, c("backup", 24), c("five", 25), c("five", 25) + 0.5, c("five", 25) + 0.9,
    c("unwinds", 27), c("unwinds", 27) + 0.6, c("unwinds", 27) + 1.2, c("unwinds", 27) + 1.7, c("unwinds", 27) + 2.2, c("order", 30)];
  const fAt = (t) => { let f = 0; FT.forEach((ft, i) => { if (t >= ft) f = i; }); return f; };

  const cam = camRig([
    { t: 0, pos: [0.8, 11.4, 15.4], look: [0.8, 0.4, 0.4] },
    { t: 0.1, pos: [0.8, 11.0, 14.8], look: [0.8, 0.4, 0.4], d: 10 },
    { t: c("visited", 17) - 0.5, pos: [0.4, 9.8, 12.8], look: [0.4, 0.4, 0.0], d: 1.8 },
    { t: c("back3", 21) - 0.4, pos: [0.8, 11.0, 14.8], look: [0.8, 0.4, 0.4], d: 1.8 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: dark(W) ? 0.85 : 0.75, aperture: 0.0004, bloom: 0.5 }); bd.set(t, { cloudFade: 0.5, glow: 0.6 });
    mw.set({});
    const f = fAt(t), fr = F[f], pf = f > 0 ? F[f - 1] : fr, since = t - FT[f];
    const ROLE = { focus: P.coral, compare: P.amber, visited: dark(W) ? "#7FA88A" : "#A9C9AE" };
    const tint = {}; Object.entries(fr.marks).forEach(([id, r]) => (tint[id] = ROLE[r] ?? null));
    const et = {}; Object.entries(fr.edges).forEach(([k, r]) => { if (r === "focus") et[k] = P.amber; else if (r === "visited") et[k] = dark(W) ? "#7FA88A" : "#8DB596"; });
    G.set({ tint, badges: fr.badges, edgeTint: et, refDist: 13, lift: fr.ptr ? { [fr.ptr]: 0.1 * Math.sin(Math.PI * clamp(since / 0.4)) } : {} });
    // the string along the stack path (wound in on a backtrack)
    const stackNow = fr.stack, stackPrev = pf.stack;
    const P3 = (v) => { const p = G.pos(`n${v}`); return [p[0], 0.5, p[2]]; };
    const pts = stackNow.map(P3);
    if (stackNow.length > stackPrev.length && since < 0.5 && pts.length >= 2) { const a = pts[pts.length - 2], b = pts[pts.length - 1], k = E.inOut(clamp(since / 0.5)); pts[pts.length - 1] = [lerp(a[0], b[0], k), 0.5, lerp(a[2], b[2], k)]; }
    if (stackNow.length < stackPrev.length && since < 0.5) { const a = P3(stackPrev[stackPrev.length - 1]), b = pts[pts.length - 1] ?? a, k = E.inOut(clamp(since / 0.5)); pts.push([lerp(a[0], b[0], k), 0.5, lerp(a[2], b[2], k)]); }
    str.set(pts, { fade: pts.length >= 2 ? 1 : 0, r: 0.09 });
    // Arjun stands on the current node, ball in hand
    const at = fr.ptr ? G.pos(fr.ptr) : G.pos("n0"), was = pf.ptr ? G.pos(pf.ptr) : at, k = E.inOut(clamp(since / 0.5));
    const ax = lerp(was[0], at[0], k), az = lerp(was[2], at[2], k) + 0.55;
    A.set({ x: ax, z: az, y: 0.3, face: at[0] < was[0] ? -1 : 1, scale: 1.4, fade: 1, glow: 0.6, refDist: 11, hop: 0.12 * Math.max(0, Math.sin((t - c("dead", 18)) * 7)) * win(t, c("dead", 18), c("dead", 18) + 1.2, 0.2) });
    bl.set({ x: ax + 0.45, y: 0.95, z: az + 0.2, fade: 1, spin: t * 2, scale: lerp(1.2, 0.75, stackNow.length / 4) });
    T.set({ x: -9.2, z: 2.0, face: 1, scale: 1.5, fade: 1, refDist: 11 });
    // the call stack: plates
    let inc = null;
    if (fr.stack.length > pf.stack.length) inc = { dir: "push", k: since / 0.5 };
    if (fr.incoming && fr.incoming.direction === "pop") inc = { dir: "pop", v: fr.incoming.value, k: since / 0.8 };
    else if (fr.stack.length < pf.stack.length) inc = { dir: "pop", v: pf.stack[pf.stack.length - 1], k: since / 0.8 };
    pl.set({ x: 5.4, z: -0.6, items: fr.stack, incoming: inc, label: (v) => `dfs(${v})`, topTint: P.coral, refDist: 13, noLabels: true });
    stk(cardHtml(P, `${cap(P, "call stack · top first")}${[...fr.stack].reverse().map((v, i) => `<div style="font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${i === 0 ? P.coralInk : P.ink}">dfs(${v})</div>`).join("") || `<div style="font-size:46px;color:${P.ink3}">empty</div>`}`, { align: "left", pad: "12px 30px" }), 1860, 200, ramp(t, 0.3, 0.4) * (1 - ramp(t, c("order", 30) - 0.2, 0.3)), { ax: -100 });
    // HUD: the visit order so far, and the two orders at the end
    cnt([["visit order", fr.vars.order ? fr.vars.order.replace(/, /g, " ") : "–", f === F.length - 1 ? P.foundInk : P.ink]], fr.vars.order ? ramp(t, FT[1], 0.4) * (1 - ramp(t, c("order", 30) - 0.2, 0.3)) : 0, { x: 60, y: 140, ax: 0, vsize: 64, minW: 300 });
    why(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.error}">dead end: every neighbour visited</div>`, { edge: P.error, bw: 3 }), 960, 128, win(t, c("visited", 17), c("back3", 21) - 0.2, 0.3));
    const kb = ramp(t, c("bfs", 33), 0.4);
    end(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:58px;font-weight:700;color:${P.amberInk}">DFS &nbsp;${D.dfs.order.join(" ")}</div><div style="font-family:'JetBrains Mono',monospace;font-size:58px;font-weight:700;color:${P.waterInk};opacity:${kb.toFixed(2)}">BFS &nbsp;${D.dfs.bfsOrder.join(" ")}</div><div style="font-size:44px;color:${P.ink2};opacity:${ramp(t, c("nearest", 36), 0.4).toFixed(2)}">BFS: nearest first</div>`, { edge: P.amber, bw: 3 }), 960, 1040, win(t, c("order", 30), DUR + 1, 0.4), { ay: -100 });
  }
  return { W, frame };
}
