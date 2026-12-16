// s06 "Slip in a clue" (main track, data/insert): 10 20 30 40 as fair-train carriages; Arjun (curr) hops once, from
// position 0 to position 1 (20); the new carriage 25 is lowered onto a siding, floating ("not linked in yet", the
// trace's annotation). The predict pause (the trace's link-order predict on frame 2). Then the SIGNATURE: the world
// slows; 25's coupling hooks onto 30 (node.next = curr.next), then 20's coupling lifts off 30 and swings onto 25
// (curr.next = node), while 30 and 40 sit on their chalk marks: moved 0, links changed 2. Result 10 20 25 30 40.
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp, card, pill } from "./lib.js";
import { node, arrow, nullStop, track, fair, line1, counter, mono } from "./fair.js";
import { setup, member, hopAt, TOPY } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const I = D.insert, V = I.values;                         // 10 20 30 40, insert 25 after position 1
  const XS = [-6.4, -3.6, 1.0, 3.75], NX = 6.35, SZ = 2.35, SXN = -1.3; // 25 waits on the siding at (SXN, SZ)
  const tr = I.trace;
  const fr = fair(W, { z: -8.5, tents: 4 });
  const trk = track(W), sid = track(W, { n: 22 });
  const nodes = V.map((_, i) => node(W, { roof: [P.coral, P.amber, P.teal, P.indigo][i] }));
  const nn = node(W, { roof: P.coral });
  const arrows = V.map(() => arrow(W)), na = arrow(W);
  const nul = nullStop(W);
  const tara = member(W, "Tara", "head"), arjun = member(W, "Arjun", "curr");
  const marks = [card(W, { color: P.coral, edge: P.coral }), card(W, { color: P.coral, edge: P.coral })];
  const goal = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 });
  const moved = tag(W, "", { size: 40 }), links = tag(W, "", { size: 40 });
  const free = pill(W, "not linked in yet", { size: 44, color: P.ink2 });
  const posL = pill(W, "", { font: "mono", size: 44, weight: 650, color: P.ink2 });

  // the signature: the world runs at 0.2× while the coupling re-hooks
  const sA = c("cn", 1e9) - 0.2, sB = c("look", 1e9) - 0.2, SL = 0.2;
  const slowTime = (t) => (t < sA ? t : t < sB ? sA + (t - sA) * SL : sA + (sB - sA) * SL + (t - sB));

  const cam = camRig([
    { t: 0, pos: [-1.2, 5.6, 16.5], look: [-1.2, 1.5, 0.6] },
    { t: 0.3, pos: [-1.6, 5.4, 16.0], look: [-1.6, 1.6, 0.6], d: 6 },
    { t: c("make", 12) - 0.4, pos: [-2.6, 4.8, 14.2], look: [-2.4, 1.7, 1.2], d: 2.4 },
    { t: c("ask", 20) - 0.4, pos: [-1.0, 6.4, 16.8], look: [-1.0, 2.2, 0.9], d: 2.4 },
    { t: c("nn", 32) - 0.3, pos: [-0.6, 2.8, 9.6], look: [-0.4, 1.1, 1.3], d: 2.2 },
    { t: c("cn", 36) - 0.2, pos: [-2.6, 2.3, 7.6], look: [-2.2, 1.2, 1.0], d: 3.4, e: E.inOut },
    { t: c("look", 42) - 0.3, pos: [1.4, 4.2, 12.6], look: [1.8, 0.9, 0.6], d: 2.4 },
    { t: c("two", 48) - 0.3, pos: [-1.4, 7.0, 16.8], look: [-1.4, 1.6, 0.8], d: 2.4 },
  ]);

  function frame(t) {
    const tw = slowTime(t), slow = t > sA && t < sB;
    const cm = cam(t); W.look(cm.pos, cm.look, tw);
    brow(t, DUR);
    W.mood({ aperture: slow ? 0.0012 : 0.0006, bloom: 0.45, sun: W.theme === "dark" ? 0 : 0.15 }); fr.set(tw, {});
    trk.set({ x0: -20, x1: NX + 1.2, z: 0 });
    const mk = c("make", 1e9), drop = ramp(t, mk, 0.9, E.outBack);
    sid.set({ x0: -4.2, x1: 1.6, z: SZ, fade: ramp(t, mk - 0.6, 0.5) });
    V.forEach((v, i) => nodes[i].set({ x: XS[i], car: 1, value: v,
      tint: i === 1 ? P.coral : P.raised, tintK: i === 1 ? 0.25 * ramp(t, c("stop", 1e9), 0.4) : 0, edge: i === 1 && t >= c("stop", 1e9) ? P.coral : undefined }));
    const done = ramp(t, c("two", 1e9), 0.6);
    nn.set({ x: SXN, z: SZ, y: lerp(3.2, 0, drop), car: 1, value: I.value, fade: drop, tint: done > 0 ? P.found : P.changed, tintK: done > 0 ? 0.45 * done : 0.6, edge: done > 0.5 ? P.found : P.amber });
    nul.set({ x: NX, car: 1, labelOp: 0.9 * (1 - win(t, c("look", 1e9) - 0.4, c("two", 1e9) - 0.2, 0.3)) });
    // links: 10→20, 20→30 (re-hooks to 25), 30→40, 40→null; 25→30 drawn on at node.next = curr.next
    const nnK = ramp(t, c("nn", 1e9) + 0.3, 1.6, E.inOut);
    const sw = ramp(t, c("cn", 1e9) + 0.05, (sB - sA) * 0.8, E.inOut);          // the slow swing
    const lift = Math.sin(Math.PI * sw) * 1.1;
    const b20 = nodes[2].in().map((v, k) => lerp(v, nn.in()[k], sw));
    const hot = (k0, k1) => (t > k0 && t < k1 ? P.coral : done > 0.5 ? P.found : P.ink2);
    arrows[0].set({ a: nodes[0].out(), b: nodes[1].in(), bend: 0.2 });
    arrows[1].set({ a: nodes[1].out(), b: b20, bend: 0.25 + lift, bz: sw * 0.3, color: hot(c("cn", 1e9) - 0.1, c("look", 1e9) + 2) });
    arrows[2].set({ a: nodes[2].out(), b: nodes[3].in(), bend: 0.2 });
    arrows[3].set({ a: nodes[3].out(), b: nul.in(), bend: 0.2 });
    na.set({ a: nn.out(), b: nodes[2].in(), k: nnK, bend: 0.35, fade: drop, color: hot(c("nn", 1e9), c("cn", 1e9)) });
    pin(W, free, [SXN, 0.2, SZ + 1.1], win(t, c("floats", 1e9), c("nn", 1e9), 0.3), { refDist: 11, minPx: 44 });
    // the cast: Tara holds the head; Arjun is curr, standing on his node; one hop to position 1
    tara.set({ x: XS[0] - 1.35, z: 1.4, fade: ramp(t, 0.1, 0.5) });
    const hk = ramp(t, c("hop", 1e9), 0.6, E.inOut), h = hopAt(XS[0], XS[1], hk);
    arjun.set({ x: h.x, y: h.y, z: 0, fade: ramp(t, c("start", 1e9) - 0.4, 0.4), nameOp: 1 - win(t, c("nn", 1e9) - 0.6, c("two", 1e9) - 0.2, 0.3) });
    text(posL, `position ${hk > 0.5 ? 1 : 0}`);
    pin(W, posL, [lerp(XS[0], XS[1], hk), 0.05, 1.25], win(t, c("start", 1e9), c("make", 1e9), 0.3), { refDist: 12, minPx: 44 });
    // goal (top), then the predict card (top), then the code line (bottom)
    text(goal, line1(P, `insert ${mono(I.value, P.coralInk)} after position ${mono(I.pos, P.coralInk)}`));
    hud(goal, 960, 140, win(t, c("insert", 1e9), c("ask", 1e9) - 0.3, 0.3), { ax: -50 });
    const ans = ramp(t, c("first", 1e9), 0.4);
    const opt = (s, ok) => `<div style="margin-top:10px;font-family:'JetBrains Mono',monospace;font-size:46px;font-weight:700;padding:6px 20px;border-radius:12px;border:3px solid ${ans > 0.5 ? (ok ? P.found : P.rule) : P.rule};color:${ans > 0.5 ? (ok ? P.foundInk : P.ink3) : P.ink}">${ans > 0.5 && ok ? "✓ " : ""}${s}</div>`;
    text(pred, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:16px 34px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
      <div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.coralInk}">${t < c("pause", 1e9) ? "Predict" : "Pause · what happens next?"}</div>
      <div style="font-size:48px;font-weight:650;color:${P.ink};margin:6px 0 4px">Which link do we set first?</div>${opt(tr.options[0], true)}${opt(tr.options[1], false)}</div>`);
    hud(pred, 1440, 112, win(t, c("ask", 1e9), c("nn", 1e9) + 0.2, 0.35), { ax: -50 });
    const cl = t < c("cn", 1e9) ? `node.next = curr.next` : `curr.next = node`;
    text(code, line1(P, mono(cl, P.coralInk), { size: 56, edge: P.coral }));
    hud(code, 960, 880, win(t, c("nn", 1e9), c("look", 1e9), 0.3), { ax: -50, ay: -50 });
    // nothing slides: chalk marks under 30 and 40, and the counters
    const lk = c("look", 1e9);
    [2, 3].forEach((i, k) => marks[k].set({ x: XS[i], y: 0.04, z: 0.95, w: 1.7, h: 0.22, d: 0.02, rx: -Math.PI / 2, fade: ramp(t, lk, 0.4) * (1 - 0.6 * done) * (0.7 + 0.3 * win(t, [c("thirty", 1e9), c("forty", 1e9)][k], [c("thirty", 1e9), c("forty", 1e9)][k] + 0.9, 0.2)) }));
    text(moved, counter(P, "carriages moved", "0", { color: P.foundInk, edge: P.found }));
    hud(moved, 1700, 190, win(t, c("inch", 1e9) - 0.3, 1e9, 0.3), { ax: -50, ay: -50 });
    const nl = t >= c("cn", 1e9) + 0.4 ? 2 : t >= c("nn", 1e9) + 0.3 ? 1 : 0;
    text(links, counter(P, "links changed", String(nl), { color: P.coralInk, edge: P.coral }));
    hud(links, 1700, 370, win(t, c("look", 1e9) - 0.3, 1e9, 0.3), { ax: -50, ay: -50 });
    if (t >= c("two", 1e9)) { text(code, line1(P, mono(I.result.join(" → ")), { size: 56, edge: P.found })); hud(code, 960, 880, ramp(t, c("whole", 1e9), 0.4), { ax: -50, ay: -50 }); }
    void TOPY;
  }
  return { W, frame };
}
