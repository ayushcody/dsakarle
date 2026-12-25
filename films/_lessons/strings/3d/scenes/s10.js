// s10 "Results at dusk": golden evening, lanterns on the bunting. Three recap lines with the tool card. Then the
// self-test: the tracer's second preset "Race a car" (code/examples.json), held still with the hands at the ends.
// On the answer, the hands walk: R-r, a-a, c-c match (threads), the space at 6 is skipped (ghost), and e (3) meets
// a (5): a mismatch in error red, so the answer is false. Then the end card: "Step through it", Palindrome track.
import { E, ramp, win, lerp, clamp, bump, stepped, camRig, studio, eyebrow, tag, hud, pin, text, card, tara, arjun } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { letterRow, hand, thread, bunting, hudHtml, isDark , ground } from "./tiles.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  ground(W);
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Strings");
  const bd = backdrop(W, { cx: 0, z: -10, seed: 61 });
  const sun = sunDisc(W);
  const flags = bunting(W, [-12, 6.6, -3.0], [12, 6.6, -3.0], { n: 20, sag: 0.9 });
  const home = letterRow(W, D.cells, { cx: 0 });
  const homeArcs = [[0, 7], [1, 6], [2, 5]].map(() => thread(W, P.found));
  const row = letterRow(W, D.testCells, { cx: 0, gap: 1.22, w: 1.12 });
  const X = row.X, TOP = row.top + 1.35;
  const hl = hand(W, P.teal, "left"), hr = hand(W, P.indigo, "right", { phase: 1.7, cuff: P.coral });
  const arcs = [0, 1, 2].map(() => thread(W, P.found));
  const T = tara(W, { refDist: 14 }), A = arjun(W, { refDist: 14 });
  const lines = [0, 1, 2].map(() => tag(W, "", { size: 40 }));
  const tool = card(W, { edge: P.coral });
  const toolL = tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:14px">1</span>Array: numbered slots`, { size: 46, weight: 650, color: P.ink });
  const q = tag(W, "", { size: 40 });
  const ans = tag(W, "", { size: 40 });
  const end = tag(W, "", { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 44 });

  const cam = camRig([
    { t: 0, pos: [-2.5, 4.2, 18.5], look: [0, 2.6, -2] },
    { t: 0.2, pos: [0, 4.0, 17.5], look: [0, 2.5, 0], d: 4 },
    { t: c("test", 22) - 0.6, pos: [0, 3.5, 17.6], look: [0, 2.1, 0], d: 2.2 },
    { t: c("turn", 46) - 0.5, pos: [0, 5.0, 21], look: [0, 2.6, 0], d: 2 },
  ]);
  // the answer walk: steps from code (match 0-9, 1-8, 2-7, skip right 6, mismatch 3-5)
  const A0 = () => c("answer", 34);
  const st = (k) => [c("m1", A0() + 1), c("m2", A0() + 2), c("m3", A0() + 3), c("skip", A0() + 4), c("meets", A0() + 5)][k];

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); brow(t, DUR);
    const dusk = ramp(t, 0, 5, E.inOutSine);
    W.mood({ sun: 0.95 * dusk, aperture: 0.0005, bloom: 0.55 });
    sun.set({ k: dusk, x: -20, y: 6, z: -75 });
    bd.set(t, { cloudFade: 0.7, glow: dusk }); flags.set(t, { lamps: dusk });

    // the recap: home row with its three threads, then the lines
    const recapOut = ramp(t, c("test", 22) - 0.8, 0.6);
    home.set(t, { fade: 1 - recapOut, idxOp: ramp(t, c("l1", 6), 0.5) * (1 - recapOut), ghost: D.cells.map((_, i) => (i === 4 || i === 8 ? ramp(t, c("l2", 10), 0.6) : 0)), ring: P.found, ringK: D.cells.map((_, i) => (i === 4 || i === 8 ? 0 : 0.5 * ramp(t, c("l2", 10) + 0.5, 0.6))) });
    [[0, 7], [1, 6], [2, 5]].forEach(([a, b], k) => homeArcs[k].set({ x0: home.X(a), x1: home.X(b), y: 2.05, h: [1.75, 1.3, 0.88][k], k: ramp(t, c("l2", 10) + 0.6 + k * 0.3, 0.8), fade: 1 - recapOut }));
    const L = [["l1", "A string is an array of characters"], ["l2", "Two hands: skip junk, ignore case"], ["l3", "Build on a tray, glue once"]];
    L.forEach(([k, s], i) => {
      text(lines[i], `<div style="background:${isDark(W) ? "rgba(27,26,24,.9)" : "rgba(255,255,255,.93)"};border-radius:16px;padding:8px 26px;font-size:50px;font-weight:600;color:${P.ink};box-shadow:0 10px 30px rgba(0,0,0,.16)"><span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:18px">${i + 1}</span>${s}</div>`);
      hud(lines[i], 80, 150 + i * 96, win(t, c(k, 6 + 4 * i), c("test", 22) - 0.6, 0.4), { ax: 0, ay: 0 });
    });
    const tk = ramp(t, c("l1", 6) + 0.4, 0.6, E.outBack);
    tool.set({ x: 4.6, y: 4.9, z: 1.2, w: 4.6, h: 1.0, d: 0.08, rx: -0.1, fade: tk * (1 - recapOut) });
    pin(W, toolL, [4.6, 4.9, 1.32], tk * (1 - recapOut), { refDist: 14 });

    // the self-test row, held until the answer
    const rk = ramp(t, c("test", 22) - 0.3, 0.8);
    const kinds = D.testSteps; // [match 0-9, match 1-8, match 2-7, skipR 3-6, mismatch 3-5]
    const Lp = stepped(t, [[0, 0], [st(0) + 1.0, 1], [st(1) + 1.0, 2], [st(2) + 1.0, 3]]);
    const Rp = stepped(t, [[0, 9], [st(0) + 1.0, 8], [st(1) + 1.0, 7], [st(2) + 1.0, 6], [st(3) + 0.4, 5]]);
    const glide = (keys) => { let v = keys[0][1]; for (const [k, val] of keys.slice(1)) v = lerp(v, val, ramp(t, k - 0.15, 0.6, E.outBack)); return v; };
    const lx = X(glide([[0, 0], [st(0) + 1.0, 1], [st(1) + 1.0, 2], [st(2) + 1.0, 3]]));
    const rx = X(glide([[0, 9], [st(0) + 1.0, 8], [st(1) + 1.0, 7], [st(2) + 1.0, 6], [st(3) + 0.4, 5]]));
    const mm = ramp(t, st(4), 0.4);
    const ring = D.testCells.map(() => P.found), ringK = D.testCells.map(() => 0), ghost = D.testCells.map(() => 0);
    [[0, 9], [1, 8], [2, 7]].forEach(([a, b], k) => { const v = 0.7 * ramp(t, st(k), 0.4); ringK[a] = ringK[b] = v; });
    ghost[6] = ramp(t, st(3), 0.6);
    if (mm > 0) { ring[3] = ring[5] = P.error; ringK[3] = ringK[5] = mm; }
    row.set(t, { fade: rk * (1 - ramp(t, c("turn", 46), 0.6)), tileFade: D.testCells.map((_, i) => ramp(t, c("test", 22) - 0.3 + i * 0.07, 0.5, E.outBack)), idxOp: rk, ring, ringK, ghost, rz: D.testCells.map((_, i) => (i === 3 || i === 5 ? Math.sin(t * 40) * 0.04 * bump(t, st(4), 0.6) : 0)) });
    [[0, 9], [1, 8], [2, 7]].forEach(([a, b], k) => arcs[k].set({ x0: X(a), x1: X(b), y: TOP + 0.08, h: [1.8, 1.35, 0.95][k], k: ramp(t, st(k) + 0.1, 0.8), fade: 1 - ramp(t, c("turn", 46), 0.6) }));
    const hin = rk * (1 - ramp(t, c("turn", 46), 0.6));
    const tapL = Math.max(...[0, 1, 2, 4].map((k) => bump(t, st(k), 0.45))), tapR = Math.max(...[0, 1, 2, 3, 4].map((k) => bump(t, st(k), 0.45)));
    hl.set(t, { x: lx, y: TOP + 0.18, fade: hin, tap: tapL });
    hr.set(t, { x: rx, y: TOP + 0.18, fade: hin, tap: tapR });
    T.set({ x: X(0) - 1.6, z: 0.8, scale: 2.0, face: 1, glow: dusk, fade: 1, hop: 0.12 * bump(t, c("test", 22), 0.5), nameOp: win(t, c("test", 22) - 0.3, c("answer", 34), 0.4) });
    A.set({ x: X(9) + 1.6, z: 0.8, scale: 2.0, face: -1, glow: dusk, fade: 1, hop: 0.12 * bump(t, st(4), 0.5) });

    // HUD: the question (held), then the answer
    const paused = t >= c("pause", 28) && t < A0();
    text(q, hudHtml(W, paused ? "pause and walk it" : "self-test", `Does <b>“Race a car”</b> read the same backwards?`, { size: 52, edge: paused ? P.coral : P.rule }));
    hud(q, 960, 120, win(t, c("test", 22), A0() - 0.2, 0.4), { ax: -50, ay: 0, scale: paused ? 1 + 0.025 * Math.sin((t - c("pause", 28)) * 4) : 1 });
    const fk = ramp(t, c("false", 1e9), 0.5, E.outBack);
    text(ans, t < c("false", 1e9) ? hudHtml(W, "the hands walk", t >= st(4) ? `<span style="color:${P.error}">e ≠ a: mismatch</span>` : `left ${Lp} · right ${Rp}`, { size: 56, edge: t >= st(4) ? P.error : P.rule })
      : hudHtml(W, "palindrome?", `<span style="font-family:'JetBrains Mono',monospace;font-size:88px;font-weight:700;color:${P.error}">false</span>`, { edge: P.error, size: 88 }));
    hud(ans, 960, 120, win(t, A0(), c("turn", 46) - 0.2, 0.3), { ax: -50, ay: 0, scale: t >= c("false", 1e9) ? lerp(0.85, 1, fk) : 1 });

    // end card
    const ek = ramp(t, c("turn", 46), 0.7, E.out);
    text(end, `<div style="text-align:center;background:${isDark(W) ? "rgba(27,26,24,.9)" : "rgba(255,253,247,.92)"};border-radius:30px;padding:30px 80px 36px;box-shadow:0 24px 60px rgba(0,0,0,.25)"><div style="font-size:116px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk};text-shadow:0 2px 24px ${isDark(W) ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"}">Your turn.</div>
      <div style="display:inline-block;margin-top:22px;background:${P.coral};color:#fff;font-size:52px;font-weight:650;padding:16px 44px;border-radius:999px;box-shadow:0 14px 40px rgba(0,0,0,.25)">▶ Step through it</div>
      <div style="font-size:46px;font-weight:600;color:${P.ink};margin-top:20px;background:${isDark(W) ? "rgba(18,17,16,.7)" : "rgba(255,255,255,.8)"};display:inline-block;padding:6px 24px;border-radius:12px">Stage · <span style="font-family:'JetBrains Mono',monospace;color:${P.teal}">Palindrome</span> track</div></div>`);
    hud(end, 960, 500, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1840, 1010, ek, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
