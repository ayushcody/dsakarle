// s10 "Dusk" (recap + self-test + your turn): golden dusk in the courtyard, lamps on; the two tool cards come back out of
// the satchel with three recap lines. Self-test on the lesson's picture 4 5 6 7 0 1 2: target 5, mid holds 7 (held
// pause), then the left half lights amber, 5 fits, the right half sinks, 5 is at index 1 (code/examples.json). End card.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { arrRow, satchel, toolCards, lampPost, chip, mono, statCard } from "./home.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 28, fogFar: 130 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Searching");
  const bd = backdrop(W, { clouds: 4, z: -9 });
  const row = arrRow(W, D.shape);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const bag = satchel(W);
  const toolsH = tag(W, "", { size: 40 });
  const lamps = [lampPost(W), lampPost(W), lampPost(W)];
  const recap = tag(W, "", { size: 40 }), tgt = tag(W, "", { size: 40 }), ans = tag(W, "", { size: 40 }), end = tag(W, "", { size: 40 });
  const tSun = c("sun", 0.5), tRaw = c("raw", 3), tSrt = c("srt", 5), tHash = c("hash", 9), tTurn = c("turn", 14), tFive = c("five", 15), tMid = c("mid", 16.5), tPause = c("pause", 20),
    tFour = c("four", 26), tLeft = c("left", 27.5), tFits = c("fits", 30), tKeep = c("keep", 31.5), tYour = c("your", 34), tStage = c("stage", 35.5);
  const TX = row.cellX(0) - 1.2, TZ = 2.6;
  const cam = camRig([
    { t: 0, pos: [TX + 2.2, 2.6, TZ + 6.0], look: [TX + 1.6, 1.1, TZ - 0.6] },
    { t: tTurn - 0.4, pos: [0, 4.4, 13.0], look: [0, 0.7, 0.9], d: 1.8 },
    { t: tFour - 0.3, pos: [-0.6, 4.3, 13.2], look: [-0.6, 0.7, 0.8], d: 1.8 },
    { t: tYour - 0.3, pos: [0, 5.0, 15.0], look: [0, 1.0, 0.4], d: 2.4 },
  ]);
  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = 0.55 + 0.45 * ramp(t, 0, 6);
    W.mood({ sun: dusk, aperture: 0.0006, bloom: 0.45 });
    bd.set(t, { cloudFade: 0.7, glow: dusk });
    [-7.5, 0.2, 7.5].forEach((x, i) => lamps[i].set({ x, z: -2.6, k: ramp(t, 1 + i * 0.6, 1.5) }));
    tara.set({ x: TX, z: TZ, face: 1, fade: 1, refDist: 8, nameOp: Math.max(win(t, 0.3, tRaw, 0.3), win(t, tTurn - 0.3, tMid + 1, 0.3)) });
    arjun.set({ x: row.cellX(6) + 1.2, z: TZ, face: -1, fade: 1, refDist: 8, nameOp: 0 });
    const mouth = bag.mouth();
    bag.set({ x: TX - 0.7, z: TZ - 0.3, s: 0.55, open: win(t, tSun, tHash + 1, 0.3) });
    // the two tool cards come back out of the satchel (docked left, beside Tara)
    const tl = (i, k, s) => `<div style="opacity:${k.toFixed(2)};transform:translateY(${((1 - k) * 40).toFixed(0)}px);margin:10px 0;background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:8px 26px;font-size:46px;font-weight:650;color:${P.ink}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:12px">${i}</span>${s}</div>`;
    text(toolsH, `${tl(1, ramp(t, tSun + 0.4, 0.6, E.outBack), "Jump to any box")}${tl(2, ramp(t, tSun + 0.9, 0.6, E.outBack), "Halve a sorted list")}`);
    hud(toolsH, 90, 160, 1 - ramp(t, tTurn - 0.6, 0.4), { ax: 0, ay: 0 });
    // recap: three lines, docked top
    const ln = (k, s) => `<div style="opacity:${ramp(t, k, 0.4).toFixed(2)}">${s}</div>`;
    text(recap, chip(P, `${ln(tRaw, `raw → <span style="color:${P.error}">scan it</span>`)}${ln(tSrt, `sorted, even rotated → <span style="color:${P.amberInk}">halve it</span>`)}${ln(tHash, `hashed → <span style="color:${P.foundInk}">jump to it</span>`)}`, { size: 50 }).replace("white-space:nowrap", "white-space:nowrap;line-height:1.3;text-align:left"));
    hud(recap, 1420, 110, win(t, tRaw - 0.3, tTurn - 0.4, 0.4), { ax: -50, ay: 0 });

    // self-test
    const tested = t >= tTurn - 0.3, answered = t >= tFour;
    const roles = D.shape.map(() => null);
    if (t >= tMid) roles[D.stMid] = "focus";
    if (t >= tKeep) for (let i = D.stMid + 1; i < D.shape.length; i++) roles[i] = "discarded";
    if (t >= tKeep + 1.0) { roles[D.stMid] = "discarded"; roles[D.stIndex] = "found"; for (let i = 0; i < D.stMid; i++) if (i !== D.stIndex) roles[i] = "discarded"; }
    row.set(t, { roles, fade: 1, rise: D.shape.map((_, i) => ramp(t, tTurn - 0.3 + 0.06 * i, 0.6, E.outBack)), lo: t >= tMid && t < tKeep + 1 ? D.lo : null, hi: t >= tMid && t < tKeep ? D.hi : null, mid: t >= tMid && t < tKeep + 1 ? D.stMid : null,
      sorted: t >= tLeft && t < tKeep + 1 ? [D.lo, D.stMid] : null, sortedK: ramp(t, tLeft, 0.5), sinkK: 1, refDist: 11 });
    text(tgt, chip(P, t < tPause ? `target ${mono(D.stT)} · mid holds ${mono(D.shape[D.stMid])}` : `Pause. Which half do you keep?`, { size: 50, edge: t >= tPause ? P.coral : P.rule, color: t >= tPause ? P.coralInk : P.ink }));
    hud(tgt, 960, 120, win(t, tFive, tFour, 0.3), { ax: -50, ay: 0 });
    const A = t >= tKeep + 1 ? `<span style="color:${P.foundInk}">${D.stT} is at index ${D.stIndex}</span>` : t >= tFits ? `${mono(`${D.shape[D.lo]} ≤ ${D.stT} < ${D.shape[D.stMid]}`)} → keep the left half` : `${mono(`${D.shape[D.lo]} ≤ ${D.shape[D.stMid]}`)} → <span style="color:${P.amberInk}">left half in order</span>`;
    text(ans, chip(P, A, { size: 50 }));
    hud(ans, 960, 120, win(t, tFour, tYour - 0.3, 0.3), { ax: -50, ay: 0 });
    // end card
    text(end, `<div style="text-align:center;background:${P.raised};border:3px solid ${P.coral};border-radius:24px;padding:26px 60px;box-shadow:0 24px 70px rgba(0,0,0,.25)"><div style="font-size:36px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${P.ink3}">your turn</div><div style="font-family:Fraunces,Georgia,serif;font-size:84px;font-weight:600;color:${P.ink}">Step through it yourself</div><div style="margin-top:10px;font-size:48px;font-weight:650;color:${P.coralInk}">▶ Stage: Search a rotated array</div></div>`);
    hud(end, 960, 440, win(t, tYour, 1e9, 0.5), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, tYour, 1.5, E.out)) });
  }
  return { W, frame: frame_ };
}
