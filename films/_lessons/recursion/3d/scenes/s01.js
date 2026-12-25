// s01 "How many dolls?" (hook.question): fair day at the toy stall. A closed set of painted nesting dolls stands on the
// counter; Arjun minds the stall and dares Tara to count them, opening one at a time, no peeking. The question stays open.
// Title card: Recursion.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text } from "./lib.js";
import { setup, stall, doll, paintOf, lantern, cast, box, cap, CH } from "./fair.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const st = stall(W);
  const DX = -0.35, DZ = 0.05, DS = 0.46;
  const big = doll(W, paintOf(W, 0));
  const deco = [[-2.6, 1, 0.3], [-2.1, 2, 0.26], [2.3, 3, 0.32], [2.8, 1, 0.24]].map(([x, k, s]) => ({ d: doll(W, paintOf(W, k)), x, s }));
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const rule = tag(W, "", { size: 44 });
  const arName = pill(W, "Arjun", { size: 40, weight: 700, color: P.indigo });
  const q = tag(W, "", { size: 44 });
  const hint = pill(W, "closed tight", { font: "hand", size: 56, weight: 500, color: P.ink2 });
  const title = tag(W, `<div style="text-align:center;background:${ctx.theme === "dark" ? "rgba(18,17,16,.8)" : "rgba(250,250,249,.88)"};border-radius:26px;padding:18px 64px 12px;box-shadow:0 18px 50px rgba(0,0,0,.18)"><div style="font-size:44px;font-weight:600;letter-spacing:0.06em;color:${P.ink2}">a problem with a smaller copy inside</div><div style="font-family:Fraunces,Georgia,serif;font-size:128px;font-weight:600;letter-spacing:-0.02em;color:${P.ink}">Recursion</div></div>`, { size: 44 });

  const T = { arjun: c("arjun", 3), dolls: c("dolls", 6), closed: c("closed", 8), rule: c("rule", 10), how: c("how", 15),
    a: c("a", 22), t: c("t", 28), hold: c("hold", 34), rec: c("rec", 39) };
  const cam = camRig([
    { t: 0, pos: [DX - 0.3, 1.45, 2.4], look: [DX, 1.3, DZ] },
    { t: 0.1, pos: [DX - 0.1, 1.55, 2.9], look: [DX, 1.3, DZ], d: 2.6 },
    { t: T.arjun - 0.6, pos: [0.4, 2.3, 7.4], look: [0.1, 1.45, 0], d: 2.4 },
    { t: T.closed - 0.4, pos: [0.1, 1.8, 3.6], look: [DX + 0.2, 1.3, DZ], d: 2.0 },
    { t: T.how - 0.3, pos: [0.9, 2.0, 5.6], look: [0.4, 1.35, 0.4], d: 2.0 },
    { t: T.a - 0.4, pos: [-0.5, 1.95, 4.6], look: [-0.2, 1.55, -0.4], d: 1.6 },
    { t: T.t - 0.4, pos: [1.6, 1.75, 5.2], look: [1.3, 1.25, 0.7], d: 1.6 },
    { t: T.hold - 0.3, pos: [0.3, 2.9, 9.4], look: [0.1, 1.9, 0], d: 3.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.15, aperture: t < T.arjun ? 0.004 : 0.0016, bloom: 0.4 });
    back.set(t, { glow: ctx.theme === "dark" ? 0.6 : 0 });
    st.set(t, {});
    // the doll set: a slow turn so the painted face catches the light; a tiny rattle when Arjun dares her
    const rattle = 0.06 * Math.sin(t * 22) * Math.max(0, Math.sin(Math.PI * clamp((t - T.a - 0.5) / 0.8)));
    big.set({ x: DX, y: CH, z: DZ, s: DS, ry: lerp(-0.6, 0.15, ramp(t, 0, 3, E.out)) + rattle, ring: win(t, T.closed - 0.2, T.how + 2, 0.4), glow: 0.1 });
    deco.forEach((o, i) => o.d.set({ x: o.x, y: CH, z: -0.1 + (i % 2) * 0.15, s: o.s, ry: 0.3 - i * 0.2, fade: ramp(t, 0.6 + i * 0.15, 0.5) }));
    // Arjun behind the counter, Tara in front
    const arHop = 0.1 * Math.max(0, Math.sin((t - T.a) * 6)) * win(t, T.a, T.a + 2.5, 0.2);
    ar.set({ x: 0.9, y: 0.45, z: -0.95, scale: 1.9, face: -1, hop: arHop, refDist: 6, nameOp: 0, fade: 1 });
    pin(W, arName, [0.9, 0.45 + arHop + 1.95, -0.95], win(t, T.arjun, T.closed - 0.2, 0.4), { refDist: 6 });
    const taHop = 0.12 * Math.max(0, Math.sin((t - T.t) * 7)) * win(t, T.t, T.t + 2.2, 0.2);
    ta.set({ x: 2.35, z: 1.35, scale: 1.7, face: -1, hop: taHop, refDist: 6, nameOp: win(t, T.dolls, T.hold, 0.4), fade: ramp(t, 1.2, 0.6) });
    pin(W, hint, [DX - 0.6, CH + 0.75, DZ + 0.2], win(t, T.closed, T.rule + 0.6, 0.3), { refDist: 4, ax: 100 });
    text(rule, box(P, `<span style="font-size:52px;font-weight:650;color:${P.ink}">open <span style="color:${P.coralInk}">one doll at a time</span> · no peeking</span>`));
    hud(rule, 960, 150, win(t, T.rule, T.hold - 0.3, 0.35), { ax: -50, ay: 0 });
    text(q, box(P, `<span style="font-size:60px;font-weight:700;color:${P.ink}">How many dolls are in the set?</span>`, { edge: P.coral, bw: 3 }));
    hud(q, 960, 900, win(t, T.how, T.hold - 0.3, 0.35), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.how, 0.5, E.outBack)) });
    hud(title, 960, 140, win(t, T.rec, 1e9, 0.6), { ax: -50, ay: 0, scale: lerp(0.95, 1, ramp(t, T.rec, 1.4, E.out)) });
  }
  return { W, frame };
}
