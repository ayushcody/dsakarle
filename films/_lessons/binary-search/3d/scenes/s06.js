// s06 "Seven questions" (SIGNATURE, the hook answered): Tara lifts the 100 cards off the departure board into the dusk air.
// Each question lights the middle card; each answer folds the dead half over like paper, it tumbles to the platform,
// and the survivors spread out larger. Secret 78: 100 50 25 13 7 4 2 1 (code/examples.json game, the site's hook.aha).
import { E, ramp, win, lerp, clamp, camRig, keyed, studio, eyebrow, tag, hud, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, deck, card2, mono, cap, moodOf, PY } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 130 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W);
  const G = D.game, dk = deck(W, { game: G, y: 2.45, z: 0.6 });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const qc = card2(W), chain = card2(W), left = card2(W);
  const ask = G.map((_, i) => c("q" + (i + 1), 4 + i * 3)), ans = G.map((_, i) => c("a" + (i + 1), 5 + i * 3));
  const fold = ans.map((a) => a + 0.3);
  const tLift = c("lift", 2.5), tWin = c("win", 30), tCount = c("count", 34), tAlways = c("always", 40);
  // camera: wide for the hundred, then pushes in as the live cards narrow (per fold)
  const width = (k) => Math.min(15.5, (dk.ranges[k][1] - dk.ranges[k][0] + 1) * dk.cw(k));
  const dist = (k) => Math.max(10.5, width(k) * 1.02 + 2.2);
  const keys = [{ t: 0, pos: [0, 3.2, 10.5], look: [0, 3.1, -1.4] }, { t: tLift - 0.3, pos: [0, 3.0, dist(0) + 0.6], look: [0, 2.3, 0.6], d: 2.4 }];
  fold.forEach((f, i) => keys.push({ t: f + 1.2, pos: [0, 2.7, dist(i + 1) + 0.6], look: [0, 2.3, 0.6], d: 1.6 }));
  keys.push({ t: tCount - 0.4, pos: [0, 3.2, 12.5], look: [0, 2.2, 0.6], d: 2.2 });
  const cam = camRig(keys);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, lerp(0.55, 0.95, ramp(t, tLift, 20)), { aperture: 0.0009, bloom: 0.45 });
    st.set(t, { board: t < tLift + 0.4 ? { top: "GUESS MY NUMBER", big: "1 – 100" } : { top: "GUESS MY NUMBER", big: "", bigSize: 120 }, lantern: lan });
    const r = dk.set(t, { game: G, ask, fold, appearAt: tLift, appear: t >= tLift ? 1 : 0, secret: D.secret, fromY: 3.15, fromZ: -1.3, refDist: 12 });
    // the cast, below the cards: Tara asks, Arjun answers
    const qi = ask.reduce((k, a, i) => (t >= a ? i : k), -1), ai = ans.reduce((k, a, i) => (t >= a ? i : k), -1);
    const sp = Math.max(1.6, Math.min(4.2, width(Math.min(7, r.st)) / 2 + 0.6));
    tara.set({ x: -sp - 0.4, z: 1.4, scale: 1.5, fade: 1, glow: 0.5, refDist: 9, nameOp: 1 - ramp(t, tCount - 0.4, 0.3), hop: 0.07 * bump(t, ask[Math.max(0, qi)], 0.5) });
    arjun.set({ x: sp + 0.4, z: 1.4, face: -1, scale: 1.5, fade: 1, glow: 0.5, refDist: 9, nameOp: 1 - ramp(t, tCount - 0.4, 0.3), hop: 0.07 * bump(t, ans[Math.max(0, ai)], 0.5) + 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tWin, tCount - 0.3, 0.2) });
    // the question and Arjun's answer (top)
    const done = t >= fold[6] + 1.2;
    if (qi >= 0 && !done) {
      const g = G[qi], answered = ai >= qi;
      const chip = answered ? `<span style="display:inline-block;margin-left:20px;padding:4px 26px;border-radius:14px;background:${P.indigo};color:#fff;font-size:50px;font-weight:700">${g.yes ? "yes" : "no"}</span>` : "";
      qc.set(`<div style="font-size:54px;font-weight:650">More than ${mono(String(g.q), P.coralInk, 64)}?${chip}</div>`, 960, 165, win(t, ask[0], fold[6] + 1.0, 0.25), { edge: P.coral });
    } else qc.set(`<div style="font-size:60px;font-weight:700;color:${P.foundInk}">It's ${mono(String(D.secret), P.foundInk, 72)}</div>`, 960, 165, win(t, fold[6] + 1.2, tCount - 0.4, 0.3), { edge: P.found });
    // how many are left (right column)
    const k = r.blend > 0.5 ? Math.min(7, r.st + 1) : r.st, nLeft = D.sizes[k];
    left.set(`${cap("left", P.ink3)}${mono(String(nLeft), nLeft === 1 ? P.foundInk : P.ink, 96)}${cap(`after ${k} question${k === 1 ? "" : "s"}`, P.ink3, 28)}`,
      1730, 360, win(t, tLift + 0.6, tCount - 0.4, 0.3), { edge: nLeft === 1 ? P.found : P.rule });
    // the halving chain (bottom), lit on the narrator's count, then "7 halvings"
    const lit = (i) => ramp(t, tCount + i * Math.max(0.35, (tAlways - 1.2 - tCount) / 8), 0.3);
    chain.set(`<div style="font-size:60px;white-space:nowrap">${D.sizes.map((n, i) => `<span style="opacity:${(0.25 + 0.75 * lit(i)).toFixed(2)}">${mono(String(n), i === 7 ? P.foundInk : P.ink, 64)}</span>`).join(`<span style="color:${P.ink3};font-size:44px"> → </span>`)}</div>` +
      `<div style="font-size:46px;font-weight:700;color:${P.coralInk};opacity:${ramp(t, tAlways - 0.6, 0.4).toFixed(2)}">7 halvings · 7 questions</div>`,
      960, 885, win(t, tCount - 0.2, 1e9, 0.4), { edge: P.coral });
  }
  function bump(t, t0, d) { return Math.sin(Math.PI * clamp((t - t0) / d)); }
  return { W, frame: frame_ };
}
