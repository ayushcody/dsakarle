// s05 "Watch it run": the Stage's fixed track, frame by frame (data/fixed/trace.json via code/examples.json FR):
// nums 2 1 5 1 3 2, k = 3. Window sum and best sum dock in the right column; "+v" pops over right's tile on an expand,
// "−v" over left's tile on a shrink. Predict pause on frame 4 (the trace's prompt and options), answer: expand, then
// shrink from the left. Done: the best window 5 1 3 = 9 turns found green.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, stepped, tile, frame, pointer } from "./lib.js";
import { cinematic } from "./cine.js";
import { scenery, track, statCard, panel, tint as tnt, onTint, glassK } from "./rail.js";
import D from "./data.js";

const PRED = { prompt: "The window holds 3 of 3 numbers. What happens next?", options: ["Expand only", "Expand, then shrink from the left"], answer: 1 };

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title);
  const N = D.nums, FR = D.FR, GAP = 1.6, X = (i) => (i - 2.5) * GAP - 1.7;
  const scen = scenery(W, { n: 36, z0: -9, z1: -26, poles: 0, seed: 7 });
  const rails = track(W, { z: -4.2 });
  const tiles = N.map((v) => tile(W, String(v), { w: 1.3, h: 1.3, d: 0.8, size: 84 }));
  const idx = N.map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink3 }));
  const rim = frame(W, { r: 0.1 });
  const L = pointer(W, "left", P.teal, { size: 52, flat: true }), R = pointer(W, "right", P.indigo, { size: 52 });
  const sumC = tag(W, "", { size: 40 }), bestC = tag(W, "", { size: 40 }), rule = tag(W, "", { size: 40 }), kC = tag(W, "", { size: 40 });
  const plus = tag(W, "", { font: "mono", size: 80, weight: 800, color: P.indigo }), minus = tag(W, "", { font: "mono", size: 80, weight: 800, color: P.teal });
  const guess = tag(W, "", { size: 40 });

  // frame index over time: cue fN is the moment trace frame N happens
  const fk = [[0, 0]];
  for (let f = 1; f < FR.length; f++) if (cue["f" + f] !== undefined) fk.push([cue["f" + f], f]);
  const at = (t) => stepped(t, fk);
  const ft = (f) => cue["f" + f] ?? 1e9;

  const cam = camRig([
    { t: 0, pos: [-2.6, 6.4, 15.5], look: [-0.9, 1.0, 0] },
    { t: 0.3, pos: [-1.6, 6.0, 14.6], look: [-0.9, 1.0, 0], d: 4 },
    { t: c("pause", 20) - 0.4, pos: [-1.0, 5.6, 13.6], look: [-0.6, 0.9, 0], d: 2.4 },
    { t: ft(5) - 0.5, pos: [-1.3, 6.0, 14.6], look: [-0.9, 1.0, 0], d: 2.4 },
    { t: ft(14) - 0.6, pos: [-0.8, 5.6, 13.8], look: [-0.6, 1.0, 0], d: 2.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.12, aperture: 0.0004, bloom: 0.35 });
    scen.set(0, {}); rails.set({});
    const f = at(t), [Rr, Ll, S, B, kind, w] = FR[f];
    const done = kind === "done";
    const appear = (i) => ramp(t, 0.05 + i * 0.05, 0.45, E.outBack);
    N.forEach((_, i) => {
      const inW = w && i >= w[0] && i <= w[1];
      const gone = !done && i < Ll;
      // the tile that just entered lifts; the one just dropped sinks a little
      let lift = 0;
      for (let g = 1; g <= f; g++) if (FR[g][4] === "expand" && FR[g][0] === i) lift = Math.max(lift, Math.sin(Math.PI * clamp((t - ft(g)) / 0.6)));
      tiles[i].set({ x: X(i), y: lerp(-1.5, 0, appear(i)), lift: 0.4 * lift - (gone ? 0.15 : 0), fade: clamp(appear(i) * 1.4) * (gone ? 0.45 : 1),
        ...tnt(W, inW ? (done ? P.found : P.coral) : null, done ? 0.5 : 0.3), refDist: 11, color: done && inW ? onTint(W, P.foundInk) : P.ink });
      pin(W, idx[i], [X(i), 0.02, 0.95], appear(i) * (gone ? 0.5 : 1), { refDist: 11 });
    });
    // the window: coral rails around [w0, w1]; eased between frames
    const wk = (g) => (FR[g][5] ? FR[g][5] : [0, -1]);
    const prev = wk(Math.max(0, f - 1)), cur = wk(f), e = ramp(t, f > 0 ? ft(f) : 0, 0.5, E.outBack);
    const lo = lerp(prev[0], cur[0], e), hi = lerp(prev[1], cur[1], e);
    const hasW = cur[1] >= cur[0];
    rim.set({ x0: X(lo) - 0.74, x1: X(Math.max(lo - 1 + 0.02, hi)) + 0.74, z: 0, h: 1.8, d: 1.0, fade: hasW ? 1 : 0, color: done ? P.found : P.coral, glass: glassK(W, 0.05) });
    // pointers
    const pk = ramp(t, 0.6, 0.6);
    const lx = keyedX(t, (g) => FR[g][1]), rx = keyedX(t, (g) => FR[g][0]);
    L.set({ x: X(lx), z: 1.95, fade: pk * (done ? 0 : 1), refDist: 11 });
    const gk0 = win(t, c("pause", 1e9) - 0.2, ft(5) + 0.6, 0.35);
    R.set({ x: X(rx), z: -0.75, h: 2.25 - 0.95 * gk0, fade: pk * (done ? 0 : 1) * (Rr >= 0 ? 1 : 0.5), refDist: 11 });
    // HUD: k, the rule (the trace's anchor text), window sum, best
    text(kC, panel(P, `<span style="font-family:'JetBrains Mono',monospace;font-size:60px;font-weight:700;color:${P.coralInk}">k = 3</span>`, { pad: "8px 28px" }));
    hud(kC, 96, 140, win(t, c("k", 3), DUR - 0.4, 0.4) * (1 - win(t, c("pause", 1e9) - 0.3, ft(5) + 0.6, 0.3)));
    const RULE = { init: "Start with an empty window", expand: "Add nums[right] to the window", shrink: "Too big? Drop nums[left], move left on", record: "Window is full: compare with the best", done: "Return the best sum" };
    text(rule, panel(P, `<span style="font-size:48px;font-weight:650;color:${P.ink}">${RULE[kind]}</span>`, { edge: kind === "shrink" ? P.teal : kind === "expand" ? P.indigo : P.rule }));
    hud(rule, 960, 140, win(t, 0.5, DUR - 0.4, 0.4) * (1 - win(t, c("pause", 1e9) - 0.3, ft(5), 0.3)), { ax: -50, ay: 0 });
    text(sumC, statCard(P, "window sum", S, { size: 96, edge: P.coral, bw: 3 }));
    const sb = f > 0 ? Math.sin(Math.PI * clamp((t - ft(f)) / 0.45)) : 0;
    hud(sumC, 1730, 300 + 150 * gk0, win(t, 0.8, DUR - 0.4, 0.4), { ax: -50, ay: 0, scale: 1 + 0.06 * sb });
    text(bestC, statCard(P, "best sum", B ?? "", { size: 96, color: done ? P.foundInk : P.amberInk, edge: done ? P.found : P.amber, bw: 3 }));
    hud(bestC, 1730, 530 + 150 * gk0, B === null ? 0 : win(t, ft(4), DUR - 0.4, 0.4), { ax: -50, ay: 0 });
    // + / − pops
    let pv = "", mv = "", pk2 = 0, mk2 = 0, px = 0, mx = 0;
    for (let g = 1; g < FR.length; g++) {
      const k = win(t, ft(g), ft(g) + 1.3, 0.2);
      if (FR[g][4] === "expand" && k > pk2) { pk2 = k; pv = `+${N[FR[g][0]]}`; px = X(FR[g][0]); }
      if (FR[g][4] === "shrink" && k > mk2) { mk2 = k; mv = `−${N[FR[g - 1][1]]}`; mx = X(FR[g - 1][1]); }
    }
    text(plus, `<span style="background:${P.raised};border:3px solid ${P.indigo};border-radius:14px;padding:0 16px">${pv}</span>`);
    text(minus, `<span style="background:${P.raised};border:3px solid ${P.teal};border-radius:14px;padding:0 16px">${mv}</span>`);
    pin(W, plus, [px + 0.55, 1.95 + 0.25 * pk2, 0.5], pk2, { refDist: 11, ax: 0 });
    pin(W, minus, [mx - 0.55, 1.95 + 0.25 * mk2, 0.5], mk2, { refDist: 11, ax: -100 });
    // the predict pause (trace frame 4's prompt and options)
    const gk = win(t, c("pause", 1e9) - 0.2, ft(5) + 0.6, 0.35), ans = t >= c("answer", 1e9);
    text(guess, panel(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">Pause and guess</div>
      <div style="font-size:48px;font-weight:650;color:${P.ink};margin-top:8px">${PRED.prompt}</div>
      <div style="display:flex;gap:22px;justify-content:center;margin-top:20px;font-size:44px;font-weight:600">${PRED.options.map((o, i) => `<span style="border:3px solid ${ans && i === PRED.answer ? P.found : P.rule};background:${ans && i === PRED.answer ? (theme === "dark" ? "rgba(92,199,126,.16)" : "rgba(47,143,78,.10)") : "transparent"};border-radius:14px;padding:10px 24px;color:${ans && i === PRED.answer ? P.foundInk : P.ink2}"><b style="color:${P.coral}">${"AB"[i]}</b>&nbsp; ${o}</span>`).join("")}</div>`));
    hud(guess, 960, 110, gk, { ax: -50, ay: 0, scale: lerp(0.96, 1, ramp(t, c("pause", 1e9) - 0.2, 0.5, E.out)) });
  }
  // pointer x eased between frames
  function keyedX(t, get) {
    let v = get(0);
    for (const [tt, g] of fk) { if (t < tt) break; const k = ramp(t, tt, 0.45, E.outBack); v = lerp(v, get(g), k); }
    return Math.max(-0.6, v);
  }
  return { W, frame: frame_ };
}
