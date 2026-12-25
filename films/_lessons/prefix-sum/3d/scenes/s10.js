// s10 "Your turn" (recap, conceptQuiz[1] self-test, handoff): dusk at the market, lanterns on. Three recap lines dock
// one by one while the Array and Running total cards rise out of Tara's satchel. Tara asks the self-test: prefix
// 0, 4, 6, 13, 14 (code/examples.json test) hangs over the road through a held pause; then prefix[3] and prefix[1]
// glow amber and 13 - 4 = 9 lands green. End card: "Step through it yourself", Stage track "Range sum queries".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tara, arjun, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, market, satchel, toolCard, paperTile, cardHTML, mono } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Prefix sum");
  const bd = backdrop(W, { z: -11 });
  const rd = road(W);
  const mk = market(W);
  const ta = tara(W), ar = arjun(W), bag = satchel(W);
  const cArr = toolCard(W, "Array", "index from 0", P.teal), cRun = toolCard(W, "Running total", "6, 13, 18, …", P.amber);
  const recap = tag(W, "", { size: 40 }), qC = tag(W, "", { size: 40 }), aC = tag(W, "", { size: 40 }), end = tag(W, "", { size: 40 });
  const TS = D.test, NP = TS.pre.length, PX = (i) => 0.4 + (i - (NP - 1) / 2) * 1.25, PZ = 0.4;
  const cells = TS.pre.map((v) => paperTile(W, String(v), { w: 1.05, h: 0.55, d: 0.85, size: 72, color: "#F5EBD8" }));
  const idx = TS.pre.map((_, i) => tag(W, String(i), { font: "mono", size: 46, weight: 700, color: P.ink2 }));
  const T = { pack: c("pack", 1), l: [c("l1", 2), c("l2", 5.5), c("l3", 10)], tr: c("try", 15), pre: c("pre", 16.5), ask: c("ask", 19.5), ans: c("ans", 24), nine: c("nine", 26), yours: c("yours", 28) };
  const cam = camRig([
    { t: 0, pos: [-1.0, 2.6, 10.0], look: [-1.0, 1.4, -0.5] },
    { t: 0.1, pos: [-1.2, 2.4, 9.0], look: [-1.2, 1.4, -0.5], d: Math.max(2, T.tr) },
    { t: T.tr - 0.4, pos: [-0.5, 5.4, 11.2], look: [-0.5, 0.6, 0.2], d: 2 },
    { t: T.yours - 0.2, pos: [0.4, 4.0, 13.2], look: [0.4, 1.6, -0.5], d: 2.6 },
  ]);
  const odo = theme === "dark" ? "#2A2622" : "#3A332C";

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 1, storm: 0.25, aperture: 0.0022, bloom: 0.6 });
    bd.set(t, { dark: 0.3, glow: 0.8 });
    rd.set({});
    mk.set(t, { glow: 1 });
    ta.set({ x: -3.0, z: 1.6, scale: 1.6, glow: 1, refDist: 8, nameOp: win(t, T.tr - 0.3, T.ans, 0.3), hop: 0.06 * Math.max(0, Math.sin((t - T.tr) * 5)) * win(t, T.tr, T.tr + 1.6) });
    ar.set({ x: -4.7, z: 0.5, scale: 1.75, glow: 1, refDist: 8, nameOp: 0 });
    bag.set({ x: -3.34, y: 0.45, z: 1.72, scale: 1.4, open: win(t, T.l[0] - 0.4, T.tr - 0.6, 0.3) });
    // the tool cards rise out of the satchel and hang beside the recap
    const rise = (el, t0, i) => { const k = ramp(t, t0, 1.1, E.outBack), bp = bag.pos(); pin(W, el, [lerp(bp[0], -5.6 + i * 2.7, k), lerp(bp[1], 2.55, k), lerp(bp[2], -0.6, k)], win(t, t0, T.tr - 0.3, 0.3), { refDist: 9, scale: lerp(0.25, 1, k), minPx: 0 }); };
    rise(cArr, T.l[0] - 0.2, 0); rise(cRun, T.l[0] + 0.5, 1);
    const L = [`write running totals once, <b>0</b> in front`, `stretch = total to end <span style="color:${P.coral}">−</span> total before start`, `build ${mono("O(n)", 50)}, each question ${mono("O(1)", 50, P.foundInk)}`];
    text(recap, `<div style="background:${theme === "dark" ? "rgba(18,17,16,.88)" : "rgba(250,250,249,.92)"};border:2px solid ${P.rule};border-radius:20px;padding:16px 34px;box-shadow:0 18px 50px rgba(0,0,0,.2)">${L.map((s, i) => `<div style="opacity:${ramp(t, T.l[i] - 0.1, 0.4).toFixed(2)};font-size:48px;font-weight:600;color:${P.ink};margin:6px 0"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk};margin-right:16px">${i + 1}</span>${s}</div>`).join("")}</div>`);
    hud(recap, 1380, 560, win(t, T.l[0] - 0.2, T.tr - 0.3, 0.4), { ax: -50, ay: -50 });
    // self-test: the prefix row over the road
    const show = win(t, T.pre - 0.3, T.yours - 0.2, 0.4), read = t >= T.ans;
    cells.forEach((cl, i) => {
      const hot = read && (i === TS.r + 1 || i === TS.l);
      cl.set({ x: PX(i), z: PZ, lift: 0.35 + (hot ? 0.18 : 0), fade: show * ramp(t, T.pre + i * 0.3, 0.4, E.outBack), tint: hot ? P.amber : odo, tintK: hot ? 0.62 : 1, edge: hot ? P.amber : P.edge, color: hot || theme !== "dark" ? "#1C1917" : "#F5EBD8", refDist: 10 });
      if (theme !== "dark" && !hot) cl.group.children[0].material.color.set("#E6D7BA"); // light: cream tile, ink digits (as rows.js)
      pin(W, idx[i], [PX(i), 0.12, PZ + 0.72], show * ramp(t, T.pre + i * 0.3, 0.4), { refDist: 10 });
    });
    text(qC, cardHTML(W, `prefix = ${mono(`[${TS.pre.join(", ")}]`, 56)} · ${mono(`sum(${TS.l}..${TS.r})`, 56, P.coralInk)} ?`, { size: 48, edge: P.coral, bw: 3 }));
    hud(qC, 960, 130, win(t, T.ask, T.yours - 0.2, 0.3), { ax: -50, ay: 0 });
    text(aC, cardHTML(W, `${mono(`prefix[${TS.r + 1}] − prefix[${TS.l}]`, 56)} = ${mono(`${TS.pre[TS.r + 1]} − ${TS.pre[TS.l]}`, 64)} = ${mono(TS.ans, 84, P.foundInk)}`, { size: 48, edge: P.found, bw: 3 }));
    hud(aC, 960, 900, win(t, T.nine - 0.1, T.yours - 0.2, 0.3), { ax: -50, ay: -50, scale: lerp(0.92, 1, ramp(t, T.nine - 0.1, 0.5, E.outBack)) });
    text(end, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.86)" : "rgba(250,250,249,.92)"};border-radius:28px;padding:26px 70px 30px;box-shadow:0 24px 60px rgba(0,0,0,.24)"><div style="font-family:Fraunces,Georgia,serif;font-size:104px;font-weight:600;color:${P.ink};letter-spacing:-0.02em">Step through it yourself</div><div style="display:inline-block;margin-top:18px;background:${P.coral};color:#FFFFFF;border-radius:16px;padding:14px 40px;font-size:52px;font-weight:700">▶ Range sum queries</div></div>`);
    hud(end, 960, 520, win(t, T.yours, 1e9, 0.5), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, T.yours, 1.2, E.out)) });
  }
  return { W, frame: frame_ };
}
