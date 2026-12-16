// s04 "Name it": the plates morph into the site's stack picture (content/topics/stacks.json shape: items 4, 9, 2,
// capacity 6, top marked focus, incoming 6 by push; callouts "top: the only door", "bottom: waits longest",
// "push lands on top"), then the words push, pop, peek and LIFO, each shown on its slab as it is named.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen, plate } from "./world.js";
import { stackPic } from "./stackpic.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W);
  const ITEMS = D.shape.items, INC = D.shape.incoming.value;   // 4, 9, 2 and 6
  const SX = 0, SZ = 4.4;
  const sp = stackPic(W, { cap: D.shape.capacity, x: SX, z: SZ, w: 2.3, h: 0.56, gap: 0.08 });
  const RIMS = [P.water, P.amber, "#8C6A56"];
  const plates = ITEMS.map((_, i) => plate(W, RIMS[i], { r: 0.6, h: 0.1 }));
  const slabs = ITEMS.map((v) => sp.slab(String(v)));
  const inc = sp.slab(String(INC));
  const bottom = pill(W, "◀ bottom: waits longest", { size: 44, color: P.ink2 });
  const door = pill(W, "the only door", { size: 44, color: P.coralInk, style: `border:2px solid ${P.coral}` });
  const incL = pill(W, "", { size: 44, color: P.ink });
  const term = tag(W, "", { size: 40 });

  const morph = c("become", 2), m = (i) => ramp(t_, morph + i * 0.35, 1.3, E.inOut);
  let t_ = 0;
  const cam = camRig([
    { t: 0, pos: [-1.1, 1.9, 2.4], look: [-1.15, 1.15, -1.2] },
    { t: 0.2, pos: [-1.0, 2.0, 2.9], look: [-1.1, 1.15, -1.1], d: Math.max(1, morph - 0.4) },
    { t: morph - 0.2, pos: [1.5, 3.5, 14.4], look: [0.5, 2.0, SZ], d: 2.4 },
    { t: c("push", 14) - 0.4, pos: [2.0, 3.5, 14.0], look: [0.9, 2.15, SZ], d: 2 },
    { t: c("lifo", 24) - 0.6, pos: [1.2, 3.4, 14.8], look: [0.5, 2.05, SZ], d: 2 },
  ]);
  const TERMS = [["push", "push", "put an item on top"], ["pop", "pop", "take the top off"], ["peek", "peek", "look at the top only"], ["lifo", "LIFO", "last in, first out"]];

  function frame_(t) {
    t_ = t;
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: t > morph + 1 ? 0.0024 : 0.0012, bloom: 0.4 });
    bd.set(t, { dark: 0, glow: 0 });
    cant.set(t, { glow: 0.12, laptop: 0 });

    const pushT = c("push", 14), popT = c("pop", 17), peekT = c("peek", 19);
    const inSlot = ramp(t, pushT + 0.6, 0.6, E.outBack) * (1 - ramp(t, popT, 0.6, E.inOut));
    const n = 3 + (inSlot > 0.5 ? 1 : 0);
    // plates rise off the counter and turn into the picture's slabs
    ITEMS.forEach((v, i) => {
      const k = m(i), [x1, y1, z1] = sp.at(i);
      const x = lerp(-1.2, x1, k), y = lerp(0.98 + i * 0.11, y1 - sp.h / 2, k) + Math.sin(Math.PI * k) * 0.8, z = lerp(-1.2, z1, k);
      const sw = clamp((k - 0.45) / 0.35);
      plates[i].set({ x, y, z, fade: 1 - sw, scale: lerp(1, 1.6, k) });
      const isTop = i === 2 && inSlot < 0.5;
      const peekK = Math.sin(Math.PI * clamp((t - peekT) / 1.6)) * (i === 2 ? 1 : 0);
      slabs[i].set({ x, y: y - (1 - k) * 0 , z, scale: lerp(0.5, 1, sw), fade: sw, lift: 0.12 * peekK,
        tintK: 0, edge: isTop ? P.coral : P.edge, color: isTop ? P.coralInk : P.ink, refDist: 10 });
    });
    // incoming 6: waits on the right at the first free slot, lands on push, leaves again on pop
    const [, y3] = sp.at(3), right = SX + 2.9;
    const incOp = win(t, c("six", pushT) - 0.2, popT + 1.6, 0.3);
    const incX = lerp(right, SX, inSlot);
    inc.set({ x: incX, y: y3 - sp.h / 2 + (ramp(t, popT, 0.6) > 0 && inSlot < 1 ? 0.25 * Math.sin(Math.PI * ramp(t, popT, 0.6)) : 0), z: SZ, fade: incOp,
      tintK: 0, edge: inSlot > 0.5 ? P.coral : P.edge, color: inSlot > 0.5 ? P.coralInk : P.ink, refDist: 10 });
    text(incL, inSlot > 0.5 || t < pushT + 0.6 ? "push lands on top" : "pop takes it off");
    pin(W, incL, [right, y3 + 0.85, SZ + 0.5], incOp * (1 - win(t, pushT + 0.6, pushT + 0.9, 0.2) * 0) * (t > pushT - 0.1 ? 1 : 0), { refDist: 10 });

    const pic = ramp(t, morph + 0.6, 0.8);
    sp.set({ fade: pic, n: m(2) > 0.8 ? n : 0, top: m(2) > 0.8 ? (inSlot > 0.5 ? 3 : 2) : -1, topOp: ramp(t, c("top", 6), 0.4), idxOp: ramp(t, c("boxes", 4), 0.6), refDist: 10 });
    // callouts on the word that names them
    pin(W, door, [sp.x + 2.25, sp.at(2)[1] + 0.62, SZ + 0.5], win(t, c("door", 7), pushT - 0.3, 0.3), { refDist: 10, ax: 0 });
    pin(W, bottom, [sp.x + 1.6, sp.at(0)[1], SZ + 0.5], win(t, c("bottom", 10), pushT - 0.3, 0.3), { refDist: 10, ax: 0 });

    // the term being named, docked top centre
    let cur = null; for (const [k, a, b] of TERMS) if (t >= c(k, 1e9) - 0.1) cur = [k, a, b];
    if (cur) text(term, `<div style="background:${P.raised};border:2px solid ${P.coral};border-radius:18px;padding:12px 36px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.16)"><span style="font-family:'JetBrains Mono',monospace;font-size:76px;font-weight:700;color:${P.coralInk}">${cur[1]}</span><span style="font-size:48px;font-weight:600;color:${P.ink2};margin-left:26px">${cur[2]}</span></div>`);
    const kT = cur ? ramp(t, c(cur[0], 0) - 0.1, 0.35, E.outBack) : 0;
    hud(term, 960, 150, cur ? 1 : 0, { ax: -50, ay: 0, scale: lerp(0.9, 1, kT) });
  }
  return { W, frame: frame_ };
}
