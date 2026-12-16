// s08 "Delete and search": the Stage's other two tracks, one shot each.
// delete (data/delete/trace.json): remove the 3 at index 1; 9, 4, 1 slide left; three moves; size 5 -> 4.
// search (data/linear-search): look for 4 from index 0: 7, 3, 9, 4 -> found at index 3 after 4 checks.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pointer, stepped } from "./lib.js";
import { cinematic } from "./cine.js";
import { corridor, arrayRow, card2, mono, cap, LW } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 16, fogFar: 70 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const cor = corridor(W, { n: 60 });
  const RZ = 5.4, row = arrayRow(W, { cx: 2 * LW, z: RZ, name: "nums" });
  const N = D.nums.length, DL = D.delete, SR = D.search;
  const bx = (i) => row.X(i, N);
  const pi = pointer(W, "i", P.coral, { flat: true, size: 44 });
  const head = card2(W), counter = card2(W, { size: 40 }), tracks = card2(W, { size: 40 });

  const tS = [c("s1", 6), c("s2", 7), c("s3", 8)];
  const tSearch = c("search", 12), tC = [c("c0", 15), c("c1", 16.5), c("c2", 17.5), c("c3", 18.5)];
  const cam = camRig([
    { t: 0, pos: [2.0, 3.0, 12.4], look: [2.0, 0.45, RZ] },
    { t: c("rm", 2) - 0.2, pos: [1.4, 2.6, 11.0], look: [1.6, 0.45, RZ], d: 1.6 },
    { t: tSearch - 0.3, pos: [2.0, 3.2, 12.8], look: [2.0, 0.45, RZ], d: 1.8 },
    { t: tC[3] - 0.3, pos: [3.0, 2.6, 11.0], look: [2.8, 0.45, RZ], d: 1.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0016, bloom: 0.3 });
    cor.set(t, { camX: 2, clock: 34 });
    const searching = t >= tSearch - 0.4;
    let vals, hot, ptr = null, ptrCol = P.coral;
    if (!searching) {
      // delete: the 3 lifts out in red and fades; the rest slide left from the front
      const out = ramp(t, c("rm", 2), 0.8);
      const pos = DL.before.map((_, i) => i);
      DL.moves.forEach((m, k) => { pos[m.from] = lerp(m.from, m.to, ramp(t, tS[k], 0.6, E.outBack)); });
      vals = DL.before.map((v, i) => i === DL.at
        ? { v, x: i, lift: 1.4 * out, fade: 1 - ramp(t, c("rm", 2) + 0.6, 0.5), tint: P.error, tintK: 0.6 * Math.min(1, out * 3), color: P.error }
        : { v, x: pos[i], lift: DL.moves.reduce((a, m, k) => a + (m.from === i ? 0.4 * Math.sin(Math.PI * clamp((t - tS[k]) / 0.6)) : 0), 0) });
      ptr = DL.at;
    } else {
      // search: reset, then check slots left to right
      const k = stepped(t, [[0, -1], ...tC.map((x, i) => [x - 0.2, i])]);
      vals = D.nums.map((v, i) => ({ v, x: i, fade: ramp(t, tSearch - 0.4 + i * 0.06, 0.4),
        tint: i < k ? P.sunken : i === k ? (i === SR.at ? P.found : P.coral) : undefined, tintK: i < k ? 0.8 : 0.45,
        color: i < k ? P.ink3 : i === k && i === SR.at ? P.foundInk : undefined, lift: i === k && i === SR.at ? 0.3 * ramp(t, tC[3], 0.5, E.outBack) : 0 }));
      ptr = k >= 0 ? k : null; ptrCol = k === SR.at ? P.found : P.coral;
    }
    const size = t >= tS[2] + 0.6 && !searching ? 4 : 5;
    row.set(t, { n: N, refDist: 8, idxOp: 1, nameOp: 1, vals, slotFade: [1, 1, 1, 1, !searching && t >= tS[2] + 0.6 ? 0.45 : 1] });
    pi.set({ x: bx(ptr ?? 0), z: RZ + 1.75, fade: ptr === null ? 0 : 1, refDist: 8 });

    // headline (top): which track we are on, and what it's looking for
    const nChecks = searching ? tC.filter((x) => t >= x - 0.2).length : 0;
    head.set(searching
      ? `<div style="font-size:52px;font-weight:700;color:${P.ink}">Search: find ${mono(String(SR.target), P.coralInk, 60)}</div>`
      : `<div style="font-size:52px;font-weight:700;color:${P.ink}">Delete index ${mono(String(DL.at), P.coralInk, 60)}</div>`, 960, 175, win(t, 0.3, c("track", 22) - 0.2, 0.3));
    const nMoved = DL.moves.filter((_, k) => t >= tS[k] + 0.3).length;
    counter.set(searching
      ? `${cap("slots checked", P.ink3)}${mono(String(nChecks), nChecks === SR.checks && t >= c("four", 20) ? P.foundInk : P.ink, 72)}`
      : `${cap("numbers moved", P.ink3)}${mono(String(nMoved), t >= c("three", 10) ? P.coralInk : P.ink, 72)}<div style="font-size:40px;color:${P.ink2}">size ${size}</div>`,
      1830, 110, win(t, c("rm", 2), 1e9, 0.3), { ax: -100, ay: 0 });
    tracks.set(`${cap("on the Stage", P.ink3)}<div style="font-size:46px;font-weight:650;color:${P.ink};margin-top:6px">Access · Insert · Delete · Search</div>`,
      960, 175, win(t, c("track", 22), 1e9, 0.3));
  }
  return { W, frame: frame_ };
}
