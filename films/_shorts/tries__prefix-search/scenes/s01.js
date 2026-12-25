// s01 "Type car" (frame 0): morning at Arjun's signpost trail (the trace's trie: cat, car, card, dog, in trail mode).
// Tara texts her cousin and types C, A, R on her phone; as the four stored words are named, their word posts' lanterns
// glow; Tara pipes up (s01b).
import { camRig, hud, tag, text } from "./lib.js";
import { setup, world, rig, E, ramp, win, clamp } from "./ac.js";
import { speakHop } from "./cards.js";
import { phoneHtml } from "./world.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const wd = world(W, { seed: 21 }), r = rig(W, wd.T);
  const phone = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-8.6, 2.6, 4.6], look: [-3.6, 1.0, -2.0] },
    { t: 0.1, pos: [-8.0, 3.4, 6.4], look: [-2.6, 0.6, -1.2], d: c("words", 6) },
    { t: c("words", 6) + 0.2, pos: [-7.4, 6.4, 10.6], look: [-0.4, 0.2, -0.2], d: 4.0 },
  ]);
  const WORDS = D.words.map((w) => ["t-" + w, c("w_" + w)]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    wd.set(t, { mood: 0.06, board: 0 });
    const lit = (id) => { const w = WORDS.find(([k]) => k === id); return w ? win(t, w[1] - 0.1, c("q", 1e9) + 0.6, 0.35) : 0; };
    r.set(t, 0, { mode: 0, ptrOp: 0, lit, ringPop: (id) => 0.6 * lit(id) * (WORDS.some(([k]) => k === id) ? 1 : 0), role: () => null, edge: () => "live",
      text: () => null, taraHop: speakHop(t, c("tara")) + speakHop(t, c("c")) * 0.3, refDist: 12 });
    const typed = D.query.slice(0, t >= c("r") ? 3 : t >= c("a") ? 2 : t >= c("c") ? 1 : 0);
    text(phone, phoneHtml(P, typed, [], Math.floor(t * 2) % 2 === 0).replace(/<div[^>]*>To: cousin<\/div>/, ""));
    hud(phone, 1600, 600, ramp(t, 0.2, 0.4, E.out), { ax: -50, ay: -50, scale: 0.86 + 0.04 * clamp(t / 0.6) });
  }
  return { W, frame };
}
