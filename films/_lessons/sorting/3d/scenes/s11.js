// s11 "Sorted by sunset": evening on the veranda, windows lit, the crate's papers in neat stacks. Three recap lines and
// both tool cards in the satchel. Tara's self-test (data.js selftest): her hand is already 1 2 3 4 5 6 - how many cards
// slide? After the held pause each key ticks once against its left neighbour: 5 comparisons, 0 slides (found green).
// End card: "Step through it yourself", Stage track "Insertion sort".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pointer, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { veranda, desk, row, stack, tools, counters, docked, cardHtml } from "./desk.js";
import D from "./data.js";

const LINES = [["l1", "Insertion: slide each card into place"], ["l2", "Merge: split, then compare only the tops"], ["l3", "n² against n log n"]];
const G = 1.2, X0 = -(5 * G) / 2, DY = 0.72;

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 25 });
  const sun = sunDisc(W);
  const ver = veranda(W);
  const dk = desk(W, { w: 9.4, d: 2.8 });
  const piles = [0, 1, 2, 3].map(() => stack(W, 14, { w: 1.1, d: 0.8 }));
  const R = row(W, 6, { gap: G, w: 1.0, h: 1.0, size: 84 });
  const jp = pointer(W, "j", P.indigo, { flat: true, size: 52 });
  const T = mkTara(W, { lantern: true }), A = mkArjun(W, { lantern: false });
  const tl = tools(W);
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:22px">${i + 1}</span>${s}`, { size: 50, weight: 600, color: P.ink, style: `background:${theme === "dark" ? "rgba(18,17,16,.8)" : "rgba(250,250,249,.9)"};padding:8px 22px;border-radius:14px` }));
  const cnt = counters(W), q = docked(W);
  const end = tag(W, "", { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40 });

  const test = c("test", 24), ans = c("ans", 32), turn = c("turn", 44);
  const tick = (k) => lerp(c("each", ans + 1), c("five", ans + 4), k / 4); // key k+1 compared with its left neighbour
  const cam = camRig([
    { t: 0, pos: [0, 3.6, 12.6], look: [0, 1.6, -1] },
    { t: 0.1, pos: [0, 3.8, 13.4], look: [0, 1.6, -1], d: test },
    { t: test - 0.5, pos: [0, 5.0, 11.4], look: [0, 1.0, 0.6], d: 2.2 },
    { t: turn - 0.6, pos: [0, 5.6, 12.4], look: [0, 1.0, 0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const eve = ramp(t, 0.1, 5, E.inOutSine);
    W.mood({ sun: lerp(0.85, 1, eve), storm: 0.3 * eve, aperture: 0.0005, bloom: 0.55 });
    sun.set({ k: 1 - 0.5 * eve, x: -24, y: lerp(6, 2.5, eve), z: -70 }); bd.set(t, { glow: eve, cloudFade: 0.6, dark: 0.25 * eve });
    ver.set({ z: -3.4, glow: 0.3 + 0.7 * eve });
    dk.set({ x: 0, z: 0.4 });
    // the crate, sorted: four neat stacks at the back of the desk
    piles.forEach((p, i) => p.set({ x: -3.6 + i * 2.4, y: DY, z: -0.5, count: Math.round(14 * ramp(t, 0.1 + i * 0.2, 0.8, E.out)), th: 0.07, fade: 1 - ramp(t, test - 0.6, 0.5) }));
    // recap
    LINES.forEach(([k], i) => hud(lines[i], 96, 150 + i * 92, win(t, c(k, 1e9), test - 0.4, 0.4)));
    tl(t, [-10, -10], { always: true, op: 1 - ramp(t, turn, 0.4) });
    T.set({ x: -4.6, z: 0.0, face: 1, scale: 1.5, fade: 1, glow: eve, refDist: 9, hop: 0.12 * Math.max(0, Math.sin((t - test) * 7)) * win(t, test, test + 1.4, 0.2) });
    A.set({ x: 4.6, z: 0.0, face: -1, scale: 1.5, fade: 1, refDist: 9 });
    // the self-test: a sorted hand; on the answer each key is compared once with its neighbour and stays put
    const sk = ramp(t, test, 0.6, E.outBack);
    let k = -1; for (let q2 = 0; q2 < 5; q2++) if (t >= tick(q2)) k = q2;
    const done = t >= tick(4) + 0.6;
    R.set({ x0: X0, y: DY, z: 0.9, cells: D.selftest.hand, show: [...Array(6)].map((_, i) => clamp(ramp(t, test + i * 0.08, 0.5, E.outBack))),
      tint: D.selftest.hand.map((_, i) => (done ? P.found : k >= 0 && i === k + 1 ? P.amber : k >= 0 && i === k ? P.coral : null)), tintK: 0.45,
      lift: D.selftest.hand.map((_, i) => (k >= 0 && !done && i === k + 1 ? 0.3 * Math.sin(Math.PI * clamp((t - tick(k)) / 0.5)) : 0)), refDist: 10, fade: 1 - ramp(t, turn - 0.3, 0.4) });
    jp.set({ x: X0 + Math.max(0, k) * G, z: 2.15, fade: k >= 0 && !done ? 1 : 0, refDist: 10 });
    cnt([["comparisons", Math.max(0, k + 1), done ? P.foundInk : P.ink], ["slides", 0, done ? P.foundInk : P.amberInk]], win(t, ans, turn - 0.3, 0.4), { edge: done ? P.found : P.rule, vsize: 72, y: 330 });
    q(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">self-test</div><div style="font-size:54px;font-weight:650;color:${P.ink}">Hand already in order: how many slide?</div><div style="font-size:44px;color:${t >= ans ? P.foundInk : P.coralInk}">${t >= ans ? `none: ${D.selftest.comps} comparisons, ${D.selftest.slides} slides` : `<span style="opacity:${win(t, c("pause", 1e9), ans, 0.3).toFixed(2)}">pause and work it out</span>`}</div>`, { edge: t >= ans ? P.found : P.coral }), 960, 130, win(t, test, turn - 0.3, 0.4));
    // end card
    const endK = ramp(t, turn, 0.7);
    text(end, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.86)" : "rgba(250,250,249,.9)"};padding:40px 90px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.22)"><div style="font-size:112px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
      <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
      <div style="display:inline-block;margin-top:26px;background:${P.raised};border:3px solid ${P.teal};border-radius:16px;padding:12px 34px;font-size:46px;font-weight:650;color:${P.ink}">Stage track: <span style="color:${P.teal}">Insertion sort</span></div></div>`);
    hud(end, 960, 500, endK, { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, turn, 0.7, E.out)) });
    hud(mark, 1824, 1010, endK, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
