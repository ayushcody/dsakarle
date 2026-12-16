// s01 "Ten stairs to the fort" (hook.question): golden afternoon on the hill fort. Ten sandstone stairs climb the fort wall
// to the gate; Tara hops three real routes (ten 1-steps, five 2-steps, a mix: code/examples.json "show") with the step
// sizes docked at the bottom. Tara asks, Arjun dares her from the gate. The growth (x1.6 per stair, 45 stairs:
// 1,836,311,903 ways) lands on its words, the count of ten stairs stays unanswered. Title card: Dynamic Programming.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, v3 } from "./lib.js";
import { setup, fort, cast, lantern, box, cap, mono, stairX, stairTop, hopPos, N } from "./fort.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const F = fort(W);
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, dark);
  const rule = tag(W, "", { size: 44 }), strip = tag(W, "", { size: 44 }), q = tag(W, "", { size: 44 }), grow = tag(W, "", { size: 44 });
  const title = tag(W, `<div style="text-align:center;background:${dark ? "rgba(18,17,16,.82)" : "rgba(250,250,249,.9)"};border-radius:26px;padding:18px 64px 12px;box-shadow:0 18px 50px rgba(0,0,0,.18)"><div style="font-size:44px;font-weight:600;letter-spacing:0.06em;color:${P.ink2}">solve each small question once</div><div style="font-family:Fraunces,Georgia,serif;font-size:128px;font-weight:600;letter-spacing:-0.02em;color:${P.ink}">Dynamic Programming</div></div>`, { size: 44 });
  const T = { stairs: c("stairs", 3), rule: c("rule", 6), small: c("small", 10), big: c("big", 13), mix: c("mix", 16), tq: c("tq", 20.5), ar: c("ar", 25),
    list: c("list", 29.5), x16: c("x16", 32), b45: c("b45", 37), smart: c("smart", 41), dp: c("dp", 44) };
  // the three routes: each hop takes a fixed time; Tara jumps back to the bottom between routes
  const R = D.show;                                   // [[1 x10], [2 x5], [2,1,1,2,2,1,1]]
  const starts = [T.small, T.big, T.mix];
  const hopD = [0.32, 0.5, 0.42];
  function route(t) {
    // which route is playing, and where Tara stands (a float stair index plus the hop arc)
    let k = -1; for (let i = 0; i < 3; i++) if (t >= starts[i] - 0.25) k = i;
    if (k < 0) return { x: stairX(0), y: stairTop(0) + 0.06, k: -1, n: 0, reset: 1 };
    const r = R[k], u = (t - starts[k]) / hopD[k];
    const n = clamp(Math.floor(u), 0, r.length), frac = n >= r.length ? 0 : clamp(u - n);
    let at = 0; for (let j = 0; j < n; j++) at += r[j];
    if (u < 0) return { x: stairX(0), y: stairTop(0) + 0.06, k, n: 0, reset: clamp(-u * 2) };
    const nx = n < r.length ? at + r[n] : at;
    const p = n < r.length ? hopPos(at, nx, E.inOut(frac)) : { x: stairX(at), y: stairTop(at) + 0.06 };
    return { ...p, k, n, at, reset: 0 };
  }
  const cam = camRig([
    { t: 0, pos: [-3.8, 1.7, 7.6], look: [-2.9, 1.9, 0] },
    { t: 0.05, pos: [-1.6, 2.6, 12.6], look: [-0.9, 2.3, 0], d: 3.2 },
    { t: T.small - 0.6, pos: [0.4, 3.1, 13.6], look: [0.6, 2.4, 0], d: 1.6 },
    { t: T.tq - 0.4, pos: [-2.2, 2.3, 8.8], look: [-2.6, 1.6, 0], d: 1.6 },
    { cut: true, t: T.ar - 0.4, pos: [5.0, 5.4, 7.2], look: [5.6, 4.9, -0.4]},
    { t: T.list - 0.4, pos: [0.6, 3.4, 14.4], look: [0.6, 2.8, 0], d: 2.4 },
    { t: T.dp - 0.6, pos: [0.6, 4.2, 17.4], look: [0.6, 3.6, 0], d: 3 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.35, dusk: 0.1, aperture: 0.0012, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.6 : 0 });
    // the stairs: numbers 1..10 on the faces as plain stair numbers (not counts) while the stairs are introduced
    const vals = [...Array(N + 1)].map((_, i) => (i === 0 ? null : String(i)));
    const show = [...Array(N + 1)].map((_, i) => win(t, T.stairs + i * 0.12, T.tq - 0.3, 0.3));
    F.set(t, { vals, plaqueOp: show, plaquePx: 56, plaqueW: 70, refDist: 13, plaqueColor: vals.map(() => P.ink2), torches: dark ? 1 : 0.15 });
    // Tara on her routes
    const rp = route(t);
    const hopK = rp.k >= 0 && rp.n < R[rp.k].length ? 1 : 0;
    const taFade = rp.k < 0 ? 1 : 1 - 0.85 * rp.reset;
    ta.set({ x: rp.x, y: rp.y, z: 0.15, scale: 1.45, face: 1, refDist: 9, fade: taFade, nameOp: win(t, 0.6, T.small - 0.2, 0.4) + win(t, T.tq - 0.2, T.list, 0.3), hop: t >= T.tq && t < T.tq + 2 ? 0.12 * Math.max(0, Math.sin((t - T.tq) * 7)) : 0 });
    // Arjun at the gate; waves (hops) when he dares her
    const arHop = 0.12 * Math.max(0, Math.sin((t - T.ar) * 6)) * win(t, T.ar, T.ar + 2.4, 0.2);
    ar.set({ x: F.PX + 0.15, y: F.PH, z: 0.1, scale: 1.45, face: -1, refDist: 9, hop: arHop, nameOp: win(t, T.ar - 0.4, T.list, 0.3) });
    // the rule (top) and the steps of the route playing (bottom)
    text(rule, box(P, `<span style="font-size:52px;font-weight:650;color:${P.ink}">every move: ${mono("1", P.teal, 60)} stair or ${mono("2", P.indigo, 60)} stairs</span>`));
    hud(rule, 960, 150, win(t, T.rule, T.tq - 0.3, 0.35), { ax: -50, ay: 0 });
    if (rp.k >= 0) {
      const r = R[rp.k];
      text(strip, box(P, `${cap(["ten small steps", "five big steps", "or mix them"][rp.k], P.ink3, 30)}<div style="margin-top:4px">${r.map((s, j) => `<span style="display:inline-block;min-width:58px;opacity:${j < Math.max(rp.n, 0) + (hopK ? 1 : 0) ? 1 : 0.2}">${mono(s, s === 1 ? P.teal : P.indigo, 64)}</span>`).join("")}</div>`, { pad: "10px 34px" }));
    }
    hud(strip, 960, 880, win(t, T.small - 0.2, T.tq - 0.4, 0.3), { ax: -50, ay: -50 });
    text(q, box(P, `<span style="font-size:60px;font-weight:700;color:${P.ink}">How many different ways up?</span>`, { edge: P.coral, bw: 3 }));
    hud(q, 960, 880, win(t, T.tq, T.list - 0.3, 0.35), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.tq, 0.5, E.outBack)) });
    // the growth: about 1.6 times per stair, and 45 stairs
    const g45 = D.big45.toLocaleString("en-US");
    text(grow, box(P, `<div>${cap("each extra stair", P.ink3, 30)}${mono(`× ${D.ratio}`, P.coralInk, 80)}</div><div style="opacity:${t >= T.b45 ? 1 : 0};margin-top:10px">${cap("45 stairs", P.ink3, 30)}${mono(g45, P.error, 80)}<div style="font-size:44px;color:${P.ink2}">ways</div></div>`, { pad: "14px 44px" }));
    hud(grow, 960, 540, win(t, T.x16, T.dp - 0.4, 0.35), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.x16, 0.5, E.outBack)) });
    hud(title, 960, 140, win(t, T.dp, 1e9, 0.6), { ax: -50, ay: 0, scale: lerp(0.95, 1, ramp(t, T.dp, 1.4, E.out)) });
  }
  return { W, frame };
}
