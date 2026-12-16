// s10 "The fog has lifted" (recap + self-test + your turn): late-morning sun on the square, the proved loop behind.
// Three recap lines and the two tool cards. Self-test (code/examples.json self_test, the lesson's concept quiz):
// on 10, 20, 30, 40, where does slow stop? Held pause; slow walks 10 20 30 while fast goes 10 30 then off the end
// onto null; 30 glows found green. End card: "Step through it yourself" with the Stage's Detect a cycle track.
import { tag, hud, pin, text, camRig } from "./lib.js";
import { node, arrow, cinder, station, nullBox, flatPin, line1, mono, counter } from "./world.js";
import { setup, member, XS, UZ, rhoPath, E, ramp, win, clamp, lerp } from "./film.js";
import D from "./data.js";

const LINES = [["l1", "Start both on the head: <b>1</b> step, <b>2</b> steps"], ["l2", "They meet → the list <b>loops</b>"], ["l3", "Fast runs out → slow is <b>halfway</b>"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, haze, theme } = setup(ctx);
  const V = D.cycle.values, ST = D.self_test, BX = 26;
  const st = station(W, {}), stB = station(W, { cx: BX, seed: 41 });
  const trk = cinder(W);
  const nodes = V.map(() => node(W)), arrows = [0, 1, 2].map(() => arrow(W)), back = arrow(W, { r: 0.075, color: P.found });
  const XT = ST.values.map((_, i) => BX + (i - 1.5) * 2.6);
  const tn = ST.values.map(() => node(W)), ta = ST.values.map(() => arrow(W)), nul = nullBox(W);
  const sp = flatPin(W, "slow", P.teal), fp = flatPin(W, "fast", P.indigo);
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  const path = rhoPath();
  const panel = theme === "dark" ? "rgba(18,17,16,.84)" : "rgba(250,250,249,.92)";
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:20px">${i + 1}</span>${s}`, { size: 48, weight: 600, color: P.ink, style: `background:${panel};padding:8px 22px;border-radius:14px` }));
  const tools = tag(W, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:14px;padding:8px 22px;font-size:40px;font-weight:650;color:${P.ink}"><span style="color:${P.coralInk};font-family:'JetBrains Mono',monospace">tools</span> linked list · two pointers</div>`, { size: 40 });
  const q = tag(W, "", { size: 40 }), ans = tag(W, "", { size: 40 });
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 60px;border-radius:28px">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">Detect a cycle</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });

  const cam = camRig([
    { t: 0, pos: [1.2, 11.0, 16.5], look: [0.8, 0.0, -3.2] },
    { t: 0.2, pos: [2.0, 7.5, 16.0], look: [1.6, 0.8, -2.0], d: c("l1", 5) },
    { cut: true, t: c("test", 16) - 1.7, pos: [BX + 0.2, 4.8, 14.2], look: [BX + 0.2, 1.1, 0]},
    { t: c("turn", 30) - 0.5, pos: [BX + 0.6, 6.4, 16.5], look: [BX + 0.6, 1.6, 0], d: 2.6 },
  ]);
  const walk = (t, xs, t0, dt) => { let x = xs[0]; for (let i = 1; i < xs.length; i++) { const k = ramp(t, t0 + (i - 1) * dt, dt * 0.8, E.inOut); if (k <= 0) break; x = lerp(xs[i - 1], xs[i], k); } return x; };

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: W.theme === "dark" ? 0.15 : 0.32, aperture: 0.0006, bloom: 0.46 }); haze(0.12);
    st.set(t, { glow: 0.2 }); stB.set(t, { glow: 0.2 });
    trk.set({ path });
    V.forEach((v, i) => nodes[i].set({ x: XS[i], value: v }));
    arrows.forEach((a, i) => a.set({ a: nodes[i].out(), b: nodes[i + 1].in(), bend: 0.25 }));
    back.set({ a: nodes[3].back(), b: nodes[1].back(), bend: 0.35, bx: 1.5, bz: UZ, glow: 0.25 });
    // the self-test row
    // the answer waits until slow has landed on 30 (its 2nd step starts at sg + 0.8 and takes 0.64 s)
    const ansT = Math.max(c("ans", 1e9), c("sg", 1e9) + 1.5);
    const found = ramp(t, ansT, 0.5), xi = (v) => (v === null ? XT[3] + 2.3 : XT[ST.values.indexOf(v)]);
    ST.values.forEach((v, i) => tn[i].set({ x: XT[i], value: v, tint: i === 2 && found > 0 ? P.found : undefined, tintK: i === 2 ? 0.7 * found : 0, edge: i === 2 && found > 0.5 ? P.found : undefined, color: i === 2 && found > 0.5 ? P.foundInk : P.ink }));
    nul.set({ x: XT[3] + 2.3 });
    ta.forEach((a, i) => a.set({ a: tn[i].out(), b: i < 3 ? tn[i + 1].in() : nul.in(), bend: 0.25 }));
    const g = c("sg", 1e9), sx = walk(t, ST.slow.map(xi), g, 0.8), fx = walk(t, ST.fast.map(xi), g, 0.8), same = Math.abs(sx - fx) < 0.05;
    sp.set({ x: sx, dx: same ? -0.55 : 0, fade: ramp(t, c("test", 1e9) - 0.4, 0.4) });
    fp.set({ x: fx, dx: same ? 0.55 : 0, fade: ramp(t, c("test", 1e9) - 0.4, 0.4) });
    const ek0 = ramp(t, c("turn", 1e9), 0.5);
    const inT = t > c("test", 1e9) - 1.0;
    tara.set({ x: inT ? XT[0] - 1.9 : (XS[0] + XS[1]) / 2, z: inT ? 1.3 : 2.2, scale: 1.45, nameOp: 1 - ek0, glow: 0.3, hop: t > c("test", 1e9) && t < c("test", 1e9) + 0.6 ? Math.sin(Math.PI * (t - c("test", 1e9)) / 0.6) * 0.3 : 0 });
    arjun.set({ x: inT ? XT[3] + 4.0 : (XS[2] + XS[3]) / 2, z: inT ? 1.4 : 2.2, scale: 1.45, nameOp: 1 - ek0, glow: 0.3, face: inT ? -1 : 1 });
    // recap
    const rOff = c("test", 1e9) - 0.4;
    LINES.forEach(([k], i) => hud(lines[i], 96, 150 + i * 86, win(t, c(k, 1e9), rOff, 0.4)));
    hud(tools, 96, 420, win(t, c("nomap", 1e9), rOff, 0.4));
    // self-test
    text(q, line1(P, `On ${mono(ST.values.join(", "))}: where does ${mono("slow", P.teal)} stop?<div style="font-size:40px;color:${P.ink2};margin-top:6px;opacity:${win(t, c("pause", 1e9), c("ans", 1e9), 0.3).toFixed(2)}">pause and work it out</div>`, { size: 52, edge: P.coral, bw: 3 }));
    hud(q, 960, 140, win(t, c("test", 1e9) - 0.3, c("turn", 1e9) - 0.3, 0.3), { ax: -50 });
    text(ans, counter(P, "slow stops on", String(ST.answer), { color: P.foundInk, edge: P.found, size: 88 }));
    hud(ans, 1860, 470, win(t, ansT, c("turn", 1e9) - 0.3, 0.3), { ax: -100, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - ansT) / 0.5)) });
    // end card
    const ek = ramp(t, c("turn", 1e9), 0.7, E.out);
    hud(end, 960, 540, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
