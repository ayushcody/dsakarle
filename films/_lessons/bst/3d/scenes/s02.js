// s02 "What you need first": the lesson's prereqs (curriculum: trees, binary-search).
// Tool 1, the lantern tree from the Trees film: a root, at most two children (left, right), and a subtree outlined.
// Tool 2, Arjun's number game from the Binary Search film: 16 cards halve 16 -> 8 -> 4 -> 2 -> 1 (code tools.halving).
// Each tool becomes a card that drops into Tara's satchel (they come back in the recap).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, line, tile, THREE, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, card2, mono, cap, moodOf, satchelHtml, pad } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: -3, r: 16, seed: 9 });
  // tool 1: a lantern tree standing up in the clearing (x, y), hung on ropes
  const LT = { r: [-3.2, 4.3], l: [-5.4, 2.7], rr: [-1.0, 2.7], ll: [-6.5, 1.1], lr: [-4.3, 1.1] }, LZ = -1.5;
  const lampM = (col) => new THREE.MeshStandardMaterial({ color: new THREE.Color(col), emissive: new THREE.Color(col), emissiveIntensity: 0.9, roughness: 0.3, transparent: true });
  const lamps = Object.fromEntries(Object.entries(LT).map(([k, [x, y]]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), lampM(P.amber)); m.position.set(x, y, LZ); m.castShadow = true; W.scene.add(m); return [k, m]; }));
  const ropes = [["r", "l"], ["r", "rr"], ["l", "ll"], ["l", "lr"]].map(([a, b]) => ({ a, b, ln: line(W, [[LT[a][0], LT[a][1], LZ], [LT[b][0], LT[b][1], LZ]], { color: P.ink2, r: 0.04 }) }));
  const sub = (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.9), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.teal), transparent: true, opacity: 0, depthWrite: false })); m.position.set(-5.4, 1.85, LZ - 0.4); W.scene.add(m); return m; })();
  const Lroot = pill(W, "root", { size: 46, color: P.coralInk }), Lleft = pill(W, "left", { size: 44, color: P.teal }), Lright = pill(W, "right", { size: 44, color: P.indigo }), Lsub = pill(W, "a subtree", { size: 46, color: P.teal });
  // tool 2: sixteen cards in a row that halve
  const HV = D.tools.halving, NC = HV[0], CX = 4.6, CS = 0.46;
  const cards = [...Array(NC)].map(() => tile(W, null, { w: 0.4, h: 0.85, d: 0.12 }));
  const tara = mkTara(W, { lantern: false });
  const word = card2(W), tools = card2(W), halv = card2(W);
  const tTree = c("tree", 3), tRoot = c("root", 6), tTwo = c("two", 8), tLeft = c("left", 9), tRight = c("right", 10), tSub = c("subtree", 12);
  const tGame = c("game", 15), tMid = c("middle", 17), tHalf = c("half", 19), tToday = c("today", 26);
  const tH = [c("h16", 21), c("h8", 22), c("h4", 23), c("h2", 24), c("h1", 25)];
  const cam = camRig([
    { t: 0, pos: [-3.2, 3.0, 10.5], look: [-3.6, 2.5, LZ] },
    { t: 0.2, pos: [-3.4, 3.1, 11.0], look: [-3.6, 2.4, LZ], d: 5 },
    { t: tGame - 0.5, pos: [CX, 3.4, 9.2], look: [CX, 0.7, 0.4], d: 3.59 },
    { t: tToday - 0.3, pos: [0.4, 3.6, 12.0], look: [0, 2.0, -0.4], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.12);
    gd.set(t, { lantern: lan, pool: 0.6 });
    // the lantern tree: lanterns pop in (root first), ropes draw, the left subtree glows teal
    const pop = { r: ramp(t, 0.2, 0.6, E.outBack), l: ramp(t, 0.5, 0.6, E.outBack), rr: ramp(t, 0.6, 0.6, E.outBack), ll: ramp(t, 0.8, 0.6, E.outBack), lr: ramp(t, 0.9, 0.6, E.outBack) };
    Object.entries(lamps).forEach(([k, m]) => {
      const sway = 0.04 * Math.sin(t * 1.6 + m.position.x);
      m.scale.setScalar(Math.max(0.001, pop[k])); m.position.x = LT[k][0] + sway;
      const hot = (k === "r" && t >= tRoot && t < tSub) || ((k === "l" || k === "rr") && t >= tTwo && t < tSub) || (["l", "ll", "lr"].includes(k) && t >= tSub);
      m.material.color.set(hot ? (k === "r" ? P.coral : ["l", "ll", "lr"].includes(k) && t >= tSub ? P.teal : k === "l" ? P.teal : k === "rr" ? P.indigo : P.amber) : P.amber);
      m.material.emissive.copy(m.material.color); m.material.emissiveIntensity = hot ? 0.6 : 0.9;
    });
    ropes.forEach((r, i) => r.ln.draw(ramp(t, 0.6 + i * 0.12, 0.6), 1));
    sub.material.opacity = 0.18 * win(t, tSub, 1e9, 0.4);
    pin(W, Lroot, [LT.r[0], LT.r[1] + 0.75, LZ], win(t, tRoot, tSub, 0.3), { refDist: 9 });
    pin(W, Lleft, [LT.l[0] - 0.6, LT.l[1] + 0.6, LZ], win(t, tLeft, tSub, 0.3), { refDist: 9 });
    pin(W, Lright, [LT.rr[0] + 0.6, LT.rr[1] + 0.6, LZ], win(t, tRight, tSub, 0.3), { refDist: 9 });
    pin(W, Lsub, [LT.l[0], 0.2, LZ], win(t, tSub, 1e9, 0.3), { refDist: 9 });
    // the halving row: from the middle, the half that can't hold the answer greys and drops
    const alive = (i) => { let lo = 0, hi = NC - 1; for (let k = 1; k < HV.length; k++) if (t >= tH[k]) { const m = (lo + hi + 1) >> 1; if (k % 2) lo = m; else hi = m - 1; } return i >= lo && i <= hi; };
    cards.forEach((cd, i) => {
      const k = ramp(t, tGame - 0.4 + i * 0.04, 0.5, E.outBack), a = alive(i), mid = t >= tMid && t < tH[1] && (i === 7 || i === 8);
      cd.set({ x: CX + (i - (NC - 1) / 2) * CS, z: 0.6, y: a ? 0 : -0.25, fade: k > 0.01 ? (a ? 1 : 0.45) : 0, tint: mid ? P.coral : a ? (theme === "dark" ? "#E9DFC9" : "#F1E8D4") : (theme === "dark" ? "#3A3633" : "#8E8780"), tintK: 1 });
    });
    const hk = tH.reduce((k, ht, i) => (t >= ht ? i : k), -1);
    halv.set(`<div style="font-size:50px;font-weight:650;white-space:nowrap">${HV.map((v, i) => `<span style="opacity:${i <= hk ? 1 : 0.25}">${mono(String(v), i === HV.length - 1 && i <= hk ? P.foundInk : P.ink, 60)}</span>`).join(`<span style="color:${P.ink3}"> → </span>`)}</div>`,
      1180, 300, win(t, tH[0] - 0.2, tToday + 1.2, 0.3), { edge: hk === HV.length - 1 ? P.found : P.rule });
    tara.set({ x: lerp(-0.4, CX + 3.0, ramp(t, tGame - 0.6, 1.4)), z: lerp(1.0, 2.6, ramp(t, tGame - 0.6, 1.4)), scale: 1.4, fade: 1, glow: 0.2, refDist: 9, nameOp: win(t, 0.6, 4.5, 0.3) });
    // top: the tool's name; bottom left: the satchel
    word.set(t < tGame - 0.3 ? `<div style="font-size:56px;font-weight:700">${mono("1", P.coral, 56)} a tree <span style="font-size:40px;color:${P.ink3};font-weight:600">· from Trees</span></div>`
      : `<div style="font-size:56px;font-weight:700">${mono("2", P.coral, 56)} halving <span style="font-size:40px;color:${P.ink3};font-weight:600">· from Binary search</span></div>`,
      960, 165, win(t, tTree, tGame - 0.3, 0.3) + win(t, tGame, 1e9, 0.3), { edge: P.coral });
    const k1 = ramp(t, tGame - 0.6, 0.6, E.outBack), k2 = ramp(t, tToday, 0.6, E.outBack);
    tools.set(satchelHtml(P, k1, k2), 70, 880, win(t, tGame - 0.6, 1e9, 0.3), { ax: 0, ay: -50, edge: P.amber, pad: "14px 30px" });
  }
  return { W, frame: frame_ };
}
