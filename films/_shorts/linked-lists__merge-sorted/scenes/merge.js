// merge.js: the Merge short's shared set-up and its three-track rig.
// The rig draws the trace (data.js) at a FRACTIONAL frame position: rig.set(t, fpos) shows frame floor(fpos) moving
// towards the next frame, so every move on screen is a real step of the tracer.
//   Three parallel tracks: train A at the back (z = ZA), the main (merged) line in the middle, train B at the front.
//   Merged node j stands at slot(j); the dummy at slot(-1). A and B keep their fronts level with the next free slot,
//   slot(count), so a splice is one short roll: the front carriage rolls straight onto the main line behind tail, and
//   the other train rolls up one slot to keep level (like the teeth of a zip). make_data.py maps each merged node of the
//   trace to the A/B node it is, so the carriage that moves is the real node.
//   Tara = a (teal, ptrA), Arjun = b (indigo, ptrB): each stands on the ground just before its train's front. tail is a
//   coral pill on the ground in front of the tail node. Links come straight from the trace: rows keep their own links,
//   the main line draws the Merged part's links (coral while written).
import { studio, eyebrow, walker, pill, pin, tag, text, clamp, lerp, E, ramp, win } from "./lib.js";
import { cinematic } from "./cine.js";
import { node, arrow, nullStop, track, cluePost, NY, NH } from "./fair.js";
import D from "./data.js";

export const SP = 2.4;
export const X0 = -8.0;                                    // the dummy's x (slot -1)
export const slot = (j) => X0 + (j + 1) * SP;
export const ZA = -3.6, ZM = 0, ZB = 3.6;
export const TOPY = NY + NH + 0.02, MIDY = NY + NH / 2;
export const ALL = [...D.A, ...D.B];
export const ROOF = (P, id) => (id === "d" ? "#A8A29E" : D.A.includes(id) ? P.teal : P.indigo);
export const N = D.frames.length;

export function setup(ctx, o = {}) {
  const W = cinematic(studio({ canvas: ctx.canvas, overlay: ctx.overlay, theme: ctx.theme }, { fov: o.fov ?? 32 }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = ctx.info.cues, DUR = ctx.info.dur;
  W.floor.material.color.set("#9DB184"); // the village green
  const brow = eyebrow(W, ctx.info.index, ctx.info.title, D.title);
  const c = (k, d = 1e9) => cue[k] ?? d;
  return { W, P, cue, DUR, brow, c };
}

export function fposAt(t, keys, d = 0.7) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}

/** A rule in the Stage's own words, split into a name and a second line ("Name: code"). */
export function ruleParts(at) {
  const s = D.anchors[at];
  if (s.includes(": ")) return s.split(": ");
  return [s, ""];
}

/** Where everything stands in frame f: node id -> [x, z, row], the three null stops, the count merged. */
export function layout(f) {
  const M = f.merged.filter((id) => id !== "d"), cnt = M.length, pos = {};
  if (f.merged.includes("d")) pos.d = [slot(-1), ZM, "M"];
  M.forEach((id, j) => (pos[id] = [slot(j), ZM, "M"]));
  const remA = D.A.filter((id) => !M.includes(id)), remB = D.B.filter((id) => !M.includes(id));
  remA.forEach((id, i) => (pos[id] = [slot(cnt + i), ZA, "A"]));
  remB.forEach((id, i) => (pos[id] = [slot(cnt + i), ZB, "B"]));
  return { pos, cnt, M, remA, remB, nullA: slot(cnt + remA.length), nullB: slot(cnt + remB.length), nullM: slot(cnt) };
}
/** Each node's next link in frame f: a target id, or "nA" / "nB" / "nM" for the row's null. */
function linksOf(f, L) {
  const out = {};
  for (const [rem, nul] of [[L.remA, "nA"], [L.remB, "nB"]]) rem.forEach((id, i) => (out[id] = rem[i + 1] ?? nul));
  for (const [from, to] of Object.entries(f.mlinks)) out[from] = to === null ? "nM" : to;
  return out;
}

/** A cast member with a name pill (who · role) on the ground just to their left, never above the head. */
export function member(W, who, role, o = {}) {
  const P = W.P, col = who === "Tara" ? P.teal : P.indigo;
  const w = walker(W, col, { scarf: who === "Tara" ? P.amber : P.coral, lantern: false });
  const name = pill(W, `${who} <span style="font-family:'JetBrains Mono',monospace;opacity:.9">· ${role}</span>`, { size: o.size ?? 44, weight: 700, color: col, style: `border:3px solid ${col}` });
  return {
    set(s = {}) {
      const sc = s.scale ?? 1.55, fade = s.fade ?? 1;
      w.set({ x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, fade, face: s.face ?? 1, scale: sc, refDist: 12 });
      pin(W, name, [(s.x ?? 0) + (s.px ?? -0.45), 0.06, (s.z ?? 0) + (s.pz ?? 0.6)], fade * (s.nameOp ?? 1), { refDist: s.refDist ?? 12, scale: s.nameScale ?? 1, ax: s.pax ?? -100 });
    },
  };
}

const lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

/** The three-track rig. r.set(t, fpos, {car, fade, wave, nameOp, cmpOp, tailOp, signOp, cast, taraAt, arjunAt, labelScale}) */
export function rig(W, o = {}) {
  const P = W.P;
  const ids = ["d", ...ALL];
  const nodes = Object.fromEntries(ids.map((id) => [id, node(W, { roof: ROOF(P, id) })]));
  const links = Object.fromEntries(ids.map((id) => [id, [arrow(W), arrow(W)]]));   // [old, new] for a re-pointed link
  const nul = { nA: nullStop(W), nB: nullStop(W), nM: nullStop(W) };
  const trk = [ZA, ZM, ZB].map(() => track(W, { n: 80 }));
  const signs = [["A", ZA, P.teal], ["B", ZB, P.indigo]].map(([s, z, col]) => ({ p: cluePost(W, { label: s }), z, col }));
  const tara = member(W, "Tara", "a"), arjun = member(W, "Arjun", "b");
  const tailPill = pill(W, `<span style="font-family:'JetBrains Mono',monospace">tail</span>`, { size: 46, weight: 700, color: "#fff", style: `background:${P.coral};border:3px solid ${P.coral}` });
  const headPill = pill(W, `<span style="font-family:'JetBrains Mono',monospace">head</span>`, { size: 46, weight: 700, color: "#fff", style: `background:${P.teal};border:3px solid ${P.teal}` });
  const cmp = pill(W, "", { font: "mono", size: 56, weight: 700, color: "#fff" });
  const cur = {};   // current world position of each node (and nulls), for scenes that pin things to them

  return {
    nodes, nul, cur,
    set(t, fpos, s = {}) {
      const F = D.frames, LAST = N - 1, fp0 = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp0 + 1e-6), LAST), u = clamp(fp0 - k);
      const A = F[k], B = F[Math.min(k + 1, LAST)], AB = u < 0.5 ? A : B, uu = E.inOut(u);
      const LA = layout(A), LB = layout(B);
      const car = s.car ?? 0, fade = s.fade ?? 1, wave = s.wave ?? -1, ls = s.labelScale ?? 1.5;
      const xEnd = slot(D.A.length + D.B.length) + 1.6;
      trk.forEach((tr, i) => tr.set({ x0: X0 - 2.2, x1: xEnd, z: [ZA, ZM, ZB][i], fade: car * fade }));
      signs.forEach((sg) => { sg.p.set({ x: X0 - 0.6, z: sg.z - 0.2, fade: fade * (s.signOp ?? 1), color: sg.col }); });
      // the null stops: each slides along with its row's end
      const nulPos = { nA: [lerp(LA.nullA, LB.nullA, uu), ZA], nB: [lerp(LA.nullB, LB.nullB, uu), ZB], nM: [lerp(LA.nullM, LB.nullM, uu), ZM] };
      for (const key of ["nA", "nB", "nM"]) {
        const [x, z] = nulPos[key];
        nul[key].set({ x: x + 0.1, z, car, fade: fade * (key === "nM" ? s.nullMOp ?? 1 : 1), color: P.ink2, labelOp: (s.nullLabelOp ?? 1) * (key === "nM" ? 1 : s.rowNullLabelOp ?? 1) * (1 - car) });
        cur[key] = [x + 0.1, MIDY, z];
      }
      // the nodes
      const mIndex = (f, id) => f.merged.filter((x) => x !== "d").indexOf(id);
      ids.forEach((id) => {
        const pa = LA.pos[id], pb = LB.pos[id];
        if (!pa && !pb) { nodes[id].set({ x: slot(-1), z: ZM, fade: 0, labelOp: 0 }); return; }
        const present = pa && pb ? 1 : pa ? 1 - u : pb ? u : 0;
        const a3 = pa ?? pb, b3 = pb ?? pa;
        const moving = a3[2] !== b3[2];
        const x = lerp(a3[0], b3[0], uu), z = lerp(a3[1], b3[1], uu), y = moving ? Math.sin(Math.PI * uu) * 0.35 : 0;
        cur[id] = [x, y, z];
        const j = mIndex(B, id) >= 0 ? mIndex(B, id) : mIndex(A, id);
        const won = wave >= 0 && j >= 0 && wave >= j;
        const focus = AB.compare.includes(id), found = AB.found.includes(id), hot = moving;
        nodes[id].set({ x, y, z, car, fade: fade * present * (id === "d" ? s.dummyOp ?? 1 : 1), value: D.values[id], roof: ROOF(P, id),
          tint: won || found ? P.found : focus ? P.coral : P.raised, tintK: won ? 0.6 : found ? 0.35 : focus ? 0.25 : 0,
          edge: won || found ? P.found : focus || hot ? P.coral : undefined, color: P.ink,
          labelScale: id === "d" ? ls * 0.42 : ls, labelOp: s.labelOp ?? 1 });
      });
      // the links, straight from the trace: kept, or retracted and redrawn when the trace re-points them
      const la = linksOf(A, LA), lb = linksOf(B, LB);
      const inOf = (tg) => (tg === "nA" || tg === "nB" || tg === "nM" ? nul[tg].in() : nodes[tg].in());
      const hotIn = (f, id) => f.hot.includes(id);
      ids.forEach((id) => {
        const [L0, L1] = links[id];
        const ta = la[id], tb = lb[id];
        if (!LA.pos[id] && !LB.pos[id]) { L0.set({ a: [0, 0, 0], b: [1, 0, 0], k: 0, fade: 0 }); L1.set({ a: [0, 0, 0], b: [1, 0, 0], k: 0, fade: 0 }); return; }
        const pres = (LA.pos[id] ? 1 : 0) * (LB.pos[id] ? 1 : 1 - u) + (!LA.pos[id] && LB.pos[id] ? u : 0);
        const j = mIndex(B, id) >= 0 ? mIndex(B, id) : id === "d" ? -1 : mIndex(A, id);
        const green = wave >= 0 && (id === "d" ? false : j >= 0 && wave >= j + 0.5);
        const col = (hot) => (hot && wave < 0 ? P.coral : green ? P.found : P.ink2);
        const base = { a: nodes[id].out(), bend: 0.18 };
        if (ta === tb && ta !== undefined) {
          L0.set({ ...base, b: inOf(ta), k: 1, fade: fade * pres * (id === "d" ? s.dummyOp ?? 1 : 1), color: col(hotIn(B, id) && u > 0.5 || hotIn(A, id) && u < 0.5) });
          L1.set({ ...base, b: inOf(ta), k: 0, fade: 0 });
        } else {
          const kOld = ta === undefined ? 0 : 1 - ramp(u, 0, 0.45, E.inOut), kNew = tb === undefined ? 0 : ramp(u, 0.5, 0.45, E.out);
          if (ta !== undefined) L0.set({ ...base, b: inOf(ta), k: kOld, fade: fade * (kOld > 0 ? 1 : 0), color: col(false) }); else L0.set({ ...base, b: base.a, k: 0, fade: 0 });
          if (tb !== undefined) L1.set({ ...base, b: inOf(tb), k: kNew, fade: fade * (kNew > 0 ? 1 : 0), color: col(hotIn(B, id)) }); else L1.set({ ...base, b: base.a, k: 0, fade: 0 });
        }
      });
      // tail: a coral pill on the ground in front of the tail node; head on the done frame
      const tA = A.tail, tB = B.tail;
      const tp = tA && tB ? lerp3(cur[tA] ?? [0, 0, 0], cur[tB] ?? [0, 0, 0], E.inOut(u)) : tA ? cur[tA] : tB ? cur[tB] : null;
      if (tp) pin(W, tailPill, [tp[0], 0.06, ZM + 1.05], fade * (s.tailOp ?? 1) * (tA || tB ? 1 : 0) * (tA && tB ? 1 : tA ? 1 - u : u), { refDist: 12, minPx: 44 });
      else pin(W, tailPill, [0, 0, 0], 0);
      const hd = B.head ?? A.head;
      pin(W, headPill, [hd ? cur[hd][0] : 0, 0.06, ZM + 1.05], fade * (s.headOp ?? 1) * (B.head ? (A.head ? 1 : u) : 0), { refDist: s.headRef ?? 12, minPx: 44 });
      // the cast: on the ground just before their train's front (the next free slot); they walk as the fronts move up
      const cxA = lerp(slot(LA.cnt), slot(LB.cnt), uu) - 1.3, walk = LA.cnt !== LB.cnt ? Math.abs(Math.sin(Math.PI * uu * 2)) * 0.18 : 0;
      const cast = s.cast ?? 1;
      if (s.taraAt) tara.set({ ...s.taraAt, fade: fade * cast * (s.taraAt.fade ?? 1) });
      else tara.set({ x: cxA, y: walk + (s.taraHop ?? 0), z: ZA + 0.15, pz: -0.05, fade: fade * cast, nameOp: s.nameOpA ?? s.nameOp ?? 1 });
      if (s.arjunAt) arjun.set({ ...s.arjunAt, fade: fade * cast * (s.arjunAt.fade ?? 1) });
      else arjun.set({ x: cxA, y: walk + (s.arjunHop ?? 0), z: ZB + 0.15, fade: fade * cast, nameOp: s.nameOpB ?? s.nameOp ?? 1 });
      // the compare test, at the next free slot on the main line just right of its null: "1 ≤ 2 → A"
      const cf = AB.at === "compare" ? AB : null;
      if (cf) {
        const a = cf.vars.a, b = cf.vars.b, le = a <= b;
        cmp.innerHTML = `${a} ${le ? "≤" : "&gt;"} ${b} <span style="opacity:.85">→</span> <span style="background:#fff;color:${le ? P.teal : P.indigo};border-radius:10px;padding:0 12px">${le ? "A" : "B"}</span>`;
        cmp.style.background = P.coral; cmp.style.border = `3px solid ${P.coral}`;
      }
      const cl = cf ? layout(cf) : LA;
      pin(W, cmp, [slot(cl.cnt) + 0.75, MIDY, ZM], fade * (cf ? 1 : 0) * (s.cmpOp ?? 1) * (u > 0.15 && u < 0.85 ? 0 : 1), { refDist: 12, minPx: 52, ax: 0 });
    },
  };
}
export { E, ramp, win, clamp, lerp, tag, text, pin };
