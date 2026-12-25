// s08 "Three traps" (template.notes, examples, concept quiz). All values from code/examples.json.
// 1 (x = 0): 1..6, fast goes 1 3 5 then off the end onto null; "while fast.next and fast" asks null for next and
//   crashes (error red); fixed to "while fast and fast.next": the loop stops with slow on 4 (found green). Tara reacts.
// 2 (x = BX): fast starts one node ahead on 4 8 15 16 23 42 (tail -> 15): phase 1 meets on 16, and in phase 2 the
//   pointers chase round the loop and never land together (red); fixed: both start on the head, they meet on 15.
// 3 (x = CX): the worry that fast leaps over slow (a red ghost arc); on 3 2 0 -4 the gap counts 2, 1, 0 (green).
import { tag, hud, pin, text, camRig } from "./lib.js";
import { node, arrow, nullBox, flatPin, station, line1, mono, counter } from "./world.js";
import { setup, member, E, ramp, win, clamp, lerp } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, haze } = setup(ctx);
  const T1 = D.trap1, T2 = D.trap2, CS = D.cstart, CY = D.cycle, BX = 36, CX = 72;
  const st = station(W, {}), stB = station(W, { cx: BX, seed: 41 }), stC = station(W, { cx: CX, seed: 57 });
  // trap 1
  const X1 = T1.values.map((_, i) => (i - 2.5) * 2.35 + 1.0);
  const n1 = T1.values.map(() => node(W)), a1 = T1.values.map(() => arrow(W)), nul = nullBox(W);
  const s1 = flatPin(W, "slow", P.teal), f1 = flatPin(W, "fast", P.indigo);
  const tara = member(W, "Tara");
  // trap 2
  const X2 = CS.values.map((_, i) => BX + (i - 2.5) * 2.5);
  const n2 = CS.values.map(() => node(W)), a2 = CS.values.slice(1).map(() => arrow(W)), l2 = arrow(W, { r: 0.07 });
  const s2 = flatPin(W, "slow", P.teal), f2 = flatPin(W, "fast", P.indigo);
  // trap 3
  const X3 = CY.values.map((_, i) => CX + (i - 1.5) * 3.2);
  const n3 = CY.values.map(() => node(W)), a3 = [0, 1, 2].map(() => arrow(W)), l3 = arrow(W, { r: 0.07 }), ghost = arrow(W, { color: P.error });
  const s3 = flatPin(W, "slow", P.teal), f3 = flatPin(W, "fast", P.indigo);
  const top = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 }), side = tag(W, "", { size: 40 });

  const cam = camRig([
    { t: 0, pos: [2.4, 5.6, 16.4], look: [2.4, 0.8, -0.3] },
    { t: c("off", 12) - 0.2, pos: [6.4, 4.4, 12.4], look: [6.6, 1.2, 0], d: 1.8 },
    { t: c("fix", 16) - 0.2, pos: [2.4, 5.6, 16.4], look: [2.4, 0.8, -0.3], d: 1.8 },
    { cut: true, t: c("second", 20) - 0.5, pos: [BX, 6.6, 15.8], look: [BX, 0.6, -1.6]},
    { cut: true, t: c("third", 30) - 0.5, pos: [CX + 0.4, 6.6, 15.0], look: [CX + 0.4, 0.6, -1.6]},
  ]);
  const walk = (t, xs, t0, dt) => { let x = xs[0]; for (let i = 1; i < xs.length; i++) { const k = ramp(t, t0 + (i - 1) * dt, dt * 0.8, E.inOut); if (k <= 0) break; x = lerp(xs[i - 1], xs[i], k); } return x; };

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: W.theme === "dark" ? 0 : 0.1, storm: 0.12 * win(t, 0, c("second", 1e9), 1), aperture: 0.0006, bloom: 0.45 }); haze(0.3);
    st.set(t, { glow: 0.3 }); stB.set(t, { glow: 0.3 }); stC.set(t, { glow: 0.3 });
    // ---------------- trap 1
    const crash = win(t, c("crash", 1e9), c("fix", 1e9), 0.15), fixed = ramp(t, c("fix", 1e9), 0.4);
    T1.values.forEach((v, i) => n1[i].set({ x: X1[i], value: v, tint: i === 3 && fixed > 0 ? P.found : undefined, tintK: i === 3 ? 0.7 * fixed : 0, edge: i === 3 && fixed > 0.5 ? P.found : undefined, color: i === 3 && fixed > 0.5 ? P.foundInk : P.ink }));
    nul.set({ x: X1[5] + 2.3, t, shake: crash, tint: crash > 0.3 ? "#E9A3A3" : undefined, color: crash > 0.3 ? P.error : P.ink2 });
    a1.forEach((a, i) => a.set({ a: n1[i].out(), b: i < 5 ? n1[i + 1].in() : nul.in(), bend: 0.25 }));
    const xN = X1[5] + 2.3, l0 = c("list", 1e9);
    const fxs = [X1[0], X1[2], X1[4], xN], sxs = [X1[0], X1[1], X1[2], X1[3]];
    const step = (k) => (k === 0 ? l0 : k === 1 ? c("five", 1e9) - 0.6 : c("off", 1e9));
    const pos = (xs) => { let x = xs[0]; for (let k = 1; k < 4; k++) { const q = ramp(t, step(k - 1) + (k === 1 ? 0 : 0), 0.6, E.inOut); if (q <= 0) break; x = lerp(xs[k - 1], xs[k], q); } return x; };
    const sx = pos(sxs), fx = pos(fxs), same1 = Math.abs(sx - fx) < 0.05;
    s1.set({ x: sx, dx: same1 ? -0.55 : 0, fade: ramp(t, 0.2, 0.4) });
    f1.set({ x: fx, dx: same1 ? 0.55 : 0, fade: ramp(t, 0.2, 0.4) });
    tara.set({ x: X1[5] + 4.6, z: 1.3, face: -1, scale: 1.45, glow: 0.4, hop: t > c("tara", 1e9) && t < c("tara", 1e9) + 0.6 ? Math.sin(Math.PI * (t - c("tara", 1e9)) / 0.6) * 0.3 : 0, fade: win(t, 0.1, c("second", 1e9) - 0.6, 0.3) });
    const wrongC = `${mono("while fast.next and fast:", P.error)}`, rightC = `${mono("while fast and fast.next:", P.foundInk)}`;
    // ---------------- trap 2
    const xb = (v) => X2[CS.values.indexOf(v)], sec = c("second", 1e9), fix2 = ramp(t, c("fix2", 1e9), 0.5);
    CS.values.forEach((v, i) => n2[i].set({ x: X2[i], value: v, tint: i === 2 && fix2 > 0 ? P.found : i === 3 && t > c("ahead", 1e9) + 1 && fix2 === 0 ? P.coral : undefined,
      tintK: i === 2 ? 0.7 * fix2 : i === 3 ? 0.2 : 0, edge: i === 2 && fix2 > 0.5 ? P.found : undefined, color: i === 2 && fix2 > 0.5 ? P.foundInk : P.ink }));
    a2.forEach((a, i) => a.set({ a: n2[i].out(), b: n2[i + 1].in(), bend: 0.25 }));
    l2.set({ a: n2[5].back(), b: n2[2].back(), bend: 0.35, bx: 0.6, bz: -6.5 });
    // fast one ahead (on 8), phase 1 meets on 16, then the phase-2 chase (pairs from code), then the fix
    const a0 = c("ahead", 1e9), ch0 = c("chase", 1e9) - 0.3, dt = Math.max(0.45, (c("fix2", 1e9) - 0.6 - ch0) / T2.chase.length);
    let p2s = xb(CS.values[0]), p2f = xb(CS.values[1]);
    if (t > a0 + 0.8) { const k = ramp(t, a0 + 0.8, 0.7, E.inOut); p2s = lerp(p2s, xb(T2.meet), k); p2f = lerp(p2f, xb(T2.meet), k); }
    if (t > ch0 - 0.6) { p2s = lerp(p2s, xb(T2.chase[0][0]), ramp(t, ch0 - 0.6, 0.5)); p2f = xb(T2.chase[0][1]); }
    if (t > ch0) { p2s = walk(t, T2.chase.map((p) => xb(p[0])), ch0, dt); p2f = walk(t, T2.chase.map((p) => xb(p[1])), ch0, dt); }
    if (fix2 > 0) { p2s = lerp(p2s, xb(CS.entry), fix2); p2f = lerp(p2f, xb(CS.entry), fix2); }
    const same2 = Math.abs(p2s - p2f) < 0.05;
    s2.set({ x: p2s, dx: same2 ? -0.55 : 0, fade: ramp(t, sec - 0.4, 0.4) });
    f2.set({ x: p2f, dx: same2 ? 0.55 : 0, fade: ramp(t, sec - 0.4, 0.4) });
    // ---------------- trap 3: the gap counts down on the cycle preset
    const third = c("third", 1e9);
    CY.values.forEach((v, i) => n3[i].set({ x: X3[i], value: v, tint: i === 3 && t > c("zero", 1e9) ? P.found : undefined, tintK: i === 3 ? 0.7 * ramp(t, c("zero", 1e9), 0.4) : 0, color: i === 3 && t > c("zero", 1e9) ? P.foundInk : P.ink }));
    a3.forEach((a, i) => a.set({ a: n3[i].out(), b: n3[i + 1].in(), bend: 0.25 }));
    l3.set({ a: n3[3].back(), b: n3[1].back(), bend: 0.35, bx: 1.2, bz: -6.5 });
    const g0 = c("gap", 1e9) - 0.2, gdt = Math.max(0.6, (c("zero", 1e9) - g0) / 3);
    const xv = (v) => X3[CY.values.indexOf(v)];
    const lapK = clamp(Math.floor((t - g0) / gdt) + 1, 1, 3);
    const s3x = walk(t, CY.slow.slice(1).map(xv), g0, gdt), f3x = walk(t, CY.fast.slice(1).map(xv), g0, gdt);
    const same3 = Math.abs(s3x - f3x) < 0.05;
    s3.set({ x: s3x, dx: same3 ? -0.55 : 0, fade: ramp(t, third - 0.4, 0.4) });
    f3.set({ x: f3x, dx: same3 ? 0.55 : 0, fade: ramp(t, third - 0.4, 0.4) });
    const gh = win(t, third + 0.6, c("cant", 1e9) + 0.6, 0.3);
    ghost.set({ a: [xv(CY.fast[1]), 0.4, 1.3], b: [xv(CY.slow[1]) - 1.4, 0.4, 1.3], bend: 2.2, k: ramp(t, third + 0.6, 0.8), fade: gh, glow: 0.3 });
    // ---------------- docked HUD
    let tt = "", ed = P.rule;
    if (t < sec - 0.6) { tt = t < c("crash", 1e9) ? `Trap 1 · test order` : t < c("fix", 1e9) ? `<span style="color:${P.error}">✗ null has no next: crash</span>` : `<span style="color:${P.foundInk}">✓ test fast first</span>`; ed = t < c("crash", 1e9) ? P.rule : t < c("fix", 1e9) ? P.error : P.found; }
    else if (t < third - 0.6) { tt = t < c("chase", 1e9) ? `Trap 2 · fast starts <span style="color:${P.error}">one ahead</span>` : t < c("fix2", 1e9) ? `<span style="color:${P.error}">✗ phase 2 never meets</span>` : `<span style="color:${P.foundInk}">✓ both start on the head</span>`; ed = t < c("chase", 1e9) ? P.rule : t < c("fix2", 1e9) ? P.error : P.found; }
    else { tt = t < c("cant", 1e9) ? `Trap 3 · can fast <span style="color:${P.error}">leap over</span> slow?` : `<span style="color:${P.foundInk}">✓ the gap shrinks by one each lap</span>`; ed = t < c("cant", 1e9) ? P.error : P.found; }
    text(top, line1(P, tt, { size: 52, edge: ed, bw: 3 }));
    hud(top, 960, 140, win(t, c("first", 0.4) - 0.2, sec - 0.6, 0.3) + win(t, sec, third - 0.6, 0.3) + win(t, third, 1e9, 0.3), { ax: -50 });
    text(code, line1(P, t < c("fix", 1e9) ? wrongC : rightC, { size: 52, edge: t < c("fix", 1e9) ? P.error : P.found, bw: 3 }));
    hud(code, 960, 940, win(t, c("wrong", 1e9) - 0.3, sec - 0.6, 0.3), { ax: -50, ay: -100, scale: 1 + 0.04 * crash * Math.sin(t * 50) });
    const ch = t < c("fix2", 1e9) ? `<span style="color:${P.error}">✗</span> still apart` : `<span style="color:${P.foundInk}">✓</span> meet on ${mono(CS.entry, P.foundInk)}`;
    text(side, counter(P, "phase 2", ch, { size: 52, edge: t < c("fix2", 1e9) ? P.error : P.found }));
    hud(side, 1860, 260, win(t, c("chase", 1e9), third - 0.6, 0.3), { ax: -100 });
    if (t > third - 0.6) {
      const gv = t >= c("zero", 1e9) ? CY.gaps[2] : CY.gaps[Math.max(0, lapK - 1)];
      text(side, counter(P, "gap", String(t < g0 ? CY.gaps[0] : gv), { color: t >= c("zero", 1e9) ? P.foundInk : P.coralInk, edge: t >= c("zero", 1e9) ? P.found : P.coral, size: 88, min: 220 }));
      hud(side, 1860, 260, win(t, c("cant", 1e9) - 0.2, 1e9, 0.3), { ax: -100 });
    }
  }
  return { W, frame };
}
