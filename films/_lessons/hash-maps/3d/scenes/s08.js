// s08 "Three traps", each shown failing (error red) and then fixed (found green). Three stations along x:
//  1 order: our table holds 12, 17 (bucket 2) and 8 (bucket 3); walking the buckets gives 12, 17, 8, not 8, 12, 17
//  2 a key that changes: "River Tales" lives on shelf 4,377; renamed "River Tale" the machine says 8,202: nothing there
//  3 Two Sum, store-first: 5 1 3 4, target 10 → the 5 pairs with itself, [0, 0]; check first → no pair (code/examples.json)
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { bookcase, hashMachine, lightBeam, bucketCase, numRow, book, ticket } from "./library.js";
import D from "./data.js";

const fmt = (n) => n.toLocaleString("en-US");
const list = (a) => a.join(", ");

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 26, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Hash maps");
  const bd = backdrop(W, { clouds: 6 });
  const head = tag(W, "", { size: 40 }), bad = tag(W, "", { size: 40 }), good = tag(W, "", { size: 40 });
  // station 1
  const X1 = -16;
  const bc = bucketCase(W, { width: 5.4, tileW: 1.45, tileSize: 54 });
  // station 2
  const X2 = 0;
  const mach = hashMachine(W);
  const bk = book(W, D.key0, { color: P.indigo });
  const sA = bookcase(W, { seed: 61 }), sB = bookcase(W, { seed: 62 });
  const plA = pill(W, `shelf ${fmt(D.key0Shelf)}`, { size: 50, weight: 700, color: P.ink2, font: "mono" });
  const plB = pill(W, `shelf ${fmt(D.key1Shelf)}`, { size: 50, weight: 700, color: P.error, font: "mono" });
  const shaft = lightBeam(W, { color: "#FFB0A0", top: 1.4, bottom: 0.9 });
  const tk = ticket(W);
  // station 3
  const X3 = 16;
  const row = numRow(W, D.trapNums, { gap: 1.4 });
  const tgt = pill(W, `target ${D.trapT}`, { size: 50, weight: 700, color: P.coralInk });
  const stored = pill(W, "", { size: 46, weight: 650, color: P.ink });

  const t1 = c("first", 2), sorted = c("sort", t1 + 6), t2 = c("second", sorted + 3), rename = c("newtitle", t2 + 3), py = c("python", rename + 4);
  const t3 = c("third", py + 3), self = c("itself", t3 + 6), fixT = c("check", self + 2);
  const cam = camRig([
    { t: 0, pos: [X1 + 2.0, 3.4, 16.0], look: [X1 + 2.0, 2.85, 0] },
    { cut: true, t: t2 - 0.6, pos: [X2 + 2.4, 2.8, 12.5], look: [X2 + 2.4, 1.6, 0]},
    { cut: true, t: t3 - 0.6, pos: [X3 + 2.1, 2.8, 9.6], look: [X3 + 2.1, 0.8, 0.8]},
  ]);
  const card = (col, html) => `<div style="background:${P.raised};border:3px solid ${col};border-radius:18px;padding:12px 32px;font-size:50px;font-weight:650;color:${col === P.error ? P.error : P.foundInk}">${html}</div>`;
  const mono = (s) => `<span style="font-family:'JetBrains Mono',monospace;font-weight:700">${s}</span>`;

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0006, bloom: 0.45 });
    bd.set(t, { cloudFade: 0.7 });
    const st = t < t2 - 0.6 ? 1 : t < t3 - 0.6 ? 2 : 3;
    text(head, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:10px 30px;font-size:50px;font-weight:650;color:${P.ink}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:16px">${st}</span>${["expecting order", "changing a key", "storing before checking"][st - 1]}</div>`);
    hud(head, 960, 120, win(t, 0.3, 1e9, 0.3), { ax: -50, ay: 0 });

    // 1: the buckets give 12, 17, 8
    bc.set(t, { x: X1, view: { buckets: [[], [], [{ key: 12, label: "12" }, { key: 17, label: "17" }], [{ key: 8, label: "8" }], []], marks: [] }, appear: { "2:0": 0.4, "2:1": 0.6, "3:0": 0.8 }, refDist: 13, tileRef: 12, from: [X1 + 2, 7, 0] });
    // 2: a key that changes
    const shA = [X2 + 3.6, -0.6], shB = [X2 + 6.4, -0.6];
    sA.set({ x: shA[0], z: shA[1], fade: 1, glow: win(t, t2 + 1.2, rename, 0.3) });
    sB.set({ x: shB[0], z: shB[1], fade: 1 });
    pin(W, plA, [shA[0], 2.5, shA[1] + 0.3], win(t, t2 + 0.6, t3 - 0.6, 0.3), { refDist: 10 });
    pin(W, plB, [shB[0], 2.5, shB[1] + 0.3], win(t, rename + 1.4, t3 - 0.6, 0.3), { refDist: 10 });
    mach.set(t, { x: X2 - 1.2, z: 0.8, ry: 0.15, spin: 2 * ramp(t, t2, 1) + 2 * ramp(t, rename + 0.2, 1) + 0.03 * t, display: t > rename + 1.2 ? fmt(D.key1Shelf) : t > t2 + 1 ? fmt(D.key0Shelf) : "", dispOp: ramp(t, t2 + 1, 0.3), glow: win(t, rename + 0.2, rename + 1.4, 0.3), refDist: 10, dispSize: 48 });
    const renamed = t > rename;
    bk.set({ x: X2 - 1.2, y: 2.75 + 0.08 * Math.sin(t * 2), z: 0.8, s: 0.55, fade: ramp(t, t2 - 0.4, 0.5), title: renamed ? `River Tale<span style="color:${P.error};text-decoration:line-through">s</span>` : D.key0, refDist: 9, labelDy: 0.95 });
    shaft.set({ x: shB[0], z: shB[1] + 0.1, k: win(t, rename + 1.4, t3 - 0.6, 0.3), drop: ramp(t, rename + 1.4, 0.7, E.in) });

    // 3: Two Sum, storing first
    const rs = D.trapNums.map((_, i) => ramp(t, t3 - 0.3 + i * 0.1, 0.5, E.outBack));
    const wrong = t > self && t < fixT;
    row.set(t, { x0: X3, z: 0.8, rise: rs, roles: D.trapNums.map((_, i) => (i === 0 && t > t3 + 1 ? (wrong ? "error" : t > fixT ? "visited" : "focus") : null)), refDist: 10 });

    pin(W, tgt, [X3 + 5.6, 0.6, 0.8], win(t, t3, 1e9, 0.3), { refDist: 10 });
    text(stored, t < c("five", self - 1.2) ? `stored first: <b>5 → index 0</b>` : t < fixT ? `<span style="color:${P.error}">need 10 − 5 = 5: finds itself</span>` : `<span style="color:${P.foundInk}">need 5? not stored yet</span>`);
    pin(W, stored, [X3, 1.65, 0.8], win(t, t3 + 1.2, 1e9, 0.3), { refDist: 10, ax: -20 });
    // verdict cards: red, then green
    const b1 = [c("notsorted", t1 + 2), sorted], b2 = [rename + 1.6, py], b3 = [self, fixT];
    const bads = [card(P.error, `✗ out come ${mono(list(D.iter))}`), card(P.error, `✗ shelf ${mono(fmt(D.key1Shelf))}: nothing there`), card(P.error, `✗ 5 + 5: answer ${mono(`[${D.trapWrong.join(", ")}]`)}`)];
    const goods = [card(P.found, `✓ sort them: ${mono(list(D.sortedIter))}`), card(P.found, `✓ use keys that never change`), card(P.found, `✓ check first, then store: no pair`)];
    const B = [b1, b2, b3][st - 1], ends = [t2 - 0.6, t3 - 0.6, 1e9][st - 1];
    text(bad, bads[st - 1]); text(good, goods[st - 1]);
    hud(bad, 960, 850, win(t, B[0], ends, 0.3), { ax: -50, ay: 0 });
    hud(good, 960, 950, win(t, B[1], ends, 0.3), { ax: -50, ay: 0, scale: lerp(0.92, 1, ramp(t, B[1], 0.5, E.outBack)) });
  }
  return { W, frame: frame_ };
}
