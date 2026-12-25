// s06 "Scan or halve" (slow vs smart): one million sorted names as two long strips of cards. Top lane: Tara scans one
// card at a time, the looks counter racing toward 1,000,000. Bottom lane: the amber window halves every look,
// 1,000,000 → 500,000 → 250,000 … and stops at 20 looks (code/examples.json). Then O(n), O(log n), O(1) on average.
import { THREE, E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text, frame as kframe, stepped, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { statCard, chip, dark } from "./home.js";
import D from "./data.js";

const fmt = (n) => n.toLocaleString("en-US");

function strip(W, n, o) {
  const P = W.P;
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#FFFFFF"), roughness: 0.8 });
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(o.w * 0.82, 0.8, 0.5), mat, n); im.castShadow = true; im.receiveShadow = true; W.scene.add(im);
  const col = new THREE.Color(), M = new THREE.Matrix4();
  const base = new THREE.Color(dark(W) ? "#9A8E82" : "#C9C0B3"), gone = new THREE.Color(dark(W) ? "#5E5650" : "#A9A298"), hi = new THREE.Color(o.hi);
  for (let i = 0; i < n; i++) { M.makeTranslation(o.x0 + i * o.w, 0.4, o.z); im.setMatrixAt(i, M); im.setColorAt(i, base); }
  let key = "";
  return {
    X: (i) => o.x0 + i * o.w,
    set(live0, live1, mark) {
      const k = `${live0}|${live1}|${mark}`; if (k === key) return; key = k;
      for (let i = 0; i < n; i++) { const c = i === mark ? hi : i < live0 || i >= live1 ? gone : base; im.setColorAt(i, col.copy(c)); M.makeTranslation(o.x0 + i * o.w, i < live0 || i >= live1 ? 0.15 : 0.4, o.z); im.setMatrixAt(i, M); }
      im.instanceColor.needsUpdate = true; im.instanceMatrix.needsUpdate = true;
    },
  };
}

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 30, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Searching");
  const bd = backdrop(W, { clouds: 5, z: -10 });
  const NC = 48, CW = 0.27, X0 = -((NC - 1) * CW) / 2;
  const A = strip(W, NC, { x0: X0, z: -1.0, w: CW, hi: P.teal }), B = strip(W, NC, { x0: X0, z: 1.3, w: CW, hi: P.found });
  const win2 = kframe(W, { color: P.amber });
  const tara = mkTara(W, { lantern: false });
  const lA = pill(W, "scan", { size: 46, color: P.teal }), lB = pill(W, "halve", { size: 46, color: P.amberInk });
  const cA = tag(W, "", { size: 40 }), cB = tag(W, "", { size: 40 }), os = tag(W, "", { size: 40 }), note = tag(W, "", { size: 40 });
  const TGT = 31; // where the name sits along the strip (a picture position; the counts come from code)

  const tMil = c("million", 2), tScan = c("scan", 5), tHalve = c("halve", 8.5), tH500 = c("h500", 11), tTw = c("twenty", 16),
    tOn = c("on", 1e9), tLog = c("logn", 1e9), tDbl = c("double", 1e9), tO1 = c("o1", 1e9), tSortF = c("sortf", 1e9), tJust = c("just", 1e9);
  // halving: after n looks, D.bigSteps[n] candidates are left (n = 0..19); look 20 checks the last one: found.
  // Looks 1..20 are spread from "five hundred thousand" to "twenty looks".
  const hs = D.bigSteps, NL = D.bigHalve; // hs = [1,000,000, 500,000, …, 1] (20 entries), NL = 20 looks
  const lookT = (n) => lerp(tH500 - 0.6, tTw + 0.4, Math.pow((n - 1) / (NL - 1), 0.75));
  const cam = camRig([
    { t: 0, pos: [-6, 4.0, 10.5], look: [0, 0.2, 0] },
    { t: tMil - 0.3, pos: [0, 5.0, 11.6], look: [0, 0.4, 0.2], d: 2.0 },
    { t: tOn - 0.3, pos: [0, 6.0, 13.6], look: [0, -0.4, 0.2], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.06, aperture: 0.0005, bloom: 0.42 });
    bd.set(t, { cloudFade: 0.8 });
    // top lane: the scan crawls along, one card at a time
    const sp = t < tScan ? -1 : Math.min(NC - 1, Math.floor((t - tScan) * 0.9));
    A.set(0, NC, sp);
    const looksA = t < tScan ? 0 : Math.min(D.big, Math.round(D.big * Math.pow(clamp((t - tScan) / 40), 2.4)) + sp + 1);
    tara.set({ x: sp >= 0 ? A.X(sp) : X0 - 0.6, z: -0.2, face: 1, fade: 1, refDist: 9, nameOp: win(t, tScan - 0.2, tHalve, 0.3), hop: sp >= 0 && t < tOn ? Math.abs(Math.sin(t * 8)) * 0.05 : 0 });
    // bottom lane: the window halves every look
    const n = t < lookT(1) ? 0 : stepped(t, [...Array(NL)].map((_, i) => [lookT(i + 1), i + 1])); // looks done
    const done = n >= NL;
    // the strip shows the candidates on a log scale (48 cards stand for 1,000,000), so the window shrinks a little on
    // every look and reaches one card on the same look the counter reaches 1 left; on look 20 that card is found.
    const wc = done ? 1 : Math.pow(NC, Math.log2(hs[n]) / Math.log2(D.big));
    const f0 = TGT + 0.5 - ((TGT + 0.5) / NC) * wc;
    let l0 = Math.min(TGT, Math.round(f0)), l1 = Math.max(TGT + 1, Math.round(f0 + wc));
    if (wc <= 1.0001) { l0 = TGT; l1 = TGT + 1; }
    B.set(l0, l1, done ? TGT : -1);
    win2.set({ x0: B.X(l0) - CW / 2 - 0.05, x1: B.X(l1 - 1) + CW / 2 + 0.05, z: 1.3, h: 1.05, d: 0.7, fade: win(t, tHalve, 1e9, 0.3), glass: 0.05 });
    pin(W, lA, [X0 + (NC - 1) * CW, 1.25, -1.0], win(t, tScan - 0.2, tOn - 0.3, 0.3), { refDist: 12, ax: -100 });
    pin(W, lB, [X0 + (NC - 1) * CW, 1.4, 1.3], win(t, tHalve - 0.2, tOn - 0.3, 0.3), { refDist: 12, ax: -100 });
    // counters
    text(cA, statCard(P, "scan · looks", t >= tH500 - 1 && t < tOn ? `up to ${fmt(D.big)}` : fmt(looksA), { size: 60, color: t >= tH500 - 1 ? P.error : P.ink, edge: t >= tH500 - 1 ? P.error : P.rule, minW: 420 }));
    hud(cA, 330, 120, win(t, tScan - 0.2, tOn - 0.3, 0.3), { ax: -50, ay: 0 });
        text(cB, statCard(P, `halve · ${n} look${n === 1 ? "" : "s"}`, done ? `found` : `${fmt(hs[n])} left`, { size: 60, color: done ? P.foundInk : P.amberInk, edge: done ? P.found : P.amber, minW: 520 }));
    hud(cB, 1580, 120, win(t, tHalve - 0.2, tOn - 0.3, 0.3), { ax: -50, ay: 0 });
    text(note, chip(P, `a sorted list of <span style="font-family:'JetBrains Mono',monospace">${fmt(D.big)}</span> names`, { size: 50 }));
    hud(note, 960, 130, win(t, tMil, tScan - 0.1, 0.3), { ax: -50, ay: 0 });
    // the costs, in plain words
    const plate = (t0, cap, big, sub, col) => `<div style="opacity:${ramp(t, t0, 0.4).toFixed(2)};transform:translateY(${(1 - ramp(t, t0, 0.5, E.outBack)) * 30}px);flex:1;text-align:center;background:${P.raised};border:3px solid ${col};border-radius:18px;padding:14px 22px;box-shadow:0 18px 50px rgba(0,0,0,.18)"><div style="font-size:32px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">${cap}</div><div style="font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${col}">${big}</div><div style="font-size:36px;font-weight:600;color:${P.ink2}">${sub}</div></div>`;
    const dbl = t >= tDbl ? `×2 list → +1 look` : `grows slowly`;
    text(os, `<div style="display:flex;gap:28px;width:1500px">${plate(tOn, "scan", "O(n)", "grows with the list", P.error)}${plate(tLog, "halve", "O(log n)", dbl, P.amberInk)}${plate(tO1, "hash map", "O(1)", "on average", P.foundInk)}</div>`);
    hud(os, 960, 110, win(t, tOn - 0.1, 1e9, 0.3), { ax: -50, ay: 0 });
    const last = t >= tJust ? `one search on messy data? <span style="color:${P.foundInk}">just scan it</span>` : `sorting first costs more than one scan`;
    if (t >= tSortF) { text(note, chip(P, last, { size: 50 })); hud(note, 960, 900, win(t, tSortF, 1e9, 0.3), { ax: -50, ay: 0 }); }
  }
  return { W, frame: frame_ };
}
