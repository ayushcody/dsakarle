// s05 "Watch it run": the Stage preset of track `circular` (data/circular/trace.json, replayed and checked in
// code/examples.py), frame by frame on the belt's row: enqueue 4 (wraps 5→0), dequeue (4 served), dequeue on empty
// (refused), enqueue 7 2 9 5 8, a predict pause before enqueue 3, then the SIGNATURE: the row curls into the sushi
// belt and the camera rides behind the indigo back flag from slot 5 round to slot 0. Enqueue 6 is refused (full).
import { E, ramp, win, lerp, clamp, keyed, stepped, camRig, studio, eyebrow, tag, hud, text, tile, tara, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { belt, fair, cardCss, cap, mono, K } from "./fair.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-12, -7], [-7, -9], [7.5, -9], [12, -7]], strings: [[[-13, 3.8, -5], [0, 3.2, -6], [13, 3.8, -5]]] });
  const B = belt(W, { cx: 0, cz: 0 });
  const rideC = tag(W, "", { size: 48 });
  const opC = tag(W, "", { size: 48 }), ruleC = tag(W, "", { size: 48 }), gauge = tag(W, "", { size: 48 }), pz = tag(W, "", { size: 48 });
  const ghost = tile(W, "6", { w: 1.06, h: 0.42, d: 1.06, size: 84, weight: 700, color: P.error });
  const served = tile(W, "4", { w: 1.06, h: 0.42, d: 1.06, size: 84, weight: 700 });
  const T = tara(W);
  const F = D.frames;

  // the back marker as an unwrapped counter (5, 6, 6, 6, 7 ... 11, 12): each +1 is one step, 5→6 is the wrap
  const backU = []; let wraps = 0;
  F.forEach((f, i) => { if (i > 0 && f.back < F[i - 1].back) wraps++; backU.push(f.back + K * wraps); });
  const ride0 = c("rides", 40) - 0.2, ride1 = c("lands0", ride0 + 2.2) + 0.2;
  const TT = [0, c("enq4", 6), c("deq", 9), c("deq2", 12), c("enq7", 20), c("two", 22), c("nine", 24), c("five", 25), c("eight", 26), ride1 - 0.15, c("full", 60)];
  const curlK = (t) => ramp(t, c("slot0", 35) + 0.3, Math.max(1.2, ride0 - c("slot0", 35) - 0.4), E.inOutSine);

  const camBase = camRig([
    { t: 0, pos: [0, 4.8, 13.4], look: [0, 0.8, 0.2] },
    { t: 0.3, pos: [-0.6, 4.4, 12.2], look: [-0.5, 0.8, 0.2], d: Math.max(2, c("deq2", 12) - 0.3) },
    { t: c("enq7", 20) - 0.4, pos: [0.5, 4.5, 12.4], look: [0.4, 0.8, 0.2], d: 3 },
    { t: c("last", 28) - 0.5, pos: [3.4, 3.7, 11.0], look: [2.4, 0.8, 0.4], d: 2.0 },
    { t: c("slot0", 35) + 0.2, pos: [0, 10.5, 16.0], look: [0, 0.2, 3.0], d: Math.max(1.4, ride0 - c("slot0", 35) - 0.2) },
    { t: ride1 + 0.4, pos: [2.6, 8.6, 15.6], look: [0, 0.3, 3.0], d: 2.2 },
    { t: c("tara", ride1 + 4) - 0.4, pos: [-3.2, 7.6, 15.2], look: [-1.2, 0.5, 3.0], d: 2.0 },
    { t: c("full", 70) - 0.5, pos: [-1.0, 8.4, 15.4], look: [-0.6, 0.3, 3.0], d: 1.8 },
  ]);

  const opText = (i) => {
    const f = F[i];
    if (f.op === "init") return `${cap(P, "an empty belt")}${mono(`front 0 · back 5`, 60, P.ink)}`;
    if (f.op === "enqueue") return `${cap(P, "enqueue")}${mono(`enqueue ${f.value}`, 64, P.indigo)}`;
    if (f.op === "dequeue") return `${cap(P, "dequeue")}${mono(`${f.served} is served`, 64, P.teal)}`;
    if (f.op === "empty") return `${cap(P, "dequeue", P.error)}${mono("refused: empty", 64, P.error)}`;
    return `${cap(P, `enqueue ${f.value}`, P.error)}${mono("refused: full", 64, P.error)}`;
  };
  const ruleText = (i) => {
    const f = F[i], p = F[Math.max(0, i - 1)];
    if (f.op === "init") return mono(`first back = (5 + 1) % 6 = 0`, 54, P.ink);
    if (f.op === "enqueue") return mono(`back = (${p.back} + 1) % 6 = <span style="color:${P.indigo}">${f.back}</span>`, 58, P.ink);
    if (f.op === "dequeue") return mono(`front = (${p.front} + 1) % 6 = <span style="color:${P.teal}">${f.front}</span>`, 58, P.ink);
    if (f.op === "empty") return mono(`size = 0: nobody to serve`, 54, P.error);
    return mono(`size = 6: no free slot`, 54, P.error);
  };

  function frame_(t) {
    const curl = curlK(t);
    // camera: the rig, and during the signature a ride around the belt behind the back flag
    let cm = camBase(t);
    const u = t < ride0 ? keyed(t, TT.map((tt, i) => [tt - 0.25, backU[i]]).slice(0, 9), 0.55, E.inOut) : lerp(backU[8], backU[9], ramp(t, ride0, ride1 - ride0, E.inOutSine));
    const rideW = t >= ride0 - 0.3 && t < ride1 + 0.3 ? 1 : 0; // cut in and out: an 0.8 s swing ran 34 units/s, 100°/s
    if (rideW > 0) {
      const R = B.ringR(), cen = B.center(1), bp = B.pos(u, 1, 0);
      const ox = bp.x - cen.x, oz = bp.z - cen.z, l = Math.hypot(ox, oz);
      const ride = { pos: new THREE.Vector3(cen.x + (ox / l) * (R + 7.0), 4.6, cen.z + (oz / l) * (R + 7.0)), look: new THREE.Vector3(cen.x + (ox / l) * R * 0.25, 0.2, cen.z + (oz / l) * R * 0.25) };
      cm = { pos: cm.pos.clone().lerp(ride.pos, E.inOutSine(rideW)), look: cm.look.clone().lerp(ride.look, E.inOutSine(rideW)) };
    }
    W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const gold = ramp(t, 0, 6);
    W.mood({ sun: 0.45 * gold, aperture: 0.0009, bloom: 0.5 }); bd.set(t, { glow: 0.2 }); fr.set(t, { glow: 0.15 });

    const fi = stepped(t, TT.map((tt, i) => [tt, i]));
    const f = F[fi], fiH = t >= c("slot0", 1e9) && fi < 9 ? 9 : fi;
    const slot = [], plate = [];
    for (let j = 0; j < K; j++) {
      // a value drops in on the frame that wrote it
      let born = -1; for (let i = fi; i >= 0; i--) if (F[i].cells[j] !== null && (i === 0 || F[i - 1].cells[j] !== F[i].cells[j])) { born = i; break; }
      const tb = born >= 0 ? TT[born] : 0;
      const drop = 1 - ramp(t, tb, 0.55, E.outBack);
      const fresh = win(t, tb, tb + 1.6, 0.3) * (born > 0 ? 1 : 0);
      plate[j] = { lift: drop * 1.8, op: ramp(t, tb - 0.05, 0.2), tint: P.changed, tintK: 0.75 * fresh };
      slot[j] = {};
    }
    // frame 10: the front's own slot flashes red
    if (fi === 10) { const k = 0.5 + 0.5 * Math.sin((t - TT[10]) * 9); plate[1] = { ...plate[1], tint: P.error, tintK: 0.55 * k * (1 - ramp(t, TT[10] + 2.5, 0.6)) }; }
    const cells = f.cells.slice();
    B.set(t, {
      curl, cells, plate, slot, idxOp: ramp(t, 0.2, 0.6), refDist: 13, flagH: lerp(1.35, 1.2, curl),
      front: keyed(t, TT.map((tt, i) => [tt - 0.25, F[i].front]), 0.55) + (fi === 3 ? 0.06 * Math.sin((t - TT[3]) * 18) * (1 - ramp(t, TT[3] + 0.8, 0.3)) : 0),
      back: u, frontOp: ramp(t, c("frontStart", 3) - 0.3, 0.5, E.outBack), backOp: ramp(t, c("backStart", 4) - 0.3, 0.5, E.outBack),
    });
    // 4 is served: it lifts off slot 0 and floats away toward the counter
    const sv = ramp(t, TT[2], 1.1, E.inOut);
    const p0 = B.pos(0, curl);
    served.set({ x: p0.x - 2.2 * sv, y: 0.16 + 2.4 * Math.sin(Math.PI * 0.5 * sv), z: p0.z + 1.0 * sv, fade: TT[2] <= t ? 1 - ramp(t, TT[2] + 0.6, 0.5) : 0, refDist: 13, scale: lerp(1, 0.8, sv) });
    // 6 tries slot 1 and bounces off (frame 10)
    const g6 = t >= TT[10] - 0.6, p1 = B.pos(1, curl);
    const bounce = Math.abs(Math.sin((t - TT[10]) * 5)) * 0.4 * (1 - ramp(t, TT[10] + 1.6, 0.6));
    ghost.set({ x: p1.x, y: 1.25 + bounce, z: p1.z, fade: g6 ? win(t, TT[10] - 0.6, 1e9, 0.3) * 0.95 : 0, tint: P.error, tintK: 0.25, edge: P.error, refDist: 13 });

    // Tara, at the belt with plate 6, asks about one more
    const tk = win(t, c("tara", 1e9) - 0.6, 1e9, 0.5);
    const tpos = B.pos(1.5, 1, 3.6);
    T.set({ x: tpos.x - 0.6, z: tpos.z + 0.5, fade: tk, hop: 0.08 * Math.abs(Math.sin(t * 5)) * win(t, c("tara", 1e9), c("tara", 1e9) + 1.5), glow: 0.6, refDist: 12, face: 1, scale: 1.25 });

    // HUD: what happens (top), the rule (bottom), size (right)
    const pauseOn = win(t, c("pause", 1e9) - 0.1, c("slot0", 1e9) + 0.2, 0.3);
    text(opC, `<div style="${cardCss(P, f.op === "empty" || f.op === "full" ? P.error : P.rule, "text-align:center")}">${opText(fiH)}</div>`);
    hud(opC, 960, 36, win(t, 0.4, 1e9, 0.4) * (1 - pauseOn), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, TT[fi], 0.35, E.outBack)) });
    text(ruleC, `<div style="${cardCss(P, P.rule)}">${ruleText(fi)}</div>`);
    hud(ruleC, 960, 960, win(t, c("lands", 5) - 0.2, 1e9, 0.4) * (1 - pauseOn) * (1 - win(t, ride0 - 0.2, ride1, 0.4)), { ax: -50, ay: -100 });
    const pips = [...Array(K)].map((_, j) => `<span style="display:inline-block;width:30px;height:30px;border-radius:8px;margin:0 4px;background:${j < f.size ? (f.size === K ? P.error : P.indigo) : "transparent"};border:3px solid ${j < f.size ? "transparent" : P.ink3}"></span>`).join("");
    text(gauge, `<div style="${cardCss(P, f.size === K ? P.error : P.rule, "text-align:center")}">${cap(P, "size")}${mono(`${f.size} / 6`, 76, f.size === K ? P.error : P.ink)}<div style="margin-top:8px">${pips}</div></div>`);
    hud(gauge, 1830, 300, win(t, c("empty", 1) + 0.2, 1e9, 0.4) * (1 - win(t, ride0 - 0.2, ride1, 0.4)), { ax: -100, ay: 0 });
    // the predict pause
    text(pz, `<div style="${cardCss(P, P.coral, "text-align:center;padding:20px 46px")}"><div style="font-size:64px;font-weight:700;color:${P.coralInk}">Pause. What happens next?</div><div style="margin-top:8px">${mono("enqueue 3 → which slot?", 52, P.ink, 600)}</div></div>`);
    hud(pz, 960, 36, pauseOn, { ax: -50, ay: 0, scale: lerp(0.92, 1, ramp(t, c("pause", 1e9), 0.5, E.outBack)) });
    // during the ride: the wrap sum, docked bottom
    text(rideC, `<div style="${cardCss(P, P.indigo)}">${mono(`back = (5 + 1) % 6 = <span style="color:${P.indigo}">0</span>`, 64, P.ink)}</div>`);
    hud(rideC, 960, 960, win(t, c("six", ride0) - 0.2, ride1 + 1.2, 0.4), { ax: -50, ay: -100 });
  }
  return { W, frame: frame_ };
}
