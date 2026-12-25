// s05 "Put and get" (Watch it run): the Stage's put-get preset, all 19 frames of data/put-get/trace.json, on the
// bucket case. A key ticket drops into the machine, a coral beam points at its bucket, entries slide onto shelves.
// Predict pause on frame 5 (put 17: chain or overwrite?), held through the gap, then the answer.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, beam, stepped, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { shelfField, hashMachine, bucketCase, ticket, statCard } from "./library.js";
import TR from "./traces.js";

const F = TR["put-get"].frames;
const OPS = TR["put-get"].preset.value.ops;

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 26, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Hash maps");
  const field = shelfField(W, { seed: 9, rows: 16, z0: -9, c0: 50 });
  const bd = backdrop(W, { village: false, clouds: 5 });
  const BX = -1.7, BZ = 0, MX = -5.1, MZ = 0.9;
  const bc = bucketCase(W);
  const mach = hashMachine(W);
  const tk = ticket(W);
  const ray = beam(W, P.coral, { r: 0.05 });
  const hashL = tag(W, "", { size: 40 }), stats = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });

  // frame i starts at FT[i] (keyed to the narration)
  const FT = [0,
    c("put12", 1.5), c("b2", 4), c("put8", 7), c("b3", 9.5), c("put17", 12),
    c("cmp1", 22), c("adds", 25), c("put12b", 28), c("cmp12", 31), c("becomes", 33),
    c("get17", 37), c("no12", 40), c("yes17", 41.5), c("isC", 43), c("get22", 45),
    c("no12b", 48), c("no17b", 49.5), c("ends", 51)];
  // the op (index into OPS) each frame belongs to
  const OPF = [-1, 0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5];
  const opStart = (o) => FT[OPF.indexOf(o)];
  // when each chain slot first appears
  const appear = {};
  F.forEach((f, i) => f.scene.buckets.forEach((ch, b) => ch.forEach((_, k) => { const id = `${b}:${k}`; if (!(id in appear)) appear[id] = FT[i]; })));
  const popAt = { "2:0": FT[10] };

  const cam = camRig([
    { t: 0, pos: [-0.4, 3.3, 17.5], look: [-0.4, 2.6, 0] },
    { t: c("put17", 12) - 0.3, pos: [0.6, 3.1, 15.2], look: [0.6, 2.7, 0], d: 2.2 },
    { t: c("put12b", 28) - 0.3, pos: [-0.4, 3.3, 17.5], look: [-0.4, 2.6, 0], d: 2.2 },
    { t: c("get17", 37) - 0.2, pos: [0.6, 3.0, 15.2], look: [0.6, 2.7, 0], d: 2.2 },
    { t: c("only", 55) - 0.2, pos: [-0.4, 3.5, 17.8], look: [-0.4, 2.6, 0], d: 2.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0005, bloom: 0.4 });
    bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.35 });
    const fi = stepped(t, FT.map((x, i) => [x, i]));
    const f = F[fi], op = OPF[fi], o = op >= 0 ? OPS[op] : null;
    const only = t >= c("only", 1e9);
    const view = only ? { buckets: F[18].scene.buckets, marks: [{ bucket: 2, role: "focus" }] } : f.scene;
    bc.set(t, { x: BX, z: BZ, view, appear, popAt, from: mach.slot(), roleK: ramp(t, FT[fi], 0.3), dimOthers: only ? 1 : 0, refDist: 13, tileRef: 12 });

    // the machine: a key ticket drops in at each op, the gears turn, the beam points at the bucket
    const os = o ? opStart(op) : 1e9;
    const hp = mach.hopper(), dk = ramp(t, os, 0.7, E.inOut);
    const work = ramp(t, os + 0.5, 0.9, E.inOutSine);
    mach.set(t, { x: MX, z: MZ, ry: 0.25, spin: op + work, display: o ? `→ ${o.key % 5}` : "", dispOp: o ? ramp(t, os + 1.0, 0.3) : 0, glow: win(t, os + 0.4, os + 1.6, 0.3), refDist: 10 });
    tk.set({ x: hp[0], y: lerp(hp[1] + 1.4, hp[1] + 0.2, dk), z: hp[2], value: o ? String(o.key) : "", fade: o ? win(t, os - 0.3, os + 0.75, 0.2) : 0, labelOp: o ? win(t, os - 0.3, os + 0.9, 0.2) : 0, refDist: 9, dy: 0.5 });
    const by = bc.bucketY(f.vars.bucket ?? 0), sl = mach.slot();
    const rk = o && f.scene.hashing ? ramp(t, os + 1.0, 0.5, E.out) : 0;
    ray.set({ x0: sl[0] + 0.1, x1: lerp(sl[0] + 0.1, by[0] - 0.9, rk), y: lerp(sl[1], by[1], rk), z: 0.6, fade: rk * (only ? 0 : 1) });

    // docked HUD: the hash line (top), the counters (right), the predict card (bottom)
    if (o) text(hashL, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:12px 34px;font-family:'JetBrains Mono',monospace;font-size:56px;font-weight:600;color:${P.ink}"><span style="color:${P.ink3}">${o.op}</span> ${o.key}${o.value ? `<span style="color:${P.ink3}">,</span> ${o.value}` : ""}<span style="color:${P.ink3}">  ·  </span>${o.key} % 5 = <span style="color:${P.coral}">${o.key % 5}</span>${fi === 9 || fi === 10 ? `<span style="color:${P.ink3}">  ·  </span><span style="color:${P.amberInk ?? P.amber}">same key: update</span>` : ""}</div>`);
    hud(hashL, 960, 120, o ? win(t, FT[1], only ? c("only") : 1e9, 0.3) : 0, { ax: -50, ay: 0 });
    const res = f.vars.result, got = fi >= 14 && fi <= 17 ? "c" : fi === 18 ? "nothing" : "";
    text(stats, `${statCard(P, "entries stored", f.vars.size, { size: 76 })}${got ? `<div style="height:18px"></div>${statCard(P, "get returns", got, { size: got === "nothing" ? 56 : 76, color: got === "c" ? P.foundInk : P.error, edge: got === "c" ? P.found : P.error })}` : ""}`);
    hud(stats, 1870, 330, win(t, FT[1] + 0.3, 1e9, 0.4), { ax: -100, ay: 0 });
    // predict (frame 5's tag: collision)
    const pz = c("pause"), ans = c("ans", pz + 3.5);
    const answered = t >= ans;
    const opt = (s, good) => `<span style="display:inline-block;margin:0 14px;padding:8px 26px;border-radius:14px;border:3px solid ${answered ? (good ? P.found : P.error) : P.rule};color:${answered ? (good ? P.foundInk : P.error) : P.ink};${answered && !good ? "text-decoration:line-through;" : ""}background:${P.raised}">${answered ? (good ? "✓ " : "✗ ") : ""}${s}</span>`;
    text(pred, `<div style="text-align:center"><div style="font-size:46px;font-weight:700;color:${P.coralInk};margin-bottom:14px">Pause. What happens next?</div><div style="font-size:46px;font-weight:600">${opt("Chain it after 12", true)}${opt("Overwrite 12", false)}</div></div>`);
    hud(pred, 960, 905, win(t, pz, ans + 2.5, 0.3), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
