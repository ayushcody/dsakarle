// s03 "Look at the last move" (hook.paragraphs[1], the idea in the world): Tara stands on stair 10. Two ghost Taras show
// where the last move came from: stair 9 (a 1-step arc, teal) and stair 8 (a 2-step arc, indigo); ways(10) = ways(9) +
// ways(8) docks at the bottom. Then the plain recursion tree grows in the sky, level by level (code/examples.json
// "tree", 177 calls). Tara spots the repeats: ways(8) twice, ways(7) three times; stair 2 is asked 34 times; every
// repeat turns error red.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, line, tara } from "./lib.js";
import { setup, fort, cast, lantern, box, cap, mono, stairX, stairTop, N, FACE_Z } from "./fort.js";
import { skyTree } from "./tree.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const F = fort(W);
  const { ta, ar } = cast(W); lantern(ta, dark); lantern(ar, dark);
  const g9 = tara(W, { name: "" }), g8 = tara(W, { name: "" }); lantern(g9, false); lantern(g8, false);
  const arc = (a, b, h) => { const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([lerp(stairX(a), stairX(b), u), lerp(stairTop(a), stairTop(b), u) + 0.95 + Math.sin(Math.PI * u) * h, 0.15]); } return pts; };
  const a9 = line(W, arc(9, 10, 0.5), { color: P.teal, r: 0.05 }), a8 = line(W, arc(8, 10, 0.85), { color: P.indigo, r: 0.05 });
  const p9 = pill(W, "+1", { font: "mono", size: 56, weight: 700, color: P.teal, style: `border:3px solid ${P.teal}` });
  const p8 = pill(W, "+2", { font: "mono", size: 56, weight: 700, color: P.indigo, style: `border:3px solid ${P.indigo}` });
  const form = tag(W, "", { size: 44 }), count = tag(W, "", { size: 44 }), spot = tag(W, "", { size: 44 });
  const TR = skyTree(W), nodes = TR.nodes;

  const T = { last: c("last", 2.5), ten: c("ten", 5), nine: c("nine", 7.5), eight: c("eight", 10), every: c("every", 13), so: c("so", 16),
    rec: c("rec", 25.5), asks9: c("asks9", 28), asks8: c("asks8", 30.5), down: c("down", 34),
    tw: c("tw", 37.5), seven: c("seven", 39.5), right: c("right", 42), calls: c("calls", 44), two: c("two", 47), rep: c("rep", 50) };
  const depthT = (d) => (d === 0 ? T.rec - 0.2 : d === 1 ? T.asks9 : d === 2 ? T.asks8 : T.asks8 + 1.2 + (d - 3) * Math.max(0.35, (T.down + 1.5 - T.asks8 - 1.2) / 6));
  const cam = camRig([
    { t: 0, pos: [4.4, 5.6, 9.6], look: [3.2, 4.6, 0] },
    { t: 0.05, pos: [3.9, 5.5, 8.8], look: [3.0, 4.6, 0], d: 3.0 },
    { t: T.so - 0.3, pos: [3.0, 5.4, 10.2], look: [2.7, 4.6, 0], d: 2.0 },
    { t: T.rec - 0.6, pos: [0.4, 10.0, 19.5], look: [0.4, 10.2, 0], d: 2.2 },
    { t: T.asks8 + 0.8, pos: [0.4, 7.4, 24.5], look: [0.3, 7.5, 0], d: 3.6 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.4, dusk: 0.12, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.6 : 0, cloudFade: 1 - ramp(t, T.rec - 2, 1.5) });
    const vals = [...Array(N + 1)].map((_, i) => (i === 0 ? null : String(i)));
    const hi = [...Array(N + 1)].map((_, i) => (i === 9 && t >= T.nine ? P.teal : i === 8 && t >= T.eight ? P.indigo : null));
    F.set(t, { vals, plaquePx: 56, plaqueW: 70, refDist: 9, plaqueColor: hi.map((h) => h ?? P.ink2), plaqueEdge: hi.map((h) => h ?? P.edge),
      plaqueOpAll: 1 - ramp(t, T.rec, 0.6), tint: hi, tintK: hi.map((h) => (h ? 0.35 : 0)), torches: dark ? 1 : 0.15 });
    // Tara on stair 10; the ghosts of where she came from
    ta.set({ ...{ x: stairX(10), y: stairTop(10) + 0.06, z: 0.15 }, scale: 1.45, face: -1, refDist: 7, nameOp: win(t, 0.3, T.nine, 0.4) + win(t, T.tw - 0.3, T.right + 1, 0.3) });
    g9.set({ x: stairX(9), y: stairTop(9) + 0.06, z: 0.15, scale: 1.45, face: 1, fade: 0.38 * win(t, T.nine, T.rec + 0.5, 0.4), refDist: 7, nameOp: 0 });
    g8.set({ x: stairX(8), y: stairTop(8) + 0.06, z: 0.15, scale: 1.45, face: 1, fade: 0.38 * win(t, T.eight, T.rec + 0.5, 0.4), refDist: 7, nameOp: 0 });
    ar.set({ x: F.PX + 0.4, y: F.PH, z: 0.1, scale: 1.45, face: -1, refDist: 7, nameOp: 0 });
    const pulse = 1 + 0.08 * Math.sin((t - T.every) * 6) * win(t, T.every, T.so, 0.3);
    a9.draw(ramp(t, T.nine + 0.3, 0.8), win(t, T.nine, T.rec + 0.4, 0.3));
    a8.draw(ramp(t, T.eight + 0.3, 0.8), win(t, T.eight, T.rec + 0.4, 0.3));
    pin(W, p9, [lerp(stairX(9), stairX(10), 0.5), stairTop(9.5) + 1.55, 0.2], win(t, T.nine + 0.6, T.rec + 0.3, 0.3), { refDist: 7, scale: pulse });
    pin(W, p8, [lerp(stairX(8), stairX(10), 0.5) - 0.1, stairTop(9) + 1.95, 0.2], win(t, T.eight + 0.6, T.rec + 0.3, 0.3), { refDist: 7, scale: pulse });
    text(form, box(P, `${mono("ways(10)", P.coralInk, 64)} ${mono("=", P.ink2, 64)} ${mono("ways(9)", P.teal, 64)} ${mono("+", P.ink2, 64)} ${mono("ways(8)", P.indigo, 64)}`, { edge: P.coral, bw: 3 }));
    hud(form, 960, 900, win(t, T.so, T.asks8 + 0.5, 0.35), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.so, 0.5, E.outBack)) });
    // the tree in the sky
    const hl8 = t >= T.tw, hl7 = t >= T.seven, redAll = t >= T.rep, two = win(t, T.two, T.rep + 0.2, 0.3);
    TR.set(t, {
      grow: (i) => ramp(t, depthT(nodes[i].d) + (nodes[i].d >= 3 ? TR.jit[i] * 0.3 : 0), 0.5, E.out),
      color: (i) => { const k = nodes[i].k; if (redAll && TR.repeat[i]) return P.error; if ((hl8 && k === 8) || (hl7 && k === 7)) return P.coral; if (two > 0.5 && k === 2) return P.amber; return dark ? "#E6DCCB" : "#3E4C5E"; },
      glow: (i) => { const k = nodes[i].k; return (redAll && TR.repeat[i]) || (hl8 && k === 8) || (hl7 && k === 7) || (two > 0.5 && k === 2) ? 0.45 : 0.1; },
      pop: (i) => { const k = nodes[i].k; return (k === 8 ? 0.25 * win(t, T.tw, T.seven + 1, 0.2) : 0) + (k === 7 ? 0.25 * win(t, T.seven, T.right + 1, 0.2) : 0) + (k === 2 ? 0.6 * two : 0); },
      labelColor: (i) => { const k = nodes[i].k; return redAll && TR.repeat[i] ? P.error : (hl8 && k === 8) || (hl7 && k === 7) ? P.coralInk : P.ink; },
      labelOn: (i) => { const n = nodes[i]; return n.d <= 1 ? 1 : (n.k === 8 && t >= T.tw) || (n.k === 7 && t >= T.seven) ? win(t, n.k === 8 ? T.tw : T.seven, T.calls, 0.3) : 0; },
      refDist: 20,
    });
    // what Tara spotted (top right), the count and stair 2 (right column)
    const n8 = nodes.filter((n) => n.k === 8).length, n7 = nodes.filter((n) => n.k === 7).length;
    text(spot, box(P, `<div style="font-size:48px;font-weight:650;color:${P.ink}">${mono("ways(8)", P.coralInk, 56)} asked ${mono(`×${n8}`, P.coralInk, 64)}</div><div style="font-size:48px;font-weight:650;color:${P.ink};opacity:${hl7 ? 1 : 0}">${mono("ways(7)", P.coralInk, 56)} asked ${mono(`×${n7}`, P.coralInk, 64)}</div>`, { edge: P.coral, pad: "10px 30px", align: "left" }));
    hud(spot, 60, 1000, win(t, T.tw, T.calls, 0.3), { ax: 0, ay: -100 });
    text(count, box(P, `${cap("plain recursion", P.ink3, 30)}${mono(nodes.length, P.error, 96)}<div style="font-size:44px;color:${P.ink2}">calls</div><div style="opacity:${t >= T.two ? 1 : 0};margin-top:8px;font-size:44px;color:${P.ink}">${mono("ways(2)", P.amberInk, 52)} ${mono(`×${D.asked["2"]}`, P.amberInk, 60)}</div>`, { edge: P.error, pad: "12px 36px" }));
    hud(count, 1730, 640, win(t, T.calls, 1e9, 0.3), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, T.calls, 0.5, E.outBack)) });
  }
  return { W, frame };
}
