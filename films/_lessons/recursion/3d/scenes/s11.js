// s11 "Your turn": recap (three lines) with the Stacks tool card back from the satchel; the self-test from the trace:
// fact(4), how tall does the stack get? Held through the pause (gap 2.2 s); then four notes pile up (fact(4) .. fact(1),
// the trace's frame 6 stack) and come off one by one: 4 (the factorial gauge's maximum). End card on the Factorial track.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, text } from "./lib.js";
import { setup, stall, doll, paintOf, lantern, cast, box, cap, mono, note, satchel, toolCard, CH } from "./fair.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const st = stall(W);
  const { ta, ar } = cast(W); lantern(ta, true); lantern(ar, true);
  const bag = satchel(W);
  const ST = D.selfTest.stack;                         // ["fact(4)", "fact(3)", "fact(2)", "fact(1)"]
  const NX = 0.9, NZ = 0.2;
  const notes = ST.map((l) => note(W, l, { w: 1.9, h: 0.34, d: 0.8, size: 48 }));
  const recap = tag(W, "", { size: 44 }), q = tag(W, "", { size: 44 }), ans = tag(W, "", { size: 44 }), card = toolCard(W);
  const end = tag(W, `<div style="text-align:center;background:${P.raised};border-radius:24px;padding:26px 70px;box-shadow:0 18px 50px rgba(0,0,0,.2)"><div style="font-size:96px;font-weight:700;color:${P.coralInk};letter-spacing:-0.02em">Step through it yourself</div><div style="font-size:44px;color:${P.ink2};margin-top:6px">on the <span style="border:2px solid ${P.coral};border-radius:999px;padding:2px 18px;color:${P.ink};font-weight:650">Factorial: the call stack</span> track</div></div>`, { size: 44 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 44 });

  const T = { rec: c("rec", 1), l1: c("l1", 3), l2: c("l2", 7), l3: c("l3", 9.5), tr: c("tr", 15), pause: c("pause", 20), four: c("four", 25), all: c("all", 26), off: c("off", 29), end: c("end", 32) };
  const cam = camRig([
    { t: 0, pos: [-0.6, 2.2, 6.6], look: [-0.6, 1.5, 0.6] },
    { t: T.tr - 0.5, pos: [0.5, 2.1, 6.6], look: [0.4, 1.6, 0.3], d: 1.8 },
    { t: T.end - 0.4, pos: [0.2, 2.9, 9.0], look: [0.2, 2.0, 0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 1, dusk: 1, aperture: 0.0022, bloom: 0.45, fillAt: [0, 4, 5] });
    back.set(t, { glow: 0.95 });
    st.set(t, { lamps: 1 });
    ta.set({ x: -1.9, z: 1.3, scale: 1.7, face: 1, refDist: 6, nameOp: win(t, T.tr - 1, T.end, 0.4), glow: 0.8, hop: 0.1 * Math.max(0, Math.sin((t - T.tr) * 7)) * win(t, T.tr, T.tr + 2, 0.2) });
    ar.set({ x: 3.0, y: 0.45, z: -0.9, scale: 1.8, face: -1, refDist: 6, nameOp: 0, glow: 0.8 });
    bag.set({ x: -1.62, y: 0.62, z: 1.5, scale: 1.7, open: win(t, T.rec, T.l1 + 1.2, 0.4) });
    // the self-test: notes pile up after the pause (fact(4) at the bottom), then come off one by one
    notes.forEach((n, i) => {
      const k = ramp(t, T.all + i * 0.55, 0.45, E.outBack), off = ramp(t, T.off + (3 - i) * 0.5, 0.5, E.inOut);
      n.set({ x: NX + off * 1.4, y: CH + i * 0.37 + (1 - k) * 0.6 + off * 0.5, z: NZ, rz: -off * 0.5, fade: clamp(k * 1.4) * (1 - ramp(t, T.off + (3 - i) * 0.5 + 0.35, 0.3)) * (1 - ramp(t, T.end - 0.3, 0.3)), strip: i === 3 ? P.coral : P.ink3, refDist: 6 });
    });
    // recap (top left), the tool card comes back out of the satchel beside it
    const lines = [["A recursive function solves one small step", T.l1], ["and calls itself on something smaller.", T.l1 + 1.4], ["The base case makes it stop.", T.l2], ["Waiting calls sit on the call stack.", T.l3]];
    text(recap, box(P, lines.map(([s, k], i) => `<div style="font-size:48px;font-weight:650;color:${i === 2 ? P.foundInk : P.ink};opacity:${t >= k ? 1 : 0};margin:4px 0">${s}</div>`).join(""), { align: "left", pad: "16px 36px" }));
    hud(recap, 80, 130, win(t, T.l1 - 0.2, T.tr - 0.3, 0.3), { ax: 0, ay: 0 });
    hud(card, 1480, 700, win(t, T.rec + 0.6, T.tr - 0.3, 0.4), { ax: -50, ay: -50, scale: lerp(0.3, 1, ramp(t, T.rec + 0.6, 0.8, E.outBack)) });
    // the question, held through the pause, then the answer
    text(q, box(P, `${cap("self-test", P.ink3, 30)}<div style="font-size:54px;font-weight:700;color:${P.ink}">${mono("fact(4)", P.coralInk, 60)}: how tall does the stack get?</div>`, { edge: P.coral, bw: 3 }));
    hud(q, 960, 132, win(t, T.tr, T.end - 0.4, 0.3), { ax: -50, ay: 0 });
    text(ans, box(P, `${cap("answer", P.ink3, 30)}${mono(D.selfTest.answer, P.foundInk, 110)}<div style="font-size:44px;color:${P.ink2}">notes</div>`, { edge: P.found, bw: 3, pad: "10px 44px" }));
    hud(ans, 1600, 560, win(t, T.four, T.end - 0.4, 0.3), { ax: -50, ay: -50, scale: lerp(0.9, 1, ramp(t, T.four, 0.4, E.outBack)) });
    hud(end, 960, 520, win(t, T.end, 1e9, 0.5), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, T.end, 1.2, E.out)) });
    hud(mark, 1840, 1030, win(t, T.end + 0.4, 1e9, 0.5), { ax: -100, ay: -100 });
  }
  return { W, frame };
}
