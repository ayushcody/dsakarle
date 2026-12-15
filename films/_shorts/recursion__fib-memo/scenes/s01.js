// s01 "Asked twice" (frame 0): fair day at the toy stall. Arjun (behind the counter) asks Tara for fib(5); the question
// card fib(5) = fib(4) + fib(3) is on screen from the first second. On "again and again" the camera pulls back and plain
// recursion's call tree grows in call order (data.js 'plain', 15 calls = the trace gauge's 'plain recursion: 15'); every
// repeated question (fib(3), fib(2) asked again) turns error red. Tara's idea (s01b): write each answer down.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, box, mono, cap } from "./fair.js";
import { rig, isRepeat, CAM_RUN, TZ, E, ramp, win, clamp, lerp } from "./memo.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const r = rig(W);
  const q = tag(W, "", { size: 44 }), cnt = tag(W, "", { size: 44 });
  const T = { again: c("again", 6), fifteen: c("fifteen", 8), tara: c("tara", 10) };
  const span = Math.max(2.4, T.fifteen - T.again + 0.2);
  const tP = (j) => T.again + 0.2 + (j / D.plainCalls) * span;
  const cam = camRig([
    { t: 0, pos: [-0.9, 2.3, 7.4], look: [-0.4, 1.4, -1.2] },
    { t: 0.1, pos: [-0.2, 2.5, 8.6], look: [-0.2, 1.5, -1.0], d: Math.max(2.5, T.again - 0.9) },
    { t: T.again - 0.6, pos: CAM_RUN.pos, look: CAM_RUN.look, d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.25, aperture: 0.0012, bloom: 0.4 });
    back.set(t, { glow: 0 });
    const out = ramp(t, T.again - 0.6, 2.4, E.inOut); // the cast steps out to the sides as the tree grows
    r.set(t, 0, {
      plain: (j) => ({ op: ramp(t, tP(j), 0.4, E.out), status: isRepeat(j) && t > tP(j) + 0.2 ? "error" : "pending" }),
      memoOp: 0, kOp: 0,
      taraX: lerp(-1.7, -5.15, out), arjunX: lerp(0.7, 5.15, out), castZ: lerp(0.4, TZ - 0.2, out), castScale: 1.6,
      taraHop: speakHop(t, T.tara), nameOp: win(t, 0.6, 1e9, 0.4),
    });
    text(q, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:12px 36px;box-shadow:0 14px 40px rgba(0,0,0,.16)">${mono("fib(5)", P.coralInk)}<span style="font-size:60px;font-weight:700;color:${P.ink}"> = </span>${mono("fib(4)", P.ink)}<span style="font-size:60px;font-weight:700;color:${P.ink}"> + </span>${mono("fib(3)", P.ink)}</div>`);
    hud(q, 960, 110, win(t, 0.2, 1e9, 0.4), { ax: -50, scale: lerp(0.94, 1, ramp(t, 0.2, 0.5, E.outBack)) });
    const n = D.plain.filter((_, j) => t >= tP(j)).length, all = n === D.plainCalls;
    text(cnt, box(P, `${cap("plain recursion", P.ink3, 30)}${mono(n, all ? P.error : P.ink, 80)} <span style="font-size:44px;color:${P.ink2}">calls</span>`, { edge: all ? P.error : P.rule, pad: "10px 32px" }));
    hud(cnt, 1860, 110, win(t, T.again + 0.2, 1e9, 0.3), { ax: -100 });
  }
  return { W, frame };
}
