// s02 "What you need first" (prereq: recursion, curriculum.json): a callback to the Recursion film. Three painted dolls
// stand on a stone ledge at the foot of the stairs; the big one opens to the smaller one, which opens to the tiniest,
// solid doll ("just me"). The idea docks at the top; the Recursion tool card drops into Tara's satchel. A red "slow"
// tag hints at the trouble ahead.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text } from "./lib.js";
import { THREE } from "./lib.js";
import { setup, fort, cast, lantern, box, cap, mono, doll, paintOf, satchel, toolCard, stairX, N } from "./fort.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const F = fort(W);
  const { ta } = cast(W); lantern(ta, dark);
  const bag = satchel(W);
  // the ledge: a low stone bench left of the stairs
  const LX = -6.6, LH = 0.75, LZ = 1.2;
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(2.8, LH, 1.0), new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#6E6A66" : "#8E8A85"), roughness: 0.95 }));
  ledge.position.set(LX, LH / 2, LZ); ledge.castShadow = ledge.receiveShadow = true; W.scene.add(ledge);
  const D3 = [doll(W, paintOf(W, 0)), doll(W, paintOf(W, 1)), doll(W, paintOf(W, 2), { solid: true })];
  const S3 = [0.62, 0.45, 0.32], X3 = [LX - 0.85, LX + 0.05, LX + 0.8];
  const same = pill(W, "the same question", { font: "hand", size: 56, weight: 500, color: P.coralInk });
  const me = pill(W, "just me: 1", { font: "hand", size: 56, weight: 500, color: P.foundInk, style: `border:3px solid ${P.found}` });
  const idea = tag(W, "", { size: 44 }), card = toolCard(W), slow = pill(W, "slow?", { size: 52, weight: 700, color: P.error, style: `border:3px solid ${P.error}` });
  const T = { dolls: c("dolls", 3), ask: c("ask", 5.5), tiny: c("tiny", 9), rec: c("rec", 11.5), base: c("base", 15), keep: c("keep", 17), slow: c("slow", 20), fix: c("fix", 22.5) };
  const cam = camRig([
    { t: 0, pos: [LX + 1.4, 2.1, 6.6], look: [LX + 0.3, 1.0, LZ] },
    { t: 0.05, pos: [LX + 1.0, 1.95, 5.8], look: [LX + 0.1, 1.05, LZ], d: 3 },
    { t: T.rec - 0.3, pos: [LX + 1.4, 2.3, 7.6], look: [LX + 0.8, 1.1, LZ], d: 2 },
    { t: T.keep - 0.3, pos: [LX + 1.8, 2.3, 7.8], look: [LX + 1.2, 1.0, LZ], d: 1.8 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.35, dusk: 0.1, aperture: 0.0018, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.6 : 0 });
    F.set(t, { torches: dark ? 1 : 0.15 });
    // the dolls: pop in, then each opens in turn; the tiniest glows found green
    const open0 = ramp(t, T.ask, 0.9, E.outBack), open1 = ramp(t, T.ask + 1.6, 0.9, E.outBack);
    D3.forEach((d, k) => {
      const inK = ramp(t, T.dolls + k * 0.18 - 0.6, 0.5, E.outBack);
      // the big doll stands alone; each smaller doll climbs out of the one around it once that one opens
      const out = k === 0 ? 1 : ramp(t, (k === 1 ? T.ask : T.ask + 1.6) + 0.35, 0.8, E.inOut);
      const x = k === 0 ? X3[0] : lerp(X3[k - 1], X3[k], out), y = LH + (k === 0 ? 0 : Math.sin(Math.PI * out) * 0.55 * (1 - 0.3 * k));
      const vis = k === 0 ? clamp(inK * 2) : (out > 0.02 ? 1 : 0);
      d.set({ x, y, z: LZ + (k === 0 ? 0 : 0.02 * k), s: k === 0 ? S3[0] * lerp(0.6, 1, inK) : S3[k], fade: vis, ry: 0.25 - k * 0.15 + 0.05 * Math.sin(t * 0.8 + k), open: k === 0 ? open0 : k === 1 ? open1 : 0 });
    });
    pin(W, same, [X3[1] + 0.1, LH + 0.95, LZ + 0.3], win(t, T.ask + 0.5, T.tiny + 0.3, 0.3), { refDist: 5 });
    pin(W, me, [X3[2] + 0.1, LH + 0.85, LZ + 0.3], win(t, T.tiny + 0.4, T.keep, 0.3), { refDist: 5 });
    // Tara by the ledge, with her satchel
    ta.set({ x: LX + 2.0, y: 0, z: LZ + 0.5, scale: 1.45, face: -1, refDist: 6, nameOp: win(t, 0.4, T.rec, 0.4) + win(t, T.keep, 1e9, 0.4) });
    bag.set({ x: LX + 1.6, y: 0.14, z: LZ + 0.75, scale: 1.6, open: win(t, T.keep + 0.6, T.keep + 2.6, 0.4) });
    // the idea
    text(idea, box(P, `${cap("recursion", P.coralInk, 32)}<div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:4px">ask a smaller copy <span style="color:${P.ink3}">·</span> <span style="color:${P.foundInk}">a base case stops it</span></div>`, { edge: P.coral, bw: 3 }));
    hud(idea, 960, 140, win(t, T.rec, T.keep - 0.2, 0.35), { ax: -50, ay: 0 });
    // the tool card drops into the satchel
    const drop = ramp(t, T.keep + 1.2, 1.0, E.in);
    hud(card, lerp(960, 1300, drop), lerp(150, 760, drop), win(t, T.keep - 0.1, T.keep + 2.2, 0.3), { ax: -50, ay: 0, scale: lerp(1, 0.25, drop) });
    pin(W, slow, [LX + 2.0, 2.05, LZ + 0.6], win(t, T.slow, 1e9, 0.3), { refDist: 6, scale: lerp(0.8, 1, ramp(t, T.slow, 0.4, E.outBack)) * (1 - 0.15 * ramp(t, T.fix, 0.6)) });
  }
  return { W, frame };
}
