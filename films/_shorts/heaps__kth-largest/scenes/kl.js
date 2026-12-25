// kl.js: the K-th largest short's set-up, its rig and its HUD (the Heaps film's clinic world, clinic.js).
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next one through the in-between states make_data.py re-ran and checked against the trace (each card is
// followed by its stream index, since values repeat). On the cork board: the stream of nine cards in a row at the top
// (used ones dimmed, the one being pushed coral), and the min-heap below as a small tree of cards linked by cords
// (node i = heap slot i; room for k + 1). A push copies the stream card down into the next free spot and climbs past
// bigger parents; a pop lifts the root out over the top (amber) and off to the doctor's door, the last card takes the
// root and sinks. The podium (s05) lifts the survivors onto four steps, largest highest.
import { tag, hud, text, pill, pin, bar, clamp, lerp, E, ramp, win } from "./lib.js";
import { setup as clinicSetup, room, corkboard, pcard, cord, arc, woodTop, wood } from "./clinic.js";
import { counter, ruleCard, stepPill, predictCard, mono, member } from "./cards.js";
import D from "./data.js";

export const CW = 0.95, SW = 0.82, SY = 4.3, TOP = 3.05, DYL = 1.0, TWID = 5.2;
export const SX = (i) => (i - (D.nums.length - 1) / 2) * 1.02;
/** heap slot i: the centre of its card */
export const TP = (i) => { const k = Math.floor(Math.log2(i + 1)), j = i - (2 ** k - 1); return [TWID * ((j + 0.5) / 2 ** k - 0.5), TOP - k * DYL, 0.15]; };
const DOOR = [7.3, 2.0, -2.6];
export const STEP = (r) => ({ x: 2.55 - r * 1.7, h: 0.5 + (3 - r) * 0.5, z: 1.5 });

export function setup(ctx) {
  const S = clinicSetup(ctx, { seed: 35 });
  return { ...S, cue: ctx.info.cues };
}
export function world(W, bd) {
  const rm = room(W), cork = corkboard(W, { w: 10.4, h: 5.3 });
  return (t, s = {}) => {
    W.mood({ sun: s.sun ?? 0.6, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.6, glow: s.glow ?? 0 });
    rm.set({ z: -3, glow: s.glow ?? 0.5, door: s.door ?? 0 });
    cork.set({ y: 0.35, h: 5.3, z: -0.4 });
  };
}
export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], keys[i][2] ?? d, E.inOut);
  return f;
}
export const ffKeys = (t0, a, b, step) => Array.from({ length: b - a + 1 }, (_, i) => [t0 + i * step, a + i]);

export function rig(W) {
  const P = W.P, F = D.frames, LAST = F.length - 1, N = D.nums.length;
  const sc = D.nums.map(() => pcard(W, { w: SW, h: SW, d: 0.15, size: 64 }));
  const hc = D.nums.map(() => pcard(W, { w: CW, h: CW, d: 0.22, size: 76 }));
  const cords = [...Array(D.cap)].map(() => cord(W));
  const ghosts = [...Array(D.cap)].map(() => pcard(W, { w: CW, h: CW, d: 0.04, size: 40 }));
  const steps = [0, 1, 2, 3].map(() => bar(W, { w: 1.45, d: 1.1 }));
  const pK = pill(W, `k = ${D.k}`, { size: 52, color: P.coralInk, font: "mono" });
  const pAns = pill(W, `${D.k}th largest`, { size: 52, weight: 700, color: P.foundInk, style: `border:3px solid ${P.found}` });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  const slotOf = (st, id) => (st ? st.indexOf(id) : -1);
  return {
    set(t, fpos, s = {}) {
      const fade = s.fade ?? 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k);
      const A = F[k], B = F[Math.min(k + 1, LAST)], S = u < 0.5 ? A : B;
      const states = [A.heap, ...(k === LAST ? [] : B.trans)], m = states.length - 1;
      const sub = m > 0 ? u * m : 0, j = Math.min(Math.floor(sub), Math.max(0, m - 1)), v = m > 0 ? clamp(sub - j) : 0;
      const X = states[j], Y = states[Math.min(j + 1, m)], ee = E.inOut(v);
      // the stream row
      D.nums.forEach((val, i) => {
        const r = S.smarks[i], used = r === "visited" || r === "discarded";
        sc[i].set({ x: SX(i), y: SY - SW / 2, z: 0, fade: fade * (s.sshow ? s.sshow(i) : 1) * (r === "discarded" ? 0.35 : used ? 0.55 : 1), tint: r === "focus" ? P.coral : null, tintK: 0.6, text: val, labelOp: s.slabel ? s.slabel(i) : 1, refDist: 12 });
      });
      // the heap cards (one per stream id)
      const pod = s.podium ?? 0;
      D.nums.forEach((val, id) => {
        const px = slotOf(X, id), py = slotOf(Y, id);
        let p = null, op = 1, tint = null, tk = 0.55;
        if (px >= 0 && py >= 0) {
          if (px === py) p = TP(px);
          else { const upw = py < px; p = arc(TP(px), TP(py), ee, upw ? 0.35 : 0); p[2] += (upw ? 0.45 : -0.1) * Math.sin(Math.PI * ee); tint = P.coral; }
        } else if (px < 0 && py >= 0) { // pushed: a copy drops from the stream into the next free spot
          p = arc([SX(id), SY, 0.3], TP(py), ee, 0.5); op = clamp(v / 0.15); tint = P.coral;
        } else if (px >= 0 && py < 0) { // popped: out over the top and off to the doctor's door
          const q = clamp(v / 0.95); p = arc(TP(px), DOOR, E.inOut(q), 3.2); op = 1 - clamp((q - 0.75) / 0.25); tint = q > 0.01 ? P.amber : null;
        }
        if (p && tint === null) {
          const sl = slotOf(S.heap, id);
          if (S.found && sl === 0) tint = P.found; else if (S.at === "push" && sl === S.focus) tint = P.coral;
        }
        // the podium: survivors step off the tree onto the steps, largest highest
        const rank = D.ranked.indexOf(id);
        if (p && pod > 0 && rank >= 0 && k === LAST) {
          const q = E.inOut(clamp(pod * 4 - rank * 0.9)), st = STEP(rank);
          p = arc(p, [st.x, st.h + CW / 2 + 0.02, st.z], q, 0.8);
          if (rank !== 3) tint = q > 0.5 ? null : tint;
          if (rank === 3) { tint = s.green > 0 ? P.found : null; tk = 0.55 + 0.2 * (s.green ?? 0); }
        }
        if (p) hc[id].set({ x: p[0], y: p[1] - CW / 2, z: p[2], fade: fade * op * (s.heapOp ?? 1), tint, tintK: tk, text: val, refDist: 12, scale: 1 + (rank === 3 ? 0.12 * (s.green ?? 0) : 0) });
        else hc[id].set({ fade: 0, text: "" });
      });
      ghosts.forEach((g, i) => { const q = TP(i); g.set({ x: q[0], y: q[1] - CW / 2, z: -0.12, fade: fade * (s.ghost ?? 1) * 0.45 * (1 - clamp(pod * 3)), tint: i === D.cap - 1 ? P.error : P.ink3, tintK: 0.35, text: "" }); });
      // the tree's cords and empty spots: a cord while the child spot holds a card
      for (let i = 1; i < D.cap; i++) {
        const q = (i - 1) >> 1, inX = X && X.length > i && X[i] !== null && X[q] !== null ? 1 : 0, inY = Y && Y.length > i && Y[i] !== null && Y[q] !== null ? 1 : 0;
        const a = TP(q), b = TP(i);
        cords[i].set([a[0], a[1] - CW * 0.45, -0.2], [b[0], b[1] + CW * 0.45, -0.2], { fade: fade * (s.heapOp ?? 1) * (1 - clamp(pod * 5)) * lerp(inX, inY, ee) * 0.95, h: -0.1, r: 0.045, color: i === 4 && inY ? P.error : "#E6DCC8", glow: i === 4 && inY ? 0.5 : 0.1 });
      }
      cords[0].set([0, 0, 0], [0, 1, 0], { fade: 0 });
      // the podium steps
      steps.forEach((b, r) => { const st = STEP(r), g = E.outBack(clamp(pod * 3 - r * 0.25)); b.set({ x: st.x, z: st.z, h: Math.max(0.01, st.h * g), fade: fade * clamp(pod * 6), color: r === 3 && (s.green ?? 0) > 0.5 ? "#9CCB9C" : woodTop(W) }); });
      const ansC = STEP(3);
      pin(W, pAns, [ansC.x, ansC.h + CW + 0.45, ansC.z + 0.1], fade * (s.ansOp ?? 0), { refDist: 12 });
      pin(W, pK, [TP(3)[0] - 1.9, TP(3)[1] + 0.2, 0.3], fade * (s.kOp ?? 1) * (1 - pod), { refDist: 12 });
      const cast = s.cast ?? 1;
      tara.set({ x: s.taraX ?? -5.3, z: s.taraZ ?? 1.4, pz: 0.6, face: 1, scale: 1.5, fade: fade * cast * (s.taraOp ?? 1), hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1 });
      arjun.set({ x: s.arjunX ?? 5.3, z: 1.4, pz: 0.6, face: -1, scale: 1.5, fade: fade * cast * (s.arjunOp ?? 1), hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1 });
    },
  };
}

/** The HUD of the 'watch it run' scenes: rule card (the Stage's anchor), heap size counter, step pill, predict card. */
export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    text(rule, ruleCard(P, D.anchors[f.at], { size: 50, maxW: 1100 }));
    hud(rule, 960, 110, o.ruleOp ?? 1, { ax: -50 });
    const over = f.size > D.k, fin = f.found;
    text(cnt, counter(P, "heap size", `${f.size} <span style="color:${P.ink3};font-size:52px">/ ${D.k}</span>`, { size: 76, color: over ? P.error : fin ? P.foundInk : P.ink, edge: over ? P.error : fin ? P.found : P.rule }));
    hud(cnt, 1850, 110, o.cntOp ?? 1, { ax: -100, scale: o.cntScale ?? 1 });
    text(step, stepPill(P, f.i, D.frames.length - 1));
    hud(step, 960, 1010, o.stepOp ?? 0, { ax: -50, ay: -100 });
    if (o.predict) {
      const q = D.predicts.find((p) => p.frame === o.predict.frame);
      text(pred, predictCard(P, q.prompt.replace(/^The heap now holds (\d+) numbers and k = (\d+)\. What happens before the next number\?$/, "$1 numbers in the heap, k = $2. Keep all, or pop?"), `${q.answer} · ${mono(q.why.split(". ")[0] + ".", P.foundInk)}`, o.predict.answered, 1240));
      hud(pred, 960, 110, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 110, 0);
  };
}
export { E, ramp, win, clamp, lerp, arc, tag, hud, text, wood };
