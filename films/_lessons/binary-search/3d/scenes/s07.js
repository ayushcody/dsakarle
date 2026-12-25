// s07 "One by one vs halving" (slow vs smart): along the platform a line of 100 cards; Arjun walks it one by one,
// Tara halves it in 7 jumps. Worst-case looks from code/examples.json race: 100 vs 7, 1,000 vs 10, 1,000,000 vs 20.
// Then the cost in plain words: doubling adds one look, O(log n) time, O(1) extra space (lo, hi, mid).
import { THREE, E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pin, pill, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, card2, mono, cap, moodOf, PY } from "./world.js";
import D from "./data.js";

const fmt = (n) => n.toLocaleString("en-US");

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W, { cx: 4 });
  // 100 cards standing in a line along the platform (instanced), coloured per frame
  const n = 100, X0 = -3.6, DX = 0.152, Z = 2.4;
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.125, 0.7, 0.05), new THREE.MeshStandardMaterial({ roughness: 0.8 }), n); im.castShadow = true; W.scene.add(im);
  { const M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { M.makeTranslation(X0 + i * DX, 1.75 + 0.05 * Math.sin(i * 0.7), Z); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; }
  const cream = new THREE.Color(theme === "dark" ? "#E9DFC9" : "#F1E8D4"), grey = new THREE.Color(theme === "dark" ? "#3A3633" : "#8E8780"), coral = new THREE.Color(P.coral), tealC = new THREE.Color(P.teal), tmp = new THREE.Color();
  for (let i = 0; i < n; i++) im.setColorAt(i, cream);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const left = card2(W), right = card2(W), top = card2(W), cost = card2(W);
  const tRace = c("race", 1.5), t100 = c("n100", 5), t1k = c("n1k", 11), t1m = c("n1m", 15), tTwenty = c("twenty", 19), tDouble = c("double", 22), tLog = c("log", 26), tSpace = c("space", 30);
  // Tara's 7 halvings over the 100 (the game's ranges, shifted to 0-based cards)
  const R = [[1, 100], ...D.game.map((g) => [g.nlo, g.nhi])];
  const cam = camRig([
    { t: 0, pos: [3.9, 3.0, 16.5], look: [3.9, 1.6, Z] },
    { t: tDouble - 0.6, pos: [3.9, 3.4, 17.5], look: [3.9, 2.4, Z - 1], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.75);
    st.set(t, { lantern: lan, board: { top: "ONE BY ONE  VS  HALVING", big: "" } });
    // Arjun's walk: one card per tick; Tara's halving: 7 steps in 3.5 s
    const walk = clamp((t - t100) / 14) * n, hk = Math.min(7, Math.floor(Math.max(0, t - t100) / 0.5));
    const [a, b] = R[hk];
    for (let i = 0; i < n; i++) {
      const v = i + 1, checked = v <= walk, out = (v < a || v > b) && t >= t100;
      tmp.copy(cream); if (out) tmp.lerp(grey, 0.9); if (checked) tmp.lerp(tealC, 0.0).lerp(new THREE.Color(P.indigo), 0.55); if (v === D.secret && hk === 7) tmp.copy(new THREE.Color(P.found));
      im.setColorAt(i, tmp);
    }
    im.instanceColor.needsUpdate = true;
    arjun.set({ x: X0 + Math.min(n - 1, walk) * DX, z: Z + 0.9, scale: 1.3, fade: 1, glow: 0.3, refDist: 10, nameOp: win(t, 0, t100 + 3, 0.3), hop: 0.06 * Math.abs(Math.sin(t * 9)) * (t > t100 && walk < n ? 1 : 0) });
    const tx = X0 + ((a + b) / 2 - 1) * DX;
    tara.set({ x: lerp(X0 + 49.5 * DX, tx, ramp(t, t100, 0.4)), z: Z - 0.9, scale: 1.3, fade: 1, glow: 0.3, refDist: 10, nameOp: win(t, 0, t100 + 3, 0.3), hop: 0.12 * Math.abs(Math.sin(Math.PI * ((t - t100) / 0.5))) * (hk < 7 && t > t100 ? 1 : 0) });
    // the race (HUD): n, then the two counters, on the narrator's numbers
    const race = D.race, ri = t >= t1m ? 2 : t >= t1k ? 1 : 0, r = race[ri];
    const roll = ri === 0 ? Math.round(walk) : Math.round(r.linear * ramp(t, ri === 1 ? t1k : t1m, 1.6, E.in));
    const raceOn = win(t, t100 - 0.3, tDouble - 0.4, 0.3);
    top.set(`<div style="font-size:56px;font-weight:650">${mono(fmt(r.n), P.ink, 68)} numbers</div>`, 960, 165, raceOn, { edge: P.rule });
    left.set(`${cap("one by one", P.indigo, 32)}${mono(fmt(Math.max(0, roll)), P.indigo, 88)}<div style="font-size:40px;color:${P.ink2}">checks</div>`, 330, 400, raceOn, { edge: P.indigo, style: "min-width:460px" });
    const hb = ri === 0 ? hk : r.binary;
    right.set(`${cap("halving", P.teal, 32)}${mono(String(hb), P.foundInk, 88)}<div style="font-size:40px;color:${P.ink2}">looks</div>`, 1590, 400, raceOn * (ri === 0 ? 1 : ramp(t, (ri === 1 ? t1k : t1m) + 0.8, 0.3) > 0 ? 1 : 1), { edge: P.found, style: "min-width:460px", scale: ri === 2 ? 1 + 0.08 * Math.sin(Math.PI * clamp((t - tTwenty) / 0.5)) : 1 });
    // the cost in plain words
    cost.set(`<div style="font-size:54px;font-weight:650">double the list → ${mono("+1", P.coralInk, 64)} look</div>` +
      `<div style="margin-top:14px;font-size:50px;font-weight:650;opacity:${ramp(t, tLog, 0.4).toFixed(2)}">time ${mono("O(log n)", P.coralInk, 64)}</div>` +
      `<div style="font-size:50px;font-weight:650;opacity:${ramp(t, tSpace, 0.4).toFixed(2)}">space ${mono("O(1)", P.coralInk, 64)} <span style="font-size:40px;color:${P.ink2}">lo, hi, mid</span></div>`,
      960, 820, win(t, tDouble, 1e9, 0.4), { edge: P.coral, pad: "20px 44px" });
  }
  return { W, frame: frame_ };
}
