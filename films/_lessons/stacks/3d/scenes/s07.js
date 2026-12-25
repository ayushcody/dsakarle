// s07 "Slow vs smart" (code/examples.json race): the same 12 brackets (((([[]])))) in two lanes.
//  slow   find a matching pair side by side, rub it out, start again from the beginning: passes of 6, 5, 4, 3, 2, 1
//         reads = 21 (slowLog)
//  stack  read each bracket once: 12 reads
//  then 1,000 brackets: 125,250 reads vs 1,000. Cost: push / pop / peek one step each; O(n) vs O(n²).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen } from "./world.js";
import { paperTile } from "./stackpic.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W);
  const RC = D.race, S = [...RC.s], N = S.length, LOG = RC.slowLog;
  const ZS = 3.4, ZF = 5.6, GAP = 0.7, X = (i) => (i - (N - 1) / 2) * GAP + 0.9;
  const slowT = S.map((ch) => paperTile(W, ch, { w: 0.62, h: 0.62, d: 0.62, size: 60 }));
  const fastT = S.map((ch) => paperTile(W, ch, { w: 0.62, h: 0.62, d: 0.62, size: 60 }));
  const readerMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, depthWrite: false });
  const reader = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.75), readerMat); W.scene.add(reader);
  const laneS = pill(W, "slow: rub out a pair, restart", { size: 44, color: P.error });
  const laneF = pill(W, "stack: read once", { size: 44, color: P.foundInk });
  const count = tag(W, "", { size: 40 });
  const cost = tag(W, "", { size: 40 });

  const T = { hunt: c("hunt", 2), restart: c("restart", 6), r21: c("r21", 12), once: c("once", 14), r12: c("r12", 16), big: c("big", 18), bigS: c("bigS", 21), bigF: c("bigF", 24),
    step: c("step", 1e9), grows: c("grows", 1e9), on: c("on", 1e9), n2: c("n2", 1e9) };
  // slow passes: pass k reads LOG[k].reads characters, then rubs out the pair at position LOG[k].at
  const P0 = T.hunt + 0.4, P1 = T.r21 - 0.3, total = RC.slow;
  const passT = []; { let acc = 0; LOG.forEach((p) => { passT.push([P0 + (acc / total) * (P1 - P0), P0 + ((acc + p.reads) / total) * (P1 - P0)]); acc += p.reads; }); }
  const removed = new Array(N).fill(1e9), states = [];
  { let cur = [...Array(N).keys()]; LOG.forEach((p, k) => { states.push(cur.slice()); if (p.at !== null) { removed[cur[p.at]] = passT[k][1]; removed[cur[p.at + 1]] = passT[k][1]; cur.splice(p.at, 2); } }); }
  const cam = camRig([
    { t: 0, pos: [0.4, 4.4, 15.6], look: [0.6, 0.3, 4.5] },
    { t: 0.3, pos: [0.7, 4.2, 15.0], look: [0.8, 0.35, 4.5], d: 8 },
    { t: T.big - 0.4, pos: [0.4, 4.8, 16.2], look: [0.6, 0.6, 4.5], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0016, bloom: 0.4 });
    bd.set(t, { dark: 0.05, glow: 0.05 });
    cant.set(t, { glow: 0.25, laptop: 0 });

    // slow lane
    let k = -1; passT.forEach(([a], i) => { if (t >= a) k = i; });
    let slowReads = 0;
    LOG.forEach((p, i) => { if (t >= passT[i][1]) slowReads += p.reads; else if (t >= passT[i][0]) slowReads += Math.min(p.reads, Math.floor((t - passT[i][0]) / (passT[i][1] - passT[i][0]) * p.reads) + 1); });
    if (t >= T.r21) slowReads = total;
    const st = k >= 0 ? states[k] : [...Array(N).keys()];
    S.forEach((_, i) => {
      const pos = Math.max(0, st.indexOf(i)), gone = ramp(t, removed[i], 0.5);
      const prevPos = k > 0 ? Math.max(0, states[k - 1].indexOf(i)) : i;
      const x = lerp(X(prevPos), X(pos), ramp(t, k >= 0 ? passT[k][0] - 0.25 : 0, 0.25));
      const reading = k >= 0 && t < passT[k][1] && t >= passT[k][0] && pos < LOG[k].reads + 1 && (st.indexOf(i) >= 0) && pos <= Math.floor((t - passT[k][0]) / (passT[k][1] - passT[k][0]) * LOG[k].reads);
      slowT[i].set({ x, y: gone * 0.9, z: ZS, fade: win(t, 0.2 + i * 0.04, 1e9, 0.3) * (1 - gone), tintK: 0, edge: reading ? P.coral : P.edge, color: P.ink, refDist: 11 });
    });
    if (k >= 0 && t < passT[k][1]) {
      const f = clamp((t - passT[k][0]) / (passT[k][1] - passT[k][0])), p = Math.min(LOG[k].reads - 1, Math.floor(f * LOG[k].reads));
      reader.visible = true; reader.position.set(X(p), 0.01, ZS); readerMat.opacity = 0.8;
    } else reader.visible = false;
    // stack lane: one pass
    const f0 = T.once, f1 = T.r12 - 0.2;
    const fr = t < f0 ? 0 : Math.min(N, Math.floor(((t - f0) / (f1 - f0)) * N) + 1);
    S.forEach((_, i) => fastT[i].set({ x: X(i), y: 0, z: ZF, fade: win(t, 0.3 + i * 0.04, 1e9, 0.3), tint: P.found, tintK: i < fr ? 0.35 : 0, edge: i < fr ? P.found : P.edge, color: P.ink, refDist: 11 }));
    pin(W, laneS, [X(0) - 0.3, 1.05, ZS], win(t, 0.4, Math.min(T.step - 0.3, P1 + 0.9), 0.3), { refDist: 11, ax: 0 });
    pin(W, laneF, [X(0) - 0.3, 1.05, ZF], win(t, T.once - 0.3, T.step - 0.3, 0.3), { refDist: 11, ax: 0 });

    // reads counters (right column); then the 1,000-bracket numbers
    const big = t >= T.bigS - 0.35;
    const sv = big ? (t >= T.bigS ? RC.bigSlow.toLocaleString("en-US") : "") : String(slowReads);
    const fv = big ? (t >= T.bigF ? RC.bigFast.toLocaleString("en-US") : "") : String(Math.min(fr, N));
    const row = (lab, v, col) => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:26px"><span style="font-size:36px;font-weight:650;color:${P.ink2}">${lab}</span><span style="font-family:'JetBrains Mono',monospace;font-size:76px;font-weight:700;color:${col}">${v}</span></div>`;
    text(count, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:12px 32px;min-width:520px;box-shadow:0 18px 50px rgba(0,0,0,.16)"><div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">reads · ${big ? "1,000" : N} brackets</div>${sv !== "" ? row("slow way", sv, P.error) : ""}${fv !== "" && (big || t >= T.once) ? row("stack", fv, P.foundInk) : ""}</div>`);
    hud(count, 1860, 150, win(t, T.hunt, T.step - 0.3, 0.3), { ax: -100, ay: 0, scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - T.big) / 0.5)) });
    // the cost, bottom centre
    const ck = (x) => ramp(t, x, 0.4, E.outBack);
    text(cost, `<div style="display:flex;gap:22px;align-items:center">
      <div style="opacity:${ramp(t, T.step, 0.3).toFixed(2)};background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:12px 28px;font-size:48px;font-weight:650;color:${P.ink}">push · pop · peek = <span style="color:${P.coralInk}">1 step</span></div>
      <div style="opacity:${ramp(t, T.on, 0.3).toFixed(2)};transform:scale(${lerp(0.8, 1, ck(T.on)).toFixed(3)});background:${P.raised};border:3px solid ${P.found};border-radius:16px;padding:8px 26px;font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${P.foundInk}">O(n)</div>
      <div style="opacity:${ramp(t, T.n2, 0.3).toFixed(2)};transform:scale(${lerp(0.8, 1, ck(T.n2)).toFixed(3)});background:${P.raised};border:3px solid ${P.error};border-radius:16px;padding:8px 26px;font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${P.error}">O(n²)<span style="font-family:Inter,sans-serif;font-size:34px;color:${P.ink2};margin-left:12px">slow</span></div></div>`);
    hud(cost, 960, 880, win(t, T.step, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame: frame_ };
}
