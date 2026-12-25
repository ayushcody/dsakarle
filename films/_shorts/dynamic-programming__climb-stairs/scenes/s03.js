// s03 "Stair two" (frames 1-3), the one cell at full pace: the i pointer lands on cell 2 (coral) and the two cells it
// reads, dp[1] and dp[0], turn amber with arcs into it (frame 2, the Stage's "Read the two cells you can come from").
// "small step" / "big step" under the two; on "Add them" 2 pops in (frame 3) and the formula reads dp[2] = 1 + 1 = 2.
// Then the camera pulls back to the whole row for "Every cell adds the two cells below it".
import { camRig, tag, hud, pin, pill, text } from "./lib.js";
import { setup, mono, stairX, FACE_Z } from "./fort.js";
import { row, E, ramp, win, clamp, lerp } from "./run.js";
import { fAt, ruleCard, counterCard, line1 } from "./hudkit.js";
import D from "./data.js";

export const formula = (P, fr) => {
  const i = fr.cell ? fr.cell[1] : null, r = fr.rows[0];
  if (fr.at === "look") return `${mono(`dp[${i}]`, P.coralInk, 64)} ${mono("=", P.ink3, 60)} ${mono(r[i - 1], P.amberInk, 72)} ${mono("+", P.ink3, 60)} ${mono(r[i - 2], P.amberInk, 72)} ${mono("=", P.ink3, 60)} ${mono("?", P.coralInk, 72)}`;
  if (fr.at === "fill") return `${mono(`dp[${i}]`, P.coralInk, 64)} ${mono("=", P.ink3, 60)} ${mono(r[i - 1], P.amberInk, 72)} ${mono("+", P.ink3, 60)} ${mono(r[i - 2], P.amberInk, 72)} ${mono("=", P.ink3, 60)} ${mono(r[i], P.ink, 80)}`;
  return "";
};
export const filledCard = (P, fr) => counterCard(P, D.gaugeLabel, String(fr.filled), { of: D.gaugeMax, color: fr.filled === D.gaugeMax ? P.foundInk : P.ink, edge: fr.filled === D.gaugeMax ? P.found : P.rule });

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const R = row(W);
  const rule = tag(W, "", { size: 44 }), cnt = tag(W, "", { size: 44 }), form = tag(W, "", { size: 44 });
  const small = pill(W, "small step", { size: 46, weight: 650, color: P.amberInk, style: `border:3px solid ${P.amber}` });
  const big = pill(W, "big step", { size: 46, weight: 650, color: P.amberInk, style: `border:3px solid ${P.amber}` });
  const T = { f2: c("f2", 1), read: c("read", 2.5), small: c("small", 6), big: c("big", 7.5), f3: c("f3", 9), every: c("every", 12) };
  const KEYS = [[0, 1], [T.f2, 2], [T.f3, 3]];
  const cam = camRig([
    { t: 0, pos: [-0.5, 2.5, 12.8], look: [-0.5, 1.0, 0] },
    { t: 0.1, pos: [-2.6, 2.7, 10.0], look: [-2.8, 1.3, 0], d: 2.4 },
    { t: T.every - 0.2, pos: [-0.5, 2.45, 12.6], look: [-0.5, 1.0, 0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.5, dusk: 0.15, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.6 });
    const { f, since } = fAt(t, KEYS), fr = D.frames[f];
    R.set(t, f, since, { flat: 1, ptrOp: 1 - ramp(t, T.f3 - 0.6, 0.3) });
    text(rule, ruleCard(P, D.anchors[fr.at === "base" ? "base" : fr.at]));
    hud(rule, 960, 110, win(t, 0.2, 1e9, 0.3), { ax: -50 });
    text(cnt, filledCard(P, fr));
    hud(cnt, 1700, 300, win(t, 0.3, 1e9, 0.3), { ax: -50, ay: -50 });
    pin(W, small, [stairX(1) - 0.14, -0.45, FACE_Z + 0.4], win(t, T.small, T.f3, 0.3), { refDist: 9 });
    pin(W, big, [stairX(0), -0.88, FACE_Z + 0.4], win(t, T.big, T.f3, 0.3), { refDist: 9 });
    text(form, line1(P, formula(P, fr), { edge: P.coral }));
    // right of the step pills while they are up (both readable), then to the centre as the camera pulls back
    hud(form, lerp(1400, 960, ramp(t, T.every - 0.2, 1.6, E.inOut)), 930, win(t, T.f3 - 0.6, 1e9, 0.3), { ax: -50, ay: -50 });
    void clamp;
  }
  return { W, frame };
}
