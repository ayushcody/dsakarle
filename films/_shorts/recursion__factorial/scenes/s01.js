// s01 "Ask a smaller call" (frame 0): fair day at Arjun's toy stall. The camera opens on the painted dolls on the
// counter and pulls back to Tara and Arjun. On "fact of four" the card fact(4) = 4 × 3 × 2 × 1 rises; on "ask a smaller
// call" it turns into fact(4) = 4 × fact(3). Tara asks which call finishes first (s01b).
import { camRig, tag, hud, text } from "./lib.js";
import { setup, world, rig, hudRun, E, ramp, win, mono, N } from "./fct.js";
import { line1, speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W);
  const eq = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-1.5, 1.5, -1.2], look: [-1.9, 1.2, -3.5] },
    { t: 0.1, pos: [-1.3, 1.55, -0.6], look: [-1.7, 1.22, -3.5], d: 1.6 },
    { t: 1.6, pos: [0.0, 1.9, 9.8], look: [0.0, 1.3, 0.4], d: Math.max(5.2, c("four", 3) + 1.2 - 1.6) },
    { t: c("tara", 10) - 0.8, pos: [-1.6, 1.6, 6.4], look: [-3.0, 1.0, 0.4], d: 2.4 },
  ]);
  const prod = [...Array(N)].map((_, i) => N - i).join(" × ");
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.15 });
    r.set(t, 0, { treeOp: 0, stackOp: 0, cast: 1, nameOp: win(t, c("four") - 0.5, 1e9, 0.4), taraHop: speakHop(t, c("tara", 1e9)) });
    const smaller = t >= c("trick");
    const html = smaller
      ? `${mono(`fact(${N})`, P.coralInk)} = ${mono(`${N} ×`, P.ink)} ${mono(`fact(${N - 1})`, P.coralInk)}`
      : `${mono(`fact(${N})`, P.coralInk)} = ${mono(prod, P.ink)}`;
    text(eq, line1(P, html, { size: 64, edge: smaller ? P.coral : P.rule, bw: 3 }));
    hud(eq, 960, 1010, win(t, c("four") + 0.2, 1e9, 0.4), { ax: -50, ay: -100, scale: 1 + 0.04 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - c("trick")) / 0.4))) });
  }
  return { W, frame };
}
