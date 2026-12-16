// s11 "At dusk": the fair lights come on (sunset sky, string lights bloom). Recap lines with the lockers tool card.
// Self-test (code/examples.json self_test): after the insert, head.next.next → Arjun hops 10 → 20 → 25, which
// glows found-green. End card: "Step through it yourself" with the Stage's Insert track.
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp } from "./lib.js";
import { node, arrow, nullStop, track, fair, line1, mono, counter } from "./fair.js";
import { setup, member, hopAt } from "./film.js";
import D from "./data.js";

const LINES = [["l1", "A node: a value + a next link"], ["l2", "Reaching a spot = a walk"], ["l3", "Insert, delete there: two writes"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, theme } = setup(ctx);
  const R = D.insert.result, XS = R.map((_, i) => (i - 2.4) * 2.75);
  const fr = fair(W, { z: -8.5, tents: 5 });
  const trk = track(W);
  const nodes = R.map((_, i) => node(W, { roof: [P.coral, P.amber, P.coral, P.teal, P.indigo][i] }));
  const arrows = R.map(() => arrow(W));
  const nul = nullStop(W);
  const tara = member(W, "Tara", "head"), arjun = member(W, "Arjun", "curr");
  const panel = theme === "dark" ? "rgba(18,17,16,.82)" : "rgba(250,250,249,.9)";
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:20px">${i + 1}</span>${s}`, { size: 48, weight: 600, color: P.ink, style: `background:${panel};padding:8px 22px;border-radius:14px` }));
  const tool = tag(W, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:14px;padding:8px 22px;font-size:44px;font-weight:650;color:${P.ink}"><span style="color:${P.coralInk};font-family:'JetBrains Mono',monospace">tool</span> lockers shift, links don't</div>`, { size: 40 });
  const q = tag(W, "", { size: 40 }), ans = tag(W, "", { size: 40 });
  const end = tag(W, `<div style="text-align:center;background:${panel};padding:34px 60px;border-radius:28px">
    <div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 34px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">Stage · <span style="font-family:'JetBrains Mono',monospace">Insert</span></div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40, style: `background:${panel};padding:6px 18px;border-radius:12px` });

  const cam = camRig([
    { t: 0, pos: [3.5, 2.4, 12.5], look: [-2, 2.6, -8] },
    { t: 0.3, pos: [1.5, 3.2, 14.5], look: [0, 1.8, -4], d: (c("learned", 4)) },
    { t: c("l1", 6) - 0.6, pos: [-0.4, 6.0, 17.5], look: [-0.9, 0.0, 0], d: 2.2 },
    { t: c("test", 20) - 0.4, pos: [XS[1] + 0.6, 3.8, 13.0], look: [XS[1] + 0.4, 1.0, 0], d: 2.2 },
    { t: c("turn", 34) - 0.5, pos: [-0.6, 6.4, 18.5], look: [-0.6, 1.8, 0], d: 2.6 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, c("lights", 1.5) + 2.5, E.inOutSine);
    const glow = ramp(t, c("lights", 1.5), 1.4);
    W.mood({ sun: (W.theme === "dark" ? 0.3 : 1) * dusk, storm: 0.25 * dusk, aperture: 0.0006, bloom: 0.5 + 0.2 * glow }); fr.set(t, { glow, dark: 0.3 * dusk });
    trk.set({ x0: -16, x1: 12, z: 0 });
    nul.set({ x: XS[4] + 2.35, car: 1, labelOp: 0.9 });
    const h2 = c("hop2", 1e9), found = ramp(t, h2 + 0.6, 0.5);
    R.forEach((v, i) => nodes[i].set({ x: XS[i], car: 1, value: v, tint: i === 2 ? P.found : P.raised, tintK: i === 2 ? 0.45 * found : 0, edge: i === 2 && found > 0.5 ? P.found : undefined, color: i === 2 && found > 0.5 ? P.foundInk : P.ink }));
    const hop = ramp(t, c("hop1", 1e9) - 0.2, 0.7, E.inOut) + ramp(t, h2 - 0.1, 0.7, E.inOut);
    R.forEach((_, i) => arrows[i].set({ a: nodes[i].out(), b: i < 4 ? nodes[i + 1].in() : nul.in(), bend: 0.2, color: (i === 0 && hop > 0 && hop < 1) || (i === 1 && hop > 1 && hop < 2) ? P.coral : P.ink2 }));
    const ek0 = ramp(t, c("turn", 1e9), 0.5);
    tara.set({ x: XS[0] - 1.35, z: 1.4, fade: ramp(t, 0.3, 0.5), nameOp: 1 - ek0, hop: t > c("test", 1e9) && t < c("test", 1e9) + 0.6 ? Math.sin(Math.PI * (t - c("test", 1e9)) / 0.6) * 0.25 : 0 });
    const si = Math.min(1, Math.floor(hop)), f = hop >= 2 ? 1 : hop - si, h = hopAt(XS[si], XS[si + 1], f, 0.8);
    arjun.set({ x: h.x, y: h.y, z: 0, fade: ramp(t, c("from", 1e9) - 0.5, 0.4), nameOp: 1 - ek0 });
    // recap
    const rOff = c("test", 1e9) - 0.4;
    LINES.forEach(([k], i) => hud(lines[i], 96, 160 + i * 86, win(t, c(k, 1e9), rOff, 0.4)));
    hud(tool, 96, 430, win(t, c("l3", 1e9) + 1.2, rOff, 0.4));
    // self-test
    text(q, line1(P, `After the insert: ${mono("head.next.next", P.coralInk)} = ?<div style="font-size:36px;color:${P.ink2};margin-top:6px;opacity:${win(t, c("pause", 1e9), c("ans", 1e9), 0.3).toFixed(2)}">pause and work it out</div>`, { size: 52, edge: P.coral }));
    hud(q, 960, 150, win(t, c("what", 1e9) - 0.3, c("turn", 1e9) - 0.3, 0.3), { ax: -50 });
    text(ans, counter(P, "head.next.next", String(D.self_test), { color: P.foundInk, edge: P.found, size: 88 }));
    hud(ans, 1660, 330, win(t, c("ans", 1e9), c("turn", 1e9) - 0.3, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - c("ans", 1e9)) / 0.5)) });
    // end card
    const ek = ramp(t, c("turn", 1e9), 0.7, E.out);
    hud(end, 960, 520, ek, { ax: -50, ay: -50, scale: lerp(0.94, 1, ek) });
    hud(mark, 1824, 1010, ek, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
