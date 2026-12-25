// s02 "What you need first": two tools into Tara's satchel.
//  1 the arrays film's lockers: eight same-sized boxes numbered from 0; a coral arc jumps straight to the middle one (3)
//  2 the binary-search film's guessing game: sixteen sorted cards; each look throws half away, 16 8 4 2 1 (code/examples.json)
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, line, stepped, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { arrRow, satchel, toolCards, chip, mono } from "./home.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 26, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Searching");
  const bd = backdrop(W, { clouds: 5, z: -9 });
  const tara = mkTara(W, { lantern: false });
  const bag = satchel(W);
  const tools = toolCards(W, ["Jump to any box", "Halve a sorted list"]);
  const boxes = arrRow(W, Array(8).fill(""), { gap: 1.3 });
  const cards = arrRow(W, D.cards16, { gap: 0.78, w: 0.68, h: 0.9, size: 56, idxSize: 40 });
  const MIDBOX = 3;
  const TX = -5.7, TZ = 2.3;
  const arc = line(W, [[TX + 0.2, 1.2, TZ - 0.2], [TX + 1.4, 3.6, 1.0], [boxes.cellX(MIDBOX) - 0.5, 3.0, 0.3], [boxes.cellX(MIDBOX), 1.4, 0.1]], { color: P.coral, r: 0.06 });
  const cb = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 });

  const tTools = c("tools", 0.5), tRem = c("remember", 2.5), tZero = c("zero", 6), tJump = c("jump", 8), tMid = c("middle", 10), tStep = c("step", 12),
    tSec = c("second", 17), tSort = c("sorted", 19), tOpen = c("open", 21), tHalf = c("half", 26), nT = [c("n16", 29), c("n8", 30), c("n4", 31), c("n2", 32), c("n1", 33)];
  const swap = tSec - 0.4; // boxes go, cards come

  const cam = camRig([
    { t: 0, pos: [TX + 1.6, 2.3, TZ + 5.2], look: [TX + 0.6, 0.9, TZ] },
    { t: tRem - 0.3, pos: [-0.8, 3.8, 13.4], look: [-0.8, 0.9, 0.8], d: 2.1 },
    { t: tMid - 0.3, pos: [-2.2, 3.4, 11.2], look: [-2.0, 1.2, 0.6], d: 1.6 },
    { t: swap, pos: [0.2, 4.0, 14.2], look: [0.2, 0.7, 0.8], d: 1.4 },
    { t: nT[2] - 0.3, pos: [2.2, 3.2, 10.0], look: [2.2, 0.6, 0.6], d: 1.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0008, bloom: 0.42 });
    bd.set(t, { cloudFade: 0.8 });
    tara.set({ x: TX, z: TZ, face: 1, fade: 1, refDist: 8, nameOp: win(t, 0.2, tRem, 0.3) });
    const mouth = bag.mouth();
    bag.set({ x: TX + 0.8, z: TZ + 0.1, s: 0.6, open: win(t, tStep - 0.3, tStep + 1.8, 0.3) + win(t, nT[4] + 0.3, nT[4] + 2.6, 0.3) });

    // tool 1: eight same-sized boxes, then the jump
    const bOut = 1 - ramp(t, swap, 0.6);
    const roles1 = Array(8).fill(null); if (t > tMid + 0.4) roles1[MIDBOX] = "focus";
    boxes.set(t, { roles: roles1, rise: Array(8).fill(0).map((_, i) => ramp(t, tRem - 0.2 + 0.08 * i, 0.6, E.outBack) * bOut), idxOp: ramp(t, tZero, 0.5), ptrOp: 0, refDist: 11 });
    arc.draw(ramp(t, tJump, 0.9, E.out), win(t, tJump, swap - 0.2, 0.3));
    text(cb, chip(P, `remember the lockers?`, { size: 48 }));
    hud(cb, 960, 130, win(t, tRem, tJump - 0.2, 0.3), { ax: -50, ay: 0 });
    tools.set(0, ramp(t, tStep - 0.4, 0.5, E.outBack), ramp(t, tStep + 0.9, 0.8), mouth);

    // tool 2: sixteen sorted cards; each count folds half away
    const k = stepped(t, nT.map((x, i) => [x, i])), live = t < nT[0] ? D.ranges16[0] : D.ranges16[k];
    const roles2 = D.cards16.map((_, i) => (i < live[0] || i >= live[1] ? "discarded" : null));
    if (t >= nT[4]) roles2[live[0]] = "found";
    if (t >= tOpen && t < nT[1]) roles2[8] = "focus";
    cards.set(t, { x0: -5.0, roles: roles2, sinkK: 1, rise: D.cards16.map((_, i) => ramp(t, swap + 0.3 + 0.04 * i, 0.6, E.outBack)), idxOp: 0, ptrOp: 0, refDist: 11 });
    text(cnt, `<div style="text-align:center;background:${P.raised};border:2px solid ${t >= nT[4] ? P.found : P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 18px 50px rgba(0,0,0,.18)"><div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">cards left</div><div style="font-family:'JetBrains Mono',monospace;font-size:80px;font-weight:700;color:${t >= nT[4] ? P.foundInk : P.ink}">${t < nT[0] ? 16 : D.fold16[k]}</div></div>`);
    hud(cnt, 1740, 120, win(t, nT[0] - 0.2, 1e9, 0.3), { ax: -50, ay: 0 });
    const q = t >= tHalf ? `one look throws away <span style="color:${P.coralInk}">half</span>` : `sorted? open the middle`;
    tools.set(1, ramp(t, nT[4] + 0.2, 0.5, E.outBack), ramp(t, nT[4] + 1.4, 0.8), mouth);
    if (t > tSort - 0.1) { text(cb, chip(P, q, { size: 50 })); hud(cb, 960, 130, win(t, tSort, nT[0] - 0.2, 0.3), { ax: -50, ay: 0 }); }
  }
  return { W, frame: frame_ };
}
