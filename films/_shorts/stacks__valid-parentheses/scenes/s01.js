// s01 "Every bracket closed" (frame 0): close on the canteen laptop (the Stacks film's own prop). Tara stands at the table;
// her line of code, the Stage preset's string {[()]}(), glows over the screen. Tara's question (s01b).
import { camRig } from "./lib.js";
import { setup, hopAt, E, ramp, win, pin, tag, text } from "./stk.js";
import { S, tara } from "./br.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world, cant } = setup(ctx);
  const ta = tara(W);
  const code = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [1.9, 2.0, 4.6], look: [2.9, 1.25, 0.4] },
    { t: 0.1, pos: [2.2, 1.95, 4.1], look: [3.0, 1.3, 0.4], d: c("tara", 8) },
    { t: c("tara", 8) - 0.4, pos: [1.6, 2.0, 4.6], look: [2.6, 1.2, 0.5], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3, laptop: 1, screen: 0.4 + 0.6 * ramp(t, 0.1, 0.6) });
    ta.set({ x: 1.75, z: 0.95, y: hopAt(t, c("tara")), scale: 1.55, face: 1, nameOp: 0 });
    // the line of code: each bracket types in, then the whole line waits on the screen
    const n = Math.min(S.length, Math.floor(ramp(t, 0.15, 1.6, E.linear) * S.length + 0.001));
    text(code, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:8px 30px;box-shadow:0 14px 40px rgba(0,0,0,.18);font-family:'JetBrains Mono',monospace;font-size:96px;font-weight:700;letter-spacing:0.06em;color:${P.ink}">${S.slice(0, n).join("")}<span style="color:${P.coral};opacity:${Math.sin(t * 6) > 0 ? 1 : 0.2}">▏</span></div>`);
    const sc = cant.screen();
    pin(W, code, [sc.x, sc.y + 0.62, sc.z + 0.2], win(t, 0.05, 1e9, 0.25), { refDist: 4.0 });
  }
  return { W, frame };
}
