// s06 "The maze and the string": backtracking on the Stage's subsets track (nums [1, 2, 3], data/subsets/trace.json,
// code/examples.json): a hedge maze at the fair where each fork is "take" (left) or "skip" (right) the next number.
// Tara walks it holding a string (the path). At each dead end she saves a copy of the path; she winds the string back to
// the last fork (unchoose) and tries the other way. All 8 subsets, in the trace's order, end at the 8 leaves.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text } from "./lib.js";
import { setup, lantern, cast, box, cap, mono, mazeTree, walkOrder, subsetOf } from "./fair.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx, { backZ: -12 });
  const NUMS = D.nums;
  const mz = mazeTree(W, { n: NUMS.length, z0: -4.4, dz: 2.45, span: 15.2, leafSize: 46 });
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const forkL = [pill(W, "", { size: 46, color: P.ink }), pill(W, "", { size: 46, color: P.ink })];
  const step = tag(W, "", { size: 44 }), saved = tag(W, "", { size: 44 }), rhythm = tag(W, "", { size: 44 });

  const T = { start: c("start", 1), nums: c("nums", 4), choice: c("choice", 7), maze: c("maze", 10), fork: c("fork", 12), string: c("string", 15),
    ar: c("ar", 22), because: c("because", 27), take: c("take", 30), save: c("save", 33), wind: c("wind", 35), undo: c("undo", 37), other: c("other", 38.5),
    cec: c("cec", 40), bt: c("bt", 43), ff: c("ff", 45), eight: c("eight", 49), empty: c("empty", 51) };
  // schedule the depth-first walk: the first two leaves follow the words, the rest run "fork by fork"
  const moves = walkOrder(NUMS.length), sched = [];
  let i = 0;
  const put = (m, t0, d) => sched.push({ ...m, t0, d });
  const head = [[T.take, 0.8], [T.take + 0.9, 0.8], [T.take + 1.8, 0.8], [T.save, 0], [T.wind, 1.0], [T.other, 0.8], [T.other + 1.0, 0]];
  for (; i < head.length; i++) put(moves[i], head[i][0], head[i][1]);
  const rest = moves.slice(i), span = Math.max(3, T.eight - 0.4 - T.ff), dt = span / rest.length;
  rest.forEach((m, k) => put(m, T.ff + k * dt, m.save ? 0 : dt * 0.9));
  const saves = sched.filter((m) => m.save);
  const fillOf = (key, t) => { let f = 0; for (const m of sched) if (m.k === key && t >= m.t0) f = m.dir > 0 ? ramp(t, m.t0, m.d, E.inOut) : 1 - ramp(t, m.t0, m.d, E.inOut); return f; };
  const where = (t) => { // Tara's position: the end of the string
    let key = "", f = 1, edge = null;
    for (const m of sched) { if (m.k === undefined || t < m.t0) continue; const k = clamp((t - m.t0) / Math.max(0.01, m.d)); if (m.dir > 0) { key = m.k; f = E.inOut(k); edge = m.k; } else { key = m.k; f = 1 - E.inOut(k); edge = m.k; } }
    if (!edge) return mz.pos("");
    const a = mz.pos(edge.slice(0, -1)), b = mz.pos(edge);
    return [lerp(a[0], b[0], f), 0, lerp(a[2], b[2], f)];
  };
  const curPath = (t) => { // the keys of the string now: the deepest edge fully or partly filled
    let key = ""; for (const m of sched) { if (m.k === undefined || t < m.t0) continue; key = m.dir > 0 ? m.k : m.k.slice(0, -1); } return key;
  };
  const cam = camRig([
    { t: 0, pos: [0, 9.5, 2.0], look: [0, 0, -4.0] },
    { t: T.maze - 0.4, pos: [0, 16.5, 7.8], look: [0, 0, -0.9], d: 3.2 },
    { t: T.ff - 0.3, pos: [0, 17.2, 8.4], look: [0, 0, -0.6], d: 2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.6, dusk: 0.2, aperture: 0.0006, bloom: 0.42, fillAt: [0, 9, 4] });
    back.set(t, { glow: dark ? 0.6 : 0 });
    const p = where(t), r = mz.pos("");
    const walking = t > T.take - 0.2;
    ta.set({ x: walking ? p[0] - 0.05 : r[0] - 0.5, z: walking ? p[2] : r[2] - 0.2, scale: 1.4, face: 1, refDist: 13, nameOp: win(t, 0.3, T.take, 0.4), fade: 1, hop: 0.06 * Math.abs(Math.sin(t * 8)) * (walking ? 1 : 0) });
    ar.set({ x: r[0] + 0.9, z: r[2] - 0.6, scale: 1.4, face: -1, refDist: 13, nameOp: win(t, T.ar - 1, T.because + 3, 0.4), fade: 1, hop: 0.1 * Math.max(0, Math.sin((t - T.ar) * 7)) * win(t, T.ar, T.ar + 2, 0.2) });
    const nSaved = saves.filter((m) => t >= m.t0).length;
    mz.set(t, {
      refDist: 19,
      fill: (k) => fillOf(k, t),
      leaf: (k) => { const s = saves.find((m) => m.save === k); const on = s && t >= s.t0; const sub = subsetOf(k, NUMS);
        return { op: on ? 1 : 0, text: sub.length ? `[${sub.join(",")}]` : "[ ]", color: k === "000" && t >= T.empty ? P.coralInk : P.foundInk }; },
    });
    // the first fork's two ways, while it is introduced
    const a1 = mz.pos("1"), a0 = mz.pos("0");
    text(forkL[0], `take ${mono(NUMS[0], P.ink, 52)}`); text(forkL[1], `skip ${mono(NUMS[0], P.ink, 52)}`);
    pin(W, forkL[0], [(r[0] + a1[0]) / 2 - 0.4, 0.4, (r[2] + a1[2]) / 2], win(t, T.choice, T.take + 1, 0.3), { refDist: 15, ax: -100 });
    pin(W, forkL[1], [(r[0] + a0[0]) / 2 + 0.4, 0.4, (r[2] + a0[2]) / 2], win(t, T.choice, T.take + 1, 0.3), { refDist: 15, ax: 0 });
    // the path the string holds (top centre)
    const pk = curPath(t), pth = NUMS.filter((_, j) => pk[j] === "1");
    const act = t >= T.undo && t < T.other + 0.6 ? `unchoose ${mono(NUMS[2], P.coralInk, 56)}` : t >= T.save && t < T.wind ? "save a copy" : "";
    text(step, box(P, `<span style="font-size:48px;font-weight:650;color:${P.ink2}">path</span> ${mono(`[${pth.join(", ")}]`, P.coralInk, 64)}${act ? `<span style="display:inline-block;width:24px"></span><span style="font-size:48px;font-weight:650;color:${P.ink}">${act}</span>` : ""}`, { edge: P.coral }));
    hud(step, 960, 132, win(t, T.string, T.bt + 0.2, 0.3), { ax: -50, ay: 0 });
    // the backtracking rhythm, then the count of saved groups
    const parts = ["choose", "explore", "unchoose"];
    text(rhythm, box(P, parts.map((s, j) => `<span style="font-size:56px;font-weight:700;color:${j === 2 ? P.coralInk : P.ink};opacity:${t >= T.cec + j * 0.6 ? 1 : 0.2}">${s}</span>`).join(`<span style="font-size:52px;color:${P.ink3}"> → </span>`), { edge: P.coral, bw: 3 }));
    hud(rhythm, 960, 132, win(t, T.cec - 0.2, T.ff, 0.3), { ax: -50, ay: 0 });
    text(saved, box(P, `${cap("groups saved", P.ink3, 30)}${mono(nSaved, nSaved === 8 ? P.foundInk : P.ink, 88)}${mono(" / 8", P.ink3, 56)}`, { edge: nSaved === 8 ? P.found : P.rule, pad: "10px 36px" }));
    hud(saved, 1720, 300, win(t, T.save, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
