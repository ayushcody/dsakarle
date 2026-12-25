// s05 "Three edits" (frame 32), the SIGNATURE: the corner says 3 (32, found-green). On "Follow the cheapest path back" the
// path (code/examples.json, walked back from the corner) lights found-green cell by cell on the board; the camera
// descends to the sign in front of it, and on each spoken edit its cell flashes coral and the sign is re-carved: block h
// turns over to r (replace), block r sinks (delete), block e sinks (delete); the three left slide together, found-green:
// ros. Tara reads it. Cost card: 15 letter pairs (examples.json), one cell each; time and space from the lesson template.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, rig, hudRun, fposAt, ramp, win, lerp, clamp, E, mono, line1 } from "./table.js";
import { WIDE } from "./s02.js";
import { sign, SIGN } from "./sign.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

const STEPS = D.ex.steps.filter((s) => s.op !== "keep");
/** the edits on the sign's blocks (block = the letter of a the edit's cell row stands on), at the given start times */
export const EDITS = (times) => STEPS.map((s, n) => ({ k: s.cell[0] - 1, op: s.op, to: s.to, t: times[n] }));
export default function create(ctx) {
  const { W, P, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), h = hudRun(W), sg = sign(W);
  const word = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const ET = [c("e1"), c("e2"), c("e3")], settle = c("e3") + 1.0;
  const path = D.ex.path, back = [...path].reverse();
  const low = { pos: [0, 3.0, SIGN.z + 12.6], look: [0, 1.95, SIGN.z - 3.5] };
  const cam = camRig([
    { t: 0, ...WIDE },
    { t: c("sign", 5) - 1.2, ...low, d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.48, dusk: 0.2, torches: 0 });
    const fp = fposAt(t, [[0, 31], [c("f32"), 32]], 0.5);
    const lightK = (r0, c0) => { const i = back.findIndex(([a, b]) => a === r0 && b === c0); return i < 0 ? 0 : ramp(t, c("back") + i * 0.3, 0.3); };
    const flash = (r0, c0) => { const n = STEPS.findIndex((s) => s.cell[0] === r0 && s.cell[1] === c0); return n < 0 ? 0 : Math.sin(Math.PI * clamp((t - ET[n]) / 1.0)); };
    r.set(t, fp, { refDist: 14,
      tint: (r0, c0) => { const fl = flash(r0, c0); if (fl > 0.02) return { col: P.coral, k: fl, ink: P.coralInk }; const k = lightK(r0, c0); return k > 0 ? { col: P.found, k, ink: P.foundInk } : null; },
      ta: { x: -2.9, z: SIGN.z - 0.4, face: 1, hop: speakHop(t, c("tara")), refDist: 9, fade: ramp(t, c("sign") - 1.2, 0.8) }, ar: { x: 2.9, z: SIGN.z - 0.4, face: -1, refDist: 9, fade: ramp(t, c("sign") - 1.2, 0.8) } });
    sg.set(t, { edits: EDITS(ET), settle, green: ramp(t, settle + 0.6, 0.6), refDist: 9 });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f32") - 0.3, c("sign") - 1.0, 0.3), cntOp: win(t, 0, c("sign") - 1.0, 0.3) });
    // the word on the sign, under each edit's name
    let n = -1; ET.forEach((t0, i) => { if (t >= t0 + 0.45) n = i; });
    const w = n < 0 ? D.ex.words[0] : STEPS[n].word, done = n === STEPS.length - 1 && t >= settle;
    const lab = n < 0 ? "" : STEPS[n].op === "replace" ? `replace ${mono(STEPS[n].from, P.teal)} → ${mono(STEPS[n].to, P.indigo)}` : `delete ${mono(STEPS[n].from, P.teal)}`;
    text(word, line1(P, `${lab && !done ? `<span style="color:${STEPS[n].op === "delete" ? P.error : P.coralInk}">${lab}</span><span style="color:${P.ink3}">&nbsp;·&nbsp;</span>` : ""}${mono(w, done ? P.foundInk : P.ink)}${done ? `<span style="color:${P.ink3}">&nbsp;·&nbsp;</span>${mono(D.result, P.foundInk)} edits` : ""}`, { size: 56, edge: done ? P.found : P.rule, bw: 3 }));
    hud(word, 960, 1012, win(t, c("e1") - 0.4, 1e9, 0.35), { ax: -50, ay: -100 });
    text(cost, line1(P, `${mono(D.ex.pairs, P.ink)} letter pairs <span style="color:${P.ink3}">→</span> ${mono(D.ex.pairs, P.ink)} cells<span style="color:${P.ink3}">&nbsp;·&nbsp;</span>time ${mono(D.time, P.coralInk)}<span style="color:${P.ink3}">&nbsp;·&nbsp;</span>space ${mono(D.space, P.coralInk)}`, { size: 48 }));
    hud(cost, 960, 118, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
