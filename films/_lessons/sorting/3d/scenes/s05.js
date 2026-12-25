// s05 "Watch it run": the Stage's insertion track, every one of its 33 frames (data/insertion/trace.json via
// data.js frames) on nums 5 2 4 6 1 3. The key hovers in amber over the gap ("key = v"); j (indigo) points at the card
// being compared (coral); a bigger card slides one slot right; the key drops into the gap (found green). A coral window
// marks the trace's sorted-hand range. Counters: comparisons and slides, counted from the frames. Predict pause on
// frame 8 (key 4, left card 2: place). Done: 12 comparisons, 9 slides (data.js comps, slides).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, frame as winFrame, pointer, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, row, pcard, arc, counters, docked, cardHtml, board } from "./desk.js";
import D from "./data.js";

const F = D.frames, G = 1.35, X0 = -(5 * G) / 2 + 0.6, X = (i) => X0 + i * G, Z = 1.0;

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 18 });
  const ver = veranda(W);
  const R = row(W, 6, { gap: G, w: 1.1, h: 1.1, size: 92 });
  const key = pcard(W, { w: 1.1, h: 1.1, d: 0.45, size: 92 });
  const keyL = pill(W, "", { size: 52, color: P.amberInk, font: "mono" });
  const hand = winFrame(W, { color: P.coral });
  const handL = pill(W, "sorted hand", { size: 46, color: P.coralInk });
  const jp = pointer(W, "j", P.indigo, { flat: true, size: 56 });
  const T = mkTara(W, { lantern: false });
  const cnt = counters(W), card = docked(W);
  const chalk = board(W, { w: 13, h: 4.2 });

  // frame times, keyed to the narration
  const spread = (a, b, n) => [...Array(n)].map((_, k) => lerp(a, b, n === 1 ? 0 : k / (n - 1)));
  const s05e0 = c("itdoes", 70), s1 = spread(c("itdoes", 70) + 0.3, c("lands0", 74) - 0.5, 8), s3 = spread(c("last", 76) + 0.6, c("lands2", 80) - 0.5, 7);
  const FT = [0.2, c("pick2", 4), c("cmp5", 6), c("slide5", 8), c("drop2", 11),
    c("pick4", 20), c("big4", 21), c("right4", 22.5), c("left2", 24),
    c("drops4", 32), c("six", 38), c("notbig6", 39), c("stays6", 40),
    c("uhoh", 44), ...s1, c("lands0", 74), c("last", 76), ...s3, c("lands2", 80), c("sorted", 83)];
  const fAt = (t) => { let f = 0; FT.forEach((ft, i) => { if (t >= ft) f = i; }); return f; };
  const gapOf = (fr) => fr.cells.indexOf(null);
  const counts = (f) => ({ cmp: F.slice(0, f + 1).filter((x) => x.at === "compare").length, sl: F.slice(0, f + 1).filter((x) => x.at === "shift").length });

  const cam = camRig([
    { t: 0, pos: [0, 4.6, 11.0], look: [0, 0.9, Z] },
    { t: 0.1, pos: [0, 4.4, 10.4], look: [0, 0.9, Z], d: 6 },
    { t: c("left2", 24) - 0.4, pos: [-1.0, 3.4, 9.8], look: [-1.0, 1.3, Z], d: 1.8 },
    { t: c("drops4", 32) - 0.3, pos: [0, 4.4, 10.4], look: [0, 0.9, Z], d: 2.0 },
    { t: c("sorted", 83) - 0.3, pos: [0, 5.2, 11.8], look: [0, 0.8, Z], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.0, aperture: 0.0004, bloom: 0.4 }); bd.set(t, { cloudFade: 0.7 });
    ver.set({ z: -7.5 });
    chalk.set({ x: 0, y: 0, z: -0.8 });
    const f = fAt(t), fr = F[f], pf = f > 0 ? F[f - 1] : fr, since = t - FT[f];
    const intro = ramp(t, 0.05, 0.5, E.outBack);
    // a shift: the card that moved slides from its old slot (one left) over 0.45 s
    const dx = [0, 0, 0, 0, 0, 0];
    if (fr.at === "shift") { const to = gapOf(pf); dx[to] = -G * (1 - E.inOut(clamp(since / 0.45))); }
    const tint = [null, null, null, null, null, null];
    if (fr.at === "compare" && fr.j !== null) tint[fr.j] = P.coral;
    if (fr.at === "place") tint[fr.cells.indexOf(fr.key)] = P.found;
    if (fr.at === "done" || fr.at === "init") fr.cells.forEach((_, i) => (tint[i] = fr.at === "done" ? P.found : i === 0 ? P.found : null));
    const lift = [0, 0, 0, 0, 0, 0];
    if (fr.at === "place") lift[fr.cells.indexOf(fr.key)] = 0.9 * (1 - E.out(clamp(since / 0.4)));
    R.set({ x0: X0, z: Z, cells: fr.cells, show: [1, 1, 1, 1, 1, 1].map(() => intro), dx, tint, tintK: 0.45, lift, refDist: 11 });
    // the key: amber, hovering over the gap; it follows the gap left
    const hasKey = fr.key !== null && fr.at !== "place" && fr.at !== "done";
    const g = gapOf(fr), pg = gapOf(pf) >= 0 ? gapOf(pf) : g;
    const kx = lerp(X(pg), X(g), E.inOut(clamp(since / 0.45)));
    const up = fr.at === "pick" ? E.outBack(clamp(since / 0.5)) : 1;
    key.set({ x: kx, y: lerp(0.07, 1.4, up) + Math.sin(t * 2.4) * 0.05, z: Z, fade: hasKey ? 1 : 0, tint: P.amber, tintK: 0.55, text: fr.key ?? "", refDist: 11 });
    if (hasKey) text(keyL, `key = ${fr.key}`);
    pin(W, keyL, [kx, 2.95, Z], hasKey ? 1 : 0, { refDist: 11 });
    // the sorted hand (trace window)
    const wd = fr.at === "done" ? null : { start: 0, end: fr.at === "init" ? 0 : fr.at === "place" ? (fr.i ?? 0) : Math.max(0, (fr.i ?? 1) - 1) };
    hand.set({ x0: X(0) - G / 2 + 0.05, x1: X(wd ? wd.end : 5) + G / 2 - 0.05, y: 0, z: Z, h: 1.4, d: 1.25, fade: intro * (wd ? 1 : 0) });
    pin(W, handL, [(X(0) + X(wd ? wd.end : 0)) / 2, 1.95, Z - 0.2], intro * (wd ? 1 : 0) * (hasKey ? 0 : 1), { refDist: 11 });
    jp.set({ x: X(fr.j ?? 0), z: Z + 1.25, fade: fr.at === "compare" ? 1 : 0, refDist: 11 });
    T.set({ x: X(0) - 1.75, z: 0.3, face: 1, scale: 1.3, fade: 1, refDist: 10, hop: 0.14 * Math.max(0, Math.sin((t - c("uhoh", 1e9)) * 7)) * win(t, c("uhoh", 1e9), c("uhoh", 1e9) + 1.3, 0.2) });
    // counters
    const n = counts(f), fin = fr.at === "done";
    cnt([["comparisons", n.cmp, fin ? P.foundInk : P.ink], ["slides", n.sl, fin ? P.foundInk : P.amberInk]], intro, { edge: fin ? P.found : P.rule, vsize: 72 });
    // the predict pause, then the answer; then the summary
    const pk = win(t, c("pause", 1e9) - 0.1, c("drops4", 1e9) + 2.0, 0.3), ans = ramp(t, c("drops4", 1e9), 0.4);
    const opt = (s, good) => `<div style="font-size:46px;font-weight:600;margin-top:8px;color:${ans > 0.5 ? (good ? P.foundInk : P.ink3) : P.ink}">${ans > 0.5 && good ? "answer: " : ""}${s}</div>`;
    if (t < c("sorted", 1e9) - 0.3) card(cardHtml(P, `<div style="font-size:58px;font-weight:700;color:${P.coralInk}">Pause. What happens next?</div>${opt("2 slides right", false)}${opt("4 drops into the gap", true)}`, { edge: P.coral, bw: 3 }), 960, 110, pk);
    else card(cardHtml(P, `<div style="font-size:60px;font-weight:700;color:${P.foundInk}">${D.comps} comparisons, ${D.slides} slides</div>`, { edge: P.found }), 960, 120, ramp(t, c("sorted", 1e9) + 0.6, 0.4));
  }
  return { W, frame };
}
