// s11 "Recap and your turn": night falls; the train's headlamp sweeps in and it pulls in at last. Three recap lines and
// Tara's two tool cards. Self-test (conceptQuiz): a thousand sorted numbers, at most how many looks? Held pause, then
// 1000 → 500 → 250 → 125 → 63 → 32 → 16 → 8 → 4 → 2 → 1: ten halvings, 2^10 = 1,024 (code/examples.json selftest).
// End card: "Your turn", handing over to the Stage's Find a value track.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, train, card2, mono, cap, ring, moodOf, PY } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W), tr = train(W);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const recap = card2(W), tools = card2(W), test = card2(W), chain = card2(W), endc = card2(W);
  const tTest = c("test", 22), tPause = c("pause", 27), tPauseEnd = c("pauseEnd", 29), tAns = c("ans", 32), tTurn = c("turn", 42);
  const cam = camRig([
    { t: 0, pos: [6, 2.6, 11.5], look: [0, 1.6, -2.5] },
    { t: 0.3, pos: [2.5, 3.0, 12.5], look: [0, 1.8, -1.5], d: 5 },
    { t: tTest - 0.6, pos: [0, 2.2, 8.4], look: [-0.6, 1.3, 1.4], d: 2.0 },
    { t: tAns - 0.3, pos: [0, 3.0, 12], look: [0, 2.0, 0], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 1.0, { bloom: 0.55 });
    st.set(t, { board: { big: "", top: t < c("pulls", 2) + 2.5 ? "VALLEY EXPRESS · ARRIVING" : "VALLEY EXPRESS · ARRIVED" }, lantern: lan });
    // the train pulls in from the right and stops with the locomotive by the board
    tr.set({ x: lerp(34, 2.0, ramp(t, 0.0, 6.5, E.out)), z: -3.9, lamp: 1 });
    tara.set({ x: -1.4, z: 1.8, scale: 1.5, fade: 1, glow: 0.6, refDist: 9, nameOp: win(t, tTest - 0.3, tPause, 0.3), hop: 0.07 * Math.abs(Math.sin(t * 7)) * win(t, tTest, tPause - 0.2, 0.2) });
    arjun.set({ x: 1.4, z: 1.8, face: -1, scale: 1.5, fade: 1, glow: 0.6, refDist: 9, nameOp: 0 });
    // recap: three lines (top), the two tool cards (left)
    const lines = [["l1", "Look at the middle."], ["l2", "Sorted order: drop the half that can't hold it."], ["l3", `Repeat: ${mono("100", P.coralInk, 46)} → 7 looks, ${mono("1,000,000", P.coralInk, 46)} → 20`]];
    recap.set(lines.map(([k, s], i) => `<div style="font-size:46px;font-weight:650;text-align:left;padding:6px 0;opacity:${ramp(t, c(k, 5 + 3 * i), 0.4).toFixed(2)}">${mono(String(i + 1), P.coral, 46)}&nbsp; ${s}</div>`).join(""),
      960, 130, win(t, c("l1", 5) - 0.2, tTest - 0.5, 0.4), { pad: "18px 40px", ay: 0 });
    tools.set(`${cap("Tara's satchel", P.ink3, 28)}<div style="font-size:44px;font-weight:650;text-align:left;margin-top:6px">${mono("1", P.coral, 44)} Array</div><div style="font-size:44px;font-weight:650;text-align:left">${mono("2", P.coral, 44)} Sorted</div>`,
      70, 880, win(t, c("learned", 4), tTest - 0.5, 0.3), { ax: 0, ay: -50, edge: P.amber, pad: "14px 30px" });
    // self-test with a held pause, then the halving chain
    const answered = t >= tAns, hold = clamp((t - tPauseEnd) / Math.max(0.5, tAns - tPauseEnd));
    test.set(`<div style="font-size:52px;font-weight:700">${t >= tPause && !answered ? ring(P, hold) : ""}${mono("1,000", P.coralInk, 60)} sorted numbers. At most how many looks?</div>`,
      960, 165, win(t, tTest, tTurn - 0.3, 0.3), { edge: answered ? P.found : P.coral });
    const n = D.selftest.length, per = Math.max(0.28, (c("power", tAns + 6) - tAns - 0.5) / n);
    chain.set(`<div style="font-size:50px;white-space:nowrap">${D.selftest.map((v, i) => `<span style="opacity:${(0.2 + 0.8 * ramp(t, tAns + 0.3 + i * per, 0.25)).toFixed(2)}">${mono(v.toLocaleString("en-US"), i === n - 1 ? P.foundInk : P.ink, 52)}</span>`).join(`<span style="color:${P.ink3};font-size:38px"> → </span>`)}</div>` +
      `<div style="font-size:54px;font-weight:700;color:${P.foundInk};margin-top:6px">${mono("10", P.foundInk, 64)} looks <span style="color:${P.ink2};font-size:46px;font-weight:600;opacity:${ramp(t, c("power", tAns + 6), 0.4).toFixed(2)}">· 2${"<sup>10</sup>"} = 1,024</span></div>`,
      960, 880, win(t, tAns, tTurn - 0.3, 0.3), { edge: P.found, pad: "18px 30px" });
    endc.set(`<div style="font-family:Fraunces,Georgia,serif;font-size:104px;font-weight:600;color:${P.ink};line-height:1.05">Your turn</div>
      <div style="font-size:46px;color:${P.ink2};margin:10px 0 22px">Step through it yourself</div>
      <div style="display:inline-block;padding:16px 40px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">▶ Find a value</div>`,
      960, 540, win(t, tTurn, 1e9, 0.5), { pad: "40px 80px", scale: lerp(0.94, 1, ramp(t, tTurn, 0.7, E.outBack)) });
  }
  return { W, frame: frame_ };
}
