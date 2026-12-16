// s11 "Your turn": dusk at the canteen, lanterns lit. Three recap lines; the Arrays tool card comes back out of Tara's
// satchel. Self-test: the Stage preset {[()]}() (data/parentheses/trace.json) hangs in the air over an empty pile through
// the pause; on the answer each opener drops on, each closer clicks onto its partner and the pair lifts away, the pile
// ends empty: valid (true). End card: "Step through it yourself" on the Push & pop track.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, card, tara, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen, satchel, noLantern } from "./world.js";
import { stackPic } from "./stackpic.js";
import D from "./data.js";

const LINES = [["l1", "A stack is an array: touch only the top."], ["l2", "push, pop, peek: one step each."], ["l3", "A closer matches the newest opener."]];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W);
  const SX = 1.2, SZ = 4.4, S = [...D.test.s], LOG = D.test.log;
  const sp = stackPic(W, { cap: 4, x: SX, z: SZ, w: 2.0, h: 0.62, gap: 0.08 });
  const sl = S.map((ch) => sp.slab(ch, { size: 84 }));
  const ta = noLantern(tara(W), true), bag = satchel(W);
  const tool = card(W, { edge: P.coral });
  const toolL = tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:14px">tool</span>Arrays`, { size: 52, weight: 650, color: P.ink });
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:22px">${i + 1}</span>${s}`, { size: 52, weight: 600, color: P.ink, style: `background:${theme === "dark" ? "rgba(18,17,16,.8)" : "rgba(250,250,249,.88)"};padding:8px 24px;border-radius:14px` }));
  const q = tag(W, "", { size: 40 });
  const answer = tag(W, "", { size: 40 });
  const end = tag(W, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.84)" : "rgba(250,250,249,.9)"};border-radius:28px;padding:34px 70px;box-shadow:0 24px 70px rgba(0,0,0,.25)"><div style="font-size:104px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Step through it yourself</div>
    <div style="margin-top:18px;font-size:48px;color:${P.ink2}">on the <span style="display:inline-block;border:3px solid ${P.coral};border-radius:999px;padding:4px 26px;font-weight:700;color:${P.ink}">Push &amp; pop</span> track</div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40 });
  const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.found), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48), glowMat); glow.rotation.x = -Math.PI / 2; W.scene.add(glow);

  const T = { l1: c("l1", 2), l2: c("l2", 5), l3: c("l3", 9), tara: c("tara", 13), pause: c("pause", 17), yes: c("yes", 21), a1: c("a1", 22), a2: c("a2", 25), a3: c("a3", 28), ok: c("ok", 31), turn: c("turn", 34) };
  // answer events: 3 pushes, 3 pops, push, pop (data.test.log), keyed to the sentences that describe them
  const EV = [T.a1 + 0.2, T.a1 + 0.9, T.a1 + 1.6, T.a2 + 0.3, T.a2 + 1.1, T.a2 + 1.9, T.a3 + 0.4, T.a3 + 1.4];
  const depth = []; { let d = 0; LOG.forEach((e) => { if (e.act === "push") { depth.push(d); d++; } else { depth.push(d); d--; } }); }
  const partner = []; { const st = []; LOG.forEach((e, i) => { if (e.act === "push") st.push(i); else partner[i] = st.pop(); }); }
  const popOf = []; partner.forEach((o, i) => { if (o !== undefined) popOf[o] = i; });
  const cam = camRig([
    { t: 0, pos: [-1.6, 2.4, 10.0], look: [-1.2, 1.2, SZ - 1] },
    { t: 0.3, pos: [-1.0, 2.8, 11.6], look: [-0.8, 1.3, SZ - 0.5], d: Math.max(1, T.tara - 1) },
    { t: T.tara - 0.5, pos: [0.8, 3.2, 17.4], look: [1.0, 2.15, SZ], d: 2.2 },
    { t: T.turn - 0.5, pos: [0.6, 4.4, 15.5], look: [0.6, 1.8, SZ], d: 2.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.95, storm: 0.25, aperture: 0.002, bloom: 0.6 });
    bd.set(t, { dark: 0.3, glow: 1 });
    cant.set(t, { glow: 1, laptop: 0 });
    const endK = ramp(t, T.turn, 0.7);
    // recap with the tool card coming back out of the satchel
    LINES.forEach(([k], i) => hud(lines[i], 96, 170 + i * 84, win(t, T[k], T.tara - 0.4, 0.4)));
    const tx = SX - 3.4;
    ta.set({ x: tx, z: SZ + 0.4, scale: 1.7, fade: 1 - endK, nameOp: ramp(t, T.tara - 0.3, 0.5), glow: 1, refDist: 10, hop: 0.06 * Math.max(0, Math.sin((t - T.tara) * 6)) * win(t, T.tara, T.tara + 2.2, 0.3) });
    bag.set({ x: tx + 0.35, y: 0.55, z: SZ + 0.62, fade: 1 - endK, scale: 1.4, open: win(t, T.l1 - 0.3, T.l1 + 1.6, 0.3) });
    const out = ramp(t, T.l1, 1.1, E.inOut), toolOn = out * (1 - ramp(t, T.tara - 0.4, 0.4));
    const cx = lerp(tx + 0.35, tx + 2.4, out), cy = lerp(0.7, 1.4, out), cz = SZ + 0.7;
    tool.set({ x: cx, y: cy, z: cz, w: lerp(0.4, 2.1, out), h: lerp(0.12, 0.66, out), d: 0.06, fade: toolOn });
    pin(W, toolL, [cx, cy, cz + 0.05], toolOn * out, { refDist: 10 });

    // the self-test: the string hangs above the pile until the answer
    const qk = ramp(t, T.tara, 0.6);
    let n = 0; EV.forEach((e, i) => { if (t >= e + 0.3) n += LOG[i].act === "push" ? 1 : 0; });
    EV.forEach((e, i) => { if (LOG[i].act === "pop" && t >= e + 0.75) n -= 1; });
    S.forEach((ch, i) => {
      // no hanging string (too small to read): each bracket appears just above the pile as the voice reaches it, then drops in
      const k = ramp(t, EV[i], 0.45, E.inOut), isPush = LOG[i].act === "push";
      const slotY = sp.slotY(depth[i]);
      const myPop = isPush ? EV[popOf[i]] : EV[i];
      const matched = ramp(t, myPop + 0.3, 0.25), lift = ramp(t, myPop + 0.75, 0.9, E.in);
      const x = SX, y = lerp(slotY + 1.6, slotY, k) + lift * 3.5;
      sl[i].set({ x, y, z: SZ, scale: 1, fade: ramp(t, EV[i] - 0.25, 0.25) * (1 - lift) * (1 - endK), tint: P.found, tintK: 0.4 * matched, edge: matched > 0 ? P.found : P.edge, color: P.ink, refDist: 10 });
    });
    const okK = ramp(t, T.ok, 0.6);
    sp.set({ fade: qk * (1 - endK), n, top: n - 1, topOp: n > 0 ? 1 : 0, idxOp: 0.6, refDist: 10, wallColor: okK > 0.5 ? P.found : undefined });
    glow.visible = okK > 0.01; glow.position.set(SX, 0.02, SZ); glowMat.opacity = 0.3 * okK * (1 - endK);
    text(q, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:14px 40px;box-shadow:0 18px 50px rgba(0,0,0,.18)"><div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">self-test</div><div style="font-size:60px;font-weight:650;color:${P.ink};margin-top:4px">Is <span style="font-family:'JetBrains Mono',monospace;font-weight:700;font-size:80px;letter-spacing:0.04em">${D.test.s}</span> valid?</div><div style="font-family:Caveat,cursive;font-size:52px;color:${P.coralInk};opacity:${win(t, T.pause, T.yes, 0.3).toFixed(2)}">pause and work it out</div></div>`);
    hud(q, 1480, 700, win(t, T.tara + 0.3, T.turn - 0.3, 0.4), { ax: -50, ay: 0 });
    text(answer, `<div style="text-align:center;background:${P.raised};border:3px solid ${P.found};border-radius:18px;padding:10px 34px"><div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">answer</div><div style="font-family:'JetBrains Mono',monospace;font-size:88px;font-weight:700;color:${P.foundInk}">true</div></div>`);
    hud(answer, 1560, 460, win(t, T.ok, T.turn - 0.3, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - T.ok) / 0.45)) });
    hud(end, 960, 500, endK, { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.turn, 0.7, E.out)) });
    hud(mark, 1824, 1010, endK, { ax: -100, ay: -100 });
  }
  return { W, frame: frame_ };
}
