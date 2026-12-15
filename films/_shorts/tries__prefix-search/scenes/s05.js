// s05 "Car and card" (frame 10, the trace's done frame) — the SIGNATURE: dusk. The Stage's picture rises back into
// Arjun's signpost trail while the camera glides down to the trailhead beside Tara; the lanterns light one by one along
// the C, A, R roads (teal), then the car and card posts bloom found-green with their brass rings pulsing; cat and dog
// stay dark (never visited). Tara's phone offers car and card. Result bottom; cost from the Tries template's autocomplete
// note (see code/make_data.py) top; Arjun's line.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, ramp, win, clamp, E } from "./ac.js";
import { line1, mono, speakHop } from "./cards.js";
import { phoneHtml } from "./world.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const wd = world(W, { seed: 21 }), r = rig(W, wd.T);
  const phone = tag(W, "", { size: 40 }), res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const t0 = 0.4, tL = [t0 + 1.4, t0 + 2.0, t0 + 2.6, t0 + 3.2], tB = c("words", t0 + 4.0);
  const cam = camRig([
    { t: 0, pos: [-2.4, 13.0, 12.6], look: [-1.6, 0, 1.4] },
    { t: 0.2, pos: [-8.8, 4.6, 9.8], look: [-0.6, 0.6, -0.6], d: 4.2, e: E.inOut },
    { t: c("cost", 9) - 0.4, pos: [-8.0, 5.4, 11.6], look: [-0.8, 0.5, -0.2], d: 3.0 },
  ]);
  const PATH = D.path, BELOW = D.below;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0.2, 3.5, E.inOut);
    wd.set(t, { mood: 0.4 + 0.32 * dusk, board: 1 - ramp(t, 0.3, 1.6), fire: 0.6 * ramp(t, tB, 1.5) });
    const mode = 1 - ramp(t, 0.3, 2.4, E.inOut);
    const pathK = (id) => { const i = PATH.indexOf(id); return i < 0 ? 0 : ramp(t, tL[i], 0.5); };
    const bloom = (id) => (BELOW.includes(id) ? ramp(t, tB + 0.35 * BELOW.indexOf(id), 0.6, E.outBack) : 0);
    r.set(t, D.frames.length - 1, { mode, ptrOp: 0, refDist: 13,
      role: (id) => (bloom(id) > 0.5 ? "found" : pathK(id) > 0.5 ? "path" : mode < 0.5 && !PATH.includes(id) ? "dim" : D.frames.at(-1).marks[id] === "found" ? "found" : null),
      edge: (id) => (bloom(id) > 0.3 && id === "t-card" ? "found" : pathK(id) > 0.02 ? "path" : mode < 0.5 ? "live" : "live"),
      lit: (id) => Math.max(pathK(id), bloom(id)),
      ringPop: (id) => (BELOW.includes(id) ? 0.9 * Math.sin(Math.PI * clamp((t - tB - 0.35 * BELOW.indexOf(id)) / 0.8)) : 0),
      text: (id) => (id === "t-" ? "•" : null),
      taraHop: speakHop(t, tB, 0.2), arjun: ramp(t, c("arjun", 1e9) - 1.0, 0.6), arjunHop: speakHop(t, c("arjun", 1e9)),
      arjunX: -3.2, arjunZ: -2.2, nameOp: 1, castRef: 11 });
    const chips = D.result.words.map((w, i) => ({ w, k: ramp(t, tB + 0.35 * i, 0.4, E.outBack), hi: false })).filter((q) => q.k > 0.01);
    text(phone, phoneHtml(P, D.query, chips, Math.floor(t * 2) % 2 === 0).replace(/<div[^>]*>To: cousin<\/div>/, ""));
    hud(phone, 1600, 600, win(t, t0 + 1.0, c("cost", 9) - 0.3, 0.4), { ax: -50, ay: -50, scale: 0.86 });
    text(res, line1(P, `${mono(D.result.words.join(" · "), P.foundInk)} <span style="color:${P.ink3};font-size:44px">· ${D.steps} steps · ${D.visits} visits</span>`, { size: 72, edge: P.found, bw: 3 }));
    hud(res, 960, 1010, ramp(t, c("steps", tB + 1.5), 0.4), { ax: -50, ay: -100 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} to reach the prefix <span style="color:${P.ink3}">·</span> then ${mono("1 visit", P.coralInk)} per node below`, { size: 50 }));
    hud(cost, 960, 110, win(t, c("cost", 9) - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
