// s05 "One thread" (frame 25, done), the SIGNATURE: with the stack empty the camera orbits low round the stones while the
// amber string lays itself out along the walk DFS took (the trace's own sequence of current nodes up to the last visit:
// 0 1 3 2 3 4 3 5), each stone turning found-green as the thread first reaches it (visit order 0 1 3 2 4 5); link 0-2,
// never needed, stays grey. Cost: the lesson template's general-graph clause, O(V + E) time, O(V) space. Tara's line.
import { setup, member, costHtml, lineHtml, dock, mono, camRig, ramp, win, clamp, lerp, E, talk } from "./tk.js";
import { rig, GX, GZ, WALK } from "./run.js";
import { string } from "./valley.js";
import D from "./data.js";


export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx, { seed: 36, laneZ: 6.6 });
  const R = rig(W);
  const tara = member(W, "Tara");
  const thread = string(W, { color: P.amber });
  const res = dock(W), cost = dock(W);
  const t0 = c("every", 1.2), t1 = c("five", 5) + 0.4;
  const first = D.result.map((v) => WALK.indexOf(v)); // where each stone is first reached along the walk
  const R0 = 13.5, H = 6.4, ang = (a) => [GX + R0 * Math.sin(a), H, GZ + R0 * Math.cos(a)];
  const cam = camRig([
    { t: 0, pos: [0.6, 10.8, 13.2], look: [0.6, 0.2, -0.6] },
    { t: 0.2, pos: ang(-0.25), look: [GX, 0.3, GZ], d: 2.4 },
    { t: 2.6, pos: ang(0.2), look: [GX, 0.3, GZ], d: 3.2, e: E.linear },
    { t: 5.8, pos: ang(0.62), look: [GX, 0.3, GZ], d: 3.2, e: E.linear },
    { t: 9.0, pos: ang(0.95), look: [GX + 0.6, 0.3, GZ], d: 3.6 },
    { t: c("tara", 13) - 0.8, pos: [GX + 1.0, 7.4, GZ + 12.6], look: [GX + 0.8, 0.4, GZ + 0.4], d: 2.8 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.88, { bloom: 0.55 });
    const k = clamp((t - t0) / (t1 - t0)) * (WALK.length - 1);
    R.set(t, 25, { thread: 1, green: (ord) => (k >= first[ord] - 0.05 ? 1 : 0), arjun: { fade: 0 }, plateOp: 1 - ramp(t, 0.2, 0.6) });
    const pts = [];
    for (let i = 0; i <= Math.floor(k); i++) pts.push(R.P3(WALK[i]));
    const fr = k - Math.floor(k), nx = WALK[Math.floor(k) + 1];
    if (nx !== undefined && fr > 0) { const a = pts[pts.length - 1], b = R.P3(nx), e = E.inOut(fr); pts.push([lerp(a[0], b[0], e), 0.5, lerp(a[2], b[2], e)]); }
    thread.set(pts, { fade: pts.length >= 2 ? 1 : 0, r: 0.1 });
    res.set(lineHtml(P, `visit order ${mono(D.result.join(" "), P.foundInk, 60)}`, P.found), 960, 130, win(t, t0, 1e9, 0.35), { ay: 0 });
    cost.set(costHtml(P), 1880, 300, win(t, c("cost"), 1e9, 0.35), { ay: 0, ax: -100 });
    tara.set({ x: GX - 4.4, z: GZ + 2.4, face: 1, fade: ramp(t, c("tara") - 1.0, 0.5), nameOp: win(t, c("tara") - 0.5, 1e9, 0.3), hop: talk(t, c("tara"), DUR) });
  }
  return { W, frame };
}
