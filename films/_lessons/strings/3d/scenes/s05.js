// s05 "Watch it run": the site's palindrome trace on "Race car!" (data/palindrome/trace.json via code/examples.json),
// step by step. Tara's teal hand is left, Arjun's indigo hand is right. SIGNATURE: junk tiles ("!" and the space) fade
// to ghost tiles as the hands pass, and each matching pair (R-r, a-a, c-c) is linked by an arc of light that stays,
// so the word ends under three nested glowing arches. Predict pause on trace frame 7 (left on e, right on the space).
import { E, ramp, win, lerp, clamp, bump, stepped, camRig, studio, eyebrow, tag, hud, text, tara, arjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { letterRow, hand, thread, bunting, hudHtml , ground } from "./tiles.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  ground(W);
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Strings");
  const row = letterRow(W, D.cells);
  const X = row.X, TOP = row.top + 1.35;
  const bd = backdrop(W, { cx: 0, z: -9 });
  const flags = bunting(W, [-11, 6.4, -3.2], [11, 6.4, -3.2], { n: 18, sag: 0.9 });
  const hl = hand(W, P.teal, "left", { phase: 0 }), hr = hand(W, P.indigo, "right", { phase: 1.7, cuff: P.coral });
  const T = tara(W, { refDist: 13 }), A = arjun(W, { refDist: 13 });
  const arcs = [0, 1, 2].map(() => thread(W, P.found));
  const status = tag(W, "", { size: 40 });
  const vars = tag(W, "", { size: 40 });
  const result = tag(W, "", { size: 40 });

  // pointer positions on the spoken cue that moves them (the trace's frames 0..9)
  const L = (t) => stepped(t, [[0, 0], [c("step1"), 1], [c("step2"), 2], [c("e3"), 3]]);
  const R = (t) => stepped(t, [[0, 8], [c("seven"), 7], [c("step1"), 6], [c("step2"), 5], [c("e3"), 4], [c("three"), 3]]);
  const glide = (t, keys) => { let v = keys[0][1]; for (const [k, val] of keys.slice(1)) v = lerp(v, val, ramp(t, k - 0.15, 0.7, E.outBack)); return v; };
  const Lx = (t) => X(glide(t, [[0, 0], [c("step1"), 1], [c("step2"), 2], [c("e3"), 3]]));
  const Rx = (t) => X(glide(t, [[0, 8], [c("seven"), 7], [c("step1"), 6], [c("step2"), 5], [c("e3"), 4], [c("three"), 3]]));
  const pairs = [[0, 7, "cmp1", "m1", "thr1"], [1, 6, "i16", "m2", "m2"], [2, 5, "i25", "m3", "m3"]];
  const H = [1.75, 1.3, 0.88];

  const cam = camRig([
    { t: 0, pos: [-3.5, 4.2, 19.5], look: [0, 2.2, 0] },
    { t: 0.3, pos: [0, 3.6, 17.2], look: [0, 2.3, 0], d: 4 },
    { t: c("e3", 40) - 0.6, pos: [0.7, 3.6, 14.2], look: [0.8, 2.6, 0], d: 2.2 },
    { t: c("skip", 50) + 0.2, pos: [0.4, 3.6, 14.6], look: [0.6, 2.6, 0], d: 1.8 },
    { t: c("true", 60) - 0.8, pos: [0, 5.6, 17.8], look: [0, 2.6, 0], d: 3.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); brow(t, DUR);
    W.mood({ sun: 0.12, aperture: 0.0004, bloom: 0.5 });
    bd.set(t, { cloudFade: 0.8 }); flags.set(t);

    // tiles: ghosts, compare focus (coral), matches (found green), the meeting tile
    const ghost = D.cells.map((_, i) => (i === 8 ? ramp(t, c("ghost1"), 0.9) : i === 4 ? ramp(t, c("ghost2"), 0.9) : 0));
    const ring = D.cells.map(() => P.coral), ringK = D.cells.map(() => 0), tint = D.cells.map(() => P.found), tintK = D.cells.map(() => 0);
    pairs.forEach(([a, b, k0, k1]) => {
      const foc = win(t, c(k0), c(k1) + 0.2, 0.3), ok = ramp(t, c(k1), 0.5);
      [a, b].forEach((i) => { ringK[i] = Math.max(foc, ok * 0.75); ring[i] = ok > 0.5 ? P.found : P.coral; tintK[i] = 0.3 * ok; });
    });
    // the predict pause: e (3) and the space (4) both lit in coral until the answer
    [3, 4].forEach((i) => { const k = win(t, c("e3"), c("skip") + 0.3, 0.3); if (k > ringK[i]) { ringK[i] = k; ring[i] = P.coral; } });
    const meet = ramp(t, c("meet"), 0.6);
    if (meet > 0) { ringK[3] = meet; ring[3] = P.found; tintK[3] = 0.3 * meet; }
    const lift = D.cells.map((_, i) => 0.12 * bump(t, c("m1") - 0.1, 0.5) * (i === 0 || i === 7) + 0.12 * bump(t, c("m2") - 0.1, 0.5) * (i === 1 || i === 6) + 0.12 * bump(t, c("m3") - 0.1, 0.5) * (i === 2 || i === 5));
    row.set(t, { ghost, ring, ringK, tint, tintK, lift, idxOp: ramp(t, 0.2, 0.6) });

    // the hands: fly in from the two ends on their names, then step with the trace; tap on every compare
    const inL = ramp(t, c("left0", 2) - 0.3, 0.8, E.outBack), inR = ramp(t, c("right8", 4) - 0.3, 0.8, E.outBack);
    const tapL = Math.max(...pairs.map((p) => bump(t, c(p[2]) + 0.1, 0.45)), bump(t, c("e3") + 0.1, 0.45));
    const tapR = Math.max(...pairs.map((p) => bump(t, c(p[2]) + 0.1, 0.45)), bump(t, c("sp4") + 0.1, 0.45), bump(t, c("bang") + 0.2, 0.45));
    const meetDx = Math.max(0.75 * meet, (2.3 - Math.abs(Rx(t) - Lx(t))) / 2, 0);
    hl.set(t, { x: lerp(X(0) - 3, Lx(t), inL) - meetDx, y: TOP + 0.18 + 0.3 * (1 - inL), fade: inL, tap: tapL });
    hr.set(t, { x: lerp(X(8) + 3, Rx(t), inR) + meetDx, y: TOP + 0.18 + 0.3 * (1 - inR), fade: inR, tap: tapR });

    // Tara and Arjun at the two ends of the shelf
    T.set({ x: X(0) - 1.75, z: 1.0, scale: 2.0, face: 1, fade: ramp(t, 0.1, 0.6), glow: 0.3, nameOp: win(t, c("left0", 2) - 0.2, c("both", 12), 0.4) + win(t, c("two", 1e9) - 0.2, 1e9, 0.4) });
    A.set({ x: X(8) + 1.75, z: 1.0, scale: 2.0, face: -1, fade: ramp(t, 0.1, 0.6), glow: 0.3, nameOp: win(t, c("right8", 4) - 0.2, c("both", 12), 0.4) + win(t, c("two", 1e9) - 0.2, 1e9, 0.4) });

    // the threads of light (they stay)
    pairs.forEach(([a, b, , k1, kt], k) => arcs[k].set({ x0: X(a), x1: X(b), y: TOP + 0.08, z: 0, h: H[k], k: ramp(t, c(kt) - 0.05, 1.1, E.inOut), pulse: 1 + 0.6 * meet * Math.sin(t * 3 + k) }));

    // HUD: status (top centre), the two numbers (right column), the answer
    const st = stepped(t, [
      [0, ""], [c("left0", 2), "left starts at 0, right at 8"], [c("bang", 6), "'!' isn't a letter: skip it"],
      [c("cmp1"), "Compare R and r, ignoring case"], [c("m1"), "Match: both step inward"],
      [c("i16"), "Compare a and a"], [c("m2"), "Match: both step inward"], [c("i25"), "Compare c and c"], [c("m3"), "Match: both step inward"],
      [c("pause"), "Pause. Skip, or compare?"], [c("skip"), "The space isn't a letter: skip it"], [c("meet"), "The pointers met"],
    ]);
    const paused = t >= c("pause") && t < c("skip");
    text(status, st ? hudHtml(W, paused ? "What happens next?" : "", st, { size: 52, edge: paused ? P.coral : P.rule }) : "");
    hud(status, 960, 128, st ? win(t, c("left0", 2), c("true") - 0.3, 0.3) : 0, { ax: -50, ay: 0, scale: paused ? 1 + 0.03 * Math.sin((t - c("pause")) * 4) : 1 });
    const lv = L(t), rv = Math.max(L(t), R(t));
    text(vars, `<div style="background:${P.raised};border:3px solid ${P.rule};border-radius:20px;padding:14px 30px;box-shadow:0 18px 50px rgba(0,0,0,.2);font-family:'JetBrains Mono',monospace;font-weight:700;line-height:1.1">
      <div style="font-size:44px;color:${P.teal}">left <span style="font-size:80px">${lv}</span></div>
      <div style="font-size:44px;color:${P.indigo}">right <span style="font-size:80px">${rv}</span></div></div>`);
    hud(vars, 1860, 270, win(t, c("right8", 4) + 0.3, c("true") - 0.3, 0.4), { ax: -100, ay: 0 });
    const tk = ramp(t, c("true"), 0.6, E.outBack);
    text(result, hudHtml(W, "palindrome?", `<span style="font-family:'JetBrains Mono',monospace;font-size:88px;font-weight:700;color:${P.foundInk}">true</span>`, { edge: P.found, size: 88 }));
    hud(result, 960, 120, win(t, c("true"), 1e9, 0.4), { ax: -50, ay: 0, scale: lerp(0.85, 1, tk) });
    const two = win(t, c("two"), 1e9, 0.4);
    if (two > 0) hud(vars, 1860, 270, two, { ax: -100, ay: 0, scale: 1 + 0.08 * bump(t, c("two"), 0.6) });
  }
  return { W, frame };
}
