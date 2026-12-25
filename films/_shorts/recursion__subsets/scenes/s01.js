// s01 "Any group at all" (frame 0): fair day at Arjun's toy stall. Three painted dolls on the counter carry the trace's
// nums as badges (1, 2, 3); each doll gets a coral ring as it is named; the question card; Tara pipes up (s01b).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, fairSet, rig, E, ramp, win, clamp, lerp, STALL_Z } from "./sub.js";
import { member, speakHop } from "./cards.js";
import { box } from "./fair.js";

export default function create(ctx) {
  const { W, P, DUR, brow, back, mood, c } = setup(ctx);
  const fair = fairSet(W), r = rig(W);
  const ta = member(W, "Tara", null), ar = member(W, "Arjun", null);
  const q = tag(W, "", { size: 44 });
  const cam = camRig([
    { t: 0, pos: [0.3, 2.95, 17.4], look: [0, 1.05, STALL_Z] },
    { t: 0.1, pos: [-0.1, 2.85, 16.6], look: [-0.1, 1.0, STALL_Z], d: c("how", 7) },
    { t: c("tara", 10) - 1.2, pos: [-0.9, 2.85, 16.8], look: [-0.7, 1.0, STALL_Z + 0.5], d: 2.2 },
  ]);
  const named = [c("nums", 2), c("nums", 2) + 0.55, c("nums", 2) + 1.1];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.18, aperture: 0.0016, bloom: 0.4 });
    back.set(t, { glow: 0 });
    fair(t, { ring: (k) => win(t, named[k], c("tara", 1e9) - 0.6, 0.3), badgeOp: (k) => ramp(t, named[k] - 0.1, 0.35, E.out),
      wobble: (k) => 0.12 * Math.sin(Math.PI * clamp((t - named[k]) / 0.5)) });
    r.set(t, 0, { cast: 0, pathOp: 0, rows: 0, leafOp: 0, stringOp: 0 });
    ar.set({ x: 2.7, y: 0.45, z: STALL_Z - 0.95, pz: 2.0, face: -1, scale: 1.55, nameOp: win(t, c("dolls", 0.5), c("how", 7), 0.4), refDist: 7 });
    ta.set({ x: -2.7, z: STALL_Z + 1.3, pz: 0.85, face: 1, scale: 1.55, hop: speakHop(t, c("tara", 1e9)), nameOp: win(t, c("group", 4), 1e9, 0.4), refDist: 7 });
    text(q, box(P, `<span style="font-size:58px;font-weight:700;color:${P.ink}">How many groups can Tara make?</span>`, { edge: P.coral, bw: 3 }));
    hud(q, 960, 120, win(t, c("how", 7), 1e9, 0.35), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, c("how", 7), 0.5, E.outBack)) });
  }
  return { W, frame };
}
