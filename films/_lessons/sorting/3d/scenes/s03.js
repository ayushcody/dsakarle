// s03 "Cards in hand, papers on the desk": the idea in the world (topic mentalModel).
// The hand: six cards 5 2 4 6 1 3 (data.js hand); the 2 lifts (coral) and slides left past the 5: insertion sort.
// The desk: Tara's sorted pile 2 4 5 7 (teal) and Arjun's 1 2 3 6 (indigo), the two halves of the merge track's last
// merge (data.js takes). Only the two top papers glow; the lower one flies to the new pile, eight times: 1 2 2 3 4 5 6 7.
// The click line docks at the bottom.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, desk, pcard, stack, arc, docked, cardHtml, paper } from "./desk.js";
import D from "./data.js";

const HG = 1.05, HX = (i) => (i - 2.5) * HG, HY = 1.75;
const PL = -2.9, PR = 2.9, PN = 0, DY = 0.72, TH = 0.13; // pile x's, desk top, sheet thickness

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 16 });
  const ver = veranda(W);
  const dk = desk(W, { w: 9.0, d: 2.6 });
  const hand = D.hand.map(() => pcard(W, { w: 0.86, h: 1.2, d: 0.06, size: 84 }));
  const ins = pill(W, "insertion sort", { size: 54, color: P.coralInk });
  const sL = stack(W, 4, { w: 1.3, d: 0.95, size: 72 }), sR = stack(W, 4, { w: 1.3, d: 0.95, size: 72 }), sN = stack(W, 8, { w: 1.3, d: 0.95, size: 72 });
  const fly = stack(W, 1, { w: 1.3, d: 0.95, size: 72 });
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const nl = pill(W, "new pile", { size: 46, color: P.coralInk });
  const seq = docked(W), click = docked(W);
  const TK = D.takes; // [["R",1],["L",2],...]

  const tPick = c("takes", 6), tPiles = c("arjun", 18), tTop = c("tops", 24), tM0 = c("lower", 30), tM1 = c("onepass", 38);
  const tTake = (k) => lerp(tM0, tM1 - 0.5, k / (TK.length - 1));
  const cam = camRig([
    { t: 0, pos: [-0.5, 2.6, 10.8], look: [-0.5, 1.65, 0] },
    { t: 0.1, pos: [-0.8, 2.5, 10.2], look: [-0.8, 1.6, 0], d: tPick + 1 },
    { t: tPiles - 0.8, pos: [0.4, 4.4, 9.6], look: [0, 0.9, 0.2], d: 2.2 },
    { t: tTop - 0.3, pos: [0, 3.9, 9.6], look: [0, 1.0, 0.2], d: 2.0 },
    { t: c("idea", 44) - 0.4, pos: [0, 4.4, 10.2], look: [0, 1.2, 0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.05, aperture: 0.0007, bloom: 0.42 }); bd.set(t, { cloudFade: 0.75 });
    ver.set({ z: -3.4 });
    dk.set({ x: 0, z: 0.2 });
    // --- the hand: pick the 2, slide it left past the 5 (the 5 shifts right)
    const handOut = ramp(t, tPiles - 1.2, 0.7);
    const kLift = ramp(t, tPick, 0.6, E.inOut), kSlide = ramp(t, c("slides", tPick + 1.4), 0.9, E.inOut);
    D.hand.forEach((v, i) => {
      const app = ramp(t, 0.05 + i * 0.07, 0.45, E.outBack);
      let x = HX(i), y = HY, z = 0.3, tint = null;
      if (i === 1) { const p = arc([HX(1), HY, 0.3], [HX(0), HY, 0.3], kSlide, 0.25); x = p[0]; y = p[1] + 0.55 * kLift * (1 - ramp(t, c("fits", tPick + 2.4), 0.5)); z = 0.3 + 0.4 * kLift; tint = kLift > 0 ? P.coral : null; }
      if (i === 0) x = lerp(HX(0), HX(1), kSlide);
      const fits = i === 1 && t >= c("fits", 1e9) + 0.4;
      hand[i].set({ x, y: y + (1 - app) * 1.2, z, fade: clamp(app) * (1 - handOut), tint: fits ? P.found : tint, tintK: 0.4, text: v, refDist: 9 });
    });
    pin(W, ins, [HX(0.5), HY + 1.4, 0.3], win(t, c("ins", 1e9), tPiles - 1.4, 0.4), { refDist: 9 });
    T.set({ x: -3.8, z: 0.7, face: 1, scale: 1.5, fade: 1, refDist: 9 });
    // --- the piles: the merge, one top paper at a time
    const pk = ramp(t, tPiles - 0.8, 0.7, E.outBack);
    let nl_ = 0, nr = 0, nn = 0;
    TK.forEach(([side], k) => { if (t >= tTake(k) + 0.55) { nn++; side === "L" ? nl_++ : nr++; } });
    const L = [2, 4, 5, 7], R = [1, 2, 3, 6];
    // stacks hold their top paper last: a pile reading 2 4 5 7 from the top has 7 at the bottom
    const glowTop = win(t, tTop, tM1, 0.3);
    sL.set({ x: PL, y: DY, z: 0.2, count: 4 - nl_, th: TH, fade: clamp(pk), top: L[nl_] ?? "", color: paper(W), topColor: glowTop > 0.5 ? P.teal : null, labelOp: 4 - nl_ > 0 ? 1 : 0, refDist: 9 });
    sR.set({ x: PR, y: DY, z: 0.2, count: 4 - nr, th: TH, fade: clamp(pk), top: R[nr] ?? "", color: paper(W), topColor: glowTop > 0.5 ? P.indigo : null, labelOp: 4 - nr > 0 ? 1 : 0, refDist: 9 });
    sN.set({ x: PN, y: DY, z: 0.2, count: nn, th: TH, fade: clamp(pk), top: nn ? D.takes[nn - 1][1] : "", color: paper(W), topColor: nn ? P.coral : null, refDist: 9 });
    pin(W, nl, [PN, DY - 0.15, 1.75], win(t, tM0 - 0.3, DUR, 0.4), { refDist: 9 });
    // the paper in flight
    const k = TK.findIndex((_, q) => t >= tTake(q) && t < tTake(q) + 0.55);
    if (k >= 0) {
      const [side, v] = TK[k], src = side === "L" ? PL : PR, h0 = 4 - (side === "L" ? nl_ : nr);
      const p = arc([src, DY + (h0 - 1) * TH, 0.2], [PN, DY + nn * TH, 0.2], E.inOut((t - tTake(k)) / 0.55), 0.9);
      fly.set({ x: p[0], y: p[1], z: p[2], count: 1, th: TH, top: v, fade: 1, color: side === "L" ? P.teal : P.indigo, refDist: 9 });
    } else fly.set({ count: 1, fade: 0 });
    A.set({ x: 3.9, z: 0.7, face: -1, scale: 1.5, fade: ramp(t, tPiles - 1.0, 0.5), refDist: 9, hop: 0.12 * Math.max(0, Math.sin((t - tPiles) * 7)) * win(t, tPiles, tPiles + 1.2, 0.2) });
    // the new pile, read out
    seq(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">new pile</div><div style="font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${nn === 8 ? P.foundInk : P.ink};letter-spacing:0.06em">${TK.slice(0, nn).map(([, v]) => v).join(" ") || "&nbsp;"}</div>`, { edge: nn === 8 ? P.found : P.rule }), 960, 120, win(t, tM0, c("idea", 1e9) - 0.7, 0.3));
    click(cardHtml(P, `<div style="font-size:54px;font-weight:650;color:${P.ink}">Sorting gets cheaper when you <span style="color:${P.coralInk}">split the job</span>.</div>`, { edge: P.coral, bw: 3 }), 960, 120, ramp(t, c("idea", 1e9), 0.5));
  }
  return { W, frame };
}
