// s05 "Three slid" (frame 5), the SIGNATURE: the size shrinks by one (the Stage's 'done' rule); the camera glides low
// along the row from the spare end while a wave runs over the numbers that slid (counted from the trace: every value
// whose index changed), each hopping in the Stage's changed yellow; the spare last slot stays dim; then the cost.
import { camRig } from "./lib.js";
import { setup, rig, rowCam, member, fposAt, frameAt, line1, counter, ruleCard, mono, big, RZ, E, ramp, win, clamp, hud, text, tag } from "./arr.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W), F0 = D.frames[0], FL = D.frames[D.frames.length - 1], L = D.slots - 1;
  const moved = FL.cells.filter((v) => v !== null && F0.cells.indexOf(v) !== FL.cells.indexOf(v));
  const order = [null, ...moved];
  const tara = member(W, "Tara", null);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), low = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, ...rowCam(0.97, 0.15) },
    { t: c("three", 4) - 0.6, pos: [7.6, 1.7, RZ + 4.0], look: [1.2, 0.7, RZ], d: 3.8, e: E.inOut },
    { t: c("cost", 12) - 0.3, ...rowCam(1.0, 0, { ly: 0.6 }), d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.4, aperture: 0.001, bloom: 0.44 + 0.08 * ramp(t, c("three"), 1) });
    cor.set(t, { camX: 2, clock: 25 });
    const fp = fposAt(t, [[0, 4], [c("f5"), 5]], 0.7);
    const w = t < c("three") ? -1 : (t - c("three")) / 0.45;
    r.set(t, fp, { ptrOp: 1, ann: false, slotFade: [...Array(D.slots)].map((_, i) => (i === L ? 0.45 : 1)),
      tweak: (v, d) => {
        const k = order.indexOf(v);
        if (k <= 0 || w < k - 0.5) return d;
        const hop = 0.35 * Math.sin(Math.PI * clamp(w - k + 0.5));
        return { ...d, lift: d.lift + hop, tint: P.changed, tintK: 0.6, edge: P.amber };
      } });
    const tt = c("tara"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.3 : 0;
    tara.set({ x: -1.85, z: RZ + 0.3, pillDz: 0.7, face: 1, hop, scale: 1.3, refDist: 10, nameOp: 1 });
    const f = frameAt(fp);
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 120, win(t, c("f5") - 0.1, c("three") - 0.6, 0.3), { ax: -50 });
    const nShown = clamp(Math.floor(w), 0, moved.length);
    text(cnt, counter(P, "numbers slid", String(t < c("three") ? 0 : nShown), { color: P.coralInk, edge: P.coral }));
    hud(cnt, 1700, 330, win(t, c("three") - 0.2, 1e9, 0.3), { ax: -50, ay: -50 });
    const costOn = t >= c("cost") - 0.2;
    text(low, costOn
      ? line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 60 })
      : line1(P, big(D.result.join(" "), P.foundInk, 72), { edge: P.found }));
    hud(low, 960, 975, win(t, c("shrinks") - 0.2, 1e9, 0.35), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
