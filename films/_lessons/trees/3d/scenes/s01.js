// s01 "Call them row by row" (cold open): golden dusk in the forest clearing, lantern-festival night. The crew stands
// under the giant tree; Tara must call them up for the photo row by row (the lesson hook), but each person knows only
// who reports to them, at most two. Strings draw from each person to their reports. The question is left open.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, pill, line, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, crew, card2, mono, cap, moodOf, panel, pin } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  const lan = btree(W, D.lvl_layout, { top: 8.6, dy: 1.5, span: 8.0, z: -3.2, R: 0.42 });
  // the crew stands in the chart's shape on the ground: head at the back, her two helpers, then 20's two helpers
  const spot = [[0, -2.8], [-3.4, -0.6], [2.6, -0.6], [1.2, 1.8], [4.6, 1.8]];
  const people = crew(W, D.lvl_values.filter((v) => v !== null));
  const tara = mkTara(W, { lantern: false });
  const strings = D.lvl_layout.map((n, i) => (n.parent === null ? null : line(W, [[spot[n.parent][0], 0.06, spot[n.parent][1]], [(spot[n.parent][0] + spot[i][0]) / 2, 0.1, (spot[n.parent][1] + spot[i][1]) / 2], [spot[i][0], 0.06, spot[i][1]]], { color: P.amber, r: 0.05 })));
  const mine = line(W, [[-4.6, 0.06, 3.3], [-2.4, 0.1, 0.4], [0, 0.06, -2.6]], { color: P.teal, r: 0.06 });
  const roleP = ["row 1", "row 2", "row 2", "row 3", "row 3"].map((s, i) => pill(W, s, { size: 44, color: i === 0 ? P.coralInk : P.ink2 }));
  const two = pill(W, "≤ 2 each", { size: 48, color: P.amberInk });
  const q = card2(W), title = tag(W, "", { size: 40 });
  const tHead = c("head", 5), tHelp = c("helpers", 6), tTheirs = c("theirs", 7), tNobody = c("nobody", 9), tKnows = c("knows", 11), tTwo = c("two", 13);
  const tTara = c("tara", 16), tHold = c("hold", 21), tLit = c("lit", 23);
  const cam = camRig([
    { t: 0, pos: [2.0, 6.2, 21.0], look: [0.4, 4.4, -1.5] },
    { t: 0.1, pos: [0.6, 5.4, 18.5], look: [0.4, 4.0, -0.6], d: 6 },
    { t: tKnows - 0.3, pos: [0.8, 7.5, 11.5], look: [0.8, 0.3, -0.2], d: 2.4 },
    { t: tTara - 0.5, pos: [-3.4, 3.4, 12.0], look: [-1.8, 1.0, 0.2], d: 2.2 },
    { t: tHold - 0.4, pos: [0, 5.2, 22.5], look: [0, 4.6, -1.5], d: 2.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lk = moodOf(W, 0.1);
    fo.set(t, {});
    lan.set(t, { mode: "lantern", ropes: 1, ropeTop: 11, refDist: 14, labelOp: () => 0, lit: () => (theme === "dark" ? 0.12 : 0) });
    people.forEach((p, i) => {
      const hot = (i === 0 && t >= tHead && t < tNobody) || (i > 0 && t >= tHelp && t < tNobody);
      const talk = i === 0 && t >= tTara ? 0.06 * Math.abs(Math.sin(t * 5)) : 0;
      p.set({ x: spot[i][0], z: spot[i][1], scale: 1.7, face: spot[i][0] > 0.2 ? -1 : 1, fade: 1, refDist: 12, hop: (hot ? 0.12 * Math.abs(Math.sin((t - tHead) * 6)) * (1 - ramp(t, tHead + 1.2, 0.4)) : 0) + talk });
      const k = i === 0 ? win(t, tHead, tNobody, 0.3) : i < 3 ? win(t, tHelp, tNobody, 0.3) : win(t, tTheirs, tNobody, 0.3);
      pin(W, roleP[i], [spot[i][0], 2.25, spot[i][1]], k, { refDist: 12 });
    });
    strings.forEach((s, i) => s && s.draw(ramp(t, tKnows + 0.15 * i, 0.7, E.inOut), 1 - ramp(t, tHold, 0.5)));
    pin(W, two, [3.0, 0.2, 0.6], win(t, tTwo, tHold, 0.3), { refDist: 12 });
    mine.draw(ramp(t, tTara + 0.6, 0.9, E.inOut), 1 - ramp(t, tHold, 0.5));
    tara.set({ x: -4.6, z: 3.3, scale: 1.7, fade: 1, glow: 0.3, refDist: 10, nameOp: win(t, tTara - 0.3, tHold, 0.3), hop: 0.07 * Math.abs(Math.sin(t * 7)) * win(t, tTara, tHold - 0.3, 0.2) });
    q.set(`<div style="font-size:52px;font-weight:650">Call the crew up, ${mono("row by row", P.coralInk, 56)}</div>`, 960, 175, win(t, 1.2, tKnows - 0.3, 0.3), { edge: P.coral });
    text(title, `<div style="text-align:center;background:${panel(W)};padding:22px 56px 26px;border-radius:26px">
      <div style="font-size:34px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">How do you reach every row?</div>
      <div style="font-family:Fraunces,Georgia,serif;font-size:112px;font-weight:600;letter-spacing:-0.02em;color:${P.ink}">Binary Trees</div></div>`);
    hud(title, 960, 640, win(t, tLit, 1e9, 0.6), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, tLit, 1.6, E.out)) });
  }
  return { W, frame: frame_ };
}
