// s06 "A thousand doors" (SIGNATURE, the hook answered at scale): dusk. 1,023 doors, ten rows deep, every lantern lit
// (code/examples.json signature: values 1..1023, root 512). Looking for 701: at each door the losing side's lanterns go out
// branch by branch, rippling down the rows, and the camera pushes in on what is left: 1023 511 255 127 63 31 15 7 3 1,
// ten doors. Tara and Arjun watch from the near edge. Then a new entry, 1,024, walks the right edge (ten doors) and
// hangs one new door at the bottom; nothing else moves.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, tara as mkTara, arjun as mkArjun, THREE } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, bigGarden, card2, mono, cap, moodOf } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 60, fogFar: 220 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: 2, r: 46, trees: 80, seed: 5, lawnPad: 40 });
  const G = D.signature, B = bigGarden(W, { n: G.n, SX: 0.075, SZ: 3.2, z0: -14 });
  const NEW = G.n + 1, ZB = -14 + 9 * 3.2, SX = 0.075;
  // the new door (1,024): hangs to the right of 1,023, one row lower
  const nd = (() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.3, 0.03), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.found), emissive: new THREE.Color(P.found), emissiveIntensity: 0.4, transparent: true })); W.scene.add(m); return m; })();
  const ndLamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.found).multiplyScalar(2.2), toneMapped: false, transparent: true })); W.scene.add(ndLamp);
  const ndPath = new THREE.Mesh(new THREE.BoxGeometry(1, 0.014, 0.07), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.found), transparent: true })); W.scene.add(ndPath);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const asked = pill(W, "", { font: "mono", size: 60, color: "#FFFFFF" }), newL = pill(W, "", { font: "mono", size: 60, color: "#FFFFFF" });
  const top = card2(W), gauge = card2(W), bottom = card2(W);
  const tOpen = c("doors", 3), tLit = c("lit", 6), tKey = c("key", 8);
  const t512 = c("c512", 11), tS1 = c("s1", 13), t768 = c("c768", 17), tS2 = c("s2", 19), tBranch = c("branch", 23);
  const tRun = c("run", 27), tOne = c("one", 33), tTen = c("ten", 35), tArj = c("arj", 38), tNew = c("new", 42), tHang = c("hang", 45), tQuick = c("quick", 48);
  // step times: compare at path[k], then step k+1 rules out a side. Steps 3..9 run quickly through s06c.
  const nSteps = G.path.length - 1, stepT = [tS1, tS2], per = Math.max(0.45, (tOne - 0.3 - tRun) / (nSteps - 2));
  for (let k = 2; k < nSteps; k++) stepT.push(tRun + (k - 2) * per);
  const cmpT = [t512, t768, ...stepT.slice(1, nSteps).map((s) => s + 0.05)];
  const foundT = stepT[nSteps - 1] + 0.35;
  // live range after each step, and when each value goes out
  const ranges = [[1, G.n]]; G.path.slice(0, -1).forEach((a, k) => { const [lo, hi] = ranges[k]; ranges.push(G.key > a ? [a + 1, hi] : [lo, a - 1]); });
  const outT = {}, pathT = {};
  B.nodes.forEach((n) => {
    const k = G.path.indexOf(n.v);
    if (k >= 0) { pathT[n.v] = k; return; }
    for (let s = 1; s < ranges.length; s++) if (n.v < ranges[s][0] || n.v > ranges[s][1]) { outT[n.v] = stepT[s - 1] + 0.12 + 0.11 * Math.max(0, n.d - s); return; }
  });
  const spine = []; { let lo = 1, hi = G.n; while (lo <= hi) { const m = (lo + hi) / 2; spine.push(m); lo = m + 1; } }
  // camera: over Tara's shoulder, rise high over the garden, push in on what is left after each step, back down to the pair
  const focus = (k) => { // camera over the live subtree after step k
    const [lo, hi] = ranges[k], xc = ((lo + hi) / 2 - B.root) * SX, d = k, z0 = -14 + d * 3.2, w = (hi - lo + 1) * SX, depth = ZB - z0;
    const H = Math.max(w * 0.55, depth * 0.62, 9.5), look = [xc, 0.4, Math.min((z0 + ZB) / 2 + 0.4, ZB - 2.2)];
    return { pos: [look[0], H, look[2] + H * 1.1], look };
  };
  const keys = [{ t: 0, pos: [0, 3.4, 27.5], look: [0, 0.6, 10] }, { t: 0.3, pos: [0, 4.4, 28.5], look: [0, 0.4, 8], d: 4 }];
  keys.push({ t: tLit + 0.6, pos: [0, 30, 44], look: [0, 0, -1.5], d: 4.5 });
  [1, 2].forEach((k) => { const f = focus(k); keys.push({ t: stepT[k - 1] + 1.2, pos: f.pos, look: f.look, d: 2.4 }); });
  for (let k = 3; k <= nSteps; k++) { const f = focus(k); keys.push({ t: stepT[k - 1] + 0.25, pos: f.pos, look: f.look, d: Math.max(1.15, per * 1.6) }); }
  keys.push({ t: tArj - 0.6, pos: [-1.6, 3.4, 27.5], look: [1.5, 0.6, 10], d: 3.76 });
  keys.push({ t: tNew - 0.3, pos: [24, 22, 40], look: [22, 0, 4], d: 3.79 });
  keys.push({ t: tHang + 1.0, pos: [33, 5.0, 26.5], look: [38.5, 0.2, 17.2], d: 4.13 });
  const cam = camRig(keys);
  const fmt = (n) => n.toLocaleString("en-US");

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.72, { bloom: 0.6 });
    if (theme !== "dark") { W.mood({ sun: 1, storm: 0.55, aperture: 0.0006, bloom: 0.7 }); W.key.intensity *= 0.6; }
    gd.set(t, { lantern: lan, pool: 0.5 });
    let curK = -1; cmpT.forEach((ct, i) => { if (t >= ct) curK = i; });
    const spineK = Math.floor(clamp((t - tNew) / ((tHang - tNew) / spine.length), 0, spine.length));
    const outOf = (v) => { if (t >= tNew - 0.4) return outT[v] !== undefined ? 1 - ramp(t, tNew - 0.4 + 0.04 * B.depthOf(v), 0.8) : 0; return outT[v] !== undefined ? ramp(t, outT[v], 0.55) : 0; };
    B.set(t, {
      show: (v) => ramp(t, 0.2 + 0.16 * B.depthOf(v), 0.6, E.outBack),
      out: (v) => Math.max(1 - ramp(t, tLit - 0.4 + 0.12 * B.depthOf(v), 0.5), outOf(v)),
      role: (v) => {
        if (t >= tNew - 0.4) { const i = spine.indexOf(v); return i >= 0 && i < spineK ? "path" : null; }
        const k = pathT[v]; if (k === undefined) return null;
        if (v === G.key && t >= foundT) return "found";
        if (k < curK || (k === curK && t >= (stepT[k] ?? 1e9))) return "path";
        return k === curK ? "cmp" : null;
      },
    });
    // the new door, 1,024
    const hk = ramp(t, tHang, 0.6, E.outBack), px = (G.n - B.root) * SX, nx = (NEW - B.root) * SX, nz = ZB + 3.2;
    nd.visible = ndLamp.visible = ndPath.visible = hk > 0.01;
    nd.position.set(nx, 0.15 * hk, nz); nd.scale.set(1.3, 1.3 * hk, 1.3); ndLamp.position.set(nx, 0.6 * hk, nz);
    ndPath.position.set((px + nx) / 2, 0.015, (ZB + nz) / 2); ndPath.rotation.y = Math.atan2(-(nz - ZB), nx - px); ndPath.scale.set(Math.hypot(nx - px, nz - ZB) * hk, 1, 1);
    // the asked door's number, on a coral pill
    const av = curK >= 0 && t < tArj - 0.8 ? G.path[curK] : null;
    if (av !== null) {
      const p = B.pos(av), done = av === G.key && t >= foundT;
      asked.style.background = done ? P.found : (t >= (stepT[curK] ?? 1e9) ? P.teal : P.coral); asked.__t !== String(av) && (asked.innerHTML = String(av), asked.__t = String(av));
      pin(W, asked, [p[0], 0.75, p[2]], 1, { refDist: 14, minPx: 60 });
    } else asked.style.opacity = 0;
    newL.innerHTML = fmt(NEW); newL.style.background = P.found;
    pin(W, newL, [nx, 0.95, nz], hk * win(t, tHang, 1e9, 0.3), { refDist: 10, minPx: 60 });
    // Tara and Arjun at the near edge of the garden
    tara.set({ x: -0.9, z: 19.5, face: 1, scale: 1.3, fade: 1, glow: 0.8, refDist: 10, nameOp: win(t, tArj - 0.4, tNew - 0.6, 0.3) + win(t, 0.6, tOpen + 1.2, 0.3) });
    arjun.set({ x: 0.9, z: 19.5, face: -1, scale: 1.3, fade: 1, glow: 0.8, refDist: 10, nameOp: win(t, tArj - 0.4, tNew - 0.6, 0.3) + win(t, 0.6, tOpen + 1.2, 0.3), hop: 0.07 * Math.abs(Math.sin(t * 7)) * win(t, tArj, tNew - 0.6, 0.2) });
    // HUD: the key (top), doors still possible (right), what just happened (bottom)
    top.set(t < tKey - 0.2 ? `<div style="font-size:54px;font-weight:650">${mono(fmt(G.n), P.ink, 64)} doors, ${mono(String(G.levels ?? 10), P.ink, 64)} rows deep</div>` : t < tNew - 0.4 ? `<div style="font-size:54px;font-weight:650">find entry ${mono(String(G.key), P.coralInk, 64)}</div>`
      : `<div style="font-size:54px;font-weight:650">add entry ${mono(fmt(NEW), P.foundInk, 64)}</div>`, 960, 165, win(t, 0.4, tArj - 0.6, 0.3) + win(t, tNew - 0.2, 1e9, 0.3), { edge: t < tNew ? P.coral : P.found });
    const stepsDone = stepT.filter((s) => t >= s + 0.3).length, left = t >= foundT ? 1 : G.counts[stepsDone];
    gauge.set(`${cap("doors still possible", P.ink3, 28)}${mono(fmt(left), left === 1 ? P.foundInk : P.ink, 96)}${cap(`doors checked: ${Math.min(curK + 1, G.checked)}`, P.ink2, 28)}`,
      1690, 330, win(t, tLit, tArj - 0.6, 0.3), { edge: left === 1 ? P.found : P.rule, pad: "14px 30px" });
    const btxt = t >= tNew - 0.2 ? `<div style="font-size:50px;font-weight:650">${mono(String(spine.length), P.ink, 60)} doors walked, then ${mono("1", P.foundInk, 60)} new door. Nothing else moves.</div>`
      : `<div style="font-size:52px;font-weight:650">${mono("701", P.foundInk, 64)} after only ${mono(String(G.checked), P.foundInk, 64)} doors</div>`;
    bottom.set(btxt, 960, 885, t >= tNew - 0.2 ? win(t, tHang, 1e9, 0.3) : win(t, tTen, tArj - 0.6, 0.3), { edge: P.found });
  }
  return { W, frame: frame_ };
}
