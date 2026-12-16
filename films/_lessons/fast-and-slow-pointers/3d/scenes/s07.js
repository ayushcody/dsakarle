// s07 "Two more jobs" (the other Stage tracks). A: Find the middle (data/middle): 1..5, slow 1 2 3, fast 1 3 5; fast
// can't take two more steps, slow is on 3 (found green). B: Find the cycle start (data/cycle-start): 4 8 15 16 23 42,
// the tail linked back to 15; they met on 23; slow goes back to the head; both walk one step at a time: slow 4 8 15,
// fast 23 42 15; they meet on 15, the start of the loop. Site picture: node boxes, arrows, the Stage's pointer markers.
import { tag, hud, pin, text, camRig } from "./lib.js";
import { node, arrow, nullBox, flatPin, station, line1, mono } from "./world.js";
import { setup, E, ramp, win, clamp, lerp } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, haze } = setup(ctx);
  const M = D.middle, C = D.cstart, BX = 34;
  const st = station(W, {}), stB = station(W, { cx: BX, seed: 41 });
  const XA = M.values.map((_, i) => (i - 2) * 2.6 - 0.8), XB = C.values.map((_, i) => BX + (i - 2.5) * 2.5);
  const na = M.values.map(() => node(W)), aa = M.values.map(() => arrow(W)), nulA = nullBox(W);
  const nb = C.values.map(() => node(W)), ab = C.values.slice(1).map(() => arrow(W)), loop = arrow(W, { r: 0.07 });
  const sA = flatPin(W, "slow", P.teal), fA = flatPin(W, "fast", P.indigo), sB = flatPin(W, "slow", P.teal), fB = flatPin(W, "fast", P.indigo);
  const top = tag(W, "", { size: 40 }), bot = tag(W, "", { size: 40 });
  const metL = tag(W, "met here", { font: "hand", size: 58, color: P.coralInk });

  const cam = camRig([
    { t: 0, pos: [0.4, 5.8, 16.4], look: [0.4, 0.9, -0.2] },
    { t: 0.1, pos: [0.5, 6.2, 17.4], look: [0.5, 0.9, -0.2], d: 6 },
    { cut: true, t: c("begin", 12) - 0.5, pos: [BX + 0.3, 6.8, 17.0], look: [BX + 0.3, 0.6, -1.4]},
    { t: c("sw", 20) - 0.3, pos: [BX + 0.1, 6.2, 16.0], look: [BX + 0.1, 0.6, -1.0], d: 2.4 },
  ]);

  // a pin walking a list of node xs, one step per [t0 + i*dt]
  const walk = (t, xs, t0, dt = 0.6) => { let x = xs[0]; for (let i = 1; i < xs.length; i++) { const k = ramp(t, t0 + (i - 1) * dt, dt * 0.8, E.inOut); if (k <= 0) break; x = lerp(xs[i - 1], xs[i], k); } return x; };

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: W.theme === "dark" ? 0 : 0.12, aperture: 0.0006, bloom: 0.45 }); haze(0.3);
    st.set(t, { glow: 0.3 }); stB.set(t, { glow: 0.3 });
    // ---- A: the middle
    const l0 = c("list", 1e9), done = ramp(t, c("three", 1e9), 0.5);
    M.values.forEach((v, i) => na[i].set({ x: XA[i], value: v, tint: i === 2 && done > 0 ? P.found : undefined, tintK: i === 2 ? 0.7 * done : 0, edge: i === 2 && done > 0.5 ? P.found : undefined, color: i === 2 && done > 0.5 ? P.foundInk : P.ink }));
    nulA.set({ x: XA[4] + 2.4, color: t > c("stop", 1e9) && t < c("three", 1e9) ? P.coralInk : P.ink2 });
    aa.forEach((a, i) => a.set({ a: na[i].out(), b: i < 4 ? na[i + 1].in() : nulA.in(), bend: 0.25, color: i === 4 && t > c("stop", 1e9) && t < c("three", 1e9) + 1 ? P.coral : P.ink2 }));
    const xi = (v) => XA[M.values.indexOf(v)];
    const sx = walk(t, M.slow.map(xi), l0, 0.9), fx = walk(t, M.fast.map(xi), l0, 0.9);
    const same = Math.abs(sx - fx) < 0.05;
    sA.set({ x: sx, dx: same ? -0.55 : 0, fade: ramp(t, 0.2, 0.4) });
    fA.set({ x: fx, dx: same ? 0.55 : 0, fade: ramp(t, 0.2, 0.4) });
    // ---- B: the cycle start
    const xb = (v) => XB[C.values.indexOf(v)];
    const met = c("begin", 1e9) - 0.3, ok = ramp(t, c("meet", 1e9), 0.5);
    C.values.forEach((v, i) => nb[i].set({ x: XB[i], value: v,
      tint: i === 2 && ok > 0 ? P.found : i === 4 && t > met && t < c("sw", 1e9) ? P.coral : undefined,
      tintK: i === 2 ? 0.7 * ok : i === 4 ? 0.22 * win(t, met, c("sw", 1e9), 0.3) : 0,
      edge: i === 2 && ok > 0.5 ? P.found : undefined, color: i === 2 && ok > 0.5 ? P.foundInk : P.ink }));
    ab.forEach((a, i) => a.set({ a: nb[i].out(), b: nb[i + 1].in(), bend: 0.25 }));
    loop.set({ a: nb[5].back(), b: nb[2].back(), bend: 0.35, bx: 0.6, bz: -6.5, color: ok > 0.5 ? P.found : P.ink2 });
    pin(W, metL, [xb(C.meet), 2.3, 0.2], win(t, met + 0.3, c("reset", 1e9) + 0.6, 0.3), { refDist: 20 });
    // slow jumps back to the head on "put slow back", then both walk one step at a time
    const rk = ramp(t, c("reset", 1e9), 0.9, E.inOut);
    const sbx = t < c("sw", 1e9) ? lerp(xb(C.meet), xb(C.slow[0]), rk) : walk(t, C.slow.map(xb), c("sw", 1e9), 0.6);
    const sby = Math.sin(Math.PI * rk) * (t < c("sw", 1e9) ? 1.2 : 0);
    // fast: 23 -> 42 along the row, then 42 -> 15 along the loop arrow
    const f0 = c("fw", 1e9), k1 = ramp(t, f0, 0.5, E.inOut), k2 = ramp(t, f0 + 0.6, 1.0, E.inOut);
    let fbx = lerp(xb(C.fast[0]), xb(C.fast[1]), k1), fbz = 1.15;
    if (k2 > 0) { const p = loop.at(k2), b = clamp(Math.min(k2, 1 - k2) * 6); fbx = p[0]; fbz = lerp(1.15, p[2] - 0.4, b); }
    const sameB = clamp(1 - Math.abs(sbx - fbx) / 1.2);
    sB.set({ x: sbx, y: sby, dx: -0.55 * sameB, fade: ramp(t, c("begin", 1e9) - 0.4, 0.4) });
    fB.set({ x: fbx, z: fbz, dx: 0.55 * sameB, fade: ramp(t, c("begin", 1e9) - 0.4, 0.4) });
    // docked words
    const inB = t > c("begin", 1e9) - 0.5;
    const tt = !inB ? (t < c("three", 1e9) ? `Find the middle` : `fast ran out → slow is <span style="color:${P.foundInk}">halfway</span>`)
      : (t < c("meet", 1e9) ? `Find the cycle start` : `meet on ${mono(C.entry, P.foundInk)}: <span style="color:${P.foundInk}">the loop starts here</span>`);
    text(top, line1(P, tt, { size: 52, edge: (t > c("three", 1e9) && !inB) || t > c("meet", 1e9) ? P.found : P.rule, bw: 3 }));
    hud(top, 960, 140, win(t, c("mid", 1e9) - 0.2, c("begin", 1e9) - 0.6, 0.3) + win(t, c("begin", 1e9) + 0.2, 1e9, 0.3), { ax: -50 });
    text(bot, line1(P, inB ? `phase 2: slow back to the head, both take ${mono("1")} step` : `stop when fast can't take ${mono("2")} more steps`, { size: 46 }));
    hud(bot, 960, 940, win(t, c("cant", 1e9) - 0.2, c("begin", 1e9) - 0.6, 0.3) + win(t, c("reset", 1e9), c("meet", 1e9) + 1.2, 0.3), { ax: -50, ay: -100 });
    void clamp;
  }
  return { W, frame };
}
