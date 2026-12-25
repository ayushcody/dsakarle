// s01 "Five or later" (frame 0): golden light at the valley station. The departure board flips to the day's trains by
// departure hour (the preset's nums). Tara walks onto the platform, Arjun by the bench. On "five o'clock" the target
// docks top right; on Tara's line the counter adds how many trains leave at exactly the target hour (counted from nums).
import { camRig } from "./lib.js";
import { setup, rig, counter, talk, win, ramp, clamp, tag, hud, text } from "./bs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const cnt = tag(W, "", { size: 40 });
  const tT = c("target", 5), tTara = c("tara", 8);
  const same = D.nums.filter((v) => v === D.target).length;
  const cam = camRig([
    { t: 0, pos: [-4.6, 4.0, 15.0], look: [-0.2, 2.5, -1.2] },
    { t: 0.2, pos: [-2.0, 3.7, 13.2], look: [0, 2.6, -1.4], d: tT + 0.6 },
    { t: tTara - 0.4, pos: [0.4, 3.0, 11.2], look: [0.4, 1.9, 0.2], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, 0.25, t < 0.45 ? { top: "VALLEY STATION", big: "– – –" } : { top: "DEPARTURES · BY HOUR", big: D.nums.join(" "), bigSize: 64 });
    r.set(t, 0, { fade: 0, cast: 1, nameOp: win(t, 0.6, 1e9, 0.4),
      taraAt: { x: -2.4 + 1.2 * ramp(t, 0.2, 2.6), z: 1.9, y: talk(t, tTara), face: 1, scale: 1.5 },
      arjunAt: { x: -3.6, z: 1.0, face: 1, scale: 1.5 } });
    const rows = [["target", String(D.target), P.coralInk]];
    if (t >= tTara) rows.push([`trains at ${D.target}`, String(same), P.ink]);
    text(cnt, counter(P, rows));
    hud(cnt, 1860, 150, win(t, tT, 1e9, 0.35), { ax: -100, scale: 1 + 0.06 * Math.max(Math.sin(Math.PI * clamp((t - tT) / 0.4)), Math.sin(Math.PI * clamp((t - tTara) / 0.4))) });
  }
  return { W, frame };
}
