// s05 "The long wait" (frames 18-25), the SIGNATURE: 76 (day 6) arrives; the camera glides up and round. Day 5 drops
// into its answer cell (1), then day 2 (4): a found-green arc leaps from day 2 to day 6 over the dip, "4 days" (the
// trace's answer[2]). 76 is pushed; 73 is compared, pushed, and waits; done: days 6 and 7 stay 0, and the answer row lights
// in a green wave. The cost card (the lesson's worked example: O(n) time, O(n) space).
import { camRig, line } from "./lib.js";
import { setup, fposAt, keysFor, frameAt, costCard, E, win, ramp, tag, hud, text, pin, pill, F, clamp } from "./stk.js";
import { rigOf, rowsOf, tara, arjun, hudOf, arjunX, TARA, ZR, ZA, BEHIND, X } from "./ng.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), rows = rowsOf(W), ta = tara(W), ar = arjun(W), H = hudOf(W);
  const cost = tag(W, "", { size: 40 });
  const wait = F[21].arrays[1].cells[2];                      // 4
  const arc = line(W, [[X(2), 1.0, ZR], [X(2) + 0.6, 2.6, ZR], [(X(2) + X(6)) / 2, 3.1, ZR], [X(6) - 0.6, 2.6, ZR], [X(6), 1.0, ZR]], { r: 0.06, color: P.found });
  const arcL = pill(W, `${wait} days`, { size: 50, weight: 700, color: P.foundInk, style: `border:3px solid ${P.found}` });
  const cam = camRig([
    { t: 0, pos: [-1.3, 6.3, 19.3], look: [-1.3, 0.9, 4.4] },
    { t: 0.3, pos: [-4.4, 7.3, 18.0], look: [-1.8, 0.8, 4.6], d: 5.0, e: E.inOut },
    { t: c("f22", 10) + 0.2, pos: [-1.5, 6.5, 19.4], look: [-1.5, 1.0, 4.4], d: 3.0 },
  ]);
  const K = keysFor(c, 17, 18, 25);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const warm = ramp(t, 0, 6);
    world(t, { sun: 0.5 + 0.3 * warm, lamps: 0.2 + 0.3 * warm });
    const fp = fposAt(t, K, 0.7), f = frameAt(fp);
    r.set(t, fp, { idxOp: 0.6 });
    const wv = c("wave", 14);
    rows.set(t, fp, { wave: (j) => ramp(t, wv + j * 0.12, 0.3), pulse: (j) => Math.sin(Math.PI * clamp((t - wv - j * 0.12) / 0.4)) });
    arc.draw(ramp(t, c("four", 5) - 0.1, 0.8, E.out), 1 - ramp(t, c("f22", 10) + 1.5, 0.6));
    pin(W, arcL, [(X(2) + X(6)) / 2, 3.45, ZR], win(t, c("four", 5) + 0.4, c("f22", 10) + 1.5, 0.3), { refDist: 13 });
    const [ax, ah] = arjunX(fp);
    ar.set({ x: ax, z: ZR - BEHIND, y: ah, scale: 1.55, face: 1 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1 });
    H.rule(f, win(t, 0.1, c("four") - 0.4, 0.3) + win(t, c("f22") + 1.6, c("cost") - 0.3, 0.3));
    H.counter(f, 1);
    text(cost, costCard(P, "time, one pass"));
    hud(cost, 800, 100, win(t, c("cost") - 0.1, 1e9, 0.4), { ax: -50 });
    void ZA;
  }
  return { W, frame };
}
