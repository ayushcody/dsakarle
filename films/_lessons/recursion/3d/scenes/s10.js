// s10 "Spot it": the lesson's examples sorted (recognise.useWhen / notWhen). Reach for recursion: Subsets, Permutations
// ("all of something"), Fibonacci Number ("a smaller copy of itself"). Not this: only a count with repeats -> dynamic
// programming; 100,000 calls deep -> a loop. (Greedy, the third notWhen, is left for the greedy film.)
import { E, ramp, win, lerp, clamp, camRig, tag, hud, text } from "./lib.js";
import { setup, stall, doll, paintOf, lantern, cast, box, cap, CH } from "./fair.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const st = stall(W);
  const dolls = [0, 1, 2, 3].map((k) => doll(W, paintOf(W, k), { solid: k === 3 }));
  const { ta, ar } = cast(W); lantern(ta, true); lantern(ar, true);
  const head = tag(W, "", { size: 44 }), yes = tag(W, "", { size: 44 }), no = tag(W, "", { size: 44 });
  const T = { q: c("q", 1), all: c("all", 4), copy: c("copy", 9), dp: c("dp", 13), loop: c("loop", 23) };
  const cam = camRig([{ t: 0, pos: [0, 2.4, 7.6], look: [0, 1.7, 0] }, { t: 0.2, pos: [0, 2.35, 7.2], look: [0, 1.7, 0], d: 20 }]);
  const card = (s, on, col) => `<div style="margin-top:12px;padding:10px 22px;border-radius:12px;border:2px solid ${on ? col : P.rule};background:${P.raised};font-size:46px;font-weight:650;color:${P.ink};opacity:${on ? 1 : 0};transform:translateY(${on ? 0 : 14}px)">${s}</div>`;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 1, dusk: 1, aperture: 0.002, bloom: 0.45, fillAt: [0, 4, 5] });
    back.set(t, { glow: 0.9 });
    st.set(t, { lamps: 1 });
    dolls.forEach((d, k) => d.set({ x: -0.62 + k * 0.38, y: CH, z: 0.3, s: 0.56 * Math.pow(0.78, k), ry: 0.2 }));
    ta.set({ x: -3.3, z: 1.3, scale: 1.7, face: 1, refDist: 7, nameOp: 0, glow: 0.8 });
    ar.set({ x: 3.3, z: 1.3, scale: 1.8, face: -1, refDist: 7, nameOp: 0, glow: 0.8 });
    text(head, box(P, `<span style="font-size:54px;font-weight:700;color:${P.ink}">all of something, or a smaller copy?</span>`, { edge: P.coral }));
    hud(head, 960, 132, win(t, T.q - 0.2, 1e9, 0.3), { ax: -50, ay: 0 });
    text(yes, box(P, `<div style="font-size:48px;font-weight:700;color:${P.foundInk}">✓ reach for recursion</div>${card("Subsets", t >= T.all + 0.6, P.found)}${card("Permutations", t >= T.all + 1.4, P.found)}${card("Fibonacci Number", t >= T.copy, P.found)}`, { edge: P.found, bw: 3, align: "left", pad: "18px 28px" }));
    text(no, box(P, `<div style="font-size:48px;font-weight:700;color:${P.error}">✕ not this</div>${card(`only a count, with repeats<br>→ <b>dynamic programming</b>`, t >= T.dp, P.error)}${card(`100,000 calls deep → <b>a loop</b>`, t >= T.loop, P.error)}`, { edge: P.error, bw: 3, align: "left", pad: "18px 28px" }));
    hud(yes, 470, 600, win(t, T.all - 0.3, 1e9, 0.3), { ax: -50, ay: -50 });
    hud(no, 1400, 600, win(t, T.dp - 0.3, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
