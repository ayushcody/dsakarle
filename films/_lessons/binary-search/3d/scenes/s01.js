// s01 "Guess my number" (cold open): late afternoon at the valley station; the evening train is late. Arjun's game:
// a number from 1 to 100, yes/no questions only (lesson hook). Tara's slow way (1? 2? 3?) flips the board; up to 100.
// The question is left open under the title.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, card2, mono, cap, moodOf, PY } from "./world.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const q = card2(W), count = card2(W), title = tag(W, "", { size: 40 });
  const tNum = c("num", 5), tArj = c("arj", 12), tSlow = c("slow", 18), tTitle = c("faster", 27);
  const cam = camRig([
    { t: 0, pos: [5.5, 4.2, 15.5], look: [0, 2.6, -1.4] },
    { t: 0.2, pos: [3.2, 3.2, 12.0], look: [0, 2.6, -1.4], d: 5 },
    { t: tArj - 0.4, pos: [1.2, 2.5, 6.4], look: [0.5, 0.85, 1.5], d: 2.2 },
    { t: tSlow - 0.4, pos: [-1.0, 2.2, 8.2], look: [-0.6, 2.0, 0.4], d: 2.2 },
    { t: tTitle - 0.6, pos: [0, 3.0, 12.5], look: [0, 2.7, -1.4], d: 2.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.25, { aperture: 0.0016 });
    // the board: the late train, then Arjun's range, then Tara's one-by-one guesses
    const slowN = t >= tSlow ? Math.min(3, 1 + Math.floor((t - tSlow) / 0.7)) : 0;
    let board = { top: "18:40  VALLEY EXPRESS", big: t < 0.6 ? "18:40" : "LATE", bigColor: "#F2B84B" };
    if (t >= tNum) board = { top: "GUESS MY NUMBER", big: "1 – 100", bigColor: "#F2B84B" };
    if (slowN > 0 && t < tTitle - 0.5) board = { top: "TARA ASKS", big: `${slowN} ?`, bigColor: "#F2B84B" };
    if (t >= tTitle - 0.5) board = { top: "GUESS MY NUMBER", big: "1 – 100", bigColor: "#F2B84B" };
    st.set(t, { board, lantern: lan });
    const talkA = win(t, tArj, tSlow - 0.3, 0.2), talkT = win(t, tSlow, c("itCould", 24) - 0.3, 0.2);
    arjun.set({ x: 1.7, z: 1.4, face: -1, scale: 1.6, fade: 1, glow: 0.3, refDist: 9, nameOp: win(t, 1.0, tTitle - 0.5, 0.3), hop: 0.06 * Math.abs(Math.sin(t * 7)) * talkA });
    tara.set({ x: -0.6, z: 1.6, scale: 1.6, fade: 1, glow: 0.3, refDist: 9, nameOp: win(t, 1.0, tTitle - 0.5, 0.3), hop: 0.06 * Math.abs(Math.sin(t * 7.5)) * talkT });
    // the rules (top), then the question
    const yes = `<span style="display:inline-block;margin-left:18px;padding:4px 22px;border-radius:12px;background:${P.found};color:#fff;font-size:44px">yes</span><span style="display:inline-block;margin-left:12px;padding:4px 22px;border-radius:12px;background:${P.error};color:#fff;font-size:44px">no</span>`;
    q.set(t < tArj ? `<div style="font-size:52px;font-weight:650">A number from ${mono("1", P.ink, 60)} to ${mono("100", P.ink, 60)}</div>`
      : `<div style="font-size:52px;font-weight:650">Is it more than ${mono("50", P.coralInk, 60)}?${yes}</div>`,
      960, 175, win(t, tNum, tSlow - 0.3, 0.3), { edge: t < tArj ? P.rule : P.coral });
    // the slow way: a question counter that runs away to 100
    const run = ramp(t, tSlow + 2.4, 2.2, E.in), n = slowN === 0 ? 0 : slowN < 3 ? slowN : Math.round(lerp(3, 100, run));
    count.set(`${cap("questions, one by one", P.ink3)}${mono(String(n), n >= 100 ? P.error : P.ink, 96)}${n >= 100 ? `<div style="font-size:44px;font-weight:650;color:${P.error}">if it's 100</div>` : ""}`,
      1680, 330, win(t, tSlow, tTitle - 0.5, 0.3), { edge: n >= 100 ? P.error : P.rule });
    text(title, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.72)" : "rgba(250,250,249,.82)"};padding:22px 56px 26px;border-radius:26px">
      <div style="font-size:34px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">How few questions?</div>
      <div style="font-family:Fraunces,Georgia,serif;font-size:112px;font-weight:600;letter-spacing:-0.02em;color:${P.ink}">Binary Search</div></div>`);
    hud(title, 960, 905, win(t, tTitle, 1e9, 0.6), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, tTitle, 1.6, E.out)) });
  }
  return { W, frame: frame_ };
}
