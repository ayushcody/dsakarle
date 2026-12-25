// s08 "The other tracks: insert and delete" (data/insert/trace.json and data/delete/trace.json, re-run in code).
// Insert 7 into 8 3 10 1 6 14: the new node rides beside curr: 7 < 8 left, 7 > 3 right, 7 > 6 right, no right child:
// 7 hangs there as a new leaf; that one link is the only change.
// Delete 3 from 8 3 10 1 6 4 7 14 13: two children (1 and 6), one parent link can't hold both; the in-order successor:
// right to 6, left to 4; 4 moves up into 3's place; the old 4 is cut away. In order: 1 4 6 7 8 10 13 14.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, pointer } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, doorTree, card2, mono, cap, moodOf } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: -1, seed: 17 });
  const I = D.other.insert, X = D.other.delete;
  const TI = doorTree(W, I.nodes, { SX: 1.6, SZ: 1.8, z0: -2.7 }), TD = doorTree(W, X.nodes, { SX: 1.45, SZ: 1.8, z0: -2.7 });
  const curr = pointer(W, "curr", P.indigo, { flat: true, size: 50 }), succ = pointer(W, "successor", P.coral, { flat: true, size: 46 });
  const mover = pill(W, "4", { font: "mono", size: 72, color: "#FFFFFF", style: `background:${P.found}` });
  const top = card2(W), bottom = card2(W);
  const tIns = c("ins", 1), tC8 = c("c8", 3), tC3 = c("c3", 4.5), tC6 = c("c6", 6), tEmpty = c("empty", 8), tHang = c("hang", 10), tOnly = c("only", 12);
  const tDel = c("del", 15), tTwo = c("two", 16), tBoth = c("both", 18), tSucc = c("succ", 20), tRight = c("goright", 23), tLeftF = c("goleft", 24), tFour = c("four", 26), tUp = c("up", 27), tCut = c("cut", 29);
  const cam = camRig([
    { t: 0, pos: [0.4, 18.0, 8.4], look: [0.4, 0, 0] },
    { t: tDel - 0.6, pos: [-0.6, 18.0, 8.6], look: [-0.6, 0, 0], d: 1.8 },
    { t: tRight - 0.3, pos: [-1.2, 16.5, 8.8], look: [-1.2, 0, 0], d: 2.2 },
  ]);
  const P3 = (T, v) => T.pos(v);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.82, { bloom: 0.5 });
    gd.set(t, { lantern: lan });
    const outI = ramp(t, tDel - 0.7, 0.5), inD = ramp(t, tDel - 0.3, 0.6, E.out);
    // ---- insert: the new node 7 rides beside the node being compared, then drops into the empty spot under 6
    const ik = t >= tC6 ? 2 : t >= tC3 ? 1 : t >= tC8 ? 0 : -1, at = ik >= 0 ? I.path[ik] : 8;
    const hang = ramp(t, tHang, 0.9, E.inOut), home = TI.base[7];
    const ride = [TI.base[at][0] + 1.3, TI.base[at][1] - 0.4];
    TI.set(t, {
      node: 1, refDist: 16,
      show: (v) => (v === 7 ? ramp(t, tIns, 0.5, E.outBack) : ramp(t, 0.1 + 0.05 * v, 0.5, E.outBack)) * (1 - outI),
      posOf: (v) => (v === 7 ? [lerp(ride[0], home[0], hang), lerp(ride[1], home[1], hang)] : null),
      lift: (v) => (v === 7 ? 1.1 * (1 - hang) + 0.08 * Math.sin(t * 3) * (1 - hang) : 0),
      role: (v) => {
        if (v === 7) return t >= tHang + 0.9 ? "found" : "new";
        const k = I.path.indexOf(v);
        if (k >= 0 && k === ik && t < tHang) return "cmp";
        if (k >= 0 && k < ik) return "visited";
        if (t >= tC3 && v > 8) return "gone"; if (t >= tC6 && v < 3) return "gone";
        return k >= 0 && t >= tHang ? "visited" : "live";
      },
      edge: (v) => (v === 7 ? (t >= tHang ? (t >= tOnly ? "new" : "path") : "none") : (t >= tC3 && v > 8) || (t >= tC6 && v < 3) ? "gone" : I.path.includes(v) && v !== 8 && I.path.indexOf(v) <= ik ? "path" : "live"),
      edgeDraw: (v) => (v === 7 ? ramp(t, tHang + 0.5, 0.5) : 1),
    });
    // ---- delete: 3 has two children; the successor (right once, then left) is 4; 4 moves up; the old 4 is cut away
    const up = ramp(t, tUp, 1.0, E.inOut), cut = ramp(t, tCut, 0.6);
    TD.set(t, {
      node: 1, refDist: 16,
      show: (v) => (v === 4 ? inD * (1 - ramp(t, tCut + 0.4, 0.5)) : inD),
      text: (v) => (v === 3 && up >= 0.98 ? "4" : String(v)),
      role: (v) => {
        if (v === 3) return up >= 0.98 ? "found" : t >= tTwo ? "cmp" : "live";
        if (v === 4) return t >= tCut ? "gone" : t >= tFour ? "found" : t >= tLeftF ? "cmp" : "live";
        if (v === 6) return t >= tRight && t < tUp ? "visited" : "live";
        return "live";
      },
      edge: (v) => {
        if (v === 4) return t >= tCut ? "cut" : t >= tLeftF ? "path" : "live";
        if (v === 6) return t >= tRight && t < tUp ? "path" : t >= tTwo && t < tSucc ? "new" : "live";
        if (v === 1) return t >= tTwo && t < tSucc ? "new" : "live";
        if (v === 3) return t >= tBoth && t < tSucc ? "cut" : "live";
        return "live";
      },
    });
    // the 4 riding up into 3's seat
    const a4 = TD.pos(4), a3 = TD.pos(3), mk = clamp(up);
    pin(W, mover, [lerp(a4[0], a3[0], mk), 1.3 + 1.2 * Math.sin(Math.PI * mk), lerp(a4[2], a3[2], mk)], win(t, tUp, tUp + 1.0, 0.15), { refDist: 16 });
    // pointers: curr during insert; successor during delete
    const cp = P3(TI, at);
    curr.set({ x: cp[0], z: cp[2] + 0.95, fade: win(t, tC8, tHang, 0.3) * (1 - outI), refDist: 16 });
    const sv = t >= tLeftF ? 4 : 6, sp = P3(TD, sv);
    succ.set({ x: sp[0], z: sp[2] + 0.95, fade: win(t, tRight, tUp, 0.3), refDist: 16 });
    // HUD: the operation (top), what this step does (bottom)
    top.set(t < tDel - 0.4 ? `<div style="font-size:54px;font-weight:650">insert ${mono("7", P.coralInk, 64)}</div>` : `<div style="font-size:54px;font-weight:650">delete ${mono("3", P.coralInk, 64)}</div>`,
      960, 160, win(t, tIns, tDel - 0.5, 0.3) + win(t, tDel, 1e9, 0.3), { edge: P.coral });
    let line = null, edge = P.amber;
    if (t >= tC8 && t < tDel - 0.5) {
      line = t >= tOnly ? `only ${mono("1", P.foundInk, 56)} link changes` : t >= tHang ? `7 becomes the right child of 6` : t >= tEmpty ? `6 has no right child: an empty spot` : t >= tC6 ? `7 &gt; 6 → right` : t >= tC3 ? `7 &gt; 3 → right` : `7 &lt; 8 → left`;
      edge = t >= tHang ? P.found : P.amber;
    } else if (t >= tTwo) {
      line = t >= tCut + 0.6 ? `in order: ${X.after.join(" ")}` : t >= tUp ? `4 moves up; the old 4 is cut away` : t >= tSucc ? `successor: right once, then left → ${mono("4", P.foundInk, 56)}` : t >= tBoth ? `one parent link can't hold both` : `3 has two children: 1 and 6`;
      edge = t >= tCut + 0.6 ? P.found : t >= tBoth && t < tSucc ? P.error : P.amber;
    }
    bottom.set(`<div style="font-size:50px;font-weight:650;white-space:nowrap">${line ?? ""}</div>`, 960, 885, line ? 1 : 0, { edge });
  }
  return { W, frame: frame_ };
}
