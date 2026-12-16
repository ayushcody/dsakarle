// s09 "Three traps" (code/examples.json trap): a cloud passes over the fair.
//  1 wrong order: curr.next = node first → 25 copies a link to itself; 30 and 40 roll away, lost (reach 10 20 25).
//    Fix (green): hook the new node first.
//  2 null at the end: curr is null and asks for .next → crash (red); fix: while curr is not null.
//  3 no jumping: list[3] is crossed out; walk 3 hops from the head (lands on 30 in 10 20 25 30 40).
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp } from "./lib.js";
import { node, arrow, nullStop, track, fair, line1, mono } from "./fair.js";
import { setup, member, hopAt } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const I = D.insert, V = I.values;
  const XS = [-6.4, -3.6, 1.0, 3.75], NX = 6.35, SZ = 2.35, SXN = -1.3;
  const fr = fair(W, { z: -8.5, tents: 4 });
  const trk = track(W), sid = track(W, { n: 22 });
  const nodes = V.map((_, i) => node(W, { roof: [P.coral, P.amber, P.teal, P.indigo][i] }));
  const nn = node(W, { roof: P.coral });
  const arrows = V.map(() => arrow(W)), na = arrow(W);
  const nul = nullStop(W);
  const arjun = member(W, "Arjun", "curr"), tara = member(W, "Tara");
  const head = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 }), lost = tag(W, "lost", { font: "mono", size: 56, weight: 700, color: P.error, style: `background:${P.raised};padding:4px 18px;border-radius:14px;border:3px solid ${P.error}` });

  const cam = camRig([
    { t: 0, pos: [-0.6, 4.6, 15.6], look: [-0.6, 0.9, 0.6] },
    { t: c("change", 3) - 0.4, pos: [-2.0, 3.4, 11.5], look: [-1.6, 1.1, 1.0], d: 2.2 },
    { t: c("oh", 12) - 0.5, pos: [2.5, 4.6, 15.0], look: [3.5, 0.9, 0.4], d: 2.0 },
    { t: c("always", 17) - 0.4, pos: [-0.6, 4.6, 15.6], look: [-0.6, 0.9, 0.6], d: 2.0 },
    { t: c("second", 21) - 0.4, pos: [5.0, 3.4, 10.5], look: [5.6, 1.1, 0.2], d: 2.0 },
    { t: c("third", 27) - 0.4, pos: [-1.0, 4.6, 15.8], look: [-1.0, 0.9, 0.4], d: 2.23 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const cloud = win(t, 0.3, c("second", 1e9), 2.0);
    W.mood({ storm: 0.38 * cloud, aperture: 0.0006, bloom: 0.42 }); fr.set(t, { dark: 0.5 * cloud });
    trk.set({ x0: -20, x1: 24, z: 0 }); sid.set({ x0: -4.2, x1: 1.6, z: SZ });
    // trap 1 timeline
    const w20 = ramp(t, c("change", 1e9) + 0.3, 0.9, E.inOut);              // 20 → 25 first (wrong)
    const self = ramp(t, c("copy", 1e9) + 0.6, 0.9, E.out);                // 25 copies 20's link: itself
    const roll = ramp(t, c("rolled", 1e9) - 1.0, 2.6, E.in);               // 30, 40 roll away
    const fix = ramp(t, c("always", 1e9), 1.2, E.inOut);                   // everything resets, right order
    const back = roll * (1 - fix);
    const fixA = ramp(t, c("always", 1e9) + 0.9, 0.8), fixB = ramp(t, c("always", 1e9) + 1.8, 0.8, E.inOut);
    nul.set({ x: NX + 9 * back, car: 1, fade: 1 - 0.8 * back });
    V.forEach((v, i) => nodes[i].set({ x: XS[i] + (i >= 2 ? 9 * back : 0), car: 1, value: v, fade: i >= 2 ? 1 - 0.75 * back : 1, tint: i >= 2 && back > 0.1 ? P.error : P.raised, tintK: i >= 2 ? 0.3 * back : 0 }));
    nn.set({ x: SXN, z: SZ, car: 1, value: I.value, tint: fixB >= 1 ? P.found : P.changed, tintK: fixB >= 1 ? 0.4 : 0.6, edge: fixB >= 1 ? P.found : P.amber });
    arrows[0].set({ a: nodes[0].out(), b: nodes[1].in(), bend: 0.2 });
    // 20's link: wrong swing to 25 (red) → after the fix it sits on 30 first, then swings to 25 (green)
    const wr = w20 * (1 - fix), sw = fix > 0 ? fixB : wr;
    const b20 = nodes[2].in().map((v, k) => lerp(v, nn.in()[k], sw));
    arrows[1].set({ a: nodes[1].out(), b: b20, bend: 0.25 + Math.sin(Math.PI * sw) * 0.9, color: fix > 0 ? (fixB > 0 ? P.found : P.ink2) : w20 > 0 ? P.error : P.ink2 });
    arrows[2].set({ a: nodes[2].out(), b: nodes[3].in(), bend: 0.2, fade: 1 - 0.75 * back });
    arrows[3].set({ a: nodes[3].out(), b: nul.in(), bend: 0.2, fade: 1 - 0.75 * back });
    // 25's link: self-loop (wrong) → after the fix, onto 30 (green)
    if (fix <= 0) na.set({ a: nn.out(), b: nn.in(), bend: 1.5 * self, bz: 1.0 * self, k: self, color: P.error, r: 0.06 });
    else na.set({ a: nn.out(), b: nodes[2].in(), bend: 0.35, k: fixA, color: P.found });
    pin(W, lost, [XS[2] + 9 * back + 1.4, 2.6, 0], win(t, c("lost", 1e9) - 0.6, c("always", 1e9), 0.3), { refDist: 12 });
    // Tara gasps at the train rolling away
    tara.set({ x: -8.2, z: 1.6, fade: win(t, c("oh", 1e9) - 0.6, c("second", 1e9), 0.4), hop: c("oh", 1e9) < t && t < c("oh", 1e9) + 0.6 ? Math.sin(Math.PI * (t - c("oh", 1e9)) / 0.6) * 0.25 : 0 });
    // trap 2: Arjun (curr) stands on null and asks for .next
    const T2 = c("second", 1e9), crash = win(t, c("crash", 1e9) - 0.2, c("check", 1e9), 0.2);
    // trap 3: walk 3 hops from the head (the fixed list 10 20 25 30 40)
    const T3 = c("third", 1e9), hk = ramp(t, c("walk", 1e9), 2.4, E.linear) * 3;
    const stops = [XS[0], XS[1], SXN, XS[2]], si = Math.min(2, Math.floor(hk)), f = hk >= 3 ? 1 : hk - si;
    let ax, ay, az;
    if (t < T3) { ax = NX - 0.2; ay = 0 + 0.2 * Math.sin(Math.PI * clamp((t - c("crash", 1e9)) / 0.3)) * crash; az = 0; }
    else { const h = hopAt(stops[si], stops[si + 1], f, 0.7); ax = h.x; ay = h.y; az = lerp(si === 1 ? 0 : si === 2 ? SZ : 0, si === 1 ? SZ : 0, f) * (si < 3 ? 1 : 0); }
    arjun.set({ x: ax, y: ay, z: t < T3 ? 1.25 : az, fade: win(t, T2 - 0.2, 1e9, 0.3), face: 1, nameOp: t < T3 - 0.3 ? 0 : ramp(t, T3, 0.4) });
    // HUD: which trap (top) and the code (bottom)
    const trap = t < T2 - 0.3 ? 1 : t < T3 - 0.3 ? 2 : 3;
    const names = ["wrong order", "null at the end", "jumping to the k-th"];
    text(head, line1(P, `<span style="font-family:'JetBrains Mono',monospace;color:${P.error};margin-right:14px">${trap}</span>${names[trap - 1]}`, { size: 52 }));
    hud(head, 960, 150, win(t, c("first", 0.5) - 0.2, 1e9, 0.3), { ax: -50 });
    let cl = "", edge = P.error;
    if (trap === 1) { if (t >= c("always", 1e9)) { cl = `${mono("node.next = curr.next", P.foundInk)} first`; edge = P.found; } else if (t >= c("change", 1e9)) cl = `${mono("curr.next = node", P.error)} first ✗`; }
    else if (trap === 2) { if (t >= c("check", 1e9)) { cl = mono("while curr is not null:", P.foundInk); edge = P.found; } else if (t >= c("crash", 1e9) - 0.2) cl = `${mono("null.next", P.error)} → crash ✗`; }
    else { if (t >= c("walk", 1e9)) { cl = `${mono(`${Math.min(3, Math.floor(hk + 1e-6))} hops`, P.foundInk)} from the head`; edge = P.found; } else if (t >= c("numbers", 1e9) - 0.6) cl = `${mono("<s>list[3]</s>", P.error)} no locker numbers`; }
    if (cl) text(code, line1(P, cl, { size: 54, edge }));
    hud(code, 960, 880, cl ? 1 : 0, { ax: -50, ay: -50, scale: trap === 2 ? 1 + 0.06 * crash * Math.sin(t * 40) : 1 });
  }
  return { W, frame };
}
