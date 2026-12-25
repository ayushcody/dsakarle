// s05 "Watch it run": the Stage's push-pop preset (data/push-pop/trace.json, code/examples.json oplog):
// push 3, push 7, [predict: which comes off? 7 or 3], pop -> 7, peek -> 3 (stays), push 1, pop -> 1, pop -> 3,
// pop on empty -> underflow (nothing). Reads: 7, 3, 1, 3, nothing.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, plate as valPlate, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen } from "./world.js";
import { stackPic } from "./stackpic.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W);
  const SX = 0, SZ = 4.4;
  const sp = stackPic(W, { cap: 4, x: SX, z: SZ, w: 2.0, h: 0.62, gap: 0.08 });
  const s3 = sp.slab("3"), s7 = sp.slab("7"), s1 = sp.slab("1");
  const op = tag(W, "", { size: 40 });
  const last = tag(W, "", { size: 40 });
  const reads = tag(W, "", { size: 40 });
  const predict = tag(W, "", { size: 40 });
  const look = pill(W, "just a look", { font: "hand", size: 54, weight: 500, color: P.coralInk });
  const under = pill(W, "underflow: nothing to pop", { size: 46, color: P.error, style: `border:2px solid ${P.error}` });
  const empty = tag(W, "empty", { font: "hand", size: 60, weight: 500, color: P.ink3 });
  const flashMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.error), transparent: true, depthWrite: false });
  const flash = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.04, 1.1), flashMat); W.scene.add(flash);

  const T = {
    start: c("start", 3), p3: c("p3", 5), p3l: c("p3l", 6.5), p7: c("p7", 8), p7l: c("p7l", 9.5), next: c("next", 11),
    pause: c("pause", 13), seven: c("seven", 18), peek: c("peek", 22), stays: c("stays", 24), p1: c("p1", 26), pop1: c("pop1", 27.5),
    pop3: c("pop3", 29), empty: c("empty", 31), more: c("more", 34), under: c("under", 37), reads: c("reads", 40),
  };
  const R = SX + 2.75;
  const cam = camRig([
    { t: 0, pos: [1.6, 3.4, 14.2], look: [1.3, 1.4, SZ] },
    { t: 0.3, pos: [1.7, 3.4, 13.6], look: [1.35, 1.45, SZ], d: Math.max(1, T.next - 0.5) },
    { t: T.pause - 0.3, pos: [2.0, 3.0, 12.4], look: [1.7, 1.35, SZ], d: 1.6 },
    { t: T.seven - 0.2, pos: [1.6, 3.4, 13.6], look: [1.3, 1.45, SZ], d: 1.8 },
    { t: T.more - 0.4, pos: [1.4, 3.0, 12.8], look: [1.2, 1.1, SZ], d: 2 },
    { t: T.reads - 0.3, pos: [1.4, 3.5, 14.6], look: [1.2, 1.4, SZ], d: 2 },
  ]);
  // where each slab is: [push wait at right, land in slot, pop out to right]
  const slabAt = (t, slot, tIn, tLand, tOut) => {
    const [, ys] = sp.at(slot), y0 = ys - sp.h / 2;
    const kIn = ramp(t, tIn - 0.15, 0.4, E.outBack), kL = ramp(t, tLand, 0.55, E.inOut), kO = ramp(t, tOut, 0.7, E.inOut);
    const x = lerp(lerp(R, SX, kL), R + 0.4, kO), y = y0 + Math.sin(Math.PI * kL) * 0.35 + Math.sin(Math.PI * kO) * 0.5 + kO * 0.3;
    return { x, y, z: SZ, fade: kIn * (1 - ramp(t, tOut + 1.2, 0.4)), on: kL > 0.5 && kO < 0.5 };
  };

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.45, aperture: 0.0022, bloom: 0.4 });
    bd.set(t, { dark: 0, glow: 0.05 });
    cant.set(t, { glow: 0.2, laptop: 0 });

    const a3 = slabAt(t, 0, T.p3, T.p3l, T.pop3), a7 = slabAt(t, 1, T.p7, T.p7l, T.seven), a1 = slabAt(t, 1, T.p1, T.p1 + 0.8, T.pop1);
    const peekK = Math.sin(Math.PI * clamp((t - T.peek - 0.3) / Math.max(1, T.stays - T.peek + 0.6)));
    const n = (a3.on ? 1 : 0) + (a7.on ? 1 : 0) + (a1.on ? 1 : 0);
    const topV = a1.on ? 1 : a7.on ? 2 : a3.on ? 0 : -1;
    const set = (s, a, slot, isPeek) => s.set({ x: a.x, y: a.y + (isPeek ? 0.3 * peekK : 0), z: a.z, fade: a.fade, tintK: 0,
      edge: (a.on && slot === topV) || (a.fade > 0 && !a.on) ? P.coral : P.edge, color: a.on && slot === topV ? P.coralInk : P.ink, refDist: 10 });
    set(s3, a3, 0, true); set(s7, a7, 2, false); set(s1, a1, 1, false);
    sp.set({ fade: ramp(t, 0.1, 0.6), n, top: n - 1, topOp: n > 0 ? 1 : 0, idxOp: 0.8, refDist: 10, wallColor: win(t, T.more + 0.3, T.reads, 0.2) > 0.5 ? P.error : undefined });
    pin(W, look, [SX + 1.6, sp.at(0)[1] + 0.75, SZ + 0.5], win(t, T.peek + 0.4, T.p1 - 0.2, 0.3), { refDist: 10, ax: 0 });
    pin(W, empty, [SX, sp.at(0)[1], SZ + 0.5], n === 0 ? win(t, T.empty, T.more + 0.2, 0.3) + win(t, 0.4, T.p3l, 0.3) : 0, { refDist: 10 });
    const fk = Math.max(0, Math.sin(Math.PI * clamp((t - T.more - 0.3) / 0.9)));
    flash.visible = fk > 0.01; flash.position.set(SX, 0.1, SZ); flashMat.opacity = 0.7 * fk;
    pin(W, under, [SX + 1.45, sp.at(1)[1], SZ + 0.6], win(t, T.under, 1e9, 0.3), { refDist: 10, ax: 0 });

    // the operation, top centre (the trace's "op" var)
    const ops = [[0, "start", P.ink2], [T.p3, "push 3", P.teal], [T.p7, "push 7", P.teal], [T.next, "pop", P.indigo], [T.peek, "peek", P.amberInk], [T.p1, "push 1", P.teal], [T.pop1, "pop", P.indigo], [T.more, "pop", P.error]];
    let cur = ops[0]; for (const o of ops) if (t >= o[0]) cur = o;
    text(op, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:10px 40px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.16)"><span style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-right:22px">operation</span><span style="font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${cur[2]}">${cur[1]}</span></div>`);
    hud(op, 960, 120, win(t, T.start - 0.3, T.reads - 0.3, 0.3), { ax: -50, ay: 0 });
    // what pop / peek gave back (right column)
    const readT = [[T.seven, "7"], [T.peek + 0.4, "3"], [T.pop1, "1"], [T.pop3, "3"], [T.under, "nothing"]];
    let lv = null; for (const [k, v] of readT) if (t >= k) lv = v;
    text(last, `<div style="text-align:center;background:${P.raised};border:2px solid ${lv === "nothing" ? P.error : P.rule};border-radius:16px;padding:12px 30px;box-shadow:0 18px 50px rgba(0,0,0,.16)"><div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">last pop / peek</div><div style="font-family:'JetBrains Mono',monospace;font-size:${lv === "nothing" ? 64 : 88}px;font-weight:700;color:${lv === "nothing" ? P.error : P.ink}">${lv ?? ""}</div></div>`);
    hud(last, 1690, 420, lv === null ? 0 : win(t, T.seven + 1.1, T.reads - 0.3, 0.3), { ax: -50, ay: -50 });
    // the reads so far (bottom), the full list on "The reads came back"
    const got = readT.filter(([k]) => t >= k).map(([, v]) => v);
    text(reads, `<div style="background:${P.raised};border:2px solid ${t >= T.reads ? P.found : P.rule};border-radius:16px;padding:10px 34px;font-family:'JetBrains Mono',monospace;font-size:60px;font-weight:700;color:${P.ink}"><span style="font-family:Inter,sans-serif;font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-right:20px">reads</span>${got.map((v) => `<span style="color:${v === "nothing" ? P.error : P.ink}">${v}</span>`).join(`<span style="color:${P.ink3}">, </span>`)}</div>`);
    hud(reads, 960, 930, got.length ? win(t, T.seven, 1e9, 0.3) : 0, { ax: -50, ay: -50, scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - T.reads) / 0.5)) });
    // the predict pause: "Pause. What happens next?" held through the gap, then the answer lights up
    const pk = win(t, T.pause - 0.2, T.seven + 0.9, 0.3), ans = t >= T.seven;
    text(predict, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:20px;padding:16px 40px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.2)"><div style="font-size:52px;font-weight:650;color:${P.ink}">Pause. Which comes off?</div><div style="display:flex;gap:24px;justify-content:center;margin-top:12px">${["7", "3"].map((v) => `<div style="width:130px;padding:6px 0;border-radius:14px;border:3px solid ${ans && v === "7" ? P.found : P.rule};background:${ans && v === "7" ? P.found : P.raised};font-family:'JetBrains Mono',monospace;font-size:80px;font-weight:700;color:${ans && v === "7" ? "#FFFFFF" : ans ? P.ink3 : P.ink}">${v}</div>`).join("")}</div></div>`);
    hud(predict, 1480, 560, pk, { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.pause - 0.2, 0.4, E.outBack)) });
  }
  return { W, frame: frame_ };
}
