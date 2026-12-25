// s03 "The pyramid board" (the idea, in the world): Arjun pins seven priority cards on the clinic's board in a pyramid
// (the lesson's shape: 2; 4, 3; 9, 5, 8, 6). The rule: every card no bigger than the two below it (a coral bracket
// around card 4 and its children 9 and 5, '≤' pills). The root glows found green on Arjun's line. Siblings 4/3 and 9/5
// flash amber ('rows not in order'); the click line docks at the top; one short path (8 -> 3 -> 2) lights coral.
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, room, corkboard, heapView, docked, cardHtml } from "./clinic.js";
import D from "./data.js";

const SH = D.shape;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 27 });
  const rm = room(W), cork = corkboard(W);
  const H = heapView(W, 7);
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const le = [pill(W, "≤", { size: 56, color: P.coralInk }), pill(W, "≤", { size: 56, color: P.coralInk })];
  const pBoss = pill(W, "each boss beats their team", { size: 46, color: P.ink });
  const click = docked(W);

  const pinT = (i) => c("pins", 2) + 0.2 + i * 0.42;
  const cam = camRig([
    { t: 0, pos: [2.2, 3.6, 12.6], look: [1.4, 3.4, 0] },
    { t: 0.1, pos: [1.8, 3.6, 12.2], look: [1.2, 3.4, 0], d: 5 },
    { t: c("rule", 6) - 0.3, pos: [-1.0, 3.7, 9.8], look: [-1.4, 3.6, 0], d: 1.8 },
    { t: c("arjun", 14) - 0.3, pos: [0.8, 3.8, 12.6], look: [0.6, 3.6, 0], d: 1.8 },
    { t: c("partly", 24) - 0.3, pos: [0, 3.6, 13.4], look: [0, 3.5, 0], d: 2.0 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.45, aperture: 0.0004, bloom: 0.4 }); bd.set(t, { cloudFade: 0.6 });
    rm.set({ z: -3, glow: 0.3 });
    cork.set({});
    const show = SH.map((_, i) => clamp(ramp(t, pinT(i), 0.45, E.outBack)));
    const lift = {}; SH.forEach((_, i) => (lift[i] = 1.2 * (1 - E.out(clamp((t - pinT(i)) / 0.45)))));
    const tint = {}, cordTint = {};
    const ruleK = win(t, c("rule", 6), c("arjun", 14) - 0.3, 0.3) > 0.5;
    if (ruleK) { tint[1] = P.indigo; tint[3] = P.coral; tint[4] = P.coral; cordTint[3] = P.coral; cordTint[4] = P.coral; }
    if (t >= c("arjun", 14)) tint[0] = P.found;
    const sib = t >= c("four", 18) && t < c("partly", 24) ? (t < c("nine", 20) ? [1, 2] : [3, 4]) : null;
    if (sib) sib.forEach((i) => (tint[i] = P.amber));
    const pathOn = t >= c("path", 30);
    if (pathOn) { tint[5] = P.coral; tint[2] = P.coral; cordTint[5] = P.coral; cordTint[2] = P.coral; }
    H.set({ cells: SH, arr: 0, show, lift, tint, cordTint, refDist: 12, cordFade: ramp(t, pinT(6) + 0.3, 0.6),
      rings: ruleK ? [{ i: 1, color: P.indigo }] : [] });
    const TP = H.TP;
    le.forEach((el, k) => { const ch = TP(3 + k), pa = TP(1); pin(W, el, [lerp(pa[0], ch[0], 0.5) + (k ? 0.35 : -0.35), lerp(pa[1], ch[1], 0.5), 0.3], win(t, c("rule", 6) + 0.4, c("arjun", 14) - 0.3, 0.3), { refDist: 11 }); });
    pin(W, pBoss, [TP(1)[0], TP(1)[1] + 0.95, 0.3], win(t, c("boss", 10), c("arjun", 14) - 0.3, 0.3), { refDist: 11 });
    if (sib) click(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:60px;font-weight:700;color:${P.amberInk}">${sib[0] === 1 ? "4 left of 3" : "9 left of 5"} <span style="font-family:Inter,sans-serif;font-size:48px;color:${P.ink2}">rows not in order</span></div>`, { edge: P.amber, bw: 3 }), 960, 96, 1);
    else click(cardHtml(P, `<div style="font-size:58px;font-weight:700;color:${P.ink}">Partly sorted, yet the <span style="color:${P.foundInk}">smallest is on top</span></div>`, { edge: P.found, bw: 3 }), 960, 96, win(t, c("partly", 24), DUR + 1, 0.4));
    // the cast: Arjun pins the cards (walks along the board), Tara watches
    const ax = lerp(5.2, 4.6, ramp(t, 0.2, 2));
    A.set({ x: ax, z: 1.4, face: -1, scale: 1.5, fade: 1, refDist: 10, hop: 0.13 * Math.max(0, Math.sin((t - c("arjun", 14)) * 7)) * win(t, c("arjun", 14), c("arjun", 14) + 1.3, 0.2) });
    T.set({ x: -5.3, z: 1.4, face: 1, scale: 1.5, fade: 1, refDist: 10 });
  }
  return { W, frame };
}
