// s02 "What you need first": the lesson's prereq (recursion) plus the queue (series plan opener).
// Tool 1, the nesting dolls (callback to the Recursion film): each doll asks the same question of the smaller one inside;
// the smallest answers 1 and the answers flow back up, 1 → 2 → 3 → 4 (code/examples.json "dolls").
// Tool 2, the ticket counter (callback to the Queues film): join at the back, served from the front.
// Each tool becomes a card in Tara's satchel (they come back in the recap).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, THREE, walker, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, card2, mono, cap, moodOf, dark, pin } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  // the dolls: body + head, painted; biggest first
  const DX = -4.2, dollC = [P.coral, P.amber, P.teal, P.indigo];
  const dolls = dollC.map((col) => {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: 0.5, transparent: true });
    const face = new THREE.MeshStandardMaterial({ color: new THREE.Color("#F1E6CC"), roughness: 0.6, transparent: true });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 18), m); body.scale.set(1, 1.15, 1); body.position.y = 0.55;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 18), m); head.position.y = 1.35;
    const fc = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), face); fc.position.set(0, 1.37, 0.35);
    [body, head].forEach((x) => (x.castShadow = true)); g.add(body, head, fc); W.scene.add(g);
    return { g, mats: [m, face] };
  });
  const asks = dollC.map(() => pill(W, "", { font: "mono", size: 52, color: P.ink }));
  const DS = [1.25, 1.0, 0.8, 0.62], DXS = [0, 1.55, 2.85, 3.9].map((x) => DX - 1.6 + x);
  // the ticket counter and its line
  const QX = 4.4, booth = new THREE.Group(); W.scene.add(booth);
  const bm = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#8A5A3E" : "#A4523A"), roughness: 0.8 });
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.1, 1.4), bm); b1.position.set(QX + 3.2, 1.05, 0); b1.castShadow = true;
  const aw = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.2), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber) })); aw.position.set(QX + 3.2, 2.3, 0.5); aw.rotation.x = 0.25;
  const win2 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshStandardMaterial({ color: new THREE.Color("#2B1D16"), emissive: new THREE.Color("#FFB347"), emissiveIntensity: 0.25 })); win2.position.set(QX + 3.2, 1.35, 0.71);
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.35), new THREE.MeshStandardMaterial({ color: new THREE.Color("#E9DFC9") })); ledge.position.set(QX + 3.2, 0.98, 0.85);
  booth.add(b1, aw, win2, ledge);
  const sign = pill(W, "tickets", { size: 46, color: P.coralInk });
  const cols = ["#8C6A56", "#5E7F9A", "#9A6E8C", P.coral, "#6E8C5A"];
  const line = cols.map((col) => walker(W, col, { lantern: false }));
  const front = pill(W, "front", { font: "mono", size: 44, color: P.teal }), back = pill(W, "back", { font: "mono", size: 44, color: P.indigo });
  const fifo = pill(W, "first in, first out", { size: 46, color: P.ink });
  const tara = mkTara(W, { lantern: false });
  const word = card2(W), tools = card2(W);
  const tAsk = c("same", 5), tSmall = c("smallest", 9), tFlow = c("flow", 11), tQ = c("queue", 15), tJoin = c("join", 18), tServed = c("served", 19.5), tFifo = c("fifo", 22);
  const cam = camRig([
    { t: 0, pos: [DX + 0.8, 2.8, 9.5], look: [DX + 0.6, 1.0, 0] },
    { t: tQ - 0.6, pos: [QX + 1.4, 2.8, 10.0], look: [QX + 1.2, 1.0, 0.2], d: 4.43 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.2);
    fo.set(t, {});
    // dolls open out of each other to the right, one by one
    dolls.forEach((dl, i) => {
      const out = i === 0 ? 1 : ramp(t, tAsk - 0.4 + i * 0.55, 0.7, E.outBack);
      const x = lerp(DXS[0], DXS[i], out), s = DS[i] * lerp(0.95, 1, out);
      dl.g.position.set(x, 0.25 * Math.sin(Math.PI * clamp(out)) * (i ? 1 : 0), 0); dl.g.scale.setScalar(s);
      dl.g.visible = i === 0 || out > 0.02; dl.g.rotation.y = 0.15 * Math.sin(t * 1.1 + i);
      // a question rises above each doll, then its answer comes back from the smallest up
      const ansT = i === 3 ? tSmall : tFlow + (3 - i - 1) * 0.6 + 0.4, ans = t >= ansT;
      asks[i].textContent = ans ? String(D.dolls[3 - i]) : "?";
      asks[i].style.color = ans ? P.foundInk : P.ink2;
      pin(W, asks[i], [x, 1.85 * s + 0.35, 0], win(t, tAsk + i * 0.55, tQ - 0.4, 0.3), { refDist: 9, scale: ans ? 1 + 0.15 * Math.sin(Math.PI * clamp((t - ansT) / 0.4)) : 1 });
    });
    // the ticket line: four waiting; on "join" a fifth joins the back; on "served" the front one leaves into the booth
    line.forEach((w, i) => {
      const joined = i < 4 ? 1 : ramp(t, tJoin, 0.9, E.inOut), served = i === 0 ? ramp(t, tServed, 1.0, E.inOut) : 0;
      const step = ramp(t, tServed + 0.5, 0.8, E.inOut);
      let x = QX + 1.6 - i * 1.0 + (i > 0 ? step * 1.0 : 0);
      if (i === 4) x = lerp(QX - 4.5, QX + 1.6 - 4 * 1.0, joined) + step * 1.0;
      if (i === 0) x = lerp(QX + 1.6, QX + 2.6, served);
      w.set({ x, z: 1.3, scale: 1.35, face: 1, fade: i === 0 ? 1 - ramp(t, tServed + 0.6, 0.5) : i === 4 ? clamp(joined * 3) : 1, refDist: 10, hop: 0.05 * Math.abs(Math.sin(t * 8 + i)) * (i === 4 ? win(t, tJoin, tJoin + 0.9, 0.1) : 0) });
    });
    const fx = t < tServed + 0.9 ? QX + 1.6 : QX + 1.6, bx = t < tJoin + 0.5 ? QX + 1.6 - 3.0 : QX + 1.6 - 4.0 + ramp(t, tServed + 0.5, 0.8) * 1.0;
    pin(W, front, [fx, 2.25, 1.3], win(t, tServed - 0.4, 1e9, 0.3), { refDist: 10 });
    pin(W, back, [bx, 2.25, 1.3], win(t, tJoin - 0.2, 1e9, 0.3), { refDist: 10 });
    pin(W, fifo, [QX + 0.6, 0.02, 2.9], win(t, tFifo, 1e9, 0.3), { refDist: 10 });
    pin(W, sign, [QX + 3.2, 1.95, 0.9], win(t, tQ - 0.3, 1e9, 0.3), { refDist: 10 });
    tara.set({ x: DX - 3.2, z: 1.6, scale: 1.4, fade: 1 - ramp(t, tQ - 0.6, 0.5), glow: 0.3, refDist: 9, nameOp: win(t, 0.4, 4, 0.3) });
    word.set(t < tQ - 0.3 ? `<div style="font-size:54px;font-weight:700">${mono("1", P.coral, 54)} recursion: ask a smaller one</div>` : `<div style="font-size:54px;font-weight:700">${mono("2", P.coral, 54)} a queue: back in, front out</div>`,
      960, 175, win(t, c("rec", 2), tQ - 0.3, 0.3) + win(t, tQ, 1e9, 0.3), { edge: P.coral });
    const k1 = ramp(t, tQ - 0.5, 0.6, E.outBack), k2 = ramp(t, DUR - 1.6, 0.6, E.outBack);
    tools.set(`${cap("Tara's satchel", P.ink3, 40)}<div style="font-size:46px;font-weight:650;text-align:left;margin-top:6px;opacity:${k1.toFixed(2)}">${mono("1", P.coral, 46)} Recursion</div><div style="font-size:46px;font-weight:650;text-align:left;opacity:${k2.toFixed(2)}">${mono("2", P.coral, 46)} Queue</div>`,
      70, 880, win(t, tQ - 0.5, 1e9, 0.3), { ax: 0, ay: -50, edge: P.amber, pad: "14px 30px" });
  }
  return { W, frame: frame_ };
}
