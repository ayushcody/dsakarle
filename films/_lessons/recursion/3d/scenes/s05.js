// s05 "Watch it run": the Stage's factorial preset, fact(4), frame by frame (data/factorial/trace.json via data.js):
// the call tree grows down to fact(1) while a note goes on the call stack for each call (depth 4); the predict pause on
// trace frame 6 (fact(1) was just called: base case or recurse?); then the returns 1, 2, 6, 24 climb back and the stack empties.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text } from "./lib.js";
import { setup, stall, lantern, cast, box, cap, mono, note, callNode, rod } from "./fair.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const st = stall(W);
  const { ta } = cast(W); lantern(ta, false);
  const F = D.fact, N = F.n;                                     // 4
  const names = [...Array(N)].map((_, i) => `fact(${N - i})`);   // fact(4) .. fact(1)
  const val = { [N]: F.result }; val[1] = 1; F.returns.forEach(([n, r]) => (val[n] = r));
  const TX = -2.0, TZ = 1.8, NY = (i) => 3.75 - i * 0.92, SX = 1.75;
  const nodes = names.map((l) => callNode(W, l, { w: 2.3, h: 0.74, size: 56 }));
  const rods = names.slice(1).map(() => rod(W, P.ink3, 0.055));
  const notes = names.map((l) => note(W, l, { w: 2.1, h: 0.46, size: 50 }));
  const status = tag(W, "", { size: 44 }), depth = tag(W, "", { size: 44 }), pred = tag(W, "", { size: 44 });
  const csL = pill(W, "call stack", { size: 50, weight: 700, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const ctL = pill(W, "call tree", { size: 50, weight: 700, color: P.ink2 });

  const T = { c4: c("c4", 2), no4: c("no4", 4), c3: c("c3", 7), no3: c("no3", 10), c2: c("c2", 12.5), c1a: c("c1a", 14), c1: c("c1", 15), four: c("four", 18),
    pause: c("pause", 22), stops: c("stops", 28), base: c("base", 30), r1: c("r1", 31), off1: c("off1", 32.5), climb: c("climb", 34), r2: c("r2", 36), r3: c("r3", 39), r4: c("r4", 42), empty: c("empty", 46) };
  // trace frame -> the time it shows (one frame per narrated step)
  const FT = [T.c4, T.no4, T.c3, T.no3, T.c2, T.c1a, T.c1, T.stops, T.off1, T.r2, T.r3, T.r4];
  const frameAt = (t) => { let f = 0; FT.forEach((k, i) => { if (t >= k) f = i; }); return f; };
  const short = (f) => {
    const at = F.at[f], st = F.stacks[f], top = st[st.length - 1];
    const n = top ? +top.match(/\d+/)[0] : N;
    if (at === "call") return `${mono(top, P.coralInk, 60)} is called`;
    if (at === "check") return n <= 1 ? `${mono(`${n} ≤ 1`, P.ink, 60)} yes: base case` : `${mono(`${n} ≤ 1`, P.ink, 60)} no: ask ${mono(`fact(${n - 1})`, P.ink, 60)}`;
    if (at === "base") return `${mono("fact(1)", P.foundInk, 60)} returns ${mono("1", P.foundInk, 72)}`;
    const r = F.returns.find(([m]) => m === (f === 9 ? 2 : f === 10 ? 3 : 4));
    return `${mono(`fact(${r[0]}) = ${r[0]} × ${r[2]} =`, P.ink, 60)} ${mono(r[1], P.foundInk, 72)}`;
  };
  const cam = camRig([
    { t: 0, pos: [0.1, 3.0, 10.6], look: [0.1, 2.85, TZ] },
    { t: T.c2 - 0.5, pos: [0.1, 2.7, 11.0], look: [0.1, 2.45, TZ], d: 3 },
    { t: T.pause - 0.3, pos: [0.0, 2.5, 10.4], look: [0.0, 2.3, TZ], d: 1.8 },
    { t: T.climb - 0.3, pos: [0.1, 2.7, 11.2], look: [0.1, 2.5, TZ], d: 2.5 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.35, aperture: 0.0012, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.6 : 0 });
    st.set(t, {});
    ta.set({ x: -4.4, z: 1.3, scale: 1.7, face: 1, refDist: 9, nameOp: 0, fade: 1 });
    const f = frameAt(t), stack = F.stacks[f];
    const called = (i) => t >= FT[[0, 2, 4, 6][i]];
    nodes.forEach((nd, i) => {
      const inSt = stack.includes(names[i]), top = stack[stack.length - 1] === names[i];
      const k = ramp(t, FT[[0, 2, 4, 6][i]] - 0.1, 0.55, E.outBack);
      const ret = called(i) && !inSt;
      nd.set({ x: TX, y: NY(i) - 0.37, z: TZ, fade: clamp(k * 1.4), scale: lerp(0.6, 1, k), status: top ? "active" : ret ? "returned" : "pending", value: ret ? `= ${val[N - i]}` : "", refDist: 11 });
      if (i > 0) rods[i - 1].set([TX, NY(i - 1) - 0.74, TZ], [TX, NY(i), TZ], k, called(i) ? 1 : 0, ret ? P.found : P.ink3);
    });
    // the call stack: a note per open call, newest on top; returned calls tear off to the right
    notes.forEach((n, i) => {
      const inK = ramp(t, FT[[0, 2, 4, 6][i]], 0.5, E.outBack);
      const offT = [T.r4, T.r3, T.r2, T.off1][i], off = ramp(t, offT, 0.7, E.inOut);
      const top = stack[stack.length - 1] === names[i];
      n.set({ x: SX + off * 1.4, y: 0.95 + i * 0.52 + (1 - inK) * 0.7 + off * 0.6, z: TZ, rz: -off * 0.5, fade: clamp(inK * 1.4) * (1 - ramp(t, offT + 0.4, 0.4)), strip: top ? P.coral : P.ink3, edge: top ? P.coral : undefined, refDist: 11 });
    });
    pin(W, csL, [SX, 0.55, TZ + 0.3], win(t, T.c3, 1e9, 0.3), { refDist: 11 });
    pin(W, ctL, [TX, 0.3, TZ + 0.3], win(t, T.c3, 1e9, 0.3), { refDist: 11 });
    // status (top centre): what this step does, in the trace's own terms
    text(status, box(P, `<span style="font-size:52px;font-weight:650;color:${P.ink}">${short(f)}</span>`, { edge: F.at[f] === "base" || f === 11 ? P.found : P.rule }));
    hud(status, 1100, 132, win(t, T.c4 - 0.2, 1e9, 0.3) * (1 - win(t, T.pause - 0.2, T.stops, 0.25)), { ax: -50, ay: 0 });
    // stack depth (right column), from the trace's gauge
    const dv = stack.length;
    text(depth, box(P, `${cap("stack depth", P.ink3, 30)}${mono(dv, dv === 0 ? P.foundInk : P.ink, 96)}`, { edge: dv === F.maxDepth ? P.coral : P.rule, pad: "12px 40px" }));
    hud(depth, 1745, 600, win(t, T.c4, 1e9, 0.3), { ax: -50, ay: -50, scale: 1 + 0.06 * Math.sin(Math.PI * clamp((t - FT[f]) / 0.4)) });
    // the predict pause (trace frame 6)
    const ans = t >= T.stops;
    const opt = (s, right) => `<div style="padding:8px 26px;border-radius:14px;border:3px solid ${ans && right ? P.found : P.rule};background:${ans && right ? P.found : P.raised};font-size:46px;font-weight:650;color:${ans && right ? "#FFFFFF" : ans ? P.ink3 : P.ink}">${s}</div>`;
    text(pred, box(P, `<div style="font-size:52px;font-weight:700;color:${P.ink}">Pause. ${mono("fact(1)", P.coralInk, 56)} was just called.</div><div style="display:flex;gap:22px;justify-content:center;margin-top:14px">${opt("base case: return 1", true)}${opt("recurse: fact(n − 1)", false)}</div>`, { edge: P.coral, bw: 3, pad: "18px 36px" }));
    hud(pred, 1250, 132, win(t, T.pause - 0.2, T.base + 0.4, 0.3), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, T.pause - 0.2, 0.4, E.outBack)) });
  }
  return { W, frame };
}
