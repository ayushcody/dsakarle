// s03 "Three ways to keep things" (the idea, mentalModel.metaphor): a house of books, three ways to keep them.
// A pile (read every spine), a shelf in title order (open the middle, ignore half), a catalogue card "shelf 4, slot 12"
// (walk straight there). Then 500 / 9 / about 1 looks (code/examples.json) and the click sentence.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text, line, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { bookPile, bookShelf, catBox, chip, pathAt } from "./home.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 28, fogFar: 130 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Searching");
  const bd = backdrop(W, { clouds: 6, z: -9 });
  const X1 = -4.8, X2 = 0, X3 = 4.6;
  const pile = bookPile(W), shelf = bookShelf(W), cat = catBox(W), shelf2 = bookShelf(W, { n: 13, seed: 9 });
  const tara = mkTara(W, { lantern: false });
  const L = ["a pile on the floor", "a shelf in title order", "a catalogue"].map((s) => pill(W, s, { size: 46, color: P.ink2 }));
  const cardL = pill(W, `shelf ${D.card.shelf}, slot ${D.card.slot}`, { size: 50, color: P.coralInk, font: "hand", style: `border:3px solid ${P.coral}` });
  const N = [pill(W, "", { size: 52 }), pill(W, "", { size: 52 }), pill(W, "", { size: 52 })];
  const rule = tag(W, "", { size: 40 });
  const S2X = X3 + 0.6, S2Z = -2.6;
  const path = line(W, [[X3 + 0.2, 1.9, 0.6], [X3 + 1.2, 2.8, -0.2], [S2X + shelf2.bookX(6), 1.8, S2Z + 0.4]], { color: P.coral, r: 0.05 });

  const tPile = c("pile", 1.5), tSpine = c("spine", 3.5), tShelf = c("shelf", 6), tMid = c("middle", 9), tIgn = c("ignore", 11.5), tCard = c("card", 14), tSlot = c("slot", 16.5), tWalk = c("walk", 18.5),
    tSame = c("same", 28), t500 = c("n500", 32), t9 = c("nine", 35), t1 = c("one", 37), tAsk = c("ask", 40), tRaw = c("raw", 43), tSrt = c("srt", 44.5), tHash = c("hash", 46);
  const cam = camRig([
    { t: 0, pos: [X1 + 0.6, 3.0, 7.6], look: [X1, 0.6, 0] },
    { t: tShelf - 0.5, pos: [X2 + 0.4, 2.8, 6.8], look: [X2, 1.1, 0], d: 2.54 },
    { t: tCard - 0.5, pos: [X3 + 0.6, 3.0, 7.4], look: [X3 + 0.9, 1.2, -0.4], d: 3.1 },
    { t: tSame - 0.4, pos: [0, 4.8, 15.0], look: [0, 1.1, -0.4], d: 2.4 },
  ]);
  const walkPts = [[X1 + 1.5, 1.6], [X2 - 1.6, 1.4], [X3 - 1.2, 1.4]];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.08, aperture: 0.0008, bloom: 0.42 });
    bd.set(t, { cloudFade: 0.8 });
    // the pile: one book after another lifts to be read
    const reading = t > tSpine - 0.3 && t < tShelf;
    const hop = Math.floor((t - tSpine) / 0.7);
    pile.set({ x: X1, z: 0, hi: reading ? 18 + (hop % 8) : -1, hiK: reading ? Math.sin(Math.PI * clamp(((t - tSpine) % 0.7) / 0.7)) : 0 });
    shelf.set({ x: X2, z: 0, open: win(t, tMid, tSame - 0.6, 0.4), dimL: ramp(t, tIgn, 0.6) * (1 - ramp(t, tSame - 0.6, 0.6)) });
    cat.set({ x: X3, z: 0.4, ry: -0.2, up: win(t, tCard, 1e9, 0.5) });
    shelf2.set({ x: S2X, z: S2Z, open: ramp(t, tWalk + 0.6, 0.5) });
    path.draw(ramp(t, tWalk, 1.0, E.out), win(t, tWalk, tSame + 6, 0.4));
    pin(W, cardL, cat.card(), win(t, tSlot - 0.3, tSame - 0.3, 0.3), { refDist: 8, dy: -30 });
    // Tara walks room to room
    const wk = t < tShelf - 0.6 ? 0 : t < tCard - 0.6 ? 0.5 * ramp(t, tShelf - 0.6, 1.2, E.inOutSine) : 0.5 + 0.5 * ramp(t, tCard - 0.6, 1.2, E.inOutSine);
    const tp = pathAt(walkPts, wk), moving = (t > tShelf - 0.6 && t < tShelf + 0.6) || (t > tCard - 0.6 && t < tCard + 0.6);
    tara.set({ x: tp[0], z: tp[1], face: -1, hop: moving ? Math.abs(Math.sin(t * 9)) * 0.06 : 0, fade: 1, refDist: 8, nameOp: win(t, 0.2, tSpine, 0.3) });
    // room labels, then the looks for 500 books
    pin(W, L[0], [X1, 2.0, 0], win(t, tPile, tSame, 0.3), { refDist: 8 });
    pin(W, L[1], [X2, 2.45, 0], win(t, tShelf, tSame, 0.3), { refDist: 8 });
    pin(W, L[2], [X3, 2.6, 0.4], win(t, tCard - 0.4, tSlot - 0.3, 0.3), { refDist: 8 });
    const looks = [[t500, `up to ${D.scan500} looks`, P.error], [t9, `at most ${D.halve500}`, P.amberInk], [t1, `about ${D.jump}`, P.foundInk]];
    looks.forEach(([t0, s, col], i) => { text(N[i], `<span style="font-family:'JetBrains Mono',monospace;color:${col}">${s}</span>`); pin(W, N[i], [[X1, X2, X3][i], 2.7, 0.2], win(t, t0, 1e9, 0.3), { refDist: 13, scale: lerp(0.85, 1, ramp(t, t0, 0.5, E.outBack)) }); });
    // the click sentence, docked at the bottom
    const ln = (k, s) => `<div style="opacity:${ramp(t, k, 0.4).toFixed(2)}">${s}</div>`;
    text(rule, chip(P, `${ln(tRaw, `raw → <span style="color:${P.error}">scan it</span>`)}${ln(tSrt, `sorted → <span style="color:${P.amberInk}">halve it</span>`)}${ln(tHash, `hashed → <span style="color:${P.foundInk}">jump to it</span>`)}`, { size: 46 }).replace("white-space:nowrap", "white-space:nowrap;line-height:1.25"));
    hud(rule, 960, 1040, win(t, tRaw - 0.2, 1e9, 0.4), { ax: -50, ay: -100 });
  }
  return { W, frame: frame_ };
}
