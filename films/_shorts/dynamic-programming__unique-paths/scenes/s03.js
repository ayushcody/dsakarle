// s03 "One stone" (frames 1-3), the one cell at full pace: stone (1, 1) turns coral and the two stones it reads, the
// one above (0, 1) and the one to its left (1, 0), turn amber with arcs into it (frame 2, the Stage's "Read the cell
// above and the cell to the left"); 'above' / 'left' pills; on "One plus one" 2 pops in (frame 3) and the formula reads
// dp[1][1] = 1 + 1 = 2.
import { camRig, tag, hud, pin, pill, text } from "./lib.js";
import { setup, mono, ctX, ctZ } from "./fort.js";
import { grid, E, ramp, win } from "./run.js";
import { fAt, ruleCard, counterCard, line1 } from "./hudkit.js";
import D from "./data.js";

export const formula = (P, fr) => {
  const [r, c] = fr.cell ?? [0, 0], R = fr.rows, up = R[r - 1]?.[c], left = R[r]?.[c - 1];
  const lhs = mono(`dp[${r}][${c}]`, P.coralInk, 60);
  if (fr.at === "look") return `${lhs} ${mono("=", P.ink3, 56)} ${mono(up, P.amberInk, 72)} ${mono("+", P.ink3, 56)} ${mono(left, P.amberInk, 72)} ${mono("=", P.ink3, 56)} ${mono("?", P.coralInk, 72)}`;
  if (fr.at === "fill") return `${lhs} ${mono("=", P.ink3, 56)} ${mono(up, P.amberInk, 72)} ${mono("+", P.ink3, 56)} ${mono(left, P.amberInk, 72)} ${mono("=", P.ink3, 56)} ${mono(R[r][c], P.ink, 80)}`;
  return "";
};
export const filledCard = (P, fr) => counterCard(P, D.gaugeLabel, String(fr.filled), { of: D.gaugeMax, color: fr.filled === D.gaugeMax ? P.foundInk : P.ink, edge: fr.filled === D.gaugeMax ? P.found : P.rule });

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const G = grid(W);
  const rule = tag(W, "", { size: 44 }), cnt = tag(W, "", { size: 44 }), form = tag(W, "", { size: 44 });
  const ab = pill(W, "above", { size: 46, weight: 650, color: P.amberInk, style: `border:3px solid ${P.amber}` }), lf = pill(W, "left", { size: 46, weight: 650, color: P.amberInk, style: `border:3px solid ${P.amber}` });
  const T = { f2: c("f2", 1), above: c("above", 3), left: c("left", 4), read: c("read", 6), f3: c("f3", 9) };
  const KEYS = [[0, 1], [T.f2, 2], [T.f3, 3]];
  const cam = camRig([
    { t: 0, pos: [0.2, 10.6, 8.4], look: [0.2, 0, -0.9] },
    { t: 0.1, pos: [ctX(0.5), 6.2, ctZ(1) + 5.0], look: [ctX(0.5), 0, ctZ(0.55)], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.55, dusk: 0.25, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.6 });
    const { f, since } = fAt(t, KEYS), fr = D.frames[f];
    G.set(t, f, since, { refDist: 8.5 });
    text(rule, ruleCard(P, D.anchors[fr.at]));
    hud(rule, 960, 110, win(t, 0.2, 1e9, 0.3), { ax: -50 });
    text(cnt, filledCard(P, fr));
    void cnt; // the close shot keeps the top right for the stones; the counter returns in s04
    // both pills lie on the stone they name: 'above' on cell (0, 1), 'left' on cell (1, 0), under its value, clear of the arcs
    pin(W, ab, [ctX(1) + 0.56, 0.3, ctZ(0) + 0.56], win(t, T.above, T.f3 + 0.6, 0.3), { refDist: 8.5 });
    pin(W, lf, [ctX(0) - 0.2, 0.3, ctZ(1) + 0.6], win(t, T.left, T.f3 + 0.6, 0.3), { refDist: 8.5 });
    text(form, line1(P, formula(P, fr), { edge: P.coral }));
    hud(form, 1500, 930, win(t, T.read, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
