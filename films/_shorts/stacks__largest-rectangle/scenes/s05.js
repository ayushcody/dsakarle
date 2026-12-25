// s05 "The best area" (frames 16-30): fast-forward: bars 4 and 5 are pushed (16-19); the height-0 sentinel arrives
// (flush, 20) and closes bars 5, 4 and 1 (areas 3, 8, 6: frames 21-29). SIGNATURE (frame 30): the camera glides low and
// round the bars as the best rectangle (the trace's done window, bars 2-3, height best / width) rises found-green and
// fills, "area 10" on it, while each measured area stands as a faint ghost frame; the cost card (lesson template).
import { camRig, frame as rectFrame } from "./lib.js";
import { setup, fposAt, keysFor, frameAt, stepCard, costCard, E, win, ramp, tag, hud, text, pin, F } from "./stk.js";
import { rigOf, histOf, tara, arjun, hudOf, arjunX, rectOf, TARA, BASE, AZ, X, G, U, ZR } from "./lr.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), hist = histOf(W), ta = tara(W), ar = arjun(W), Hd = hudOf(W);
  const step = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const last = F[F.length - 1], win0 = last.arrays[0].window, nB = win0.end - win0.start + 1;
  const best = rectFrame(W, { color: P.found });
  const bestL = tag(W, "", { size: 40 });
  const G0 = c("best"), GE = c("cost");
  const cam = camRig([
    { t: 0, pos: BASE.pos, look: BASE.look },
    { t: G0 - 0.3, pos: [1.2, 3.0, 15.4], look: [-3.0, 1.5, ZR], d: 4.6, e: E.inOut },
    { t: GE - 0.6, pos: [-0.6, 4.6, 18.4], look: [-1.6, 1.4, 4.2], d: 3.0 },
  ]);
  const K = keysFor(c, 15, 16, 30);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.55 });
    const fp = fposAt(t, K, 0.5), f = frameAt(fp);
    r.set(t, fp, { idxOp: 0.6 });
    hist.set(t, fp, { noRect: f.i === 30 });
    const [ax, ah] = arjunX(fp);
    ar.set({ x: ax, z: AZ, y: ah, scale: 1.55, face: 1 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1 });
    // the signature: the best rectangle rises out of the floor and fills to its height
    const rise = ramp(t, G0, 1.4, E.out), hb = (last.vars.best / nB) * U;
    best.set({ x0: X(win0.start) - G / 2 + 0.04, x1: X(win0.end) + G / 2 - 0.04, z: ZR - 0.5, d: 1.2, h: Math.max(0.02, hb * rise), glass: 0.5, fade: ramp(t, G0, 0.3) });
    text(bestL, `<div style="background:${P.raised};border:3px solid ${P.found};border-radius:14px;padding:6px 22px;font-size:52px;font-weight:700;color:${P.foundInk}">area <span style="font-family:'JetBrains Mono',monospace">${last.vars.best}</span></div>`);
    pin(W, bestL, [(X(win0.start) + X(win0.end)) / 2, hb * rise * 0.5, ZR + 0.2], ramp(t, G0 + 1.0, 0.4), { refDist: 13 });
    Hd.rule(f, win(t, 0.1, G0 - 0.3, 0.3));
    Hd.counter(f, 1);
    text(step, stepCard(P, f.i, F.length - 1));
    hud(step, 960, 1010, win(t, c("f16") - 0.3, G0 - 0.4, 0.3), { ax: -50, ay: -100 });
    text(cost, costCard(P, "time, one pass"));
    hud(cost, 560, 100, ramp(t, c("cost") - 0.1, 0.4, E.out), { ax: -50 });
  }
  return { W, frame };
}
